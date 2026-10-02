import { useEffect, useRef } from "react";

const TRAIL_LIFETIME = 2000;
const FADE_START = 650;
const MAX_POINTS = 1000;
const MIN_POINT_DISTANCE = 2;
const LINE_OPACITY = 0.58;

export function CursorTrail() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!canvas || !context || reducedMotion.matches) return undefined;

    let points = [];
    let frameId = null;
    let pixelRatio = 1;

    const resizeCanvas = () => {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * pixelRatio);
      canvas.height = Math.round(window.innerHeight * pixelRatio);
    };

    const opacityForAge = (age) => {
      if (age <= FADE_START) return LINE_OPACITY;
      return LINE_OPACITY * Math.max(0, 1 - ((age - FADE_START) / (TRAIL_LIFETIME - FADE_START)));
    };

    const draw = (now) => {
      frameId = null;
      points = points.filter((point) => now - point.time < TRAIL_LIFETIME);

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.lineWidth = 1.15;
      context.lineCap = "round";
      context.lineJoin = "round";

      if (points.length > 1) {
        const first = points[0];
        const second = points[1];
        const opacity = opacityForAge(now - first.time);

        context.beginPath();
        context.moveTo(first.x, first.y);
        context.lineTo((first.x + second.x) / 2, (first.y + second.y) / 2);
        context.strokeStyle = `rgba(23, 23, 23, ${opacity})`;
        context.stroke();
      }

      for (let index = 1; index < points.length - 1; index += 1) {
        const previous = points[index - 1];
        const current = points[index];
        const next = points[index + 1];
        const startX = (previous.x + current.x) / 2;
        const startY = (previous.y + current.y) / 2;
        const endX = (current.x + next.x) / 2;
        const endY = (current.y + next.y) / 2;
        const age = now - current.time;
        const opacity = opacityForAge(age);

        if (opacity <= 0) continue;

        context.beginPath();
        context.moveTo(startX, startY);
        context.quadraticCurveTo(current.x, current.y, endX, endY);
        context.strokeStyle = `rgba(23, 23, 23, ${opacity})`;
        context.stroke();
      }

      if (points.length > 1) {
        const previous = points.at(-2);
        const last = points.at(-1);
        const opacity = opacityForAge(now - last.time);

        context.beginPath();
        context.moveTo((previous.x + last.x) / 2, (previous.y + last.y) / 2);
        context.lineTo(last.x, last.y);
        context.strokeStyle = `rgba(23, 23, 23, ${opacity})`;
        context.stroke();
      }

      if (points.length > 0) frameId = window.requestAnimationFrame(draw);
    };

    const scheduleDraw = () => {
      if (frameId === null) frameId = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;

      const time = performance.now();
      const previous = points.at(-1);
      const distance = previous
        ? Math.hypot(event.clientX - previous.x, event.clientY - previous.y)
        : Infinity;

      if (distance < MIN_POINT_DISTANCE) return;
      points.push({ x: event.clientX, y: event.clientY, time });

      if (points.length > MAX_POINTS) points = points.slice(-MAX_POINTS);
      scheduleDraw();
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />;
}
