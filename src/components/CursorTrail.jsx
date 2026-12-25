import { useEffect, useRef } from "react";

const TRAIL_LIFETIME = 2000;
const FADE_START = 650;
const FADE_BANDS = 12;
const MAX_POINTS = 240;
const MIN_POINT_DISTANCE = 3;
const LINE_OPACITY = 0.58;

export function CursorTrail() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!context) return undefined;

    let points = [];
    let frameId = 0;
    let activePointer = null;
    let previousBounds = null;
    let pixelRatio = 1;

    const clearTrail = () => {
      if (!previousBounds) return;
      const { left, top, right, bottom } = previousBounds;
      context.clearRect(left, top, right - left, bottom - top);
      previousBounds = null;
    };

    const resizeCanvas = () => {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * pixelRatio);
      canvas.height = Math.round(window.innerHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.lineWidth = 1.15;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.strokeStyle = "#171717";
      previousBounds = null;
    };

    const fadeBand = (age) => {
      const fade = Math.max(0, (age - FADE_START) / (TRAIL_LIFETIME - FADE_START));
      return Math.max(1, Math.round((1 - fade) * FADE_BANDS));
    };

    const draw = (now) => {
      frameId = 0;
      let expired = 0;
      while (expired < points.length && now - points[expired].time >= TRAIL_LIFETIME) expired += 1;
      if (expired) points.splice(0, expired);
      clearTrail();
      if (points.length < 2) return;

      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      let bottom = -Infinity;
      let band = 0;
      for (let index = 0; index < points.length; index += 1) {
        const point = points[index];
        const previous = points[index - 1];
        const next = points[index + 1];
        left = Math.min(left, point.x);
        right = Math.max(right, point.x);
        top = Math.min(top, point.y);
        bottom = Math.max(bottom, point.y);

        if (!previous || point.start) {
          if (band) context.stroke();
          band = 0;
          continue;
        }

        const opacity = fadeBand(now - point.time);
        const fromX = previous.start || index === 1 ? previous.x : (previous.x + point.x) / 2;
        const fromY = previous.start || index === 1 ? previous.y : (previous.y + point.y) / 2;
        const toX = !next || next.start ? point.x : (point.x + next.x) / 2;
        const toY = !next || next.start ? point.y : (point.y + next.y) / 2;
        if (opacity !== band) {
          if (band) context.stroke();
          context.globalAlpha = LINE_OPACITY * opacity / FADE_BANDS;
          context.beginPath();
          context.moveTo(fromX, fromY);
          band = opacity;
        }
        context.quadraticCurveTo(point.x, point.y, toX, toY);
      }

      if (band) context.stroke();
      previousBounds = { left: left - 3, top: top - 3, right: right + 3, bottom: bottom + 3 };
      scheduleDraw();
    };

    const scheduleDraw = () => {
      if (!frameId) frameId = window.requestAnimationFrame(draw);
    };

    const addPoint = (sample, start = false) => {
      const previous = points.at(-1);
      if (!start && previous && Math.abs(sample.clientX - previous.x) + Math.abs(sample.clientY - previous.y) < MIN_POINT_DISTANCE) return;
      points.push({ x: sample.clientX, y: sample.clientY, time: sample.timeStamp, start });
    };

    const onPointerMove = (event) => {
      if (reducedMotion.matches || !event.isPrimary || event.pointerType === "touch") return;
      const newStroke = activePointer !== event.pointerId;
      activePointer = event.pointerId;
      const samples = event.getCoalescedEvents?.();
      if (samples?.length) {
        for (let index = 0; index < samples.length; index += 1) addPoint(samples[index], newStroke && index === 0);
      } else {
        addPoint(event, newStroke);
      }
      if (points.length > MAX_POINTS) points.splice(0, points.length - MAX_POINTS);
      scheduleDraw();
    };

    const endStroke = (event) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "touch" && event.pointerId === activePointer) activePointer = null;
    };

    const onTouch = (event) => {
      if (reducedMotion.matches || event.touches.length !== 1) return;
      const [touch] = event.changedTouches;
      if (!touch) return;
      const id = -1 - touch.identifier;
      const start = activePointer !== id;
      activePointer = id;
      addPoint({ clientX: touch.clientX, clientY: touch.clientY, timeStamp: event.timeStamp }, start);
      if (points.length > MAX_POINTS) points.splice(0, points.length - MAX_POINTS);
      scheduleDraw();
    };

    const endTouch = () => { activePointer = null; };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", endStroke, { passive: true });
    window.addEventListener("pointercancel", endStroke, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", endTouch, { passive: true });
    window.addEventListener("touchcancel", endTouch, { passive: true });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endStroke);
      window.removeEventListener("pointercancel", endStroke);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", endTouch);
      window.removeEventListener("touchcancel", endTouch);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />;
}
