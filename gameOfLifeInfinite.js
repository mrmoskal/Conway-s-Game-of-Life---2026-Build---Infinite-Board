// "data structure" for game of life (just an array of arrays - to make the javascript equivelent to a dynamic matrix with additional fitures)
const cell = (posY) => {
  return { y: posY };
};

const col = (posX, liveCells = []) => {
  return {
    x: posX,
    cells: liveCells,

    // functions:
    addCell: function (posY) {
      // add if does not exist
      let currCell = this.cells.find((currCells) => currCells.y === posY);
      if (currCell) return currCell; // cell exists already

      currCell = cell(posY);
      this.cells.push(currCell);
      return currCell;
    },
    sortCells: function () {
      // sort accending
      this.cells.sort((cell1, cell2) => cell1.y - cell2.y);
    },
    canHaveNeighbourWithCol: function (givenCol) {
      return givenCol && Math.abs(this.x - givenCol.x) <= 1;
    },
    getCellNeighboursWithCol: function (cellIndex, givenCol) {
      // assume sorted.
      if (!this.canHaveNeighbourWithCol(givenCol)) return []; // no neighbours
      const currentCell = this.cells[cellIndex];
      if (!currentCell) return []; // no cell - argo: no neighbours

      // fillter from cells array to return only neighbours:
      return givenCol.cells.filter((cellOfGivenCol) => {
        const distY = Math.abs(currentCell.y - cellOfGivenCol.y),
          distX = Math.abs(this.x - givenCol.x),
          isSameCell = distX === 0 && distY === 0;

        return distY <= 1 && !isSameCell;
      });
    },
  };
};

export const population = () => {
  return {
    stateChecker: {
      /*
        enforces cell state rules:
        * (1) neighbour count < 2 ==> death (unpopulated)
        * (2) neighbour count > 3 ==> death (over-populated)
        * (3) neighbour count between 2 & 3 ==> same state
        * (4) neighbour count == 3 && state == dead ==> live (reproduction)
      */
      shouldSurvive: function (liveNeighbourCount) {
        return liveNeighbourCount === 2 || liveNeighbourCount === 3;
      },
      shouldArise: function (liveNeighbourCount) {
        return liveNeighbourCount === 3;
      },
    }, // check state of cells - struct of Game of Life rules.
    cols: [],

    // functions:
    addCol: function (posX) {
      // add if does not exist
      let currCol = this.cols.find((currCol) => currCol.x === posX);
      if (currCol) return currCol; // column exists already

      currCol = col(posX);
      this.cols.push(currCol);
      return currCol;
    },
    addCell: function (posX, posY) {
      // add if does not exist
      const currCol = this.addCol(posX); // will add only if there wasn't any
      return currCol.addCell(posY); // return created/found cell
    },
    initPopulation: function (coordinatesArr = []) {
      // assume input type as array of coordinates (example: [{x: 0, y: 0}, {x: 1, y: -1}, {x: 1, y: 0}, {x: 1, y: 1}])
      // preferred input is to be sorted - by x, and then by y (if not sorted - population.sort() exists)
      coordinatesArr.forEach((coordinate) => {
        const { x, y } = coordinate;
        this.addCell(x, y);
      });
      return this;
    },
    sortCols: function () {
      this.cols.sort((col1, col2) => col1.x - col2.x);
      return this;
    },
    sortCells: function () {
      this.cols.forEach((currCol) => currCol.sortCells());
      return this;
    },
    sort: function () {
      return this.sortCells().sortCols(); // time complexity of O(m*log(m) + m*n*log(n))
    },
    getCellNeighbours: function (colIndex, cellIndex) {
      // assume sorted.
      const givenCol = this.cols[colIndex];
      if (!givenCol) return []; // no col - argo: no neighbours

      let neighbours = [];
      for (let i = colIndex - 1; i <= colIndex + 1; i++) {
        if (this.cols[i] && givenCol.canHaveNeighbourWithCol(this.cols[i])) {
          neighbours = neighbours.concat(
            givenCol.getCellNeighboursWithCol(cellIndex, this.cols[i]),
          );
        }
      }

      return neighbours;
    },

    /*
     * nextGeneration function time complexity:
     * O(m*n) + O(k) + O(m*log(m) + m*n*log(n)) --> m: columns, n: cells in each column (n may very for each column), k: num of overall all possibe dead cells near cell, aka dead cells that need a check for possible reanimation
     * ==> O(mn + mlog(m) + mnlog(n) + k)
     * ==> O(mn(log(n) + 1) + mlog(m) + k)
     *** finaliazed time complexity: O(mnlog(n) + mlog(m)) *under certain assumptions*
     */
    nextGeneration: function () {
      // assume sorted
      const nextPop = population();
      const neighborCounts = new Map();

      // Evaluate live cells and record neighbor counts for dead cell reproduction
      this.cols.forEach((currCol, colIndex) => {
        currCol.cells.forEach((currCell, cellIndex) => {
          const liveNeighbours = this.getCellNeighbours(colIndex, cellIndex);
          if (this.stateChecker.shouldSurvive(liveNeighbours.length)) {
            nextPop.addCell(currCol.x, currCell.y);
          }

          for (let distX = -1; distX <= 1; distX++) {
            for (let distY = -1; distY <= 1; distY++) {
              if (distX === 0 && distY === 0) continue; // skip current cell
              const key = `${currCol.x + distX},${currCell.y + distY}`;
              neighborCounts.set(key, (neighborCounts.get(key) || 0) + 1);
            }
          }
        });
      });

      // Evaluate dead cells for reproduction
      neighborCounts.forEach((count, key) => {
        if (this.stateChecker.shouldArise(count)) {
          const [x, y] = key.split(",").map(Number);
          nextPop.addCell(x, y);
        }
      });

      return nextPop.sort(); // population must be sorted for this function to work - as assumed above.
    },
  };
};

function setNextPopulation(
  getPopulation, // a getter function for given population
  setPopulation, // a setter function for given population
) {
  // set the next generation population
  const currGeneration = getPopulation();
  setPopulation(currGeneration.nextGeneration());
}

export function generationLoop(
  getPopulation, // a getter function for given population
  setPopulation, // a setter function for given population
  fpsData, // object of FPS limt data
) {
  // the loop handler for the generation lopping in game of life
  let prevTime = performance.now();
  const gameOfLifeLoop = setInterval(() => {
    const { fps, fpsMults, fpsMultIndex, isRendering } = {
      fps: fpsData.fps(),
      fpsMults: fpsData.fpsMults, // preset values that don't update - not getter function
      fpsMultIndex: fpsData.fpsMultIndex(),
      isRendering: fpsData.isRendering(),
    }; // wrapper that passes fps data for rendering under current fps restrictions
    const frameRenderDuration = 1000 / (fps * fpsMults[fpsMultIndex]);

    const currentTime = performance.now();
    if (prevTime + frameRenderDuration <= currentTime && isRendering) {
      setNextPopulation(getPopulation, setPopulation);
    }
  }, 0);
}
