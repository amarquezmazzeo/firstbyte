import { flattenSteps, type TimelineAction, type TimelineState } from "./types";

export function timelineReducer<T>(
  state: TimelineState<T>,
  action: TimelineAction
): TimelineState<T> {
  const lastSeq = flattenSteps(state.phases).length - 1;

  switch (action.type) {
    case "SET_SEQ":
      return {
        ...state,
        currentSeq: clamp(action.seq, 0, lastSeq),
      };
    case "NEXT": {
      const next = state.currentSeq + 1;
      if (next > lastSeq) return { ...state, playing: false };
      return { ...state, currentSeq: next };
    }
    case "PREV":
      return { ...state, currentSeq: clamp(state.currentSeq - 1, 0, lastSeq) };
    case "PLAY":
      return { ...state, playing: state.currentSeq < lastSeq };
    case "PAUSE":
      return { ...state, playing: false };
    case "RESET":
      return { ...state, currentSeq: 0, playing: false };
    default:
      return state;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
