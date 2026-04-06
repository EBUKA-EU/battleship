// import the needed npm package
import chalk from "chalk";
import fs from "fs";
import readline from "readline-sync";

// ==== Important Functions ====

/**
 * Read a text file and split it by a provided delimiter.
 * @param {string} file File path to read.
 * @param {string} delimiter Split delimiter.
 * @returns {string[]} Parsed file content.
 */
function readFile(file, delimiter) {
  // Handle file read errors gracefully.
  try {
    const map = fs.readFileSync(file, { encoding: "utf-8" });
    return map.replace(/\r/g, "").trim().split(delimiter);
  } catch (error) {
    console.error(chalk.red(`Error reading file: ${error.message}`));
    process.exit(1);
  }
}

/**
 * Display the game welcome message.
 * @param {number} missileCount Number of available missiles.
 * @param {number} numberOfShips Number of ships to sink.
 */
function welcomeUser(missileCount, numberOfShips) {
  console.log(
    chalk.bgBlack.white.bold(`\n WELCOME TO THE BATTLE OF INVISIBLE SHIPS! `),
  );
  console.log(
    chalk.green.bold(
      `You have ${chalk.red(missileCount)} missiles to sink all ${chalk.red(numberOfShips)} ships!`,
    ),
  );
}

/**
 * Render the player's targeting board.
 * @param {string[]} columnLabels The board column labels.
 * @param {string[][]} targetingMap The board state shown to the player.
 */
function displayTargetBoard(columnLabels, targetingMap) {
  const padCell = (cellValue) => {
    const cellChar = String(cellValue);
    if (
      cellChar === hitMark ||
      cellChar === missMark ||
      cellChar === specialHitMark
    )
      return " " + cellChar;
    return cellChar.length === 1 ? " " + cellChar : cellChar.slice(-2);
  };

  const top = "     " + columnLabels.map(padCell).join(" ") + "  ";
  console.log(chalk.bgYellowBright.bold(top));

  for (let i = 0; i < targetingMap.length; i++) {
    const rowLabel = String(i + 1).padStart(2, " ");
    const rowContent = targetingMap[i].map(padCell).join(" ");
    console.log(
      chalk.bgYellowBright(` ${rowLabel} `) +
        chalk.bgWhiteBright(` ${rowContent} `) +
        chalk.bgYellowBright(" "),
    );
  }

  console.log(chalk.bgYellowBright(" ".repeat(top.length)));
}

/**
 * Display turn-by-turn game progress.
 * @param {number} missileCount Number of missiles remaining.
 * @param {number} numberOfShips Number of remaining ship hits.
 */
function showProgress(missileCount, numberOfShips) {
  console.log(`You have ${chalk.blue.bold(missileCount)} missiles remaining!`);
  console.log(`You need ${chalk.blue.bold(numberOfShips)} more hits to win!\n`);
}

/**
 * Prompt the user for a target coordinate.
 * @returns {string} User input converted to uppercase.
 */
function getCoordinate() {
  return readline
    .question("Please enter a target coordinate (e.g. A2, C4, E5): ")
    .trim()
    .toUpperCase();
}

/**
 * Confirm whether the user intends to quit.
 * @returns {boolean} True if the user confirms quit.
 */
function confirmQuit() {
  while (true) {
    const answer = readline
      .question("Are you sure you want to quit the game? (yes/no): ")
      .trim()
      .toUpperCase();

    if (answer === "YES" || answer === "Y") {
      return true;
    } else if (answer === "NO" || answer === "N") {
      return false;
    } else {
      console.log('Invalid answer. Please type "yes" or "no".');
    }
  }
}

/**
 * Validate user coordinate input and map it to board indices.
 * @param {string} userInput Coordinate string.
 * @param {number[]} rowLabels Allowed row labels.
 * @param {string[]} columnLabels Allowed column labels.
 * @returns {[number, number] | null} Row/column indices when valid.
 */
function validateCoordinate(userInput, rowLabels, columnLabels) {
  const columnLetter = userInput[0];
  const rowNumber = userInput.slice(1);

  if (
    columnLabels.includes(columnLetter) &&
    rowLabels.includes(Number(rowNumber))
  ) {
    const columnIndex = columnLetter.charCodeAt(0) - "A".charCodeAt(0);
    const rowIndex = Number(rowNumber) - 1;
    return [rowIndex, columnIndex];
  } else {
    console.log("Target does not exist. Please enter a valid coordinate.");
    return null;
  }
}

/**
 * Check whether a board position has already been targeted.
 * @param {number} rowIndex Row index.
 * @param {number} columnIndex Column index.
 * @param {string[][]} targetingMap Board state.
 * @returns {boolean} True when already targeted.
 */
function checkIfTargeted(rowIndex, columnIndex, targetingMap) {
  return (
    targetingMap[rowIndex][columnIndex] === hitMark ||
    targetingMap[rowIndex][columnIndex] === missMark ||
    targetingMap[rowIndex][columnIndex] === specialHitMark
  );
}

/**
 * Resolve a shot as hit or miss and update board state.
 * @param {number} rowIndex Row index.
 * @param {number} columnIndex Column index.
 * @param {string[][]} mapGrid Hidden map grid.
 * @param {string[][]} targetingMap Player-facing board state.
 * @returns {boolean} True when the shot is a hit.
 */
