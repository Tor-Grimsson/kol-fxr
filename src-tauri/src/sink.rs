/* THE RENDER SINK (plan 75 2.2 and 2.3, native half). The page opens a job, sends each frame as raw RGBA in the IPC
   body (no base64, no JSON array: `invoke('sink_write', bytes, { headers })` goes over Tauri's ipc:// fetch as
   application/octet-stream), then closes or aborts it. PNG frames are encoded on worker threads; the two films are
   piped into an ffmpeg child's stdin. Every job holds a bounded channel, so `sink_write` does not answer until there is
   room: memory holds a handful of frames, never the film. While a job is open the app holds a user initiated activity,
   so App Nap does not slow it when the window is hidden. */
use std::collections::HashMap;
use std::io::{BufWriter, Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::mpsc::{sync_channel, Receiver, SyncSender};
use std::sync::{Arc, Mutex};
use std::thread::JoinHandle;
use std::time::Instant;

use objc2_foundation::{NSActivityOptions, NSObjectProtocol, NSProcessInfo, NSString};
use objc2::rc::Retained;
use objc2::runtime::ProtocolObject;
use serde::{Deserialize, Serialize};
use tauri::ipc::{InvokeBody, Request};
use tauri::State;

/* frames a job may hold at once across its channel and workers, by bytes; a 2160 by 2700 frame is 23 MB */
const BUDGET: usize = 768 << 20;

type Frame = (u32, Vec<u8>);

#[derive(Deserialize)]
pub struct Spec {
  dir: String,
  name: String,
  format: String,
  width: u32,
  height: u32,
  fps: f64,
  frames: u32,
  alpha: bool,
}

#[derive(Serialize)]
pub struct Done {
  frames: u32,
  path: String,
  seconds: f64,
}

/* While a job is open the app holds a user initiated activity, so App Nap does not slow it when the window is hidden */
struct Activity(Retained<ProtocolObject<dyn NSObjectProtocol>>);
unsafe impl Send for Activity {}
impl Activity {
  fn begin() -> Self {
    let info = NSProcessInfo::processInfo();
    let opts = NSActivityOptions::UserInitiated | NSActivityOptions::LatencyCritical;
    Activity(info.beginActivityWithOptions_reason(opts, &NSString::from_str("FXR render")))
  }
}
impl Drop for Activity {
  fn drop(&mut self) {
    unsafe { NSProcessInfo::processInfo().endActivity(&self.0) };
  }
}

struct Job {
  tx: Option<SyncSender<Frame>>,
  threads: Vec<JoinHandle<()>>,
  child: Option<Arc<Mutex<Child>>>,
  bytes: usize,
  written: Arc<AtomicU32>,
  error: Arc<Mutex<Option<String>>>,
  path: PathBuf,
  started: Instant,
  _activity: Activity,
}

#[derive(Default)]
pub struct Sinks {
  jobs: Mutex<HashMap<u32, Job>>,
  next: AtomicU32,
}

/* the sidecar first (Tauri's externalBin lands beside the executable as `ffmpeg`), then Homebrew's */
pub fn ffmpeg() -> Option<PathBuf> {
  let side = std::env::current_exe().ok().and_then(|e| e.parent().map(|d| d.join("ffmpeg")));
  side
    .into_iter()
    .chain(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"].map(PathBuf::from))
    .find(|p| p.is_file())
}

fn fail(error: &Mutex<Option<String>>, e: String) {
  let mut g = error.lock().unwrap();
  if g.is_none() {
    *g = Some(e);
  }
}

fn write_png(path: &Path, w: u32, h: u32, alpha: bool, rgba: &[u8]) -> Result<(), String> {
  let file = std::fs::File::create(path).map_err(|e| format!("{}: {e}", path.display()))?;
  let mut enc = png::Encoder::new(BufWriter::new(file), w, h);
  enc.set_color(if alpha { png::ColorType::Rgba } else { png::ColorType::Rgb });
  enc.set_depth(png::BitDepth::Eight);
  enc.set_compression(png::Compression::Fast);
  let mut out = enc.write_header().map_err(|e| e.to_string())?;
  if alpha {
    out.write_image_data(rgba)
  } else {
    let rgb: Vec<u8> = rgba.chunks_exact(4).flat_map(|p| [p[0], p[1], p[2]]).collect();
    out.write_image_data(&rgb)
  }
  .map_err(|e| e.to_string())
}

fn open_png(s: &Spec, bytes: usize, written: &Arc<AtomicU32>, error: &Arc<Mutex<Option<String>>>) -> (SyncSender<Frame>, Vec<JoinHandle<()>>) {
  let cores = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(4);
  let workers = (cores - 1).min(BUDGET / bytes / 2).max(1);
  let (tx, rx) = sync_channel::<Frame>(1);
  let rx = Arc::new(Mutex::new(rx));
  let threads = (0..workers)
    .map(|_| {
      let (rx, written, error) = (rx.clone(), written.clone(), error.clone());
      let (dir, name, w, h, alpha) = (PathBuf::from(&s.dir), s.name.clone(), s.width, s.height, s.alpha);
      std::thread::spawn(move || loop {
        let next = rx.lock().unwrap().recv();
        let Ok((i, rgba)) = next else { break };
        match write_png(&dir.join(format!("{name}-{:05}.png", i + 1)), w, h, alpha, &rgba) {
          Ok(()) => {
            written.fetch_add(1, Ordering::SeqCst);
          }
          Err(e) => fail(&error, e),
        }
      })
    })
    .collect();
  (tx, threads)
}

/* RGBA to Rec. 709 video, tagged in the stream and in the file's colr atom, so QuickTime reads the colours as meant */
const TAG_PRORES: &str = "scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv";
const TAG_H264: &str = "scale=out_color_matrix=bt709:flags=accurate_rnd,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv";

fn film_args(s: &Spec, out: &Path) -> Vec<String> {
  let mut a: Vec<String> = ["-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba"].map(String::from).to_vec();
  a.extend(["-s".into(), format!("{}x{}", s.width, s.height), "-framerate".into(), format!("{}", s.fps), "-i".into(), "-".into()]);
  let pix = if s.alpha { "yuva444p10le" } else { "yuv444p10le" };
  let tail: Vec<&str> = if s.format == "prores" {
    vec!["-c:v", "prores_ks", "-profile:v", "4", "-vendor", "apl0", "-pix_fmt", pix, "-vf", TAG_PRORES, "-movflags", "+write_colr"]
  } else {
    vec!["-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-vf", TAG_H264, "-movflags", "+faststart+write_colr"]
  };
  a.extend(tail.into_iter().map(String::from));
  a.push(out.display().to_string());
  a
}

fn open_film(
  s: &Spec,
  path: &Path,
  written: &Arc<AtomicU32>,
  error: &Arc<Mutex<Option<String>>>,
) -> Result<(SyncSender<Frame>, Vec<JoinHandle<()>>, Arc<Mutex<Child>>), String> {
  let bin = ffmpeg().ok_or("No ffmpeg found, so the .mov and .mp4 cannot be written. PNG still works. Place one with: pnpm mac:ffmpeg <path to a static ffmpeg>")?;
  let mut child = Command::new(&bin)
    .args(film_args(s, path))
    .stdin(Stdio::piped())
    .stdout(Stdio::null())
    .stderr(Stdio::piped())
    .spawn()
    .map_err(|e| format!("{}: {e}", bin.display()))?;
  let mut stdin = child.stdin.take().unwrap();
  let mut stderr = child.stderr.take().unwrap();
  let child = Arc::new(Mutex::new(child));
  let (tx, rx): (SyncSender<Frame>, Receiver<Frame>) = sync_channel(2);
  let (written, error2) = (written.clone(), error.clone());
  let writer = std::thread::spawn(move || {
    let mut want = 0u32;
    for (i, rgba) in rx {
      if i != want {
        fail(&error2, format!("frame {i} arrived where frame {want} was due; a film takes frames in order"));
        break;
      }
      if let Err(e) = stdin.write_all(&rgba) {
        fail(&error2, format!("ffmpeg stopped taking frames: {e}"));
        break;
      }
      want += 1;
      written.store(want, Ordering::SeqCst);
    }
    /* stdin drops here, which ends ffmpeg's input */
  });
  let error3 = error.clone();
  let log = std::thread::spawn(move || {
    let mut msg = String::new();
    let _ = stderr.read_to_string(&mut msg);
    if !msg.trim().is_empty() {
      fail(&error3, format!("ffmpeg: {}", msg.trim()));
    }
  });
  Ok((tx, vec![writer, log], child))
}

#[tauri::command]
pub async fn sink_pick_folder() -> Option<String> {
  rfd::AsyncFileDialog::new()
    .set_title("Render to folder")
    .pick_folder()
    .await
    .map(|f| f.path().display().to_string())
}

#[tauri::command]
pub fn sink_ffmpeg() -> Option<String> {
  ffmpeg().map(|p| p.display().to_string())
}

#[tauri::command]
pub fn sink_open(spec: Spec, sinks: State<'_, Sinks>) -> Result<u32, String> {
  if spec.width == 0 || spec.height == 0 {
    return Err("a frame needs a width and a height".into());
  }
  let dir = PathBuf::from(&spec.dir);
  std::fs::create_dir_all(&dir).map_err(|e| format!("{}: {e}", dir.display()))?;
  let bytes = spec.width as usize * spec.height as usize * 4;
  let written = Arc::new(AtomicU32::new(0));
  let error = Arc::new(Mutex::new(None));
  let (tx, threads, child, path) = match spec.format.as_str() {
    "png" => {
      let (tx, t) = open_png(&spec, bytes, &written, &error);
      (tx, t, None, dir.clone())
    }
    "prores" | "h264" => {
      if spec.format == "h264" && (spec.width % 2 == 1 || spec.height % 2 == 1) {
        return Err(format!("H.264 needs an even width and height, not {} by {}", spec.width, spec.height));
      }
      let path = dir.join(format!("{}.{}", spec.name, if spec.format == "prores" { "mov" } else { "mp4" }));
      let (tx, t, c) = open_film(&spec, &path, &written, &error)?;
      (tx, t, Some(c), path)
    }
    f => return Err(format!("unknown format {f}; png, prores or h264")),
  };
  let _ = spec.frames;
  let id = sinks.next.fetch_add(1, Ordering::SeqCst) + 1;
  let job = Job { tx: Some(tx), threads, child, bytes, written, error, path, started: Instant::now(), _activity: Activity::begin() };
  sinks.jobs.lock().unwrap().insert(id, job);
  Ok(id)
}

fn header<T: std::str::FromStr>(r: &Request<'_>, k: &str) -> Result<T, String> {
  r.headers().get(k).and_then(|v| v.to_str().ok()).and_then(|v| v.parse().ok()).ok_or(format!("sink_write needs the header {k}"))
}

/* the page sends one frame's RGBA as the raw body, with the job and the frame's index in headers. It answers once the
   frame is queued: when the queue is full that waits, which is the back pressure */
#[tauri::command]
pub async fn sink_write(request: Request<'_>, sinks: State<'_, Sinks>) -> Result<(), String> {
  let (job, index): (u32, u32) = (header(&request, "x-job")?, header(&request, "x-index")?);
  let InvokeBody::Raw(body) = request.body() else { return Err("sink_write takes the frame as raw bytes".into()) };
  let (tx, error) = {
    let jobs = sinks.jobs.lock().unwrap();
    let j = jobs.get(&job).ok_or(format!("no open render {job}"))?;
    if body.len() != j.bytes {
      return Err(format!("frame {index} is {} bytes, the render wants {}", body.len(), j.bytes));
    }
    (j.tx.clone().ok_or("the render is closed")?, j.error.clone())
  };
  if let Some(e) = error.lock().unwrap().clone() {
    return Err(e);
  }
  /* ponytail: one copy of the frame out of the IPC body (about 3 ms at 2160 by 2700), a custom uri scheme would own it */
  let frame = body.clone();
  tauri::async_runtime::spawn_blocking(move || tx.send((index, frame)))
    .await
    .map_err(|e| e.to_string())?
    .map_err(|_| error.lock().unwrap().clone().unwrap_or("the render's writer stopped".into()))
}

/* measures the IPC alone: takes a raw body and answers its length */
#[tauri::command]
pub fn sink_null(request: Request<'_>) -> usize {
  match request.body() {
    InvokeBody::Raw(b) => b.len(),
    _ => 0,
  }
}

fn finish(mut j: Job, kill: bool) -> Result<Done, String> {
  drop(j.tx.take());
  if kill {
    if let Some(c) = &j.child {
      let _ = c.lock().unwrap().kill();
    }
  }
  for t in j.threads.drain(..) {
    let _ = t.join();
  }
  if let Some(c) = &j.child {
    let status = c.lock().unwrap().wait().map_err(|e| e.to_string())?;
    if !status.success() && !kill {
      fail(&j.error, format!("ffmpeg ended with {status}"));
    }
  }
  if !kill {
    if let Some(e) = j.error.lock().unwrap().clone() {
      return Err(e);
    }
  }
  Ok(Done { frames: j.written.load(Ordering::SeqCst), path: j.path.display().to_string(), seconds: j.started.elapsed().as_secs_f64() })
}

/* waits for every frame to be written (and ffmpeg to finish the file), then answers what was written */
#[tauri::command]
pub async fn sink_close(job: u32, sinks: State<'_, Sinks>) -> Result<Done, String> {
  let j = sinks.jobs.lock().unwrap().remove(&job).ok_or(format!("no open render {job}"))?;
  tauri::async_runtime::spawn_blocking(move || finish(j, false)).await.map_err(|e| e.to_string())?
}

/* stops at once: queued frames are dropped and ffmpeg is killed; what was already written stays on disk */
#[tauri::command]
pub async fn sink_abort(job: u32, sinks: State<'_, Sinks>) -> Result<Done, String> {
  let j = sinks.jobs.lock().unwrap().remove(&job).ok_or(format!("no open render {job}"))?;
  tauri::async_runtime::spawn_blocking(move || finish(j, true)).await.map_err(|e| e.to_string())?
}

/* the Dock icon's progress bar: a fraction 0 to 1, or null to take it away */
#[tauri::command]
pub fn dock_progress(window: tauri::WebviewWindow, value: Option<f64>) -> Result<(), String> {
  use tauri::window::{ProgressBarState, ProgressBarStatus};
  let state = match value {
    Some(v) => ProgressBarState { status: Some(ProgressBarStatus::Normal), progress: Some((v.clamp(0.0, 1.0) * 100.0).round() as u64) },
    None => ProgressBarState { status: Some(ProgressBarStatus::None), progress: None },
  };
  window.set_progress_bar(state).map_err(|e| e.to_string())
}
