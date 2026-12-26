import { useEffect, useRef } from "react";

const assetDefinitions = [
  { src: "/decor/blue-flower.webp", weight: 1.1, min: 28, max: 47, density: 0.78, bounce: 0.32, friction: 0.91, spin: 1.85 },
  { src: "/decor/white-flower.webp", weight: 0.9, min: 22, max: 34, density: 0.76, bounce: 0.3, friction: 0.9, spin: 1.7 },
  { src: "/decor/pearl.webp", weight: 2.15, min: 23, max: 34, density: 1.2, bounce: 0.58, friction: 0.975, spin: 1.9 },
  { src: "/decor/blue-starfish.webp", weight: 0.95, min: 27, max: 48, density: 0.94, bounce: 0.27, friction: 0.9, spin: 2.5 },
  { src: "/decor/blue-shell.webp", weight: 0.7, min: 44, max: 66, density: 1.08, bounce: 0.24, friction: 0.88, spin: 2.2 },
  { src: "/decor/pearl-starfish.webp", weight: 0.8, min: 37, max: 61, density: 1.05, bounce: 0.28, friction: 0.89, spin: 2.35 },
  { src: "/decor/spiral-shell.webp", weight: 1, min: 34, max: 52, density: 1.13, bounce: 0.3, friction: 0.92, spin: 2.1 },
  { src: "/decor/fan-shell.webp", weight: 0.72, min: 27, max: 42, density: 1.06, bounce: 0.22, friction: 0.87, spin: 2.3 },
];

