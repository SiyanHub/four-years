import { AssetManifest, layer } from './AssetManifest';
import { campusSky, gate, marginPines, letter } from '../ink/Scenery';
import { dormWindow, desk, plugArt, mouseArt, booksArt, flyerArt } from '../ink/RoomArt';
import { T } from '../story/theme';
import { gamingDesk, library, workshop, storm } from '../ink/TrackArt';
import { shaftBase } from '../ink/ShaftPerspective';
import { addEndingArt } from '../ink/EndingIllustrations';
import { graduationGate } from '../scenes/FinaleGraduationScene';
export function createManifest() {
  const m = new AssetManifest();
  m.define('prologue', [
    layer('prologue/bg_campus_sky', 'far-bg', campusSky),
    layer('prologue/mid_welcome_gate', 'mid', gate),
    layer('prologue/hero_admission_letter', 'hero', (b) => letter(b, 402, 562, 0.85)),
    layer('prologue/trees', 'fg-silhouette', marginPines),
    layer(
      'prologue/mist',
      'fx-mask',
      (b) => b.dry(570, 493, 1220, 482, 21, 'rgba(241,240,230,.48)', 24, 32),
      { blendMode: 'screen' },
    ),
  ]);
  m.define('dorm', [
    layer('year1/bg_dorm_night', 'far-bg', dormWindow),
    layer('year1/desk', 'mid', desk),
    layer('year1/desktop', 'hero', (b) => b.dry(400, 611, 805, 593, 7, 'rgba(237,234,220,.5)', 9)),
    layer('year1/bedpost', 'fg-silhouette', (b) =>
      b.dry(1301, 124, 1334, 558, 12, 'rgba(60,65,58,.38)', 10),
    ),
    layer('year1/light', 'fx-mask', (b) =>
      b.dry(525, 499, 872, 485, 4, 'rgba(241,239,225,.38)', 14),
    ),
  ]);
  m.define('moving-props', [
    layer('year1/prop_mouse', 'hero', mouseArt),
    layer('year1/prop_books', 'hero', booksArt),
    layer('year1/prop_flyer', 'hero', flyerArt),
  ]);
  for (const [k, id, draw] of [
    ['GAMING', 'bg_gaming_desk', gamingDesk],
    ['ACADEMIC', 'bg_library_spiral', library],
    ['STARTUP', 'bg_cowork_corner', workshop],
  ] as const) {
    m.define('year2-' + k, [
      layer('year2/wash_' + k, 'far-bg', (b) =>
        b.dry(224, 499, 1193, 476, 70, 'rgba(112,115,104,.12)', 22),
      ),
      layer('year2/' + id, 'mid', draw),
      layer('year2/worktop_' + k, 'hero', (b) =>
        b.dry(480, 630, 1032, 601, 11, 'rgba(87,93,82,.21)', 5),
      ),
      layer('year2/edges_' + k, 'fg-silhouette', (b) =>
        b.dry(176, 646, 339, 651, 16, 'rgba(72,76,67,.27)', 27),
      ),
      layer('year2/glaze_' + k, 'fx-mask', (b) =>
        b.dry(880, 554, 1087, 527, 5, 'rgba(243,240,232,.22)', 7),
      ),
    ]);
  }
  for (const [k, draw] of [
    ['GAMING', gamingDesk],
    ['ACADEMIC', library],
    ['STARTUP', workshop],
    [
      'AWAKENED',
      (b: import('../ink/InkBrush').InkBrush) => {
        b.dry(298, 601, 1025, 241, 112, '#b5b8aa', 5, 67);
        b.dry(360, 578, 1078, 211, 26, T.red, 8, 22);
        b.dry(500, 526, 1118, 212, 11, T.amber, 8, 12);
      },
    ],
  ] as const) {
    m.define('year3-' + k, [
      layer('year3/bg_storm_paper', 'far-bg', storm),
      layer('year3/stage_' + k, 'mid', draw),
      layer('year3/ground_' + k, 'hero', (b) =>
        b.dry(250, 640, 1090, 620, 12, 'rgba(65,72,62,.25)', 6),
      ),
      layer('year3/sill_' + k, 'fg-silhouette', (b) =>
        b.dry(176, 672, 390, 644, 9, 'rgba(65,72,62,.26)', 4),
      ),
      layer('year3/weather_' + k, 'fx-mask', (b) =>
        b.dry(865, 321, 1188, 212, 6, 'rgba(241,240,230,.39)', 22),
      ),
    ]);
  }
  m.define('shaft', [
    layer('year4/city', 'far-bg', storm),
    layer('year4/mid_grad_shaft', 'mid', shaftBase),
    layer('year4/landing', 'hero', (b) => b.dry(368, 628, 919, 592, 9, 'rgba(83,88,77,.22)', 6)),
    layer('year4/window', 'fg-silhouette', (b) => {
      b.dry(117, 170, 115, 632, 13, '#646b60', 23);
      b.dry(1304, 159, 1310, 640, 12, '#71766b', 52);
    }),
    layer('year4/glass', 'fx-mask', (b) =>
      b.dry(1060, 242, 1122, 193, 7, 'rgba(242,240,229,.45)', 15),
    ),
  ]);
  m.define('plug-asset', [layer('year2/awakening_plug', 'hero', plugArt)]);
  m.define('graduation', [
    layer('finale/horizon', 'far-bg', (b) =>
      b.dry(183, 541, 1260, 485, 34, 'rgba(119,124,109,.18)', 4, 27),
    ),
    layer('finale/stone', 'mid', (b) =>
      b.dry(487, 613, 1277, 576, 29, 'rgba(97,104,91,.24)', 3, 28),
    ),
    layer('finale/graduation_gate', 'hero', graduationGate),
    layer('finale/steps', 'fg-silhouette', (b) =>
      b.dry(522, 653, 1238, 613, 8, 'rgba(83,91,78,.26)', 7),
    ),
    layer('finale/shine', 'fx-mask', (b) =>
      b.dry(893, 572, 982, 649, 11, 'rgba(238,235,217,.52)', 3),
    ),
  ]);
  addEndingArt(m);
  return m;
}
