import { useEffect, useRef } from "react";

const assetDefinitions = [
  { src: "/decor/blue-flower.png", weight: 1.1, min: 28, max: 47, density: 0.78, bounce: 0.32, friction: 0.91, spin: 1.85 },
  { src: "/decor/white-flower.png", weight: 0.9, min: 19, max: 34, density: 0.76, bounce: 0.3, friction: 0.9, spin: 1.7 },
  { src: "/decor/pearl.png", weight: 2.15, min: 21, max: 33, density: 1.2, bounce: 0.58, friction: 0.975, spin: 1.9 },
  { src: "/decor/blue-starfish.png", weight: 0.95, min: 27, max: 48, density: 0.94, bounce: 0.27, friction: 0.9, spin: 2.5 },
  { src: "/decor/blue-shell.png", weight: 0.7, min: 44, max: 66, density: 1.08, bounce: 0.24, friction: 0.88, spin: 2.2 },
  { src: "/decor/pearl-starfish.png", weight: 0.8, min: 37, max: 61, density: 1.05, bounce: 0.28, friction: 0.89, spin: 2.35 },
  { src: "/decor/spiral-shell.png", weight: 1, min: 34, max: 52, density: 1.13, bounce: 0.3, friction: 0.92, spin: 2.1 },
  { src: "/decor/fan-shell.png", weight: 0.72, min: 27, max: 42, density: 1.06, bounce: 0.22, friction: 0.87, spin: 2.3 },
];

const randomBetween = (min, max) => min + Math.random() * (max - min);

function chooseAsset(assets) {
  const total = assets.reduce((sum, asset) => sum + asset.weight, 0);
  let cursor = Math.random() * total;
  for (const asset of assets) {
    cursor -= asset.weight;
    if (cursor <= 0) return asset;
  }
  return assets[assets.length - 1];
}

function loadAssets() {
  return Promise.all(assetDefinitions.map((definition) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ ...definition, image });
    image.onerror = reject;
    image.src = definition.src;
  })));
}

