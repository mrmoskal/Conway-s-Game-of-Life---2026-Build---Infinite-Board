export const gridConfig = {
  cellWidth: 50,
  cellHeight: 50,
};

export const gridRenderStyleConfig = {
  // cell render style:
  cellIsBorder: false,
  cellBorderColor: "grey",
  cellColorTypes: ["single-color", "gradient", "image", "animated"],
  cellCurrColorTypeIndex: 0,
  cellColor: "white",
  cellGradient: {
    degree: "45deg",
    colors: ["white", "lightgray", "gray", "darkgray"],
    gradiantTypes: ["linear", "radial", "conic"],
    gradiantTypeIndex: 0,
  },

  // grid render style:
  gridIsShowLines: true,
  gridLineColor: "black",
  gridIsFullScreen: false,
};

export const rendererCameraData = {
  // position
  x: 0,
  y: 0,
  lastX: 0,
  lastY: 0,

  // dragging state
  isDragging: false,

  // zoom config
  zoom: 1,
  minZoom: 0.1,
  maxZoom: 5,

  // frame rate config
  fps: 60,
  fpsMults: [0.25, 0.5, 1, 2, 4],
  fpsMultIndex: 3, // default fps multiplier -> set to default fps (aka: 1mult).

  // live fps tracking
  liveFps: { value: 0, lastTime: null },

  // render loop state
  isRendering: true,
};

function clampNum(num, min, max) {
  return Math.min(Math.max(num, min), max);
}

function cellScaleCorrection(gridConfig, cameraData) {
  // convert raw cell coordinates (always difference on 1 unit of space between cells) to corrected cordinate per cell size and camera zoom.
  const { cellWidth, cellHeight } = gridConfig;
  const zoom = clampNum(
    cameraData.zoom,
    cameraData.minZoom,
    cameraData.maxZoom,
  ); // clamp zoom value.

  return {
    width: cellWidth * zoom,
    height: cellHeight * zoom,
  };
}

function drawGridLines(
  canvas,
  canvasContext,
  gridConfig,
  cameraData,
  gridLineColor,
) {
  // draw grid lines on canvas for each frame.
  const { x: cameraX, y: cameraY } = cameraData;
  const { width: scaledCellWidth, height: scaledCellHeight } =
    cellScaleCorrection(gridConfig, cameraData);
  const startX = cameraX % scaledCellWidth,
    startY = cameraY % scaledCellHeight;

  canvasContext.strokeStyle = gridLineColor;
  canvasContext.lineWidth = 1;
  canvasContext.beginPath();
  // vertical lines:
  for (let x = startX; x < canvas.width; x += scaledCellWidth) {
    canvasContext.moveTo(x, 0);
    canvasContext.lineTo(x, canvas.height);
  }
  // horizontal lines:
  for (let y = startY; y < canvas.height; y += scaledCellHeight) {
    canvasContext.moveTo(0, y);
    canvasContext.lineTo(canvas.width, y);
  }
  canvasContext.stroke();
}

