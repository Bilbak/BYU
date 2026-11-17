"use client";

import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });
  const raf = useRef<number>(0);
  const isHovering = useRef(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
    };

    const onEnter = () => { isHovering.current = true; };
    const onLeave = () => { isHovering.current = false; };

    document.addEventListener("mousemove", onMove);

    const interactables = () =>
      document.querySelectorAll("a, button, [data-cursor]");

    const attachHover = () => {
      interactables().forEach((el) => {
        el.addEventListener("mouseenter", onEnter);
        el.addEventListener("mouseleave", onLeave);
      });
    };
    attachHover();

    const observer = new MutationObserver(attachHover);
    observer.observe(document.body, { childList: true, subtree: true });

    const loop = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!dot || !ring) { raf.current = requestAnimationFrame(loop); return; }

      // Dot: instant
      dot.style.transform = `translate(${pos.current.x - 4}px, ${pos.current.y - 4}px)`;

      // Ring: lerp
      ringPos.current.x += (pos.current.x - ringPos.current.x) * 0.12;
      ringPos.current.y += (pos.current.y - ringPos.current.y) * 0.12;
      ring.style.transform = `translate(${ringPos.current.x - 20}px, ${ringPos.current.y - 20}px)`;

      if (isHovering.current) {
        ring.style.width = "48px";
        ring.style.height = "48px";
        ring.style.borderColor = "rgba(124,92,255,0.8)";
        ring.style.transform = `translate(${ringPos.current.x - 24}px, ${ringPos.current.y - 24}px)`;
        dot.style.opacity = "0";
      } else {
        ring.style.width = "40px";
        ring.style.height = "40px";
        ring.style.borderColor = "rgba(124,92,255,0.4)";
        dot.style.opacity = "1";
      }

      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      {/* Dot */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed top-0 left-0 z-[9999] h-2 w-2 rounded-full bg-violet transition-opacity duration-200"
        style={{ willChange: "transform" }}
      />
      {/* Ring */}
      <div
        ref={ringRef}
        className="pointer-events-none fixed top-0 left-0 z-[9998] rounded-full border transition-all duration-200"
        style={{
          width: 40,
          height: 40,
          borderColor: "rgba(124,92,255,0.4)",
          willChange: "transform, width, height",
        }}
      />
    </>
  );
}
