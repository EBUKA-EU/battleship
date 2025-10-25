// import the needed npm package
import chalk from 'chalk';
import fs from 'fs';
import readline from 'readline-sync';

// ==== Impotant Functions ====

// Function that reads file
function readFile(file, delimeter) {
    // read in file
    const map = fs.readFileSync(file, { encoding: 'utf-8' });

    // split map by new lines to get an array of lines
    return map.replace(/\r/g, '').trim().split(delimeter);
}


// function that displays welcome message
function welcomeUser(missileCount, numberOfShips) {
    console.log(chalk.bgBlack.white.bold(`\n WELCOME TO THE BATTLE OF INVISIBLE SHIPS! `));
    console.log(chalk.green.bold(`You have ${chalk.red(missileCount)} missiles to sick all ${chalk.red(numberOfShips)} ships!`));
}


// function to display target board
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


// function that shows progress
function showProgress(missileCount, hitCount, numberOfShips) {
    console.log(`You have ${chalk.blue.bold(missileCount)} missiles remaining!`);
    console.log(`You need ${chalk.blue.bold(numberOfShips - hitCount)} more hits to win!\n`);
}


// function that gets the cordinate
function getCordinate() {
    return readline.question('Please enter a target cordinate(e.g A2, C4, e5): ').trim().toUpperCase();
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


// function to check whether a cordinate has been targetted
function checkIfTargeted(rowIndex, columnIndex, targettingMap) {
    return (targettingMap[rowIndex][columnIndex] === hitMark) || (targettingMap[rowIndex][columnIndex] === missMark);
}


function checkIfHit(rowIndex, columnIndex, mapGrid, targettingMap) {
    if (mapGrid[rowIndex][columnIndex] === ship) {
        targettingMap[rowIndex][columnIndex] = hitMark;
        console.log(chalk.green.bold('HIT!!!'));
        return true;
    } else {
        targettingMap[rowIndex][columnIndex] = missMark;
        console.log(chalk.red.bold('MISS!!!'));
        return false;
    }
}

function checkIfWon(hitCount, numberOfShips, missileCount){
    if (hitCount === numberOfShips) {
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

// define hit or miss marker
const hitMark = chalk.bold("\u2713");
const missMark = chalk.red.bold('X');

// Declare game variables
let missileCount = 30;
let hitCount = 15;



// === MAIN GAME LOOP ===

//displayWelcomeMessage
welcomeUser(missileCount, numberOfShips);

// give condition behind game logic
while (missileCount > 0 && hitCount < numberOfShips) {

    //display target board and show game process
    displayTargetBoard(columnLabels, targettingMap);
    showProgress(missileCount, hitCount, numberOfShips);


    let coordinate = null;
    while (!coordinate) {
        // get Cordinate from the user
        const userInput = getCordinate();

        // validate the cordinates
        coordinate = validateCordinate(userInput, rowLabels, columnLabels);
    }

    const [rowIndex, columnIndex] = coordinate;
    // check if that cordinate has been Targetted already
    if (checkIfTargeted(rowIndex,columnIndex, targettingMap)){
    console.log(`This position is already targetted, try another one!!! `);
    continue;
    } else {
        // check whether the user hit a ship or not
        const isHit = checkIfHit(rowIndex, columnIndex, mapGrid, targettingMap);
        if (isHit) {
            hitCount++;
        }
    }

    //reduce number of missiles after every shot
    missileCount--;
}

// display updated board
displayTargetBoard(columnLabels, targettingMap);

//check if player win or lose
checkIfWon(hitCount, numberOfShips, missileCount);
