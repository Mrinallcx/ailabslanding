const SPRITE_SIZE = 26;
const INVADER = "/assets/plank-invader.png";
const JUMP = "/assets/plank-jump.png";
const SPOOKED = "/assets/plank-spooked.png";
const WALK = ["/assets/plank-walk-1.png", "/assets/plank-walk-2.png"];
const YARN = [
  "/assets/plank-yarn-1.png",
  "/assets/plank-yarn-2.png",
  "/assets/plank-yarn-3.png",
];

type CardEl = HTMLLIElement;
type Mode =
  | "walk"
  | "pause"
  | "jump"
  | "startled"
  | "yarnIn"
  | "yarnPlay"
  | "yarnOut";

function cardRect(container: HTMLElement, card: Element) {
  const bounds = container.getBoundingClientRect();
  const rect = card.getBoundingClientRect();
  return {
    left: rect.left - bounds.left,
    right: rect.right - bounds.left,
    top: rect.top - bounds.top,
  };
}

function cardWidth(card: Element, container: HTMLElement) {
  const rect = cardRect(container, card);
  return rect.right - rect.left;
}

function isFullyVisible(card: Element, list: HTMLElement) {
  const listRect = list.getBoundingClientRect();
  const rect = card.getBoundingClientRect();
  return rect.left >= listRect.left - 6 && rect.right <= listRect.right + 6;
}

function isPartiallyVisible(card: Element, list: HTMLElement) {
  const listRect = list.getBoundingClientRect();
  const rect = card.getBoundingClientRect();
  return rect.right > listRect.left + 4 && rect.left < listRect.right - 4;
}

const CLICK_SOUND = "/assets/cat-sound.mp3";

let clickAudio: HTMLAudioElement | null = null;

function getClickAudio() {
  if (!clickAudio) {
    clickAudio = new Audio(CLICK_SOUND);
    clickAudio.preload = "auto";
    clickAudio.volume = 0.85;
  }
  return clickAudio;
}

function playClickSound() {
  try {
    const audio = getClickAudio();
    audio.currentTime = 0;
    void audio.play();
  } catch {
    // Ignore playback failures in restrictive browser contexts.
  }
}

function warmUpClickSound() {
  getClickAudio();
}

