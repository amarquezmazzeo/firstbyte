// Generic step-replay model shared across tools (URL lifecycle, git explorer, ...).
// A Phase groups Steps; packetState accumulates whatever per-tool payload makes
// sense at each step (e.g. encapsulation layers, graph node states, etc).

export interface Step<TPacketState = unknown> {
  id: string;
  seq: number;
  label: string;
  detail: string;
  layer: string;
  packetState: TPacketState;
  /** Illustrative only — not a real measurement. Render with that caveat. */
  durationMs: number;
}

export interface Phase<TPacketState = unknown> {
  id: string;
  name: string;
  steps: Step<TPacketState>[];
}

export interface TimelineState<TPacketState = unknown> {
  phases: Phase<TPacketState>[];
  /** Flat index into the concatenation of all phases' steps. */
  currentSeq: number;
  playing: boolean;
}

export type TimelineAction =
  | { type: "SET_SEQ"; seq: number }
  | { type: "NEXT" }
  | { type: "PREV" }
  | { type: "PLAY" }
  | { type: "PAUSE" }
  | { type: "RESET" };

export function flattenSteps<T>(phases: Phase<T>[]): Step<T>[] {
  return phases.flatMap((phase) => phase.steps);
}
