export type ActId = 0 | 1 | 2 | 3 | 4 | 5;
export type TrackId = 'UNDECIDED' | 'GAMING' | 'ACADEMIC' | 'STARTUP' | 'AWAKENED';
export type Promise18Id = 'EASY_COLLEGE' | 'NOT_ORDINARY' | 'REPAY_PARENTS';
export type EndingId =
  'E01' | 'E02' | 'E03' | 'E04' | 'E05' | 'E06' | 'E07' | 'E08' | 'E09' | 'E10' | 'E11' | 'E12';
export type OpportunityId =
  | 'OPP_01'
  | 'OPP_02'
  | 'OPP_03'
  | 'OPP_04'
  | 'OPP_05'
  | 'OPP_06'
  | 'OPP_07'
  | 'OPP_08'
  | 'OPP_09'
  | 'OPP_10'
  | 'OPP_11'
  | 'OPP_12';
export type TransitionType =
  'fade-black' | 'white-bloom' | 'ink-flood' | 'crimson-slash' | 'door-open';
export interface LifeStats {
  academic: number;
  grit: number;
  spark: number;
  connection: number;
  fatigue: number;
}
export interface TimelineEvent {
  act: ActId;
  label: string;
  kind: 'track' | 'awakening' | 'opportunity_caught' | 'opportunity_missed' | 'climax' | 'ending';
  altitude: number;
}
export interface GameState {
  currentAct: ActId;
  initialTrack: TrackId;
  currentTrack: TrackId;
  awakenedAtAct: ActId | null;
  stats: LifeStats;
  caughtOpportunities: OpportunityId[];
  missedOpportunities: OpportunityId[];
  flags: Record<string, boolean>;
  timeline: TimelineEvent[];
  promise18: Promise18Id;
  knivesExperienced: string[];
  counters: {
    popupsClosed: number;
    cardsShattered: number;
    awakeningStruggles: number;
    fogWipedAvgPct: number;
  };
  resolvedEnding: EndingId | null;
  scrollSerial: string;
}
export interface YearSnapshot {
  act: ActId;
  savedAtTimestamp: number;
  stateCopy: GameState;
}
export interface SaveData {
  unlockedEndings: EndingId[];
  discoveredOpportunities: OpportunityId[];
  awakenedEver: boolean;
  muted: boolean;
}
export type Point = [number, number];
export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
export function newState(): GameState {
  const serial = new Uint32Array(1);
  crypto.getRandomValues(serial);
  return {
    currentAct: 0,
    initialTrack: 'UNDECIDED',
    currentTrack: 'UNDECIDED',
    awakenedAtAct: null,
    stats: { academic: 30, grit: 35, spark: 20, connection: 20, fatigue: 15 },
    caughtOpportunities: [],
    missedOpportunities: [],
    flags: {},
    timeline: [],
    promise18: 'EASY_COLLEGE',
    knivesExperienced: [],
    counters: { popupsClosed: 0, cardsShattered: 0, awakeningStruggles: 0, fogWipedAvgPct: 0 },
    resolvedEnding: null,
    scrollSerial:
      'NO.' + new Date().getFullYear() + '-' + serial[0].toString(36).slice(-5).toUpperCase(),
  };
}
export function changeStats(s: GameState, d: Partial<LifeStats>) {
  for (const k of Object.keys(d) as (keyof LifeStats)[])
    s.stats[k] = clamp(s.stats[k] + (d[k] ?? 0), 0, 100);
}
export function remember(
  s: GameState,
  label: string,
  kind: TimelineEvent['kind'],
  altitude: number,
) {
  s.timeline.push({ act: s.currentAct, label, kind, altitude });
}
export function knife(s: GameState, id: string) {
  if (!s.knivesExperienced.includes(id)) s.knivesExperienced.push(id);
}