export function initPlankCharacter(pageRoot: HTMLElement): () => void {
  const container = pageRoot.querySelector<HTMLElement>(
    "section ul.no-scrollbar",
  )?.parentElement;
  const list = container?.querySelector<HTMLElement>("ul.no-scrollbar");
  const canvas = container?.querySelector<HTMLCanvasElement>("canvas");
  const yarnWrap = canvas?.nextElementSibling as HTMLElement | null;
  const yarnImg = yarnWrap?.querySelector<HTMLImageElement>("img");
  const plankWrap = yarnWrap?.nextElementSibling as HTMLElement | null;
  const plankImg = plankWrap?.querySelector<HTMLImageElement>("img");

  if (
    !container ||
    !list ||
    !canvas ||
    !yarnWrap ||
    !yarnImg ||
    !plankWrap ||
    !plankImg
  ) {
    return () => {};
  }

  const ctx = canvas.getContext("2d");
  [...WALK, ...YARN, INVADER, JUMP, SPOOKED].forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  const resizeCanvas = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const getCards = () =>
    Array.from(list.querySelectorAll<CardEl>(":scope > li"));

  const walkSpeed = () => 0.038 + 0.047 * Math.random();

  let currentCard: CardEl | null = null;
  let cardOffset = 0;
  let x = 0;
  let y = 0;
  let direction = 1;
  let mode: Mode = "walk";
  let speed = walkSpeed();
  let walkFrame = 0;
  let pauseUntil = 0;
  let jumpTarget: CardEl | null = null;
  let jumpFrom: CardEl | null = null;
  let jumpStartX = 0;
  let jumpEndX = 0;
  let jumpArc = 0;
  let jumpDuration = 0;
  let jumpStartedAt = 0;
  let startledAt = 0;
  let startledX = 0;
  let startledY = 0;
  let startledPhase1 = 54;
  let startledPhase2 = 90;
  let startledPhase3 = 70;
  let startledSpin = 0;
  let startledSpinScale = 1;
  let startledBurst = 0;
  let startledTilt = 0;
  let yarnCard: CardEl | null = null;
  let yarnX = 0;
  let yarnVelocity = 0;
  let yarnFrame = 0;
  let yarnSprite = "";
  let yarnPlayUntil = 0;
  let yarnPlayCount = 0;
  let yarnPlayNextAt = 0;
  let yarnExitAt = 0;
  let yarnExitDuration = 0;
  let yarnExitStartedAt = 0;
  let yarnAnchor = 0;
  let yarnDirection = 1;
  let yarnJumpUntil = 0;
  let yarnEndAt = 0;
  let lastScrollAt = -1e9;
  let scrollCarry = 0;
  let visible = true;
  let raf = 0;
  let lastTs = performance.now();

  const setPlankSprite = (src: string) => {
    if (plankImg.src.endsWith(src) || plankImg.getAttribute("src") === src) {
      return;
    }
    plankImg.src = src;
  };

  const resetWalk = () => {
    mode = "walk";
    speed = walkSpeed();
  };

  const pause = (minMs: number, rangeMs: number) => {
    pauseUntil = performance.now() + minMs + Math.random() * rangeMs;
    mode = "pause";
  };

  const findNeighbor = (dir: 1 | -1, fullyVisible: boolean) => {
    if (!currentCard) return null;
    const cards = (
      fullyVisible ? getCards().filter((c) => isFullyVisible(c, list)) : getCards().filter((c) => isPartiallyVisible(c, list))
    ).filter((c) => c !== currentCard);
    const here = cardRect(container, currentCard);
    let best: { el: CardEl; gap: number } | null = null;
    let bestGap = Infinity;

    for (const candidate of cards) {
      const rect = cardRect(container, candidate);
      if (dir === 1 && rect.left >= here.right - 2) {
        const gap = rect.left - here.right;
        if (gap < bestGap) {
          bestGap = gap;
          best = { el: candidate, gap };
        }
      } else if (dir === -1 && rect.right <= here.left + 2) {
        const gap = here.left - rect.right;
        if (gap < bestGap) {
          bestGap = gap;
          best = { el: candidate, gap };
        }
      }
    }
    return best;
  };

  const placeOnRandomCard = () => {
    const visibleCards = getCards().filter((c) => isFullyVisible(c, list));
    if (!visibleCards.length) return false;
    currentCard = visibleCards[Math.floor(Math.random() * visibleCards.length)];
    const rect = cardRect(container, currentCard);
    cardOffset = (rect.right - rect.left) / 2;
    y = rect.top;
    x = rect.left + cardOffset;
    resetWalk();
    return true;
  };

  const renderPlank = () => {
    plankWrap.style.transform = `translate(${x - SPRITE_SIZE / 2 - 10}px, ${y - 25 - 10}px)`;
    plankImg.style.transform = `scaleX(${-direction})`;
    plankWrap.style.opacity = "1";
  };

  const clearYarn = () => {
    yarnWrap.style.opacity = "0";
    ctx?.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  };

  const drawYarnLine = (fromX: number, toY: number) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    const endY = toY - 1;
    ctx.beginPath();
    for (let i = 0; i <= 16; i += 1) {
      const t = i / 16;
      const px = yarnAnchor + (fromX - yarnAnchor) * t;
      const py =
        endY +
        2.2 * Math.sin(t * Math.PI * 3 + yarnFrame) * Math.sin(t * Math.PI);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = "#2323ff";
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  };

  const renderYarn = (yarnPosX: number, cardTop: number) => {
    const sprite = YARN[Math.floor(Math.abs(yarnFrame)) % YARN.length];
    if (sprite !== yarnSprite) {
      yarnSprite = sprite;
      yarnImg.src = sprite;
    }
    yarnWrap.style.transform = `translate(${yarnPosX - 7.5}px, ${cardTop - 15}px)`;
    yarnWrap.style.opacity = "1";
  };

  const resetYarnSequence = () => {
    clearYarn();
    yarnCard = null;
    resetWalk();
  };

  const maybeTurn = () => {
    if (!currentCard) return;
    const neighbor = findNeighbor(direction as 1 | -1, true);
    const close = !!neighbor && neighbor.gap < 170;
    const roll = Math.random();
    if (close && roll < 0.68) {
      jumpTo(neighbor.el, direction as 1 | -1);
    } else if (roll < 0.86 || !close) {
      direction *= -1;
      resetWalk();
    } else {
      pause(350, 850);
    }
  };

  const jumpTo = (target: CardEl, dir: 1 | -1) => {
    direction = dir;
    jumpFrom = currentCard;
    jumpTarget = target;
    const fromRect = cardRect(container, currentCard!);
    jumpStartX = cardOffset;
    jumpEndX = dir === 1 ? 13 : cardWidth(target, container) - 13;
    const distance = Math.abs(
      cardRect(container, target).left + jumpEndX - (fromRect.left + jumpStartX),
    );
    jumpArc = Math.min(16, (10 + 0.07 * distance) * (0.82 + 0.5 * Math.random()));
    jumpDuration = Math.max(
      320,
      Math.min(640, 2.6 * distance * (0.82 + 0.4 * Math.random())),
    );
    jumpStartedAt = performance.now();
    mode = "jump";
  };

  const onScroll = () => {
    const delta = list.scrollLeft - scrollLeft;
    scrollLeft = list.scrollLeft;
    if (!delta) return;
    lastScrollAt = performance.now();
    if (mode === "yarnIn" || mode === "yarnPlay" || mode === "yarnOut") {
      resetYarnSequence();
      return;
    }
    if (!visible || !currentCard || (mode !== "walk" && mode !== "pause")) {
      return;
    }
    scrollCarry += delta;
    const threshold = cardWidth(currentCard, container) + 16;
    if (Math.abs(scrollCarry) < threshold) return;
    const dir = scrollCarry > 0 ? 1 : -1;
    const neighbor = findNeighbor(dir as 1 | -1, false);
    if (neighbor) {
      scrollCarry = 0;
      jumpTo(neighbor.el, dir as 1 | -1);
    } else {
      scrollCarry = (scrollCarry > 0 ? 1 : -1) * threshold;
    }
  };

  let scrollLeft = list.scrollLeft;
  list.addEventListener("scroll", onScroll, { passive: true });

  const onPlankClick = (event: PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (yarnCard) {
      clearYarn();
      yarnCard = null;
    }
    startledAt = performance.now();
    startledX = x;
    startledY = y;
    direction = Math.random() < 0.5 ? 1 : -1;
    startledPhase1 = 70 + 55 * Math.random();
    startledPhase2 = 35 + 85 * Math.random();
    startledPhase3 = 130 + 95 * Math.random();
    startledSpinScale = 0.54 * (0.7 + 0.9 * Math.random());
    startledTilt = (Math.random() * 2 - 1) * 18;
    const roll = Math.random();
    if (roll < 0.28) {
      startledSpin =
        (Math.random() < 0.5 ? 1 : -1) *
        (Math.random() < 0.5 ? 360 : 540);
      startledSpinScale *= 0.5;
      startledBurst = direction * (16 + 34 * Math.random());
    } else if (roll < 0.5) {
      startledSpin = 0;
      startledSpinScale *= 0.55;
      startledBurst = direction * (55 + 75 * Math.random());
    } else if (roll < 0.72) {
      startledSpin =
        Math.random() < 0.25
          ? (Math.random() < 0.5 ? 1 : -1) * 360
          : 0;
      startledSpinScale *= 1.2;
      startledBurst = direction * (6 + 14 * Math.random());
    } else {
      startledSpin = 0;
      startledSpinScale *= 1.2;
      startledBurst = direction * (20 + 45 * Math.random());
    }
    mode = "startled";
    playClickSound();
  };

  window.addEventListener("pointerdown", warmUpClickSound, { once: true });
  window.addEventListener("touchend", warmUpClickSound, { once: true });
  plankWrap.addEventListener("pointerdown", onPlankClick);

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
    },
    { threshold: 0 },
  );
  observer.observe(container);

  const tick = (now: number) => {
    const dt = Math.min(48, now - lastTs);
    lastTs = now;
    raf = requestAnimationFrame(tick);

    const yarnMode =
      mode === "yarnIn" || mode === "yarnPlay" || mode === "yarnOut";

    if (!visible) return;

    if (
      !yarnMode &&
      mode !== "startled" &&
      (!currentCard ||
        !container.contains(currentCard) ||
        (mode !== "jump" && !isPartiallyVisible(currentCard, list))) &&
      !placeOnRandomCard()
    ) {
      plankWrap.style.opacity = "0";
      return;
    }

    if (mode === "startled") {
      const elapsed = now - startledAt;
      const total =
        startledPhase1 + startledPhase2 + startledPhase3;
      const progress = Math.min(1, elapsed / total);
      let lift = 0;
      let scale = 0;
      let shakeX = 0;
      let shakeY = 0;
      let spin = 0;

      if (elapsed < startledPhase1) {
        lift = 1 - Math.pow(1 - elapsed / startledPhase1, 3);
        scale = Math.min(1, elapsed / startledPhase1);
      } else if (elapsed < startledPhase1 + startledPhase2) {
        lift = 1;
        scale = 1;
        shakeX = (Math.random() * 2 - 1) * 3.5 * startledSpinScale;
        shakeY = (Math.random() * 2 - 1) * 2.5 * startledSpinScale;
        spin = (Math.random() * 2 - 1) * 12 * startledSpinScale;
      } else {
        const t = (elapsed - startledPhase1 - startledPhase2) / startledPhase3;
        lift = 1 - t;
        scale = 1 - t;
      }

      const eased = progress * progress * (3 - 2 * progress);
      y =
        startledY -
        startledPhase1 * Math.max(0, lift) +
        shakeY;
      x =
        startledX +
        startledBurst * progress +
        Math.sin(progress * Math.PI) * startledTilt +
        shakeX;
      setPlankSprite(SPOOKED);
      renderPlank();
      plankImg.style.transform = `rotate(${startledSpin * eased + spin}deg) scale(${1 + 0.42 * scale}) scaleX(${-direction})`;

      if (elapsed >= total) {
        if (Math.random() < 0.32) direction *= -1;
        if (currentCard && isPartiallyVisible(currentCard, list)) {
          const rect = cardRect(container, currentCard);
          y = rect.top;
          x = Math.max(rect.left + 13, Math.min(rect.right - 13, x));
          cardOffset = x - rect.left;
        }
        resetWalk();
        speed = 0.085 * (0.8 + 0.5 * Math.random());
      }
      return;
    }

    if (yarnMode) {
      if (!yarnCard || !isPartiallyVisible(yarnCard, list)) {
        resetYarnSequence();
        return;
      }
      const rect = cardRect(container, yarnCard);
      y = rect.top;
      const anchorX = rect.left + cardOffset;
      yarnFrame += 0.012 * dt;

      if (mode === "yarnIn") {
        yarnX += yarnVelocity * dt;
        yarnFrame += yarnVelocity * dt * 0.05;
        const target = Math.max(
          rect.left + 10,
          Math.min(rect.right - 10, anchorX + 26 * yarnDirection),
        );
        direction = yarnX >= anchorX ? 1 : -1;
        const reached =
          yarnDirection === 1 ? yarnX >= target : yarnX <= target;
        if (reached) {
          yarnX = target;
          yarnVelocity = 0;
          mode = "yarnPlay";
          yarnPlayUntil = now + 320;
        }
        setPlankSprite(INVADER);
        x = anchorX;
        renderPlank();
        renderYarn(yarnX, rect.top);
        drawYarnLine(yarnX, rect.top);
        return;
      }

      if (mode === "yarnPlay") {
        yarnX += yarnVelocity * dt;
        yarnVelocity *= Math.pow(0.86, dt / 16);
        yarnFrame += yarnVelocity * dt * 0.05;
        const minX = rect.left + 6;
        const maxX = rect.right - 6;
        if (yarnX < minX) {
          yarnX = minX;
          yarnVelocity = -0.5 * Math.abs(yarnVelocity);
        }
        if (yarnX > maxX) {
          yarnX = maxX;
          yarnVelocity = -0.5 * Math.abs(yarnVelocity);
        }
        direction = yarnX >= anchorX ? 1 : -1;

        if (yarnPlayCount > 0 && now >= yarnPlayUntil) {
          yarnVelocity =
            (yarnX >= anchorX ? 1 : -1) *
            (Math.random() < 0.5
              ? 0.26 + 0.2 * Math.random()
              : 0.12 + 0.12 * Math.random());
          yarnJumpUntil = now + 200;
          yarnPlayCount -= 1;
          yarnPlayUntil = now + 260 + 430 * Math.random();
          if (yarnPlayCount === 0) {
            yarnEndAt = now + 400 + 700 * Math.random();
          }
        }

        if (yarnEndAt && now >= yarnEndAt) {
          const listRect = list.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          const left = listRect.left - containerRect.left;
          const right = listRect.right - containerRect.left;
          const roll = Math.random();
          const exitDir =
            roll < 0.5
              ? yarnX - left < right - yarnX
                ? -1
                : 1
              : roll < 0.8
                ? -yarnDirection
                : yarnDirection;
          const bounce = Math.random() < 0.5;
          yarnVelocity =
            exitDir *
            (bounce
              ? 0.2 + 0.14 * Math.random()
              : 0.13 + 0.09 * Math.random());
          if (bounce) {
            yarnJumpUntil = now + 200;
            direction = exitDir;
          }
          yarnExitDuration = bounce
            ? 5 + 6 * Math.random()
            : 1.5 + 2.5 * Math.random();
          yarnExitStartedAt = now;
          mode = "yarnOut";
        }

        let jumpOffset = 0;
        let jumpLift = 0;
        if (now < yarnJumpUntil) {
          const t = Math.sin(Math.PI * (1 - (yarnJumpUntil - now) / 200));
          jumpOffset = 8 * t * direction;
          jumpLift = 4 * t;
          setPlankSprite(JUMP);
        } else {
          setPlankSprite(INVADER);
        }

        y = rect.top - jumpLift;
        x = anchorX + jumpOffset;
        renderPlank();
        renderYarn(yarnX, rect.top);
        drawYarnLine(yarnX, rect.top);
        return;
      }

      yarnX += yarnVelocity * dt;
      yarnFrame += yarnVelocity * dt * 0.05;
      yarnAnchor += (yarnX - yarnAnchor) * Math.min(1, 0.012 * dt);
      direction = yarnVelocity >= 0 ? 1 : -1;

      const elapsed = now - yarnExitStartedAt;
      const wave =
        yarnExitDuration *
        Math.abs(Math.sin((elapsed / 230) * Math.PI)) *
        Math.pow(0.55, elapsed / 230);

      if (now < yarnJumpUntil) {
        const t = Math.sin(Math.PI * (1 - (yarnJumpUntil - now) / 200));
        x = anchorX + 8 * t * direction;
        y = rect.top - 4 * t;
        setPlankSprite(JUMP);
      } else {
        x = anchorX;
        y = rect.top;
        setPlankSprite(INVADER);
      }

      renderPlank();
      renderYarn(yarnX, rect.top - wave);
      drawYarnLine(yarnX, rect.top);

      const listRect = list.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const left = listRect.left - containerRect.left;
      const right = listRect.right - containerRect.left;
      if (yarnX < left - 30 || yarnX > right + 30) {
        resetYarnSequence();
      }
      return;
    }

    if (mode === "pause") {
      if (now >= pauseUntil) {
        if (Math.random() < 0.45) direction *= -1;
        resetWalk();
      }
      const rect = cardRect(container, currentCard!);
      y = rect.top;
      x = rect.left + cardOffset;
      setPlankSprite(INVADER);
      renderPlank();
      return;
    }

    if (mode === "jump") {
      const t = Math.min(1, (now - jumpStartedAt) / jumpDuration);
      const fromRect = cardRect(container, jumpFrom ?? currentCard!);
      const toRect = cardRect(container, jumpTarget ?? currentCard!);
      const startX = fromRect.left + jumpStartX;
      const endX = toRect.left + jumpEndX;
      x = startX + (endX - startX) * t;
      y = fromRect.top + (toRect.top - fromRect.top) * t - jumpArc * Math.sin(Math.PI * t);
      setPlankSprite(JUMP);
      renderPlank();
      if (t >= 1 && jumpTarget) {
        currentCard = jumpTarget;
        cardOffset = jumpEndX;
        const rect = cardRect(container, currentCard);
        y = rect.top;
        x = rect.left + cardOffset;
        resetWalk();
      }
      return;
    }

    const rect = cardRect(container, currentCard!);
    y = rect.top;
    x = rect.left + cardOffset;

    if (
      currentCard &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      now - lastScrollAt > 1500 &&
      isFullyVisible(currentCard, list) &&
      Math.random() < 7e-5 * dt
    ) {
      yarnCard = currentCard;
      const listRect = list.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const left = listRect.left - containerRect.left;
      const right = listRect.right - containerRect.left;
      yarnDirection = Math.random() < 0.5 ? 1 : -1;
      yarnX =
        yarnDirection === 1 ? right + 7.5 + 6 : left - 7.5 - 6;
      yarnVelocity = -yarnDirection * (0.17 + 0.05 * Math.random());
      yarnAnchor = yarnDirection === 1 ? right - 2 : left + 2;
      yarnFrame = 0;
      yarnPlayCount = 2 + Math.floor(3 * Math.random());
      yarnEndAt = 0;
      yarnJumpUntil = 0;
      direction = yarnDirection;
      mode = "yarnIn";
      return;
    }

    if (Math.random() < 6e-4 * dt) {
      pause(350, 850);
      setPlankSprite(INVADER);
      renderPlank();
      return;
    }

    const step = speed * dt;
    cardOffset += step * direction;
    setPlankSprite(WALK[Math.floor((walkFrame += step) / 8) % 2]);

    if (Math.random() < 8e-5 * dt) direction *= -1;

    const innerRight = rect.right - rect.left - 13;
    if (direction === 1 && cardOffset >= innerRight) {
      cardOffset = innerRight;
      x = rect.left + cardOffset;
      maybeTurn();
    } else if (direction === -1 && cardOffset <= 13) {
      cardOffset = 13;
      x = rect.left + cardOffset;
      maybeTurn();
    } else {
      x = rect.left + cardOffset;
    }

    renderPlank();
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (placeOnRandomCard()) {
      setPlankSprite(INVADER);
      renderPlank();
    }
  } else if (placeOnRandomCard()) {
    setPlankSprite(WALK[0]);
    renderPlank();
    raf = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    list.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", resizeCanvas);
    window.removeEventListener("pointerdown", warmUpClickSound);
    window.removeEventListener("touchend", warmUpClickSound);
    plankWrap.removeEventListener("pointerdown", onPlankClick);
  };
}

