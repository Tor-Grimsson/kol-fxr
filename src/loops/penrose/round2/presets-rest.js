// The rest of the round 2 sims from kol-lofi-ani (plan 119). Each file says its own category (`sub`) and the knobs its
// step reads as it runs (`live`); here they become loops and presets.

import { protoLoop } from '../host.js'
import { r2_ca_03_asymptotic_lenia } from './ca-03-asymptotic-lenia.js'
import { r2_ca_04_flow_lenia } from './ca-04-flow-lenia.js'
import { r2_ca_05_glaberish } from './ca-05-glaberish.js'
import { r2_lsys_02_oracle } from './lsys-02-oracle.js'
import { r2_lsys_03_stochastic } from './lsys-03-stochastic.js'
import { r2_lsys_05_signal } from './lsys-05-signal.js'
import { r2_nca_02_noisenca } from './nca-02-noisenca.js'
import { r2_nca_04_steerable } from './nca-04-steerable.js'
import { r2_nca_05_isotropic } from './nca-05-isotropic.js'
import { r2_rd_02_oregonator } from './rd-02-oregonator.js'
import { r2_rd_03_le } from './rd-03-lengyel-epstein.js'
import { r2_rd_05_aniso } from './rd-05-aniso-schnakenberg.js'
import { r2_soc_02_identity } from './soc-02-identity.js'
import { r2_soc_04_ofc } from './soc-04-ofc.js'
import { r2_soc_05_manna } from './soc-05-manna.js'
import { r2_attr_01_rossler } from './attr-01-rossler.js'
import { r2_attr_03_standard_map } from './attr-03-standard-map.js'
import { r2_attr_05_sprott_linz } from './attr-05-sprott-linz.js'
import { r2_fluid_01_lbm } from './fluid-01-lbm.js'
import { r2_fluid_02_vortex } from './fluid-02-vortex.js'
import { r2_fluid_04_swe } from './fluid-04-swe.js'
import { r2_nbody_02_tde } from './nbody-02-tde.js'
import { r2_nbody_03_jeans } from './nbody-03-jeans.js'
import { r2_nbody_04_roche } from './nbody-04-roche.js'
import { r2_phys_01_peristaltic } from './phys-01-peristaltic.js'
import { r2_phys_04_dlahybrid } from './phys-04-dlahybrid.js'
import { r2_phys_05_memory } from './phys-05-memory.js'
import { r2_wave_01_cgle } from './wave-01-cgle.js'
import { r2_wave_03_fitzhugh_nagumo } from './wave-03-fitzhugh-nagumo.js'
import { r2_wave_05_fdtd_ripple } from './wave-05-fdtd-ripple.js'
import { r2_curve_02_willmore } from './curve-02-willmore.js'
import { r2_curve_04_tangent_angle } from './curve-04-tangent-angle.js'
import { r2_curve_05_vortex_sheet } from './curve-05-vortex-sheet.js'
import { r2_geom_01_power } from './geom-01-power.js'
import { r2_geom_04_dualgrowth } from './geom-04-dualgrowth.js'
import { r2_geom_05_cvt_density } from './geom-05-cvt-density.js'
import { r2_hyp_01_pqr_tiling } from './hyp-01-pqr-tiling.js'
import { r2_hyp_02_schottky } from './hyp-02-schottky.js'
import { r2_hyp_04_ford } from './hyp-04-ford.js'
import { r2_tile_01_truchet } from './tile-01-truchet.js'
import { r2_tile_03_quasiwave } from './tile-03-quasiwave.js'
import { r2_tile_04_kolam } from './tile-04-kolam.js'
import { r2_topo_01_torusknot } from './topo-01-torusknot.js'
import { r2_topo_04_toruslink } from './topo-04-toruslink.js'
import { r2_topo_05_dehntwist } from './topo-05-dehntwist.js'
import { r2_act_02_nematics } from './act-02-nematics.js'
import { r2_act_04_chiral } from './act-04-chiral.js'
import { r2_act_05_runtumble } from './act-05-runtumble.js'
import { r2_frac_03_orbit_trap } from './frac-03-orbit-trap.js'
import { r2_frac_04_kifs } from './frac-04-kifs.js'
import { r2_frac_05_bifurcation } from './frac-05-bifurcation.js'
import { r2_net_02_ws } from './net-02-watts-strogatz.js'
import { r2_net_03_er } from './net-03-er-giant.js'
import { r2_net_05_explperc } from './net-05-explosive-perc.js'
import { r2_net_06_node_graph } from './net-06-node-graph.js'
import { r2_spec_02_lissajous_knot } from './spec-02-lissajous-knot.js'
import { r2_spec_03_bessel_drumhead } from './spec-03-bessel-drumhead.js'
import { r2_spec_05_detuned_lissajous } from './spec-05-detuned-lissajous.js'
import { r2_stoch_02_invperc } from './stoch-02-invperc.js'
import { r2_stoch_03_gff } from './stoch-03-gff.js'
import { r2_stoch_05_fpp } from './stoch-05-fpp.js'

