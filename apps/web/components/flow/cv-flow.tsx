"use client";

import {
  Background,
  Controls,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useMemo } from "react";

const POSITIONS = [
  { x: 0, y: 80 },
  { x: 240, y: 0 },
  { x: 240, y: 160 },
  { x: 500, y: 0 },
  { x: 500, y: 160 },
  { x: 760, y: 80 },
  { x: 1000, y: 80 },
];

export function CvFlow({
  sections,
  theme,
  selectedId = null,
  onSelect,
}: {
  sections: string[];
  theme: "dark" | "light";
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
}) {
  const initialNodes = useMemo<Node[]>(
    () =>
      sections.map((label, i) => ({
        id: String(i),
        position: POSITIONS[i] ?? { x: i * 220, y: 80 },
        data: { label },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        type:
          i === 0 ? "input" : i === sections.length - 1 ? "output" : "default",
      })),
    [sections],
  );
  const initialEdges = useMemo<Edge[]>(
    () =>
      [
        ["0", "1"],
        ["0", "2"],
        ["1", "3"],
        ["2", "4"],
        ["3", "5"],
        ["4", "5"],
        ["5", "6"],
      ].map(([source, target]) => ({
        id: `${source}-${target}`,
        source,
        target,
        animated: true,
      })),
    [],
  );

  const [rawNodes, , onNodesChange] = useNodesState(initialNodes);
  const nodes = useMemo(
    () => rawNodes.map((n) => ({ ...n, selected: n.id === selectedId })),
    [rawNodes, selectedId],
  );
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={(_, node) => onSelect?.(node.id)}
      onPaneClick={() => onSelect?.(null)}
      forceColorMode={theme}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      proOptions={{ hideAttribution: true }}
    >
      <Background gap={20} />
      <Controls showInteractive={false} />
      {/* <MiniMap pannable zoomable /> */}
    </ReactFlow>
  );
}
