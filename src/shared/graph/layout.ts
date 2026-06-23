import dagre from "dagre";
import type { GraphEdge, GraphLayout, GraphNode } from "./types";

export type RankDirection = "TB" | "LR";

export function layoutGraph(
  nodes: GraphNode[],
  edges: GraphEdge[],
  rankdir: RankDirection = "LR"
): GraphLayout {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir, nodesep: 30, ranksep: 60 });
  g.setDefaultEdgeLabel(() => ({}));

  for (const node of nodes) {
    g.setNode(node.id, { width: node.width, height: node.height });
  }
  for (const edge of edges) {
    g.setEdge(edge.source, edge.target);
  }

  dagre.layout(g);

  const positionedNodes = nodes.map((node) => {
    const laidOut = g.node(node.id);
    return { ...node, x: laidOut.x, y: laidOut.y };
  });

  const positionedEdges = edges.map((edge) => {
    const laidOut = g.edge(edge.source, edge.target);
    return { ...edge, points: laidOut.points };
  });

  const graphInfo = g.graph();
  return {
    nodes: positionedNodes,
    edges: positionedEdges,
    width: graphInfo?.width ?? 0,
    height: graphInfo?.height ?? 0,
  };
}