export function resizeCanvas(canvas) {
  // resize canvas to fit window size.
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

export function fullscreenToggle(canvas, gridRenderStyleConfig) {
  // toggle full screen mode for grid render.
  gridRenderStyleConfig.gridIsFullScreen =
    !gridRenderStyleConfig.gridIsFullScreen;

  resizeCanvas(canvas, gridRenderStyleConfig.gridIsFullScreen);
}

function renderIndevidualCell(
  canvasContext,
  posX,
  posY,
  scaledCellWidth,
  scaledCellHeight,
  gridConfig,
  gridRenderStyleConfig,
  cameraData,
) {
  // render a single cell on the grid.
  canvasContext.fillStyle = gridRenderStyleConfig.cellColor;
  canvasContext.fillRect(posX, posY, scaledCellWidth, scaledCellHeight);

  if (gridRenderStyleConfig.cellIsBorder) {
    canvasContext.strokeStyle = gridRenderStyleConfig.cellBorderColor;
    canvasContext.lineWidth = 1;
    canvasContext.strokeRect(posX, posY, scaledCellWidth, scaledCellHeight);
  }
}

export function render(
  canvas,
  canvasContext,
  positionsGrid,
  gridConfig,
  gridRenderStyleConfig,
  cameraData,
) {
  // draw render on canvas for each frame.
  canvasContext.clearRect(0, 0, canvas.width, canvas.height); // clear grid from previuos data.

  // draw cells based on cell x&y possition (calculated to aggust to cell size):
  const { width: scaledCellWidth, height: scaledCellHeight } =
    cellScaleCorrection(gridConfig, cameraData); // recalculate cell size based on level of camera in/out zoom.

  // set camera render boundery.
  const renderStartX = Math.floor(-cameraData.x / scaledCellWidth),
    renderStartY = Math.floor(-cameraData.y / scaledCellHeight),
    renderEndX = Math.ceil((canvas.width - cameraData.x) / scaledCellWidth),
    renderEndY = Math.ceil((canvas.height - cameraData.y) / scaledCellHeight);

  // draw cells inside camera offset:
  positionsGrid.forEach((cellRow) => {
    if (cellRow.x < renderStartX || cellRow.x > renderEndX) return;
    cellRow["cells"].forEach((cell) => {
      if (cell.y < renderStartY || cell.y > renderEndY) return;
      const recalcCellX = cellRow.x * scaledCellWidth + cameraData.x,
        recalcCellY = cell.y * scaledCellHeight + cameraData.y;

      // debug -->
      // console.log(
      //   `x: ${cellRow.x}, y: ${cell.y} ==> recalc: (${recalcCellX}, ${recalcCellY})`,
      // );
      renderIndevidualCell(
        canvasContext,
        recalcCellX,
        recalcCellY,
        scaledCellWidth,
        scaledCellHeight,
        gridConfig,
        gridRenderStyleConfig,
        cameraData,
      );
    });
  });

  // draw a grid - for visually seperating cells based on position:
  const { gridIsShowLines } = gridRenderStyleConfig;
  if (gridIsShowLines) {
    drawGridLines(
      canvas,
      canvasContext,
      gridConfig,
      cameraData,
      gridRenderStyleConfig.gridLineColor,
    );
  }
}

export function renderLoop(
  canvas,
  canvasContext,
  getPositionsGrid, // getter function for getting updated position grid
  gridConfig,
  gridRenderStyleConfig,
  cameraData,
) {
  // render frames based on fps config
  let prevTime = performance.now();
  const renderFrame = () => {
    const { fps, fpsMults, fpsMultIndex, liveFps } = cameraData;
    const frameRenderDuration = 1000 / (fps * fpsMults[fpsMultIndex]);

    const currentTime = performance.now();
    if (
      prevTime + frameRenderDuration <= currentTime &&
      cameraData.isRendering
    ) {
      if (liveFps.lastTime !== null) {
        const deltaTimeSeconds = (currentTime - liveFps.lastTime) / 1000;
        liveFps.value = (1 / deltaTimeSeconds).toFixed(1);
      }
      liveFps.lastTime = currentTime;

      const positionsGrid = getPositionsGrid();
      render(
        canvas,
        canvasContext,
        positionsGrid,
        gridConfig,
        gridRenderStyleConfig,
        cameraData,
      );
      prevTime = currentTime;
      // console.log(`x:${cameraData.x}, y:${cameraData.y}`); // debug.
    }
    requestAnimationFrame(renderFrame); // make render recursive.
  };

  resizeCanvas(canvas, gridRenderStyleConfig.gridIsFullScreen); // make sure canvas resized before first render.
  requestAnimationFrame(renderFrame); // render recursivelly (render speed upto max fps set per fps config).
}

export function initWindowEventListeners(
  canvas,
  canvasContext,
  positionsGrid,
  gridConfig,
  gridRenderStyleConfig,
  cameraData,
) {
  // handle grid movement on pointer drag.
  window.addEventListener("pointermove", (event) => {
    if (!cameraData.isDragging) {
      return;
    }
    // update camera position based on pointer movement:
    const deltaX = event.clientX - cameraData.lastX;
    const deltaY = event.clientY - cameraData.lastY;

    cameraData.x += deltaX;
    cameraData.y += deltaY;
    cameraData.lastX = event.clientX;
    cameraData.lastY = event.clientY;
  });
  window.addEventListener("pointerdown", (event) => {
    cameraData.isDragging = true;
    cameraData.lastX = event.clientX;
    cameraData.lastY = event.clientY;
  });
  window.addEventListener("pointerup", (event) => {
    cameraData.isDragging = false;
  });

  window.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "f") {
      fullscreenToggle(canvas, gridRenderStyleConfig);
    }
  }); // handle keyboard shortcuts for camera logic.
  window.addEventListener("wheel", (event) => {
    // handle zooming in/out on mouse wheel scroll.
    const zoomStep = -event.deltaY * 0.001; // adjust zoom step based on scroll delta.
    cameraData.zoom = clampNum(
      cameraData.zoom + zoomStep,
      cameraData.minZoom,
      cameraData.maxZoom,
    );
  }); // handle zooming.
  window.addEventListener("resize", () => {
    resizeCanvas(canvas);
  }); // render after ajusting on window resize.
}

export function cameraLogicFull(
  canvas,
  canvasContext,
  positionsGrid,
  gridConfig,
  gridRenderStyleConfig,
  cameraData,
) {
  initWindowEventListeners(
    canvas,
    canvasContext,
    positionsGrid,
    gridConfig,
    gridRenderStyleConfig,
    cameraData,
  );

  renderLoop(
    canvas,
    canvasContext,
    positionsGrid,
    gridConfig,
    gridRenderStyleConfig,
    cameraData,
  );
}

export function debug(canvas, canvasContext) {
  initWindowEventListeners(
    canvas,
    canvasContext,
    [],
    gridConfig,
    gridRenderStyleConfig,
    rendererCameraData,
  );

  renderLoop(
    canvas,
    canvasContext,
    [],
    gridConfig,
    gridRenderStyleConfig,
    rendererCameraData,
  );
}
