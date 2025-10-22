// import the needed npm package
import chalk from 'chalk';
import fs from 'fs';
import readline from 'readline-sync';

// read in file
const map = fs.readFileSync('map.txt', {encoding: 'utf-8'});

// split map by new lines to get an array of lines
const mapArray = map.replace(/\r/g, '').trim().split('\n');



// define a 2D target map and its properties
const mapGrid = [];
const ship = '1';
const water = '0';
let numberOfShips = 0;
let position;

let row = [];
for(let i=0; i<mapArray.length; i++) {
    row = mapArray[i].trim().split(',');
    mapGrid.push(row);

    for(let j=0; j<row.length; j++) {
        position = mapGrid[i][j]
        if ( position === ship) {
            numberOfShips += 1;
        }
    }
}

//create an empty 2D targetting array with same size as mapGrid
let numberOfRows = mapGrid.length;
let numberOfColumns = row.length;
let targettingMap = new Array(numberOfRows);

//create a 2D array by creating an array out of each row
for (let i=0; i<numberOfRows; i++) {
    targettingMap[i] = new Array(numberOfColumns).fill( ); // populate the array with nothing
}

// define the the targetting array labels
const rowLabels = [];
const columnLabels = [];

//get column labels
for(let i=0; i<numberOfColumns; i++) {
    columnLabels.push(String.fromCharCode(65 + i))
}
//get row labels
for (let i=0; i<numberOfRows; i++) {
    rowLabels.push(i + 1);
}

const missileCount = 30;
let hitCount = 0;

function displayTargetingMap(columnLabel, array) {
    const labelStyle = chalk.bgBlack.white.bold;

    console.log(
        labelStyle('   ') + columnLabels.map(label => labelStyle(` ${label}`)).join('') + labelStyle(' ')
    );

    for (let i = 0; i < targettingMap.length; i++) {
        let row = labelStyle(String(i + 1).padStart(2, ' ').padEnd(2, ' '));
        let rowContent = targettingMap[i].join('  ');
        console.log(labelStyle(' ') + row + rowContent + labelStyle(' '));
    }

    const bottomWidth = 3 + (columnLabels.length * 2) + 1;
    console.log(labelStyle(' '.repeat(bottomWidth)));
}

displayTargetingMap(columnLabels, targettingMap);


let cordinate = [];

while(true) {
    let userInput = readline.question('Please enter a cordinate(e.g a2, B3): ').trim().toUpperCase();

    let columnLetter = userInput[0];
    let rowNumber = userInput.slice(1);

    if (columnLabels.includes(columnLetter) && (rowLabels.includes(Number(rowNumber)))) {
        let columnIndex = userInput[0].charCodeAt(0) - 'A'.charCodeAt(0);
        let rowIndex = Number(rowNumber) - 1;

        cordinate = [rowIndex, columnIndex];
        break;
    } else {
        console.log('Wrong cordinate, please enter a valid cordinate next time');
        continue;
    }

}

while(missileCount > 0 && hitCount < numberOfShips) {
    //displayWelcomeMessage --> 
    displayTargetingMap


}



