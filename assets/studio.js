(() => {
  "use strict";

  const stage = document.querySelector(".studio-stage");
  const canvas = stage.querySelector("canvas");
  const start = document.querySelector("#studio-start");
  const controls = document.querySelector("#studio-controls");
  const status = document.querySelector("#studio-status");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const initialYaw = -0.43;
  const initialPitch = 0.22;
  let yaw = initialYaw;
  let pitch = initialPitch;
  let frame = 0;
  let activePointer = null;
  let previousX = 0;
  let previousY = 0;
  let viewer;
  let observer;

  function draw() {
    frame = 0;
    viewer?.render(yaw, pitch);
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    if (!viewer || !stage.clientWidth || !stage.clientHeight) return;
    viewer.resize(stage.clientWidth, stage.clientHeight);
    requestDraw();
  }

  function restorePreview() {
    observer?.disconnect();
    window.removeEventListener("resize", resize);
    cancelAnimationFrame(frame);
    frame = 0;
    viewer?.dispose();
    viewer = undefined;
    activePointer = null;
    stage.classList.remove("is-interactive");
    controls.hidden = true;
    start.hidden = false;
    start.disabled = false;
  }

  function showFailure() {
    const moveFocus = controls.contains(document.activeElement);
    restorePreview();
    status.textContent = "El visor 3D no está disponible en este dispositivo.";
    if (moveFocus) start.focus();
  }

  start.addEventListener("click", async () => {
    start.disabled = true;
    status.textContent = "Cargando visor 3D…";
    try {
      const { mountStudioScene } = await import("./studio-scene.min.js");
      viewer = mountStudioScene(canvas, showFailure);
      yaw = initialYaw;
      pitch = initialPitch;
      viewer.resize(stage.clientWidth, stage.clientHeight);
      viewer.render(yaw, pitch);
      stage.classList.add("is-interactive");
      start.hidden = true;
      controls.hidden = false;
      status.textContent = "Arrastrá el modelo o usá los controles para girarlo.";
      if ("ResizeObserver" in window) {
        observer = new ResizeObserver(resize);
        observer.observe(stage);
      } else {
        window.addEventListener("resize", resize);
      }
      controls.querySelector("button").focus();
    } catch {
      showFailure();
    }
  });

  controls.addEventListener("click", (event) => {
    const action = event.target.closest("button")?.value;
    if (action === "close") {
      restorePreview();
      status.textContent = "";
      start.focus();
      return;
    }
    if (action === "reset") {
      yaw = initialYaw;
      pitch = initialPitch;
    } else if (action === "left" || action === "right") {
      yaw += action === "left" ? -0.38 : 0.38;
    }
    if (motion.matches) draw();
    else requestDraw();
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (!viewer || activePointer !== null || event.button !== 0) return;
    activePointer = event.pointerId;
    previousX = event.clientX;
    previousY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== activePointer) return;
    yaw += (event.clientX - previousX) * 0.009;
    pitch = Math.max(-0.9, Math.min(0.9, pitch + (event.clientY - previousY) * 0.008));
    previousX = event.clientX;
    previousY = event.clientY;
    requestDraw();
  });

  canvas.addEventListener("lostpointercapture", (event) => {
    if (event.pointerId === activePointer) activePointer = null;
  });

  start.hidden = false;
})();