export function initShowcaseCarousel(pageRoot: HTMLElement): () => void {
  const cleanups: (() => void)[] = [];
  const updateAll = () => {
    pageRoot.querySelectorAll<HTMLElement>("section").forEach((section) => {
      const list = section.querySelector<HTMLElement>("ul.no-scrollbar");
      if (!list) return;

      const leftFade = section.querySelector<HTMLElement>(
        ".bg-gradient-to-r.from-background",
      );
      const rightFade = section.querySelector<HTMLElement>(
        ".bg-gradient-to-l.from-background",
      );
      if (leftFade) {
        leftFade.style.opacity = list.scrollLeft > 8 ? "1" : "0";
      }
      if (rightFade) {
        rightFade.style.opacity =
          list.scrollLeft < list.scrollWidth - list.clientWidth - 8
            ? "1"
            : "0";
      }
    });
  };

  pageRoot.querySelectorAll<HTMLElement>("section").forEach((section) => {
    const list = section.querySelector<HTMLElement>("ul.no-scrollbar");
    if (!list) return;

    const scrollBy = (direction: 1 | -1) => {
      const max = list.scrollWidth - list.clientWidth;
      const amount = list.clientWidth * 0.7;
      const target =
        direction === 1
          ? list.scrollLeft >= max - 8
            ? 0
            : list.scrollLeft + amount
          : list.scrollLeft <= 8
            ? max
            : list.scrollLeft - amount;
      list.scrollTo({ left: target, behavior: "smooth" });
    };

    const prevBtn = section.querySelector<HTMLButtonElement>(
      'button[aria-label^="Previous"]',
    );
    const nextBtn = section.querySelector<HTMLButtonElement>(
      'button[aria-label^="More"]',
    );

    if (!prevBtn || !nextBtn) return;

    const onPrev = () => scrollBy(-1);
    const onNext = () => scrollBy(1);

    prevBtn.addEventListener("click", onPrev);
    nextBtn.addEventListener("click", onNext);
    list.addEventListener("scroll", updateAll, { passive: true });

    cleanups.push(() => {
      prevBtn.removeEventListener("click", onPrev);
      nextBtn.removeEventListener("click", onNext);
      list.removeEventListener("scroll", updateAll);
    });
  });

  window.addEventListener("resize", updateAll);
  updateAll();

  return () => {
    window.removeEventListener("resize", updateAll);
    cleanups.forEach((cleanup) => cleanup());
  };
}
