"use client";

import {
  Background,
  Controls,
  Handle,
  useReactFlow,
  Position,
  ReactFlow,
  type NodeProps,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useEffect, useMemo, useState } from "react";

import { SECTION_STYLE } from "@/components/dashboard/section-style";
import { CvPreview } from "@/components/dashboard/cv-preview";
import {
  SECTION_FIELDS,
  SECTION_KEYS,
  type CvData,
} from "@/components/dashboard/cv-data";

type ResultData = { vertical?: boolean; label: string; cv: CvData; template: number; templateName: string };

/** Final node: the finished CV rendered live in the chosen template. */
function ResultNode({ data, selected }: NodeProps<Node<ResultData>>) {
  return (
    <div
      className={`w-[240px] rounded-md border bg-background p-2 shadow-xl transition-shadow ${selected ? "border-brand ring-2 ring-brand/40" : "border-border"}`}
    >
      <Handle type="target" position={data.vertical ? Position.Top : Position.Left} />
      <div className="mb-2 flex items-center justify-between gap-2 px-1 text-xs">
        <span className="font-semibold text-foreground">{data.label}</span>
        <span className="truncate rounded-md bg-elevated px-2 py-0.5 text-[10px] text-muted-foreground">
          {data.templateName}
        </span>
      </div>
      <CvPreview cv={data.cv} template={data.template} />
    </div>
  );
}

type SectionData = { vertical?: boolean; label: string; cv: CvData; index: number };

/** Section card: colored icon, title, one-line content preview and a fill bar. */
function SectionNode({ data, selected }: NodeProps<Node<SectionData>>) {
  const key = SECTION_KEYS[data.index];
  const style = SECTION_STYLE[key];
  const Icon = style.icon;
  const fields = SECTION_FIELDS[key];
  const values = fields.map((f) => data.cv[f].trim());
  const filled = values.filter(Boolean).length;
  const preview = values.find(Boolean) ?? "";
  const pct = fields.length ? (filled / fields.length) * 100 : 0;
  return (
    <div
      className={`w-[200px] overflow-hidden rounded-md border bg-background shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg ${selected ? "border-brand ring-2 ring-brand/40" : "border-border"}`}
    >
      <Handle type="target" position={data.vertical ? Position.Top : Position.Left} />
      <Handle type="source" position={data.vertical ? Position.Bottom : Position.Right} />
      <div className="flex items-center gap-3 p-3">
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-md ${style.tile}`}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{data.label}</p>
          <p className="truncate text-xs text-muted-foreground">
            {preview || "—"}
          </p>
        </div>
        <span className="text-[10px] font-medium tabular-nums text-muted-foreground">
          {filled}/{fields.length}
        </span>
      </div>
      <div className="h-1 bg-elevated">
        <div
          className={`h-full transition-all duration-500 ${style.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

const nodeTypes = { result: ResultNode, section: SectionNode };

// Phones: compact two-column vertical flow so cards stay readable.
const POSITIONS_VERTICAL = [
  { x: 110, y: 0 },
  { x: 0, y: 110 },
  { x: 220, y: 110 },
  { x: 0, y: 220 },
  { x: 220, y: 220 },
  { x: 110, y: 330 },
  { x: 90, y: 440 },
];

const POSITIONS = [
  { x: 0, y: 70 },
  { x: 270, y: 0 },
  { x: 270, y: 140 },
  { x: 540, y: 0 },
  { x: 540, y: 140 },
  { x: 810, y: 70 },
  { x: 1080, y: -90 },
];

/** Fits the board once every node has been measured (custom nodes size after mount). */
/** Follows the live <html class="light"> so the board matches the page the instant the toggle flips. */
function useColorMode(initial: "dark" | "light"): "dark" | "light" {
  const [mode, setMode] = useState(initial);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setMode(root.classList.contains("light") ? "light" : "dark");
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return mode;
}

function AutoFit({ padding }: { padding: number }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    // Node sizes (esp. the CV preview card) settle over a few frames; refit as they do.
    const fit = () => {
      // Reuse the Controls "fit view" action: it consistently lands on the right bounds.
      const btn = document.querySelector<HTMLButtonElement>(".react-flow__controls-fitview");
      if (btn) btn.click();
      else fitView({ padding });
    };
    const timers = [0, 150, 400, 900].map((ms) => setTimeout(fit, ms));
    // Refit when the canvas width changes (chat panel opening/closing, rotation).
    const el = document.querySelector(".react-flow");
    let last = el?.clientWidth ?? 0;
    let debounce: ReturnType<typeof setTimeout> | undefined;
    const ro = el
      ? new ResizeObserver(() => {
          if (el.clientWidth === last) return;
          last = el.clientWidth;
          clearTimeout(debounce);
          debounce = setTimeout(fit, 220);
        })
      : null;
    if (el) ro?.observe(el);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(debounce);
      ro?.disconnect();
    };
  }, [fitView, padding]);
  return null;
}

function CvFlowInner({
  vertical,
  sections,
  theme,
  selectedId = null,
  onSelect,
  cv,
  template,
  templateName,
}: {
  vertical: boolean;
  cv: CvData;
  template: number;
  templateName: string;
  sections: string[];
  theme: "dark" | "light";
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
}) {
  const initialNodes = useMemo<Node[]>(
    () =>
      sections.map((label, i) => ({
        id: String(i),
        position: (vertical ? POSITIONS_VERTICAL : POSITIONS)[i] ?? { x: i * 220, y: 80 },
        data: { label, index: i },
        sourcePosition: vertical ? Position.Bottom : Position.Right,
        targetPosition: vertical ? Position.Top : Position.Left,
        type:
          i === sections.length - 1 ? "result" : "section",
      })),
    [sections, vertical],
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
        style: { strokeWidth: 2 },
      })),
    [],
  );

  const colorMode = useColorMode(theme);
  const [rawNodes, , onNodesChange] = useNodesState(initialNodes);
  const nodes = useMemo(
    () =>
      rawNodes.map((n) => ({
        ...n,
        selected: n.id === selectedId,
        data:
          n.type === "result"
            ? { ...n.data, cv, template, templateName, vertical }
            : { ...n.data, cv, vertical },
      })),
    [rawNodes, selectedId, cv, template, templateName, vertical],
  );
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <ReactFlow
      nodes={nodes}
      nodeTypes={nodeTypes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={(_, node) => onSelect?.(node.id)}
      onPaneClick={() => onSelect?.(null)}
      forceColorMode={colorMode}
      minZoom={0.2}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      proOptions={{ hideAttribution: true }}
    >
      <AutoFit padding={vertical ? 0.1 : 0.2} />
      <Background gap={20} />
      <Controls showInteractive={false} className="max-md:!hidden" />
      {/* <MiniMap pannable zoomable /> */}
    </ReactFlow>
  );
}

export function CvFlow(props: Omit<Parameters<typeof CvFlowInner>[0], "vertical">) {
  const [vertical, setVertical] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setVertical(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  // Remount on layout change so node positions and fit-to-view are recomputed.
  return <CvFlowInner key={String(vertical)} vertical={vertical} {...props} />;
}
