// Generic DAG shape for layered layout, shared across any tool that needs to
// render a directed acyclic graph (e.g. a commit graph).

export interface GraphNode {
  id: string;
  width: number;
  height: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface PositionedNode extends GraphNode {
  x: number;
  y: number;
}

export interface PositionedEdge extends GraphEdge {
  /** Waypoints from source to target, in order, as laid out by dagre. */
  points: { x: number; y: number }[];
}

export interface GraphLayout {
  nodes: PositionedNode[];
  edges: PositionedEdge[];
  width: number;
  height: number;
}