const PROTOS = [
  /* Reaction & Life */
  r2_ca_03_asymptotic_lenia,
  r2_ca_04_flow_lenia,
  r2_ca_05_glaberish,
  r2_lsys_02_oracle,
  r2_lsys_03_stochastic,
  r2_lsys_05_signal,
  r2_nca_02_noisenca,
  r2_nca_04_steerable,
  r2_nca_05_isotropic,
  r2_rd_02_oregonator,
  r2_rd_03_le,
  r2_rd_05_aniso,
  r2_soc_02_identity,
  r2_soc_04_ofc,
  r2_soc_05_manna,
  /* Flow & Dynamics */
  r2_attr_01_rossler,
  r2_attr_03_standard_map,
  r2_attr_05_sprott_linz,
  r2_fluid_01_lbm,
  r2_fluid_02_vortex,
  r2_fluid_04_swe,
  r2_nbody_02_tde,
  r2_nbody_03_jeans,
  r2_nbody_04_roche,
  r2_phys_01_peristaltic,
  r2_phys_04_dlahybrid,
  r2_phys_05_memory,
  r2_wave_01_cgle,
  r2_wave_03_fitzhugh_nagumo,
  r2_wave_05_fdtd_ripple,
  /* Form & Geometry */
  r2_curve_02_willmore,
  r2_curve_04_tangent_angle,
  r2_curve_05_vortex_sheet,
  r2_geom_01_power,
  r2_geom_04_dualgrowth,
  r2_geom_05_cvt_density,
  r2_hyp_01_pqr_tiling,
  r2_hyp_02_schottky,
  r2_hyp_04_ford,
  r2_tile_01_truchet,
  r2_tile_03_quasiwave,
  r2_tile_04_kolam,
  r2_topo_01_torusknot,
  r2_topo_04_toruslink,
  r2_topo_05_dehntwist,
  /* Pattern & Signal */
  r2_act_02_nematics,
  r2_act_04_chiral,
  r2_act_05_runtumble,
  r2_frac_03_orbit_trap,
  r2_frac_04_kifs,
  r2_frac_05_bifurcation,
  r2_net_02_ws,
  r2_net_03_er,
  r2_net_05_explperc,
  r2_net_06_node_graph,
  r2_spec_02_lissajous_knot,
  r2_spec_03_bessel_drumhead,
  r2_spec_05_detuned_lissajous,
  r2_stoch_02_invperc,
  r2_stoch_03_gff,
  r2_stoch_05_fpp,
]

/* OUT OF THE PICKERS (plan 120 6.3, 1.3). The first four he turned off (2026-12-30: "if I toggled of 4 then its 4"); the
 * three torus pieces are real shapes in 3D scene now (presets scene-rope, scene-link, scene-dehn). Their code, loops and
 * ids stay, so a saved file or an address that names one opens and draws as it did. A piece listed here is in
 * REST_RETIRED, marked `retired`, and in no list a picker or the dev list reads; registry.js still resolves it by id. */
const RETIRED = new Set([
  'r2-phys-01-peristaltic', 'r2-phys-04-dlahybrid', 'r2-geom-04-dualgrowth', 'r2-act-05-runtumble',
  'r2-topo-01-torusknot', 'r2-topo-04-toruslink', 'r2-topo-05-dehntwist',
])
/* THE SPEED A PIECE STARTS AT (plan 120 3.1), where 1 is not it: Sprott-Linz drew so fast it read as a glitch */
const SPEED = { 'r2-attr-05-sprott-linz': 0.5 }

export const REST_LOOPS = PROTOS.map((proto) => protoLoop(proto, { live: proto.live, speed: SPEED[proto.id] }))

const preset = (proto) => ({ id: `pen-${proto.id}`, label: proto.name, loop: `penrose-${proto.id}`, sub: proto.sub, params: {} })
export const REST_PRESETS = PROTOS.filter((proto) => !RETIRED.has(proto.id)).map(preset)
export const REST_RETIRED = PROTOS.filter((proto) => RETIRED.has(proto.id)).map((proto) => ({ ...preset(proto), retired: true }))
