import type { ComponentType, HTMLAttributes } from "react";

type Color = string | number[];

export interface ThreadsProps extends HTMLAttributes<HTMLDivElement> {
  color?: Color;
  accentColor?: Color;
  lineCount?: number;
  thickness?: number;
  softness?: number;
  amplitude?: number;
  distance?: number;
  waves?: number;
  speed?: number;
  split?: number;
  fray?: number;
  angle?: number;
  taper?: number;
  brightness?: number;
  parting?: number;
  enableMouseInteraction?: boolean;
  fade?: number;
  opacity?: number;
  seed?: number;
  paused?: boolean;
}

declare const Threads: ComponentType<ThreadsProps>;
export default Threads;
