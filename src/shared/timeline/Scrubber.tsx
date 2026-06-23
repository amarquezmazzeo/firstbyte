import type { Phase, TimelineAction } from "./types";
import { flattenSteps } from "./types";
import "./Scrubber.css";

interface ScrubberProps<T> {
  phases: Phase<T>[];
  currentSeq: number;
  playing: boolean;
  dispatch: (action: TimelineAction) => void;
}

export function Scrubber<T>({ phases, currentSeq, playing, dispatch }: ScrubberProps<T>) {
  const steps = flattenSteps(phases);
  const lastSeq = steps.length - 1;

  return (
    <div className="scrubber">
      <div className="scrubber-controls">
        <button onClick={() => dispatch({ type: "RESET" })} aria-label="Restart">
          ⏮
        </button>
        <button onClick={() => dispatch({ type: "PREV" })} aria-label="Previous step">
          ◀
        </button>
        <button
          onClick={() => dispatch({ type: playing ? "PAUSE" : "PLAY" })}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? "⏸" : "▶"}
        </button>
        <button onClick={() => dispatch({ type: "NEXT" })} aria-label="Next step">
          ▶|
        </button>
      </div>

      <input
        className="scrubber-slider"
        type="range"
        min={0}
        max={lastSeq}
        value={currentSeq}
        onChange={(e) => dispatch({ type: "SET_SEQ", seq: Number(e.target.value) })}
      />

      <div className="scrubber-phases">
        {phases.map((phase) => {
          const start = phases
            .slice(0, phases.indexOf(phase))
            .reduce((acc, p) => acc + p.steps.length, 0);
          const end = start + phase.steps.length - 1;
          const active = currentSeq >= start && currentSeq <= end;
          return (
            <button
              key={phase.id}
              className={`scrubber-phase ${active ? "active" : ""}`}
              onClick={() => dispatch({ type: "SET_SEQ", seq: start })}
              style={{ flexGrow: phase.steps.length }}
            >
              {phase.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
