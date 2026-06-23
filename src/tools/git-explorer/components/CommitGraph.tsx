import { motion } from "framer-motion";
import { layoutGraph } from "../../../shared/graph/layout";
import { GraphView } from "../../../shared/graph/GraphView";
import type { GraphState } from "../types";
import "./CommitGraph.css";

const NODE_WIDTH = 36;
const NODE_HEIGHT = 36;

interface CommitGraphProps {
  graphState: GraphState;
}

export function CommitGraph({ graphState }: CommitGraphProps) {
  const { nodes, branches } = graphState;

  const layout = layoutGraph(
    nodes.map((c) => ({ id: c.sha, width: NODE_WIDTH, height: NODE_HEIGHT })),
    nodes.flatMap((c) => c.parents.map((parent) => ({ source: parent, target: c.sha })))
  );

  const branchesByHead = new Map<string, string[]>();
  for (const branch of branches) {
    const existing = branchesByHead.get(branch.headSha) ?? [];
    existing.push(branch.name);
    branchesByHead.set(branch.headSha, existing);
  }

  const commitBySha = new Map(nodes.map((c) => [c.sha, c]));

  return (
    <div className="commit-graph">
      <GraphView
        layout={layout}
        renderNode={(nodeId, x, y) => {
          const commit = commitBySha.get(nodeId);
          const labels = branchesByHead.get(nodeId);
          return (
            <motion.g
              key={nodeId}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <circle cx={x} cy={y} r={NODE_WIDTH / 2} className="commit-node" />
              <text x={x} y={y + 4} textAnchor="middle" className="commit-node-label">
                {nodeId.slice(0, 4)}
              </text>
              {labels && labels.length > 0 && (
                <text x={x} y={y - NODE_WIDTH / 2 - 6} textAnchor="middle" className="branch-label">
                  {labels.join(", ")}
                </text>
              )}
              {commit && (
                <title>{commit.message}</title>
              )}
            </motion.g>
          );
        }}
      />
    </div>
  );
}
