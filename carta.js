"use strict";

(() => {
  const canvas = document.getElementById("crystalCanvas");
  const envelopeButton = document.getElementById("envelopeButton");
  const messageCard = document.getElementById("messageCard");
  const replayButton = document.getElementById("replay");

  if (!(canvas instanceof HTMLCanvasElement)
    || !(envelopeButton instanceof HTMLButtonElement)
    || !(messageCard instanceof HTMLElement)
    || !(replayButton instanceof HTMLButtonElement)) {
    throw new Error("Não foi possível iniciar a animação do cartão.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Seu navegador não oferece suporte ao efeito de cristais.");
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colors = ["#fff5df", "#b8e8ff", "#8fcfff", "#d9c9b7", "#ffdae0"];
  let width = 0;
  let height = 0;
  let particles = [];

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  function createParticles() {
    particles = Array.from({ length: Math.round(width * height / 900) }, () => ({
      x: random(width * 0.1, width * 0.9),
      y: random(height * 0.1, height * 0.9),
      radius: random(0.45, 1.45),
      phase: random(0, Math.PI * 2),
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }

  function drawGem(x, y, size) {
    context.beginPath();
    context.moveTo(x, y - size);
    context.lineTo(x + size * 0.28, y - size * 0.28);
    context.lineTo(x + size, y);
    context.lineTo(x + size * 0.28, y + size * 0.28);
    context.lineTo(x, y + size);
    context.lineTo(x - size * 0.28, y + size * 0.28);
    context.lineTo(x - size, y);
    context.lineTo(x - size * 0.28, y - size * 0.28);
    context.closePath();
    context.fill();
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);

    particles.forEach((particle) => {
      const shimmer = reducedMotion ? 0.72 : 0.34 + (Math.sin(time * 0.0018 + particle.phase) + 1) * 0.31;
      context.globalAlpha = shimmer;
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;

    const gemPulse = reducedMotion ? 1 : 0.8 + Math.sin(time * 0.002) * 0.2;
    context.fillStyle = "#fff0ce";
    context.shadowColor = "#fff0ce";
    context.shadowBlur = 12;
    drawGem(width * 0.12, height * 0.18, 4 * gemPulse);
    drawGem(width * 0.88, height * 0.28, 5 * gemPulse);
    drawGem(width * 0.14, height * 0.8, 3 * gemPulse);
    drawGem(width * 0.86, height * 0.82, 4 * gemPulse);
    context.shadowBlur = 0;
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    createParticles();
    draw(0);
  }

  function animate(time) {
    if (envelopeButton.hidden || envelopeButton.classList.contains("is-opening")) {
      return;
    }
    draw(time);
    window.requestAnimationFrame(animate);
  }

  function showMessage() {
    envelopeButton.disabled = true;
    envelopeButton.setAttribute("aria-expanded", "true");
    envelopeButton.classList.add("is-opening");
    window.setTimeout(() => {
      envelopeButton.hidden = true;
      messageCard.hidden = false;
      replayButton.hidden = false;
      window.requestAnimationFrame(() => messageCard.classList.add("is-visible"));
      messageCard.focus();
    }, reducedMotion ? 0 : 560);
  }

  function showEnvelope() {
    messageCard.classList.remove("is-visible");
    replayButton.hidden = true;
    window.setTimeout(() => {
      messageCard.hidden = true;
      envelopeButton.hidden = false;
      envelopeButton.disabled = false;
      envelopeButton.classList.remove("is-opening");
      envelopeButton.setAttribute("aria-expanded", "false");
      envelopeButton.focus();
      if (!reducedMotion) {
        window.requestAnimationFrame(animate);
      }
    }, reducedMotion ? 0 : 400);
  }

  envelopeButton.addEventListener("click", showMessage);
  replayButton.addEventListener("click", showEnvelope);

  if ("ResizeObserver" in window) {
    new ResizeObserver(resizeCanvas).observe(canvas);
  } else {
    window.addEventListener("resize", resizeCanvas);
  }
  resizeCanvas();
  if (!reducedMotion) {
    window.requestAnimationFrame(animate);
  }
})();
