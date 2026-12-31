import { useCallback, useRef } from "react";

/**
 * Pointer-reactive 3D tilt. Writes CSS custom properties / inline transform
 * on the referenced card element directly (no React re-renders on mousemove).
 * Pure CSS transform + shadow — works in light and dark themes.
 */
export const TiltCard = ({
  children,
  className = "",
  maxTilt = 10,
  lift = 10,
  scale = 1.015,
  initialTilt = { x: 0, y: 0 },
}) => {
  const ref = useRef(null);
  const raf = useRef(0);
  const target = useRef({ rx: initialTilt.x, ry: initialTilt.y });

  const apply = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const { rx, ry } = target.current;
    if (reducedMotion) {
      el.style.transform = "none";
      return;
    }
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(${lift ? -lift : 0}px) scale(${scale})`;
    el.style.setProperty("--tilt-x", `${(ry / maxTilt) * 100}%`);
    el.style.setProperty("--tilt-y", `${(rx / maxTilt) * 100}%`);
  }, [lift, maxTilt, scale]);

  const handleMove = (event) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    target.current.ry = (px - 0.5) * 2 * maxTilt;
    target.current.rx = (0.5 - py) * 2 * maxTilt;

    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(apply);
  };

  const handleLeave = () => {
    target.current = { rx: initialTilt.x, ry: initialTilt.y };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(apply);
  };

  return (
    <div
      ref={ref}
      className={`tilt-card tilt-card-shadow ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="tilt-card-inner">{children}</div>
    </div>
  );
};
