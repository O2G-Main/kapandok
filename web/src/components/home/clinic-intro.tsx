"use client";

import { useEffect } from "react";
import { useAnimate, useReducedMotion } from "motion/react";
import { LogoSymbol } from "@/components/logo";

export function ClinicIntro() {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = scope.current;
    if (!node || reduced || window.location.hash) return;
    try {
      if (sessionStorage.getItem("kapandok.intro")) return;
      sessionStorage.setItem("kapandok.intro", "1");
    } catch {
      return;
    }
    node.removeAttribute("hidden");
    const controls = animate([
      [
        ".logo-symbol",
        { opacity: [0, 1], scale: [0.72, 1] },
        { at: 0.1, duration: 0.75 },
      ],
      [".logo-symbol", { opacity: 0, y: -24 }, { at: 1.15, duration: 0.5 }],
      [
        node,
        { clipPath: ["inset(0 0 0% 0)", "inset(0 0 100% 0)"] },
        { at: 1.25, duration: 0.9, ease: [0.76, 0, 0.24, 1] },
      ],
    ]);
    const hide = () => {
      node.setAttribute("hidden", "");
    };
    controls.then(hide);
    window.addEventListener("pointerdown", hide, { once: true });
    window.addEventListener("keydown", hide, { once: true });
    return () => {
      controls.stop();
      hide();
      window.removeEventListener("pointerdown", hide);
      window.removeEventListener("keydown", hide);
    };
  }, [scope, animate, reduced]);
  return (
    <div hidden ref={scope} className="clinic-intro" aria-hidden>
      <LogoSymbol />
    </div>
  );
}
