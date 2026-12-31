// import the needed npm package
import chalk from "chalk";
import fs from "fs";
import readline from "readline-sync";
import { createGame, fire, getStatus, parseCoordinate, parseMap } from "./game.mjs";

// what each targeted cell looks like on the board
const marks = {
  hit: chalk.greenBright.bold("\u2713"),
  special: chalk.magentaBright.bold("★"),
  miss: chalk.redBright.bold("X"),
};

// message shown after each shot
const shotMessages = {
  hit: chalk.green.bold("HIT!!!"),
  special: chalk.magenta.bold("BOOOOM - SPECIAL HIT!!! (+2)"),
  miss: chalk.red.bold("MISS!!!"),
  repeat: "This position is already targeted, try another one.",
};

/**
 * Load the map that sits next to this script.
 * @returns {string[][]} The map grid.
 */
function loadMap() {
  try {
    return parseMap(fs.readFileSync(new URL("map.txt", import.meta.url), "utf-8"));
  } catch (error) {
    console.error(chalk.red(`Error reading map.txt: ${error.message}`));
    process.exit(1);
  }
}

/**
 * Display the game welcome message.
 * @param {object} game Game state.
 */
function welcomeUser({ missileCount, hitsNeeded }) {
  console.log(
    chalk.bgBlack.white.bold(`\n WELCOME TO THE BATTLE OF INVISIBLE SHIPS! `),
  );
  console.log(
    chalk.green.bold(
      `You have ${chalk.red(missileCount)} missiles to score ${chalk.red(hitsNeeded)} hits and sink every ship!`,
    ),
  );
  console.log(`Special hits (${marks.special}) count as 2. Enter Q to quit.\n`);
}

/**
 * Render the player's targeting board.
 * @param {(string | null)[][]} targetingMap The board state shown to the player.
 */
function displayTargetBoard(targetingMap) {
  const columnLabels = targetingMap[0].map((_, i) => String.fromCharCode(65 + i));
  const top = "     " + columnLabels.map((label) => ` ${label}`).join(" ") + "  ";
  console.log(chalk.bgYellowBright.bold(top));

  targetingMap.forEach((row, i) => {
    const rowLabel = String(i + 1).padStart(2, " ");
    const rowContent = row.map((cell) => ` ${marks[cell] ?? " "}`).join(" ");
    console.log(
      chalk.bgYellowBright(` ${rowLabel} `) +
        chalk.bgWhiteBright(` ${rowContent} `) +
        chalk.bgYellowBright(" "),
    );
  });

  console.log(chalk.bgYellowBright(" ".repeat(top.length)));
}

/**
 * Display turn-by-turn game progress.
 * @param {object} game Game state.
 */
function showProgress({ missileCount, hitsNeeded }) {
  console.log(`You have ${chalk.blue.bold(missileCount)} missiles remaining!`);
  console.log(`You need ${chalk.blue.bold(hitsNeeded)} more hits to win!\n`);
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

    if (answer === "YES" || answer === "Y") return true;
    if (answer === "NO" || answer === "N") return false;
    console.log('Invalid answer. Please type "yes" or "no".');
  }
}

/**
 * Ask for a target until the player enters a valid one, or quits.
 * @param {string[][]} mapGrid Map grid, used for the board size.
 * @returns {[number, number]} Row and column indices.
 */
function getTarget(mapGrid) {
  while (true) {
    const userInput = readline
      .question("Please enter a target coordinate (e.g. A2, C4, E5): ")
      .trim()
      .toUpperCase();

    if (["Q", "QUIT", "EXIT"].includes(userInput)) {
      if (confirmQuit()) {
        console.log(chalk.yellow("Game exited by player."));
        process.exit(0);
      }
      console.log("Okay! Continuing the game...\n");
      continue;
    }

    const target = parseCoordinate(userInput, mapGrid);
    if (target) return target;
    console.log("Target does not exist. Please enter a valid coordinate.");
  }
}

/**
 * Display final win or loss result.
 * @param {object} game Game state.
 */
function showResult(game) {
  if (getStatus(game) === "won") {
    console.log(
      chalk.bgYellow.black.bold(
        `\n                GAME WON!!!               \n CONGRATULATIONS, YOU SANK ALL THE SHIPS! `,
      ),
    );
  } else {
    console.log(
      chalk.bgRed.white.bold(
        `\n GAME OVER-YOU HAVE ${game.missileCount} MISSILES REMAINING \n    YOU LOSE - BETTER LUCK NEXT TIME!    `,
      ),
    );
  }
}

// === MAIN GAME LOOP ===

const game = createGame(loadMap());
welcomeUser(game);

while (getStatus(game) === "playing") {
  displayTargetBoard(game.targetingMap);
  showProgress(game);

  const [rowIndex, columnIndex] = getTarget(game.mapGrid);
  console.log(shotMessages[fire(game, rowIndex, columnIndex)]);
}

displayTargetBoard(game.targetingMap);
showResult(game);
