// import the needed npm package
import chalk from 'chalk';
import fs from 'fs';
import readline from 'readline-sync';

// read in file
const map = fs.readFileSync('map.txt', { encoding: 'utf-8' });

// split map by new lines to get an array of lines
const mapArray = map.replace(/\r/g, '').trim().split('\n');



// define a 2D target map and its properties
const mapGrid = [];
const ship = '1';
let numberOfShips = 0;

let row = [];
for (let i = 0; i < mapArray.length; i++) {
    row = mapArray[i].trim().split(',');
    mapGrid.push(row);

    for (let j = 0; j < row.length; j++) {
        if (mapGrid[i][j] === ship) {
            numberOfShips += 1;
        }
    }
}

//create an empty 2D targetting array with same size as mapGrid
let numberOfRows = mapGrid.length;
let numberOfColumns = row.length;
let targettingMap = new Array(numberOfRows);

//create a 2D array by creating an array out of each row
for (let i = 0; i < numberOfRows; i++) {
    targettingMap[i] = new Array(numberOfColumns).fill(' '); // populate the array with nothing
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

function displayTargetBoard(columnLabels, targettingMap) {

    console.log(chalk.bgYellowBright.bold(('    ') + columnLabels.join('  ') + '  '));

    let row, rowContent;
    for (let i = 0; i < targettingMap.length; i++) {
        row = String(i + 1);
        rowContent = targettingMap[i].join('  ');
        if (row.length > 1) {
            console.log((chalk.bgYellowBright(row + ' ')) + (chalk.bgWhiteBright(' ' + rowContent + ' ')) + (chalk.bgYellowBright(' ')));
        } else {
            console.log((chalk.bgYellowBright(' ' + row + ' ')) + (chalk.bgWhiteBright(' ' + rowContent + ' ')) + (chalk.bgYellowBright(' ')));
        }
    }
    console.log(chalk.bgYellowBright(' '.repeat(row.length + rowContent.length) + '    '));
}

// MAIN GAME LOGIC

// Declare dame variables
let missileCount = 5;
let hitCount = 15;

//displayWelcomeMessage
console.log(chalk.bgBlack.white.bold(`\n WELCOME TO THE BATTLE OF INVISIBLE SHIPS! `));
console.log(chalk.green.bold(`You have ${chalk.red(missileCount)} missiles to sick all ${chalk.red(numberOfShips)} ships!`));

while (missileCount > 0 && hitCount < numberOfShips) {
    displayTargetBoard(columnLabels, targettingMap);
    // displayProgress
    console.log(`You have ${chalk.blue.bold(missileCount)} missiles remaining!`);
    console.log(`You need ${chalk.blue.bold(numberOfShips - hitCount)} more hits to win!\n`);

    const hitMark = chalk.green.bold("\u2713");
    const missMark = chalk.red.bold('X');

    let columnIndex = -1;
    let rowIndex = -1;

    while (true) {
        // getCordinate -- function candidate
        let userInput = readline.question('Please enter a target cordinate(e.g A2, C4, e5): ').trim().toUpperCase();

        let columnLetter = userInput[0];
        let rowNumber = userInput.slice(1);

        // validateCordinate --> function candidate
        if (columnLabels.includes(columnLetter) && (rowLabels.includes(Number(rowNumber)))) {
            columnIndex = userInput[0].charCodeAt(0) - 'A'.charCodeAt(0);
            rowIndex = Number(rowNumber) - 1;
            break;
        } else {
            console.log('Target does not exist, please enter a valid cordinate next time');
            continue;
        }
    }
    // checkIfTargetted --> function candidate
    if ((targettingMap[rowIndex][columnIndex] === hitMark) || (targettingMap[rowIndex][columnIndex] === missMark)) {
        console.log(`This position is already targetted, try another one!!! `);
        continue;
    }

    // checkIfHitOrMiss --> function candidate
    if (mapGrid[rowIndex][columnIndex] === ship) {
        targettingMap[rowIndex][columnIndex] = hitMark;
        hitCount += 1;
        console.log(chalk.green.bold('HIT!!!'))
    } else {
        targettingMap[rowIndex][columnIndex] = missMark;
        console.log(chalk.red.bold('MISS!!!'));
    }
    // decrease missile count after every shot
    missileCount--;
}

// display updated board
displayTargetBoard(columnLabels, targettingMap);
//checkIfWon
if (hitCount === numberOfShips) {
    console.log(chalk.bgYellow.black.bold(`\n                GAME WON!!!               \n CONGRATULATIONS, YOU SANK ALL THE SHIPS! `));
}else {
    console.log(chalk.bgRed.white.bold(`\n GAME OVER-YOU HAVE ${missileCount} MISSILES REMAINING \n    YOU LOSE - BETTER LUCK NEXT TIME!    `));
}