function checkIfHit(rowIndex, columnIndex, mapGrid, targetingMap) {
  if (mapGrid[rowIndex][columnIndex] === ship) {
    const isSpecial = specialShips.some(
      ([a, b]) => a === rowIndex && b === columnIndex,
    );

    if (isSpecial) {
      console.log(chalk.magenta.bold("BOOOOM - SPECIAL HIT!!! (+2)"));
      targetingMap[rowIndex][columnIndex] = specialHitMark;
      hitCount += 2;
      numberOfShips -= 2;
    } else {
      console.log(chalk.green.bold("HIT!!!"));
      targetingMap[rowIndex][columnIndex] = hitMark;
      hitCount++;
      numberOfShips--;
    }

    return true;
  } else {
    targetingMap[rowIndex][columnIndex] = missMark;
    console.log(chalk.red.bold("MISS!!!"));
    return false;
  }
}

/**
 * Display final win or loss result.
 * @param {number} numberOfShips Remaining ships to sink.
 * @param {number} missileCount Remaining missiles.
 */
function checkIfWon(numberOfShips, missileCount) {
  if (numberOfShips <= 0) {
    console.log(
      chalk.bgYellow.black.bold(
        `\n                GAME WON!!!               \n CONGRATULATIONS, YOU SANK ALL THE SHIPS! `,
      ),
    );
  } else {
    console.log(
      chalk.bgRed.white.bold(
        `\n GAME OVER-YOU HAVE ${missileCount} MISSILES REMAINING \n    YOU LOSE - BETTER LUCK NEXT TIME!    `,
      ),
    );
  }
}

// ==== MAIN GAME SETUP ====

// read in text file
const mapArray = readFile("map.txt", "\n");

// define a 2D target map and its properties
const mapGrid = [];
const ship = "1";
let numberOfShips;

let row = [];
for (let i = 0; i < mapArray.length; i++) {
  row = mapArray[i].trim().split(",");
  mapGrid.push(row);
}

// Define a special ship array constant that stores special cordinates in mapGrid
const specialShips = [];
const shipPositions = [];

for (let i = 0; i < mapArray.length; i++) {
  for (let j = 0; j < mapGrid[i].length; j++) {
    if (mapGrid[i][j] === ship) {
      shipPositions.push([i, j]);
    }
  }
}
numberOfShips = shipPositions.length + specialShips.length;

// make 3 positions special
while (specialShips.length < 3 && shipPositions.length > 0) {
  const index = Math.floor(Math.random() * shipPositions.length);
  specialShips.push(shipPositions[index]);
  shipPositions.splice(index, 1);
}

// Create an empty 2D targeting array with same size as mapGrid.
const numberOfRows = mapGrid.length;
const numberOfColumns = row.length;
const targetingMap = new Array(numberOfRows);

// Create each row in the targeting array.
for (let i = 0; i < numberOfRows; i++) {
  targetingMap[i] = new Array(numberOfColumns).fill(" ");
}

// Define board labels.
const rowLabels = [];
const columnLabels = [];

// Get column labels.
for (let i = 0; i < numberOfColumns; i++) {
  columnLabels.push(String.fromCharCode(65 + i));
}
// Get row labels.
for (let i = 0; i < numberOfRows; i++) {
  rowLabels.push(i + 1);
}

// define hit or miss marker
const specialHitMark = chalk.magentaBright.bold("★");
const hitMark = chalk.greenBright.bold("\u2713");
const missMark = chalk.redBright.bold("X");

// Declare additional variables of the targeting map
let missileCount = 30;
let hitCount = 0;

// === MAIN GAME LOOP ===

//displayWelcomeMessage
welcomeUser(missileCount, numberOfShips);

// give condition behind game logic
while (missileCount > 0 && numberOfShips > 0) {
  //display target board and show game process
  displayTargetBoard(columnLabels, targetingMap);
  showProgress(missileCount, numberOfShips);

  let coordinate = null;
  while (!coordinate) {
    // Get coordinate from the user.
    const userInput = getCoordinate();

    // If the user attempts to exit.
    if (userInput === "Q" || userInput === "EXIT") {
      if (confirmQuit()) {
        console.log(chalk.yellow("Game exited by player."));
        process.exit(0);
      } else {
        // continue the game
        console.log("Okay! Continuing the game...\n");
        continue;
      }
    }

    // Validate the coordinate.
    coordinate = validateCoordinate(userInput, rowLabels, columnLabels);
  }

  const [rowIndex, columnIndex] = coordinate;
  // Check whether that coordinate has already been targeted.
  if (checkIfTargeted(rowIndex, columnIndex, targetingMap)) {
    console.log("This position is already targeted, try another one.");
    continue;
  } else {
    // check whether the user hit a ship or not
    checkIfHit(rowIndex, columnIndex, mapGrid, targetingMap);
  }
  //reduce number of missiles after every shot
  missileCount--;
}

// display updated board
displayTargetBoard(columnLabels, targetingMap);

//check if player win or lose
checkIfWon(numberOfShips, missileCount);
