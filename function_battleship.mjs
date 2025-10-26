// import the needed npm package
import chalk from 'chalk';
import fs from 'fs';
import readline from 'readline-sync';

// ==== Impotant Functions ====

// Function that reads file
function readFile(file, delimeter) {
    // Make plans for errors when reading in the file
    try {
        // read in file
        const map = fs.readFileSync(file, { encoding: 'utf-8' });
        // split map by new lines to get an array of lines
        return map.replace(/\r/g, '').trim().split(delimeter);
    } catch (error) {
        console.error(chalk.red(`Error rading file: ${error.message}`));
        //exit the game
        process.exit(1);
    }
}


// function that displays welcome message
function welcomeUser(missileCount, numberOfShips) {
    console.log(chalk.bgBlack.white.bold(`\n WELCOME TO THE BATTLE OF INVISIBLE SHIPS! `));
    console.log(chalk.green.bold(`You have ${chalk.red(missileCount)} missiles to sink all ${chalk.red(numberOfShips)} ships!`));
}


// function to display target board
function displayTargetBoard(columnLabels, targettingMap) {
    const padCell = (cellValue) => {
        const cellChar = String(cellValue);
        if (cellChar === hitMark || cellChar === missMark || cellChar === specialHitMark) return ' ' + cellChar;
        return cellChar.length === 1 ? ' ' + cellChar : cellChar.slice(-2);
    };

    const top = '     ' + columnLabels.map(padCell).join(' ') + '  ';
    console.log(chalk.bgYellowBright.bold(top));

    for (let i = 0; i < targettingMap.length; i++) {
        const rowLabel = String(i + 1).padStart(2, ' ');
        const rowContent = targettingMap[i].map(padCell).join(' ');
        console.log(chalk.bgYellowBright(` ${rowLabel} `) + chalk.bgWhiteBright(` ${rowContent} `) + chalk.bgYellowBright(' '));
    }

    console.log(chalk.bgYellowBright(' '.repeat(top.length)));
}

// function that shows progress
function showProgress(missileCount, numberOfShips) {
    console.log(`You have ${chalk.blue.bold(missileCount)} missiles remaining!`);
    console.log(`You need ${chalk.blue.bold(numberOfShips)} more hits to win!\n`);
}


// function that gets the cordinate
function getCordinate() {
    return readline.question('Please enter a target cordinate(e.g A2, C4, e5): ').trim().toUpperCase();
}

// Function that asks if a user really want to quit the game or not
function confirmQuit() {
    while (true) {
        const answer = readline.question('Are you sure you want to quit the game? (yes/no): ').trim().toUpperCase();

        if (answer === 'YES' || answer === 'Y') {
            return true;
        } else if (answer === 'NO' || answer === 'N') {
            return false;
        } else {
            console.log('Invalid answer. Please type "yes" or "no".');
        }
    }
}


// function that validates cordinate
function validateCordinate(userInput, rowLabels, columnLabels) {
    let columnLetter = userInput[0];
    let rowNumber = userInput.slice(1);

    if (columnLabels.includes(columnLetter) && (rowLabels.includes(Number(rowNumber)))) {
        let columnIndex = columnLetter.charCodeAt(0) - 'A'.charCodeAt(0);
        let rowIndex = Number(rowNumber) - 1;
        return [rowIndex, columnIndex];
    } else {
        console.log('Target does not exist, please enter a valid cordinate next time');
        return null;
    }
}

// function that checks if a position is tareted
function checkIfTargeted(rowIndex, columnIndex, targettingMap) {
    return (targettingMap[rowIndex][columnIndex] === hitMark) || (targettingMap[rowIndex][columnIndex] === missMark) || (targettingMap[rowIndex][columnIndex] === specialHitMark);
}



