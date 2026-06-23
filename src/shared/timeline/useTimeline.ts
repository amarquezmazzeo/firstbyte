import { useEffect, useReducer } from "react";
import { timelineReducer } from "./reducer";
import { flattenSteps, type Phase, type TimelineState } from "./types";

export function useTimeline<T>(phases: Phase<T>[]) {
  const [state, dispatch] = useReducer(timelineReducer<T>, {
    phases,
    currentSeq: 0,
    playing: false,
  } satisfies TimelineState<T>);

  const steps = flattenSteps(state.phases);
  const currentStep = steps[state.currentSeq];

  useEffect(() => {
    if (!state.playing || !currentStep) return;
    const id = window.setTimeout(() => {
      dispatch({ type: "NEXT" });
    }, currentStep.durationMs);
    return () => window.clearTimeout(id);
  }, [state.playing, state.currentSeq, currentStep]);

  return {
    state,
    steps,
    currentStep,
    dispatch,
  };
}
