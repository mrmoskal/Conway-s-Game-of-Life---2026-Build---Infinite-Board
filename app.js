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
    // Top-left gun (fires down-right toward center)
    { x: 25, y: 19 },
    { x: 25, y: 20 },
    { x: 26, y: 19 },
    { x: 26, y: 20 },
    { x: 35, y: 19 },
    { x: 35, y: 20 },
    { x: 35, y: 21 },
    { x: 36, y: 18 },
    { x: 36, y: 22 },
    { x: 37, y: 17 },
    { x: 37, y: 23 },
    { x: 38, y: 17 },
    { x: 38, y: 23 },
    { x: 39, y: 20 },
    { x: 40, y: 18 },
    { x: 40, y: 22 },
    { x: 41, y: 19 },
    { x: 41, y: 20 },
    { x: 41, y: 21 },
    { x: 42, y: 20 },
    { x: 45, y: 17 },
    { x: 45, y: 18 },
    { x: 45, y: 19 },
    { x: 46, y: 17 },
    { x: 46, y: 18 },
    { x: 46, y: 19 },
    { x: 47, y: 16 },
    { x: 47, y: 20 },
    { x: 49, y: 15 },
    { x: 49, y: 16 },
    { x: 49, y: 20 },
    { x: 49, y: 21 },
    { x: 59, y: 17 },
    { x: 59, y: 18 },
    { x: 60, y: 17 },
    { x: 60, y: 18 },

    // Top-right gun (fires down-left toward center)
    { x: 175, y: 19 },
    { x: 175, y: 20 },
    { x: 174, y: 19 },
    { x: 174, y: 20 },
    { x: 165, y: 19 },
    { x: 165, y: 20 },
    { x: 165, y: 21 },
    { x: 164, y: 18 },
    { x: 164, y: 22 },
    { x: 163, y: 17 },
    { x: 163, y: 23 },
    { x: 162, y: 17 },
    { x: 162, y: 23 },
    { x: 161, y: 20 },
    { x: 160, y: 18 },
    { x: 160, y: 22 },
    { x: 159, y: 19 },
    { x: 159, y: 20 },
    { x: 159, y: 21 },
    { x: 158, y: 20 },
    { x: 155, y: 17 },
    { x: 155, y: 18 },
    { x: 155, y: 19 },
    { x: 154, y: 17 },
    { x: 154, y: 18 },
    { x: 154, y: 19 },
    { x: 153, y: 16 },
    { x: 153, y: 20 },
    { x: 151, y: 15 },
    { x: 151, y: 16 },
    { x: 151, y: 20 },
    { x: 151, y: 21 },
    { x: 141, y: 17 },
    { x: 141, y: 18 },
    { x: 140, y: 17 },
    { x: 140, y: 18 },

    // Bottom-left gun (fires up-right toward center)
    { x: 25, y: 141 },
    { x: 25, y: 140 },
    { x: 26, y: 141 },
    { x: 26, y: 140 },
    { x: 35, y: 141 },
    { x: 35, y: 140 },
    { x: 35, y: 139 },
    { x: 36, y: 142 },
    { x: 36, y: 138 },
    { x: 37, y: 143 },
    { x: 37, y: 137 },
    { x: 38, y: 143 },
    { x: 38, y: 137 },
    { x: 39, y: 140 },
    { x: 40, y: 142 },
    { x: 40, y: 138 },
    { x: 41, y: 141 },
    { x: 41, y: 140 },
    { x: 41, y: 139 },
    { x: 42, y: 140 },
    { x: 45, y: 143 },
    { x: 45, y: 142 },
    { x: 45, y: 141 },
    { x: 46, y: 143 },
    { x: 46, y: 142 },
    { x: 46, y: 141 },
    { x: 47, y: 144 },
    { x: 47, y: 140 },
    { x: 49, y: 145 },
    { x: 49, y: 144 },
    { x: 49, y: 140 },
    { x: 49, y: 139 },
    { x: 59, y: 143 },
    { x: 59, y: 142 },
    { x: 60, y: 143 },
    { x: 60, y: 142 },

    // Bottom-right gun (fires up-left toward center)
    { x: 175, y: 141 },
    { x: 175, y: 140 },
    { x: 174, y: 141 },
    { x: 174, y: 140 },
    { x: 165, y: 141 },
    { x: 165, y: 140 },
    { x: 165, y: 139 },
    { x: 164, y: 142 },
    { x: 164, y: 138 },
    { x: 163, y: 143 },
    { x: 163, y: 137 },
    { x: 162, y: 143 },
    { x: 162, y: 137 },
    { x: 161, y: 140 },
    { x: 160, y: 142 },
    { x: 160, y: 138 },
    { x: 159, y: 141 },
    { x: 159, y: 140 },
    { x: 159, y: 139 },
    { x: 158, y: 140 },
    { x: 155, y: 143 },
    { x: 155, y: 142 },
    { x: 155, y: 141 },
    { x: 154, y: 143 },
    { x: 154, y: 142 },
    { x: 154, y: 141 },
    { x: 153, y: 144 },
    { x: 153, y: 140 },
    { x: 151, y: 145 },
    { x: 151, y: 144 },
    { x: 151, y: 140 },
    { x: 151, y: 139 },
    { x: 141, y: 143 },
    { x: 141, y: 142 },
    { x: 140, y: 143 },
    { x: 140, y: 142 },
  ];

  let gameOfLifePopulation = logic
    .population()
    .initPopulation(cellPosDataGrid)
    .sort();

  // population getters & setters
  const getPopulation = () => gameOfLifePopulation;
  const getPopulationCols = () => gameOfLifePopulation.cols;
  const setPopulation = (value) => (gameOfLifePopulation = value);

  renderer.cameraLogicFull(
    canvas,
    canvasContext,
    getPopulationCols,
    gridConfig,
    gridRenderStyleConfig,
    rendererCameraData,
  );

  // GOL loop
  const fpsDataWrapper = {
    fps: () => renderer.rendererCameraData.fps,
    fpsMults: renderer.rendererCameraData.fpsMults, // preset values that don't update
    fpsMultIndex: () => renderer.rendererCameraData.fpsMultIndex,
    isRendering: () => renderer.rendererCameraData.isRendering,
  };
  logic.generationLoop(getPopulation, setPopulation, fpsDataWrapper);

  // handle fps showcase and control
  const { liveFps } = renderer.rendererCameraData;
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
