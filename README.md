# Battleship (Command-Line Game)

## Project Description

This project is a command-line implementation of the classic Battleship game built with JavaScript and Node.js. The player enters grid coordinates to target hidden ships and attempts to sink all ships before running out of missiles.

## Features

- Reads the game map from a text file to initialize hidden ship positions.
- Displays a labeled targeting board with rows and columns.
- Accepts coordinate-based player input (for example: A2, C4).
- Validates input and prevents duplicate targeting of the same position.
- Tracks hits, misses, missiles remaining, and win/loss game state.
- Includes visual terminal feedback using colored output.

## How to Run

1. Ensure Node.js is installed.
2. Install dependencies:

```bash
npm install
```

3. Run the main game script:

```bash
node function_battleship.mjs
```

Optional: an alternate script version is also included:

```bash
node battleship.mjs
```

## Tech Stack

- JavaScript (ES Modules)
- Node.js
- Chalk (terminal styling)
- readline-sync (command-line input)
- File system module (`fs`) for map loading

## Project Purpose

The purpose of this project to demonstrate understanding of core fundamental JavaScript concepts in a practical game scenario, including loops, conditionals, array handling, user input processing, and file reading. It also highlights structured problem-solving and planning through the included draw.io design artifact.

## Future Improvements

- Add selectable difficulty levels with different map sizes and missile counts.
- Add automated tests for coordinate validation and board update logic.
- Add optional replay support without restarting the process.
- Improve map configuration with multiple predefined layouts.
