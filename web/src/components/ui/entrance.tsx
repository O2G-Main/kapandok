"use client";

import { useEffect, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

export const easeOut = (progress: number) => 1 - (1 - progress) ** 5;

// Drive all entrance properties from one Motion value so opacity and position
// share the same frame clock, including when the page hydrates.
export function Entrance({
  as: Tag,
  className,
  children,
  delay,
  duration,
  word = false,
  x = 0,
  y = 0,
  blur = false,
}: {
  as: "div" | "p" | "aside" | "span";
  className?: string;
  children: ReactNode;
  delay: number;
  duration: number;
  word?: boolean;
  x?: number;
  y?: number;
  blur?: boolean;
}) {
  const progress = useMotionValue(0);
  const reduced = useReducedMotion();
  const transform = useTransform(progress, (p) =>
    word
      ? `translateY(${118 * (1 - p)}%) rotate(${3 * (1 - p)}deg)`
      : `translate(${x * (1 - p)}px, ${y * (1 - p)}px)`,
  );
  const filter = useTransform(progress, (p) => `blur(${4 * (1 - p)}px)`);
  useEffect(() => {
    if (reduced) {
      progress.jump(1);
      return;
    }
    const playback = animate(progress, 1, { delay, duration, ease: easeOut });
    return () => playback.stop();
  }, [delay, duration, progress, reduced]);
  const Element = motion[Tag];
  return (
    <Element
      className={className}
      aria-hidden={word || undefined}
      style={{
        transform,
        opacity: word ? 1 : progress,
        filter: blur ? filter : undefined,
      }}
    >
      {children}
    </Element>
  );
}