// function to check whether a cordinate has been targetted
function checkIfHit(rowIndex, columnIndex, mapGrid, targettingMap) {
    if (mapGrid[rowIndex][columnIndex] === ship) {
        const isSpecial = specialShips.some(([a, b]) => a === rowIndex && b === columnIndex);

        if (isSpecial) {
            console.log(chalk.magenta.bold('BOOOOM - SPECIAL HIT!!! (+2)'));
            targettingMap[rowIndex][columnIndex] = specialHitMark;
            hitCount += 2;
            numberOfShips -= 2;
        } else {
            console.log(chalk.green.bold('HIT!!!'));
            targettingMap[rowIndex][columnIndex] = hitMark;
            hitCount++;
            numberOfShips--;
        }

        return true;
    } else {
        targettingMap[rowIndex][columnIndex] = missMark;
        console.log(chalk.red.bold('MISS!!!'));
        return false;
    }
}

function checkIfWon(numberOfShips, missileCount) {
    if (numberOfShips <= 0) {
        console.log(chalk.bgYellow.black.bold(`\n                GAME WON!!!               \n CONGRATULATIONS, YOU SANK ALL THE SHIPS! `));
    } else {
        console.log(chalk.bgRed.white.bold(`\n GAME OVER-YOU HAVE ${missileCount} MISSILES REMAINING \n    YOU LOSE - BETTER LUCK NEXT TIME!    `));
    }
}



// ==== MAIN GAME SETUP ====

// read in text file
const mapArray = readFile('map.txt', '\n');


// define a 2D target map and its properties
const mapGrid = [];
const ship = '1';
const water = '0';
let numberOfShips;

let row = [];
for (let i = 0; i < mapArray.length; i++) {
    row = mapArray[i].trim().split(',');
    mapGrid.push(row);
}

// Define a special ship array constant that stores special cordinates in mapGrid
const specialShips = [];
const shipPositions = [];

for (let i = 0; i < mapArray.length; i++) {
    for (let j = 0; j < row.length; j++) {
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


//create an empty 2D targetting array with same size as mapGrid
let numberOfRows = mapGrid.length;
let numberOfColumns = row.length;
let targettingMap = new Array(numberOfRows);

//create a 2D array by creating an array out of each row
for (let i = 0; i < numberOfRows; i++) {
    targettingMap[i] = new Array(numberOfColumns).fill('-'); // populate the array with nothing
}

// define the the targetting array labels
const rowLabels = [];
const columnLabels = [];

//get column labels
for (let i = 0; i < numberOfColumns; i++) {
    columnLabels.push(String.fromCharCode(65 + i))
}
//get row labels
for (let i = 0; i < numberOfRows; i++) {
    rowLabels.push(i + 1);
}

// define hit or miss marker
const specialHitMark = chalk.magentaBright.bold('★');
const hitMark = chalk.greenBright.bold("\u2713");
const missMark = chalk.redBright.bold('X');

// Declare additional variables of the targeting map
let missileCount = 30;
let hitCount = 0;



// === MAIN GAME LOOP ===

//displayWelcomeMessage
welcomeUser(missileCount, numberOfShips);

// give condition behind game logic
while (missileCount > 0 && numberOfShips > 0) {

    //display target board and show game process
    displayTargetBoard(columnLabels, targettingMap);
    showProgress(missileCount, numberOfShips);


    let coordinate = null;
    while (!coordinate) {
        // get Cordinate from the user
        const userInput = getCordinate();

        // If the user attemots to exit
        if (userInput === 'Q' || userInput === 'EXIT') {
            if (confirmQuit()) {
                console.log(chalk.yellow('Game exited by player.'));
                process.exit(0);
            } else {
                // continue the game
                console.log('Okay! Continuing the game...\n');
                continue;
            }
        }

        // validate the cordinates
        coordinate = validateCordinate(userInput, rowLabels, columnLabels);
    }

    const [rowIndex, columnIndex] = coordinate;
    // check if that cordinate has been Targetted already
    if (checkIfTargeted(rowIndex, columnIndex, targettingMap)) {
        console.log(`This position is already targetted, try another one!!! `);
        continue;
    } else {
        // check whether the user hit a ship or not
        checkIfHit(rowIndex, columnIndex, mapGrid, targettingMap);
    }
    //reduce number of missiles after every shot
    missileCount--;
}

// display updated board
displayTargetBoard(columnLabels, targettingMap);

//check if player win or lose
checkIfWon(hitCount, numberOfShips, missileCount);
