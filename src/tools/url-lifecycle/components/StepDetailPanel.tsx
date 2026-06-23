import type { Step } from "../../../shared/timeline/types";
import type { PacketState } from "../types";
import "./StepDetailPanel.css";

interface StepDetailPanelProps {
  step: Step<PacketState> | undefined;
  stepIndex: number;
  totalSteps: number;
}

export function StepDetailPanel({ step, stepIndex, totalSteps }: StepDetailPanelProps) {
  if (!step) return null;

  return (
    <div className="detail-panel">
      <div className="detail-panel-header">
        <span className="detail-panel-layer">{step.layer}</span>
        <span className="detail-panel-count">
          step {stepIndex + 1} / {totalSteps}
        </span>
      </div>
      <h3 className="detail-panel-label">{step.label}</h3>
      <p className="detail-panel-text">{step.detail}</p>
      <div className="detail-panel-rtt">
        ~{step.durationMs}ms <span className="detail-panel-illustrative">(illustrative, not measured)</span>
      </div>
    </div>
  );
}
