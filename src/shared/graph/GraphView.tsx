import type { ReactNode } from "react";
import type { GraphLayout } from "./types";
import "./GraphView.css";

interface GraphViewProps {
  layout: GraphLayout;
  renderNode: (nodeId: string, x: number, y: number) => ReactNode;
}

export function GraphView({ layout, renderNode }: GraphViewProps) {
  return (
    <svg
      className="graph-view"
      viewBox={`0 0 ${Math.max(layout.width, 1)} ${Math.max(layout.height, 1)}`}
      width="100%"
    >
      <g className="graph-view-edges">
        {layout.edges.map((edge) => (
          <polyline
            key={`${edge.source}->${edge.target}`}
            className="graph-view-edge"
            points={edge.points.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
          />
        ))}
      </g>
      <g className="graph-view-nodes">
        {layout.nodes.map((node) => renderNode(node.id, node.x, node.y))}
      </g>
    </svg>
  );
}
