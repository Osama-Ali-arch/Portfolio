import { useEffect, useRef } from "react";
import { useTheme } from "./themeContext";

const interactive = "a, button, [role='button'], input, textarea, select, label, summary, .studio-button, [data-cursor='hover']";

export const CustomCursor = () => {
  const { reducedMotion } = useTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer || reducedMotion) return;

    const root = rootRef.current;
    const tip = tipRef.current;
    const ring = ringRef.current;
    const glow = glowRef.current;
    if (!root || !tip || !ring || !glow) return;

    document.documentElement.classList.add("has-custom-cursor");
    root.hidden = false;

    const tipPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: tipPos.x, y: tipPos.y };
    const glowPos = { x: tipPos.x, y: tipPos.y };
    const pointer = { x: tipPos.x, y: tipPos.y };
    const velocity = { x: 0, y: 0 };
    let hover = false;
    let pressed = false;
    let visible = false;
    let frame = 0;

    const paint = () => {
      const softX = Math.max(-18, Math.min(18, velocity.x * 1.15));
      const softY = Math.max(-18, Math.min(18, velocity.y * 1.15));
      const scale = pressed ? 0.72 : hover ? 1.55 : 1;
      const ringScale = pressed ? 0.82 : hover ? 1.85 : 1;
      const depth = hover ? 28 : 16;

      tip.style.transform = `translate3d(${tipPos.x}px, ${tipPos.y}px, 0) translate(-50%, -50%) rotateX(${-softY}deg) rotateY(${softX}deg) scale(${scale})`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) rotateX(${-softY * 0.55}deg) rotateY(${softX * 0.55}deg) scale(${ringScale})`;
      glow.style.transform = `translate3d(${glowPos.x}px, ${glowPos.y}px, 0) translate(-50%, -50%) rotateX(${-softY * 0.35}deg) rotateY(${softX * 0.35}deg) scale(${hover ? 1.35 : 1})`;

      tip.style.setProperty("--cursor-depth", `${depth}px`);
      root.dataset.hover = hover ? "true" : "false";
      root.dataset.pressed = pressed ? "true" : "false";
      root.dataset.visible = visible ? "true" : "false";
    };

    const tick = () => {
      velocity.x = pointer.x - tipPos.x;
      velocity.y = pointer.y - tipPos.y;
      tipPos.x += velocity.x * 0.42;
      tipPos.y += velocity.y * 0.42;
      ringPos.x += (pointer.x - ringPos.x) * 0.18;
      ringPos.y += (pointer.y - ringPos.y) * 0.18;
      glowPos.x += (pointer.x - glowPos.x) * 0.1;
      glowPos.y += (pointer.y - glowPos.y) * 0.1;
      paint();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      visible = true;
    };

    const onOver = (event: MouseEvent) => {
      const target = event.target;
      hover = target instanceof Element && Boolean(target.closest(interactive));
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") pressed = true;
    };
    const onUp = () => {
      pressed = false;
    };
    const onLeave = () => {
      visible = false;
      hover = false;
      pressed = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      root.hidden = true;
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div ref={rootRef} className="custom-cursor" aria-hidden="true" hidden>
      <span ref={glowRef} className="custom-cursor__glow" />
      <span ref={ringRef} className="custom-cursor__ring" />
      <span ref={tipRef} className="custom-cursor__tip" />
    </div>
  );
};
