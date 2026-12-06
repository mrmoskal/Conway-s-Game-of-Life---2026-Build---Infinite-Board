// final code here - after full revisions
import * as renderer from "./cameraRenderer.js";
import * as logic from "./gameOfLifeInfinite.js";

// initialize canvas and context
const canvas = document.querySelector(".game-world");
const canvasContext = canvas.getContext("2d");

// initialize other config control elements
const wrapper = document.querySelector("main.wrapper");
const fpsCounter = document.querySelector(".fps-counter");

const fullscreenBtn = document.querySelector(".fullscreen-btn");
const fullscreenBtnCorners = document.querySelectorAll(
  ".fullscreen-btn > .corner",
);

function fullscreenToggleAnim() {
  // toggle classes of html elements - for fullscreen smooth animated transition.
  fullscreenBtnCorners.forEach((corner) => {
    corner.classList.toggle("reverse");
  });
  wrapper.classList.toggle("fullscreen");
}

function main(canvas, canvasContext) {
  const { gridConfig, gridRenderStyleConfig, rendererCameraData } = renderer;
  const cellPosDataGrid = [
    { x: 0, cells: [{ y: -8 }, { y: 0 }, { y: 4 }] },
    { x: 99, cells: [{ y: -1 }, { y: 0 }, { y: 1 }] },
    { x: 100, cells: [{ y: -1 }, { y: 0 }, { y: 1 }] },
    { x: 101, cells: [{ y: -1 }, { y: 0 }, { y: 1 }] },
  ]; // TODO: implement logic.

  renderer.default(
    canvas,
    canvasContext,
    cellPosDataGrid,
    gridConfig,
    gridRenderStyleConfig,
    rendererCameraData,
  );

  // handle fps showcase and control
  const { liveFps } = rendererCameraData;
  const fpsShowcaseInterval = setInterval(() => {
    fpsCounter.textContent = `${liveFps.value}fps`;
  }, 50);

  // handle fullscreen toggling
  fullscreenBtn.addEventListener("click", () => {
    // toggle full screen mode for grid render.
    renderer.fullscreenToggle(canvas, gridRenderStyleConfig);
    fullscreenToggleAnim();
  });
  window.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "f") {
      // logical toggle handled in renderder.initWindowEventListeners() - here we just handle the animation.
      fullscreenToggleAnim();
    }
  });
}

window.addEventListener("load", () => {
  main(canvas, canvasContext);
});
