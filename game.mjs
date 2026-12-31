/**
 * Battleship rules, kept separate from the terminal code so they can be tested.
 */

const SHIP = "1";
const WATER = "0";

/**
 * Turn the map file's text into a grid.
 * @param {string} text Rows of comma-separated 0s (water) and 1s (ship).
 * @returns {string[][]} The map grid.
 */
export function parseMap(text) {
  const grid = text
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(",").map((cell) => cell.trim()));

  const width = grid[0].length;
  if (width > 26 || grid.some((row) => row.length !== width)) {
    throw new Error("every row must have the same number of columns, up to 26");
  }
  if (grid.flat().some((cell) => cell !== SHIP && cell !== WATER)) {
    throw new Error("the map can only contain 0 and 1");
  }
  if (!grid.flat().includes(SHIP)) {
    throw new Error("the map has no ships");
  }
  return grid;
}

/**
 * Set up a new game. A few random ship cells become special and count as 2 hits.
 * @param {string[][]} mapGrid Hidden map grid.
 * @param {number} missileCount Number of available missiles.
 * @param {number} specialCount Number of special ship cells.
 * @returns {object} The game state.
 */
export function createGame(mapGrid, missileCount = 30, specialCount = 3) {
  const shipPositions = [];
  mapGrid.forEach((row, rowIndex) =>
    row.forEach((cell, columnIndex) => {
      if (cell === SHIP) shipPositions.push(`${rowIndex},${columnIndex}`);
    }),
  );

  const shipCount = shipPositions.length;
  const specialShips = new Set();
  while (specialShips.size < specialCount && shipPositions.length > 0) {
    const index = Math.floor(Math.random() * shipPositions.length);
    specialShips.add(shipPositions.splice(index, 1)[0]);
  }

  return {
    mapGrid,
    specialShips,
    missileCount,
    // special cells count twice, so add them again to need every ship cell
    hitsNeeded: shipCount + specialShips.size,
    // what the player sees: null, "hit", "special" or "miss" for each cell
    targetingMap: mapGrid.map((row) => row.map(() => null)),
  };
}

/**
 * Convert a coordinate such as "A2" to board indices.
 * @param {string} userInput Coordinate entered by the player.
 * @param {string[][]} mapGrid Map grid, used for the board size.
 * @returns {[number, number] | null} Row and column indices, or null if invalid.
 */
export function parseCoordinate(userInput, mapGrid) {
  const match = /^([A-Z])\s*(\d+)$/.exec(userInput.trim().toUpperCase());
  if (!match) return null;

  const columnIndex = match[1].charCodeAt(0) - "A".charCodeAt(0);
  const rowIndex = Number(match[2]) - 1;
  return mapGrid[rowIndex]?.[columnIndex] === undefined
    ? null
    : [rowIndex, columnIndex];
}

/**
 * Fire at a cell and update the game. Repeated targets don't use a missile.
 * @param {object} game Game state from createGame.
 * @param {number} rowIndex Row index.
 * @param {number} columnIndex Column index.
 * @returns {"hit" | "special" | "miss" | "repeat"} The result of the shot.
 */
export function fire(game, rowIndex, columnIndex) {
  if (game.targetingMap[rowIndex][columnIndex]) return "repeat";

  let result = "miss";
  if (game.mapGrid[rowIndex][columnIndex] === SHIP) {
    const isSpecial = game.specialShips.has(`${rowIndex},${columnIndex}`);
    result = isSpecial ? "special" : "hit";
    game.hitsNeeded -= isSpecial ? 2 : 1;
  }

  game.targetingMap[rowIndex][columnIndex] = result;
  game.missileCount--;
  return result;
}

/**
 * Get the current game status.
 * @param {object} game Game state from createGame.
 * @returns {"won" | "lost" | "playing"} The status.
 */
export function getStatus(game) {
  if (game.hitsNeeded === 0) return "won";
  return game.missileCount > 0 ? "playing" : "lost";
}