const randomBetween = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const visitStorageKey = "cover-keepsakes";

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
  return Promise.allSettled(assetDefinitions.map((definition) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ ...definition, image });
    image.onerror = reject;
    image.src = definition.src;
  }))).then((results) => results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []));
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
    const coarsePointer = window.matchMedia("(any-pointer: coarse)");
    const touchScreen = window.matchMedia("(hover: none) and (pointer: coarse)");
    const title = canvas.parentElement.querySelector(".cover-copy");
    const enter = canvas.parentElement.querySelector(".cover-enter");
    const bodies = [];
    const archived = [];
    let assets = [];
    let width = 1;
    let height = 1;
    let pixelRatio = 1;
    let frameId = 0;
    let spawnTimer = 0;
    let nextSpawnAt = performance.now() + randomBetween(2400, 4100);
    let previousTime = performance.now();
    let accumulator = 0;
    let disposed = false;
    let isVisible = false;
    let restored = false;
    let landedSinceSave = false;
    let placementControls = [];

    const groundAt = (x) => height - 7
      - Math.sin(x * 0.018) * 7
      - Math.sin(x * 0.047 + 1.4) * 3.5;

    const bodyDimensions = ({ asset, baseSize }) => {
      const viewportScale = clamp(0.78 + width / 8500 + height / 9500, 0.87, 1.1);
      const maxSize = clamp(Math.min(width * 0.14, height * 0.22), 31, 72);
      const shortSide = Math.min(width, window.innerHeight);
      const sizeLimit = touchScreen.matches && shortSide <= 540
        ? Math.min(maxSize, clamp(shortSide * 0.112, 36, 50))
        : maxSize;
      const size = clamp(baseSize * viewportScale, 24, sizeLimit);
      const aspect = asset.image.naturalWidth / asset.image.naturalHeight;
      const radius = size * 0.43;
      return {
        drawWidth: size * Math.min(aspect, 1),
        drawHeight: size * Math.min(1 / aspect, 1),
        radius,
        hitRadius: Math.max(radius * 1.32, coarsePointer.matches || width < 600 ? 22 : 17),
        mass: Math.max(1, radius * radius * asset.density),
      };
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      // The exhibition viewer hides this section without ending the visit.
      if (bounds.width <= 1 || bounds.height <= 1) return;
      placementControls = controlBounds();
      const nextWidth = bounds.width;
      const nextHeight = bounds.height;
      const nextRatio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4500000 / (nextWidth * nextHeight)));
      if (width === nextWidth && height === nextHeight && pixelRatio === nextRatio) return;
      const oldWidth = width;
      const oldHeight = height;
      width = nextWidth;
      height = nextHeight;
      pixelRatio = nextRatio;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      archiveCanvas.width = canvas.width;
      archiveCanvas.height = canvas.height;
      archiveContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      for (const body of archived) paintBody(archiveContext, restoreBody(body));

      if (oldWidth > 1 && oldHeight > 1) {
        const scaleX = width / oldWidth;
        const scaleY = height / oldHeight;
        const placed = [];
        const unplaced = [];
        for (const body of bodies) {
          const oldRadius = body.radius;
          Object.assign(body, bodyDimensions(body));
          const margin = body.state === "waiting" ? spacingRadius(body) + 5 : body.radius;
          body.x = clamp(body.x * scaleX, margin, width - margin);
          body.y = body.state === "settled"
            ? Math.min(groundAt(body.x) - body.radius, height - (oldHeight - body.y - oldRadius) * scaleY - body.radius)
            : clamp(body.y * scaleY, margin, height - margin);
          if (body.state !== "waiting") continue;
          const radius = spacingRadius(body);
          if (clearance(body, radius, placed, placementControls) < 0) {
            const position = findWaitingPosition(radius, placed, placementControls);
            if (!position) {
              unplaced.push(body);
              continue;
            }
            Object.assign(body, position);
          }
          placed.push(body);
        }
        // Only unclicked patterns can be removed if a smaller viewport has no room.
        for (const body of unplaced) bodies.splice(bodies.indexOf(body), 1);
      }
      if (assets.length) scheduleFrame();
    };

    const controlBounds = () => {
      const bounds = canvas.getBoundingClientRect();
      return [title, enter].map((control) => {
        const rect = control.getBoundingClientRect();
        return {
          left: rect.left - bounds.left, right: rect.right - bounds.left,
          top: rect.top - bounds.top, bottom: rect.bottom - bounds.top,
        };
      });
    };
    const coversControls = (x, y, radius, controls) => controls.some(({ left, right, top, bottom }) => (
      x > left - radius && x < right + radius && y > top - radius && y < bottom + radius
    ));

    const spacingRadius = ({ hitRadius, drawWidth, drawHeight }) => Math.max(hitRadius, Math.hypot(drawWidth, drawHeight) / 2);

    const clearance = ({ x, y }, radius, waiting, controls) => {
      if (coversControls(x, y, radius, controls)) return -Infinity;
      let space = Infinity;
      for (const body of waiting) {
        const gap = Math.hypot(body.x - x, body.y - y) - spacingRadius(body) - radius - 8;
        if (gap < 0) return gap;
        space = Math.min(space, gap);
      }
      return space;
    };

    const findWaitingPosition = (radius, waiting, controls) => {
      const margin = radius + 5;
      const bottom = Math.min(height * 0.8, height - margin);
      if (width < 2 * margin || bottom < margin) return null;
      let position = null;
      let best = -1;
      let valid = 0;
      for (let attempt = 0; attempt < 36; attempt += 1) {
        const candidate = {
          x: randomBetween(margin, width - margin),
          y: randomBetween(margin, bottom),
        };
        const space = clearance(candidate, radius, waiting, controls);
        if (space < 0) continue;
        if (space > best) {
          best = space;
          position = candidate;
        }
        valid += 1;
        if (valid === 4 || !waiting.length) break;
      }
      return position;
    };

    const spawnWaitingBody = (immediate = false) => {
      const asset = chooseAsset(assets);
      const baseSize = randomBetween(asset.min, asset.max) * randomBetween(0.87, 1.18);
      const dimensions = bodyDimensions({ asset, baseSize });
      const waiting = bodies.filter((body) => body.state === "waiting");
      const position = findWaitingPosition(spacingRadius(dimensions), waiting, placementControls);
      if (!position) return false;
      const performanceLimit = width < 560 ? 72 : 120;
      while (bodies.length >= performanceLimit) {
        const oldestSettled = bodies.findIndex((body) => body.state === "settled");
        if (oldestSettled < 0) return false;
        archiveBody(bodies[oldestSettled]);
        bodies.splice(oldestSettled, 1);
      }
      bodies.push({
        asset,
        baseSize,
        ...position,
        ...dimensions,
        vx: 0,
        vy: 0,
        angle: randomBetween(-Math.PI, Math.PI),
        angularVelocity: 0,
        restitution: asset.bounce,
        friction: asset.friction,
        windPhase: randomBetween(0, Math.PI * 2),
        state: "waiting",
        appearedAt: performance.now() - (immediate ? 360 : 0),
        stationaryTime: 0,
      });
      return true;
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
          const body = bodies[i];
          if (body.state !== "falling") continue;
          for (let j = 0; j < bodies.length; j += 1) {
            if (j !== i && (j > i || bodies[j].state === "settled")) resolvePair(body, bodies[j]);
          }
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
          landedSinceSave = true;
        }
      }
    };

    const draw = (time) => {
      context.clearRect(0, 0, width, height);
      if (archived.length) context.drawImage(archiveCanvas, 0, 0, archiveCanvas.width, archiveCanvas.height, 0, 0, width, height);
      canvas.dataset.waiting = String(bodies.filter((body) => body.state === "waiting").length);
      canvas.dataset.falling = String(bodies.filter((body) => body.state === "falling").length);
      canvas.dataset.settled = String(archived.length + bodies.filter((body) => body.state === "settled").length);
      for (const body of bodies) {
        const entrance = Math.min(1, Math.max(0, (time - body.appearedAt) / 360));
        paintBody(context, body, entrance);
      }
    };

    const paintBody = (target, body, entrance = 1) => {
      target.save();
      target.translate(body.x, body.y);
      target.rotate(body.angle);
      const scale = 0.78 + entrance * 0.22;
      target.scale(scale, scale);
      target.globalAlpha = 0.97 * entrance;
      target.shadowColor = "rgba(43, 32, 20, 0.17)";
      target.shadowBlur = Math.max(3, body.radius * 0.18);
      target.shadowOffsetY = Math.max(2, body.radius * 0.1);
      target.drawImage(body.asset.image, -body.drawWidth / 2, -body.drawHeight / 2, body.drawWidth, body.drawHeight);
      target.restore();
    };

    const recordBody = (body) => ({
      asset: body.asset,
      baseSize: body.baseSize,
      x: body.x / width,
      elevation: body.state === "settled" ? (groundAt(body.x) - body.radius - body.y) / height : 0,
      angle: body.angle,
    });

    const restoreBody = (entry) => {
      const dimensions = bodyDimensions(entry);
      const x = clamp(entry.x * width, dimensions.radius, width - dimensions.radius);
      return {
        ...entry,
        ...dimensions,
        x,
        y: groundAt(x) - dimensions.radius - entry.elevation * height,
        state: "settled",
        restitution: entry.asset.bounce,
        vx: 0,
        vy: 0,
        angularVelocity: 0,
        appearedAt: 0,
      };
    };

    const archiveBody = (body) => {
      archived.push(recordBody(body));
      paintBody(archiveContext, body);
    };

    const saveVisit = () => {
      if (!restored) return;
      landedSinceSave = false;
      const landed = bodies.filter(({ state }) => state !== "waiting").map(recordBody);
      const serialize = ({ asset, baseSize, x, elevation, angle }) => [asset.src, baseSize, x, elevation, angle];
      try {
        sessionStorage.setItem(visitStorageKey, JSON.stringify([archived.map(serialize), landed.map(serialize)]));
      } catch {
        // The in-memory canvas still persists during page navigation if storage is unavailable.
      }
    };

    const restoreVisit = () => {
      restored = true;
      try {
        const [savedArchive, savedBodies] = JSON.parse(sessionStorage.getItem(visitStorageKey) ?? "[[],[]]");
        const load = ([src, baseSize, x, elevation, angle]) => {
          const asset = assets.find((candidate) => candidate.src === src);
          return asset ? [{ asset, baseSize, x, elevation, angle }] : [];
        };
        archived.push(...savedArchive.flatMap(load));
        for (const body of archived) paintBody(archiveContext, restoreBody(body));
        bodies.push(...savedBodies.flatMap(load).map(restoreBody));
      } catch {
        // Ignore unavailable or invalid session storage.
      }
    };

    const bodyAtPointer = (event) => {
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      let nearest = null;
      let nearestDistance = Infinity;
      for (const body of bodies) {
        if (body.state !== "waiting") continue;
        const distance = Math.hypot(body.x - x, body.y - y);
        if (distance <= body.hitRadius && distance < nearestDistance) {
          nearest = body;
          nearestDistance = distance;
        }
      }
      return nearest;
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
      // Preserve the drop even if the tab is reloaded before it lands.
      saveVisit();
      canvas.style.cursor = "default";
      if (!spawnTimer) {
        nextSpawnAt = performance.now() + randomBetween(2400, 4100);
        scheduleSpawn();
      }
      scheduleFrame();
    };

    const frame = (time) => {
      frameId = 0;
      if (disposed) return;
      const delta = Math.min(0.05, Math.max(0, (time - previousTime) / 1000));
      previousTime = time;

      accumulator += delta;
      const fixedStep = 1 / 60;
      let steps = 0;
      while (accumulator >= fixedStep && steps < 4) {
        if (!reducedMotion.matches && bodies.some((body) => body.state === "falling")) simulate(fixedStep, time);
        accumulator -= fixedStep;
        steps += 1;
      }
      if (landedSinceSave) saveVisit();
      if (isVisible) draw(time);
      if (bodies.some((body) => body.state === "falling" || (isVisible && time - body.appearedAt < 360))) {
        frameId = window.requestAnimationFrame(frame);
      }
    };

    const scheduleFrame = () => {
      if (frameId || (!isVisible && !bodies.some((body) => body.state === "falling"))) return;
      previousTime = performance.now();
      accumulator = 0;
      frameId = window.requestAnimationFrame(frame);
    };

    const scheduleSpawn = () => {
      window.clearTimeout(spawnTimer);
      spawnTimer = 0;
      if (!restored) return;
      const waitingLimit = width < 560 ? 14 : 22;
      let waitingCount = bodies.filter((body) => body.state === "waiting").length;
      const now = performance.now();

      // Catch up when the browser throttles background tabs. Keep attempts bounded.
      for (let attempt = 0; attempt < waitingLimit && waitingCount < waitingLimit && nextSpawnAt <= now; attempt += 1) {
        if (spawnWaitingBody(!isVisible || now - nextSpawnAt >= 360)) waitingCount += 1;
        nextSpawnAt += randomBetween(2400, 4100);
      }
      if (waitingCount >= waitingLimit) return;
      if (nextSpawnAt <= now) nextSpawnAt = now + randomBetween(2400, 4100);
      spawnTimer = window.setTimeout(() => {
        scheduleSpawn();
        scheduleFrame();
      }, nextSpawnAt - now);
    };

    const prepare = () => {
      resize();
      if (!assets.length || width <= 1 || height <= 1) return;
      if (!restored) {
        restoreVisit();
        const openingCount = width < 560 ? 10 : 16;
        for (let i = 0; i < openingCount; i += 1) spawnWaitingBody(true);
      }
      scheduleFrame();
      scheduleSpawn();
    };

    const resizeObserver = new ResizeObserver(prepare);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.12;
      if (isVisible) prepare();
    }, { threshold: 0.12 });
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("click", handleClick);
    window.addEventListener("pagehide", saveVisit);
    document.addEventListener("visibilitychange", prepare);
    resize();

    loadAssets().then((loadedAssets) => {
      if (disposed) return;
      assets = loadedAssets;
      prepare();
    });

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("click", handleClick);
      window.removeEventListener("pagehide", saveVisit);
      document.removeEventListener("visibilitychange", prepare);
      window.clearTimeout(spawnTimer);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="cover-decorations" aria-label="Click the floating ocean keepsakes to let them fall" />;
}
