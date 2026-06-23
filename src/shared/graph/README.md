# Graph layout

Thin wrapper around `dagre` for layered DAG layout, shared by the git explorer
tool and any future tool that needs to render a directed acyclic graph.

`layout.ts` turns a generic `{nodes, edges}` shape into positioned coordinates.
`GraphView.tsx` renders the result as SVG, leaving node rendering to the caller
via `renderNode` so this package stays tool-agnostic.
