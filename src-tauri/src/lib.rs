/* THE SELF-REPORT (plan 75 2.1): launched with FXR_SELFTEST=<file.json>, the window gets ../selftest.js as an
   initialization script (it runs before the page on every load, so it sees boot errors) and the page writes its
   result to that file through `selftest_write`. Without the variable neither exists, so the shipped app is the web app
   in a window and nothing else. */
mod sink;

const SELFTEST: &str = include_str!("../selftest.js");
/* the sink test (FXR_SELFTEST_SINK=<json of the runs>) imports the page's own nativeSink.js from this copy of its text */
const NATIVE_SINK: &str = include_str!("../../src/editor/shell/export/nativeSink.js");

#[tauri::command]
fn selftest_write(json: String) -> Result<String, String> {
  let path = std::env::var("FXR_SELFTEST").map_err(|_| "FXR_SELFTEST is not set".to_string())?;
  std::fs::write(&path, json).map_err(|e| e.to_string())?;
  Ok(path)
}

/* the sink test minimises and restores its own window; refused outside a self-report */
#[tauri::command]
fn selftest_window(window: tauri::WebviewWindow, minimized: bool) -> Result<bool, String> {
  std::env::var("FXR_SELFTEST").map_err(|_| "FXR_SELFTEST is not set".to_string())?;
  if minimized { window.minimize() } else { window.unminimize() }.map_err(|e| e.to_string())?;
  window.is_minimized().map_err(|e| e.to_string())
}

/* the Export window's Show in Finder (plan 75 2.2): a Finder window with the written file or folder selected */
#[tauri::command]
fn show_in_finder(path: String) -> Result<(), String> {
  std::process::Command::new("open").arg("-R").arg(&path).spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .manage(sink::Sinks::default())
    .invoke_handler(tauri::generate_handler![
      selftest_write,
      selftest_window,
      show_in_finder,
      sink::sink_pick_folder,
      sink::sink_ffmpeg,
      sink::sink_open,
      sink::sink_write,
      sink::sink_null,
      sink::sink_close,
      sink::sink_abort,
      sink::dock_progress
    ])
    .setup(|app| {
      let mut window = tauri::WebviewWindowBuilder::from_config(app.handle(), &app.config().app.windows[0])?;
      if std::env::var_os("FXR_SELFTEST").is_some() {
        if let Ok(runs) = std::env::var("FXR_SELFTEST_SINK") {
          let src = serde_json::to_string(NATIVE_SINK).unwrap();
          window = window.initialization_script(&format!("window.__FXR_SELFTEST_SINK = {runs}; window.__FXR_NATIVE_SINK_SRC = {src};"));
        }
        /* the render test (plan 75 2.2, 2.3): FXR_SELFTEST_RENDER=<a JSON file: the file to open and the renders to run> */
        if let Ok(path) = std::env::var("FXR_SELFTEST_RENDER") {
          let cfg = std::fs::read_to_string(&path).map_err(|e| format!("{path}: {e}"))?;
          window = window.initialization_script(&format!("window.__FXR_SELFTEST_RENDER = {cfg};"));
        }
        window = window.initialization_script(SELFTEST);
      }
      window.build()?;
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running FXR");
}
