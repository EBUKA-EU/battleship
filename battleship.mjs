// import the needed npm package
import chalk from "chalk";
import fs from "fs";
import readline from "readline-sync";

// read in file
const map = fs.readFileSync("map.txt", { encoding: "utf-8" });

// split map by new lines to get an array of lines
const mapArray = map.replace(/\r/g, "").trim().split("\n");

// define a 2D target map and its properties
const mapGrid = [];
const ship = "1";
let numberOfShips = 0;

let row = [];
for (let i = 0; i < mapArray.length; i++) {
  row = mapArray[i].trim().split(",");
  mapGrid.push(row);

  for (let j = 0; j < row.length; j++) {
    if (mapGrid[i][j] === ship) {
      numberOfShips += 1;
    }
  }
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

/**
 * Render the player's targeting board.
 * @param {string[]} columnLabels The board column labels.
 * @param {string[][]} targetingMap The board state shown to the player.
 */
function displayTargetBoard(columnLabels, targetingMap) {
  console.log(
    chalk.bgYellowBright.bold("    " + columnLabels.join("  ") + "  "),
  );

  let row, rowContent;
  for (let i = 0; i < targetingMap.length; i++) {
    row = String(i + 1);
    rowContent = targetingMap[i].join("  ");
    if (row.length > 1) {
      console.log(
        chalk.bgYellowBright(row + " ") +
          chalk.bgWhiteBright(" " + rowContent + " ") +
          chalk.bgYellowBright(" "),
      );
    } else {
      console.log(
        chalk.bgYellowBright(" " + row + " ") +
          chalk.bgWhiteBright(" " + rowContent + " ") +
          chalk.bgYellowBright(" "),
      );
    }
  }
  console.log(
    chalk.bgYellowBright(" ".repeat(row.length + rowContent.length) + "    "),
  );
}

// MAIN GAME LOGIC

// Declare game variables.
let missileCount = 5;
let hitCount = 15;

//displayWelcomeMessage
console.log(
  chalk.bgBlack.white.bold(`\n WELCOME TO THE BATTLE OF INVISIBLE SHIPS! `),
);
console.log(
  chalk.green.bold(
    `You have ${chalk.red(missileCount)} missiles to sink all ${chalk.red(numberOfShips)} ships!`,
  ),
);

while (missileCount > 0 && hitCount < numberOfShips) {
  displayTargetBoard(columnLabels, targetingMap);
  // displayProgress
  console.log(`You have ${chalk.blue.bold(missileCount)} missiles remaining!`);
  console.log(
    `You need ${chalk.blue.bold(numberOfShips - hitCount)} more hits to win!\n`,
  );

  const hitMark = chalk.green.bold("\u2713");
  const missMark = chalk.red.bold("X");

  let columnIndex = -1;
  let rowIndex = -1;

  while (true) {
    const userInput = readline
      .question("Please enter a target coordinate (e.g. A2, C4, E5): ")
      .trim()
      .toUpperCase();

    const columnLetter = userInput[0];
    const rowNumber = userInput.slice(1);

    // Validate coordinate.
    if (
      columnLabels.includes(columnLetter) &&
      rowLabels.includes(Number(rowNumber))
    ) {
      columnIndex = userInput[0].charCodeAt(0) - "A".charCodeAt(0);
      rowIndex = Number(rowNumber) - 1;
      break;
    } else {
      console.log("Target does not exist. Please enter a valid coordinate.");
      continue;
    }
  }
  // Skip already targeted positions.
  if (
    targetingMap[rowIndex][columnIndex] === hitMark ||
    targetingMap[rowIndex][columnIndex] === missMark
  ) {
    console.log("This position is already targeted, try another one.");
    continue;
  }

  // Update board based on hit or miss.
  if (mapGrid[rowIndex][columnIndex] === ship) {
    targetingMap[rowIndex][columnIndex] = hitMark;
    hitCount += 1;
    console.log(chalk.green.bold("HIT!!!"));
  } else {
    targetingMap[rowIndex][columnIndex] = missMark;
    console.log(chalk.red.bold("MISS!!!"));
  }
  // decrease missile count after every shot
  missileCount--;
}

// Display updated board.
displayTargetBoard(columnLabels, targetingMap);

// Check if won.
if (hitCount === numberOfShips) {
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