export function CoverDecorations() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d", { alpha: true });
    const archiveCanvas = document.createElement("canvas");
    const archiveContext = archiveCanvas.getContext("2d", { alpha: true });
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const bodies = [];
    let assets = [];
    let width = 1;
    let height = 1;
    let pixelRatio = 1;
    let frameId = 0;
    let previousTime = performance.now();
    let accumulator = 0;
    let nextAppearAt = previousTime + 2600;
    let disposed = false;
    let isVisible = true;

    const resize = () => {
      const oldWidth = width;
      const oldHeight = height;
      const archiveSnapshot = document.createElement("canvas");
      archiveSnapshot.width = archiveCanvas.width;
      archiveSnapshot.height = archiveCanvas.height;
      if (archiveCanvas.width && archiveCanvas.height) {
        archiveSnapshot.getContext("2d").drawImage(archiveCanvas, 0, 0);
      }
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      archiveCanvas.width = canvas.width;
      archiveCanvas.height = canvas.height;
      archiveContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (archiveSnapshot.width && archiveSnapshot.height) {
        archiveContext.drawImage(archiveSnapshot, 0, 0, archiveSnapshot.width, archiveSnapshot.height, 0, 0, width, height);
      }

      if (oldWidth > 1 && oldHeight > 1) {
        const scaleX = width / oldWidth;
        const scaleY = height / oldHeight;
        for (const body of bodies) {
          body.x *= scaleX;
          body.y = Math.min(height - body.radius, body.y * scaleY);
        }
      }
    };

    const overlapsTitle = (x, y, radius) => {
      const horizontalPadding = width < 560 ? width * 0.12 : width * 0.08;
      const titleLeft = width * (width < 560 ? 0.18 : 0.31) - horizontalPadding;
      const titleRight = width * (width < 560 ? 0.82 : 0.69) + horizontalPadding;
      const titleTop = height * 0.4 - radius;
      const titleBottom = height * 0.62 + radius;
      return x > titleLeft && x < titleRight && y > titleTop && y < titleBottom;
    };

    const findWaitingPosition = (radius) => {
      let candidate = { x: width / 2, y: height * 0.22 };
      for (let attempt = 0; attempt < 36; attempt += 1) {
        candidate = {
          x: randomBetween(radius + 8, Math.max(radius + 9, width - radius - 8)),
          y: randomBetween(radius + 12, Math.max(radius + 13, height * 0.78)),
        };
        const tooClose = bodies.some((body) => body.state === "waiting"
          && Math.hypot(body.x - candidate.x, body.y - candidate.y) < body.radius + radius + 18);
        if (!tooClose && !overlapsTitle(candidate.x, candidate.y, radius)) return candidate;
      }
      return candidate;
    };

    const spawnWaitingBody = () => {
      if (!assets.length) return;
      const asset = chooseAsset(assets);
      const mobileScale = width < 560 ? 0.78 : 1;
      const instanceScale = randomBetween(0.72, 1.32);
      const size = Math.min(72, Math.max(18, randomBetween(asset.min, asset.max) * instanceScale)) * mobileScale;
      const aspect = asset.image.naturalHeight / asset.image.naturalWidth;
      const drawWidth = size;
      const drawHeight = size * aspect;
      const radius = Math.max(drawWidth, drawHeight) * 0.39;
      const mass = Math.max(1, radius * radius * asset.density);
      const position = findWaitingPosition(radius);
      bodies.push({
        asset,
        x: position.x,
        y: position.y,
        vx: 0,
        vy: 0,
        angle: randomBetween(-Math.PI, Math.PI),
        angularVelocity: 0,
        drawWidth,
        drawHeight,
        radius,
        mass,
        restitution: asset.bounce,
        friction: asset.friction,
        windPhase: randomBetween(0, Math.PI * 2),
        state: "waiting",
        appearedAt: performance.now(),
        stationaryTime: 0,
      });
    };

    const resolvePair = (first, second) => {
      if (first.state === "waiting" || second.state === "waiting") return;
      if (first.state === "settled" && second.state === "settled") return;
      const dx = second.x - first.x;
      const dy = second.y - first.y;
      const minDistance = first.radius + second.radius;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared >= minDistance * minDistance) return;

      const distance = Math.sqrt(distanceSquared) || 0.001;
      const normalX = dx / distance;
      const normalY = dy / distance;
      const overlap = minDistance - distance;
      const inverseFirst = first.state === "settled" ? 0 : 1 / first.mass;
      const inverseSecond = second.state === "settled" ? 0 : 1 / second.mass;
      const inverseTotal = inverseFirst + inverseSecond;
      if (inverseTotal === 0) return;

      first.isTouching = true;
      second.isTouching = true;
      if (first.state === "settled" && second.state === "falling" && normalY < -0.42) second.isSupported = true;
      if (second.state === "settled" && first.state === "falling" && normalY > 0.42) first.isSupported = true;

      first.x -= normalX * overlap * (inverseFirst / inverseTotal);
      first.y -= normalY * overlap * (inverseFirst / inverseTotal);
      second.x += normalX * overlap * (inverseSecond / inverseTotal);
      second.y += normalY * overlap * (inverseSecond / inverseTotal);

      const relativeX = second.vx - first.vx;
      const relativeY = second.vy - first.vy;
      const normalSpeed = relativeX * normalX + relativeY * normalY;
      if (normalSpeed > 0) return;

      const restitution = Math.min(first.restitution, second.restitution);
      const impulse = -(1 + restitution) * normalSpeed / inverseTotal;
      const impulseX = impulse * normalX;
      const impulseY = impulse * normalY;
      first.vx -= impulseX * inverseFirst;
      first.vy -= impulseY * inverseFirst;
      second.vx += impulseX * inverseSecond;
      second.vy += impulseY * inverseSecond;

      const tangentX = -normalY;
      const tangentY = normalX;
      const tangentSpeed = relativeX * tangentX + relativeY * tangentY;
      const frictionLimit = Math.abs(impulse) * 0.16;
      const frictionImpulse = Math.max(-frictionLimit, Math.min(frictionLimit, -tangentSpeed / inverseTotal));
      first.vx -= frictionImpulse * tangentX * inverseFirst;
      first.vy -= frictionImpulse * tangentY * inverseFirst;
      second.vx += frictionImpulse * tangentX * inverseSecond;
      second.vy += frictionImpulse * tangentY * inverseSecond;
      first.angularVelocity -= frictionImpulse / Math.max(1, first.radius * first.mass) * 0.7;
      second.angularVelocity += frictionImpulse / Math.max(1, second.radius * second.mass) * 0.7;

      const impactSpeed = Math.abs(normalSpeed);
      const deflection = Math.min(40, Math.max(9, impactSpeed * 0.2));
      if (first.state === "falling" && second.state === "settled" && impactSpeed > 18) {
        const direction = Math.abs(normalX) > 0.08 ? -Math.sign(normalX) : (Math.sin(first.windPhase) >= 0 ? 1 : -1);
        first.vx += direction * deflection;
        const spinKick = Math.min(first.asset.spin, Math.max(1, impactSpeed / Math.max(18, first.radius * 1.8)));
        first.angularVelocity = direction * spinKick;
      } else if (second.state === "falling" && first.state === "settled" && impactSpeed > 18) {
        const direction = Math.abs(normalX) > 0.08 ? Math.sign(normalX) : (Math.sin(second.windPhase) >= 0 ? 1 : -1);
        second.vx += direction * deflection;
        const spinKick = Math.min(second.asset.spin, Math.max(1, impactSpeed / Math.max(18, second.radius * 1.8)));
        second.angularVelocity = direction * spinKick;
      } else if (first.state === "falling" && second.state === "falling" && impactSpeed > 18) {
        const direction = Math.abs(normalX) > 0.08 ? Math.sign(normalX) : (Math.sin(first.windPhase - second.windPhase) >= 0 ? 1 : -1);
        const sharedDeflection = deflection * 0.45;
        first.vx -= direction * sharedDeflection;
        second.vx += direction * sharedDeflection;
        first.angularVelocity = -direction * Math.min(first.asset.spin, Math.max(0.9, impactSpeed / Math.max(20, first.radius * 2)));
        second.angularVelocity = direction * Math.min(second.asset.spin, Math.max(0.9, impactSpeed / Math.max(20, second.radius * 2)));
      }
    };

    const simulate = (step, elapsed) => {
      const gravity = width < 560 ? 690 : 610;
      const groundAt = (x) => height - 7
        - Math.sin(x * 0.018) * 7
        - Math.sin(x * 0.047 + 1.4) * 3.5;
      for (const body of bodies) {
        body.isTouching = false;
        body.isSupported = false;
        if (body.state === "waiting" || body.state === "settled") continue;
        body.vy += gravity * step;
        body.vx += Math.sin(elapsed * 0.0012 + body.windPhase) * 1.5 * step;
        body.vx *= 0.997;
        body.angularVelocity *= 0.992;
        body.x += body.vx * step;
        body.y += body.vy * step;
        body.angle += body.angularVelocity * step;

        if (body.x - body.radius < 0) {
          body.x = body.radius;
          body.vx = Math.abs(body.vx) * body.restitution;
          body.angularVelocity += body.vy * 0.00035;
        } else if (body.x + body.radius > width) {
          body.x = width - body.radius;
          body.vx = -Math.abs(body.vx) * body.restitution;
          body.angularVelocity -= body.vy * 0.00035;
        }

        const ground = groundAt(body.x);
        if (body.y + body.radius > ground) {
          body.isTouching = true;
          body.isSupported = true;
          body.y = ground - body.radius;
          body.angularVelocity = 0;
          if (Math.abs(body.vy) > 13) {
            body.vy = -Math.abs(body.vy) * body.restitution;
          } else {
            body.vy = 0;
          }
          body.vx *= body.friction;
        }
      }

      for (let pass = 0; pass < 2; pass += 1) {
        for (let i = 0; i < bodies.length; i += 1) {
          for (let j = i + 1; j < bodies.length; j += 1) resolvePair(bodies[i], bodies[j]);
        }
      }

      for (const body of bodies) {
        if (body.state !== "falling") continue;
        const movementSpeed = Math.hypot(body.vx, body.vy);
        body.stationaryTime = movementSpeed < 12 ? body.stationaryTime + step : 0;

        if (movementSpeed < 5 || (body.isTouching && movementSpeed < 18)) {
          body.angularVelocity = 0;
        }

        const naturallyResting = body.isSupported && Math.abs(body.vx) < 4.5 && Math.abs(body.vy) < 7.5;
        const stuckInPlace = body.isTouching && body.stationaryTime > 0.12;
        if (naturallyResting || stuckInPlace) {
          body.vx = 0;
          body.vy = 0;
          body.angularVelocity = 0;
          body.state = "settled";
        }
      }
    };

    const draw = (time) => {
      context.clearRect(0, 0, width, height);
      context.drawImage(archiveCanvas, 0, 0, archiveCanvas.width, archiveCanvas.height, 0, 0, width, height);
      canvas.dataset.waiting = String(bodies.filter((body) => body.state === "waiting").length);
      canvas.dataset.falling = String(bodies.filter((body) => body.state === "falling").length);
      canvas.dataset.settled = String(bodies.filter((body) => body.state === "settled").length);
      for (const body of bodies) {
        context.save();
        context.translate(body.x, body.y);
        context.rotate(body.angle);
        const entrance = Math.min(1, Math.max(0, (time - body.appearedAt) / 360));
        const entranceScale = 0.78 + entrance * 0.22;
        context.scale(entranceScale, entranceScale);
        context.globalAlpha = 0.97 * entrance;
        context.shadowColor = "rgba(43, 32, 20, 0.17)";
        context.shadowBlur = Math.max(3, body.radius * 0.18);
        context.shadowOffsetY = Math.max(2, body.radius * 0.1);
        context.drawImage(body.asset.image, -body.drawWidth / 2, -body.drawHeight / 2, body.drawWidth, body.drawHeight);
        context.restore();
      }
    };

    const archiveBody = (body) => {
      archiveContext.save();
      archiveContext.translate(body.x, body.y);
      archiveContext.rotate(body.angle);
      archiveContext.globalAlpha = 0.97;
      archiveContext.shadowColor = "rgba(43, 32, 20, 0.17)";
      archiveContext.shadowBlur = Math.max(3, body.radius * 0.18);
      archiveContext.shadowOffsetY = Math.max(2, body.radius * 0.1);
      archiveContext.drawImage(body.asset.image, -body.drawWidth / 2, -body.drawHeight / 2, body.drawWidth, body.drawHeight);
      archiveContext.restore();
    };

    const bodyAtPointer = (event) => {
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      for (let index = bodies.length - 1; index >= 0; index -= 1) {
        const body = bodies[index];
        if (body.state === "waiting" && Math.hypot(body.x - x, body.y - y) <= body.radius * 1.28) return body;
      }
      return null;
    };

    const handlePointerMove = (event) => {
      canvas.style.cursor = bodyAtPointer(event) ? "pointer" : "default";
    };

    const handlePointerLeave = () => {
      canvas.style.cursor = "default";
    };

    const handleClick = (event) => {
      const body = bodyAtPointer(event);
      if (!body) return;
      event.preventDefault();
      body.state = "falling";
      const driftDirection = Math.random() < 0.5 ? -1 : 1;
      body.vx = reducedMotion.matches ? 0 : driftDirection * randomBetween(7, 20);
      body.vy = reducedMotion.matches ? 0 : randomBetween(10, 28);
      const spinDirection = Math.random() < 0.5 ? -1 : 1;
      body.angularVelocity = reducedMotion.matches ? 0 : spinDirection * randomBetween(body.asset.spin * 0.62, body.asset.spin);
      if (reducedMotion.matches) {
        body.y = height - body.radius - 8;
        body.state = "settled";
      }
      canvas.style.cursor = "default";
    };

    const frame = (time) => {
      if (disposed) return;
      if (!isVisible) {
        previousTime = time;
        frameId = window.requestAnimationFrame(frame);
        return;
      }
      const delta = Math.min(0.05, Math.max(0, (time - previousTime) / 1000));
      previousTime = time;

      if (time >= nextAppearAt) {
        const waitingLimit = width < 560 ? 14 : 22;
        const performanceLimit = width < 560 ? 72 : 120;
        const waitingCount = bodies.filter((body) => body.state === "waiting").length;
        if (waitingCount < waitingLimit) {
          if (bodies.length >= performanceLimit) {
            const oldestSettled = bodies.findIndex((body) => body.state === "settled");
            if (oldestSettled >= 0) {
              archiveBody(bodies[oldestSettled]);
              bodies.splice(oldestSettled, 1);
            }
          }
          spawnWaitingBody();
        }
        nextAppearAt = time + randomBetween(2400, 4100);
      }

      accumulator += delta;
      const fixedStep = 1 / 60;
      let steps = 0;
      while (accumulator >= fixedStep && steps < 4) {
        if (!reducedMotion.matches) simulate(fixedStep, time);
        accumulator -= fixedStep;
        steps += 1;
      }
      draw(time);
      frameId = window.requestAnimationFrame(frame);
    };

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      previousTime = performance.now();
    }, { threshold: 0.02 });
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("click", handleClick);
    resize();

    loadAssets().then((loadedAssets) => {
      if (disposed) return;
      assets = loadedAssets;
      for (let i = 0; i < (width < 560 ? 6 : 9); i += 1) spawnWaitingBody();
      previousTime = performance.now();
      nextAppearAt = previousTime + randomBetween(2400, 3600);
      frameId = window.requestAnimationFrame(frame);
    }).catch(() => {
      // The decorative layer is optional; the portfolio stays usable if an asset fails.
    });

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("click", handleClick);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="cover-decorations" aria-label="Click the floating ocean keepsakes to let them fall" />;
}
