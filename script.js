"use strict";

(() => {
  const opening = document.getElementById("opening");
  const beginButton = document.getElementById("beginExperience");
  const experience = document.getElementById("experience");
  const roseStage = document.getElementById("roseStage");
  const roseObject = document.getElementById("roseObject");
  const roseImage = document.getElementById("roseImage");
  const petalLayer = document.getElementById("petalLayer");
  const cardLink = document.querySelector(".card-link");

  if (!(opening instanceof HTMLElement)
    || !(beginButton instanceof HTMLButtonElement)
    || !(experience instanceof HTMLElement)
    || !(roseStage instanceof HTMLElement)
    || !(roseObject instanceof HTMLElement)
    || !(roseImage instanceof HTMLImageElement)
    || !(petalLayer instanceof HTMLElement)
    || !(cardLink instanceof HTMLAnchorElement)) {
    throw new Error("Não foi possível iniciar a abertura da surpresa.");
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const openingDelay = reducedMotion ? 0 : 900;
  let rotation = 0;
  let tilt = 0;
  let dragging = false;
  let previousPointerX = 0;
  let previousPointerY = 0;
  let previousFrame = 0;
  let motionStarted = false;

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function setRoseRotation(time) {
    const sway = reducedMotion ? 0 : Math.sin(time * 0.0012) * 2.5;
    roseObject.style.transform = `rotateX(${tilt}deg) rotateY(${rotation}rad) rotateZ(${sway}deg)`;
  }

  function addRoseDepth() {
    for (let index = 1; index <= 5; index += 1) {
      const layer = roseImage.cloneNode();
      layer.removeAttribute("id");
      layer.alt = "";
      layer.draggable = false;
      layer.setAttribute("aria-hidden", "true");
      layer.classList.add("rose-depth");
      layer.style.transform = `translateZ(${-index * 1.2}px) scale(${1 - index * 0.001})`;
      layer.style.filter = `brightness(${0.94 - index * 0.025})`;
      roseObject.insertBefore(layer, roseImage);
    }
  }

  function animateRose(time) {
    if (!dragging && previousFrame) {
      rotation += Math.min(time - previousFrame, 50) * 0.00038;
    }
    previousFrame = time;
    setRoseRotation(time);
    window.requestAnimationFrame(animateRose);
  }

  function setPetalPath(petal, initial) {
    const drift = random(-95, 95);
    petal.style.left = `${random(8, 92)}%`;
    petal.style.setProperty("--fall-distance", `${roseStage.clientHeight + 35}px`);
    petal.style.setProperty("--drift", `${drift}px`);
    petal.style.setProperty("--drift-half", `${drift * 0.5}px`);
    petal.style.setProperty("--turn", `${random(200, 520)}deg`);
    petal.style.setProperty("--turn-half", `${random(80, 240)}deg`);
    petal.style.setProperty("--fall-duration", `${random(5.5, 9)}s`);
    petal.style.setProperty("--fall-delay", initial ? `${random(0, 5)}s` : "0s");
  }

  function createFallingPetals() {
    if (petalLayer.childElementCount > 0) {
      return;
    }

    for (let index = 0; index < 12; index += 1) {
      const petal = document.createElement("span");
      petal.className = "falling-petal";
      setPetalPath(petal, true);
      petal.addEventListener("animationiteration", () => setPetalPath(petal, false));
      petalLayer.append(petal);
    }
  }

  function startRoseMotion() {
    if (motionStarted) {
      return;
    }
    motionStarted = true;
    addRoseDepth();
    createFallingPetals();
    setRoseRotation(0);
    window.requestAnimationFrame(animateRose);
  }

  beginButton.addEventListener("click", () => {
    beginButton.disabled = true;
    experience.hidden = false;
    opening.classList.add("is-closing");
    window.requestAnimationFrame(() => experience.classList.add("is-visible"));
    window.setTimeout(() => {
      opening.hidden = true;
      startRoseMotion();
      cardLink.focus();
    }, openingDelay);
  });

  roseImage.addEventListener("pointerdown", (event) => {
    dragging = true;
    previousPointerX = event.clientX;
    previousPointerY = event.clientY;
    roseImage.setPointerCapture(event.pointerId);
  });
  roseImage.addEventListener("pointermove", (event) => {
    if (!dragging) {
      return;
    }
    rotation += (event.clientX - previousPointerX) * 0.014;
    tilt = Math.max(-24, Math.min(24, tilt + (event.clientY - previousPointerY) * 0.35));
    previousPointerX = event.clientX;
    previousPointerY = event.clientY;
    setRoseRotation(previousFrame);
  });
  roseImage.addEventListener("pointerup", () => { dragging = false; });
  roseImage.addEventListener("pointercancel", () => { dragging = false; });
  roseImage.addEventListener("lostpointercapture", () => { dragging = false; });
  roseImage.addEventListener("dragstart", (event) => event.preventDefault());
})();
