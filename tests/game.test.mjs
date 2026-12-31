import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createGame, fire, getStatus, parseCoordinate, parseMap } from "../game.mjs";

const smallMap = parseMap("1,1,0\n0,0,0\n0,1,1");
const gameMap = parseMap(readFileSync(new URL("../map.txt", import.meta.url), "utf-8"));

// Every [row, column] on the map that holds the given value
function cells(grid, value) {
  return grid.flatMap((row, r) => row.flatMap((cell, c) => (cell === value ? [[r, c]] : [])));
}

describe("parseMap", () => {
  it("reads rows with Windows or Unix line endings", () => {
    assert.deepEqual(parseMap("1,0\r\n0,1\r\n"), [["1", "0"], ["0", "1"]]);
    assert.deepEqual(parseMap("1,0\n0,1"), [["1", "0"], ["0", "1"]]);
  });

  it("rejects uneven rows, unknown values and maps without ships", () => {
    assert.throws(() => parseMap("1,0\n1"), /same number of columns/);
    assert.throws(() => parseMap("1,2"), /only contain 0 and 1/);
    assert.throws(() => parseMap("0,0"), /no ships/);
  });
});

describe("parseCoordinate", () => {
  it("accepts valid coordinates in either case", () => {
    assert.deepEqual(parseCoordinate("A1", gameMap), [0, 0]);
    assert.deepEqual(parseCoordinate("j10", gameMap), [9, 9]);
    assert.deepEqual(parseCoordinate(" c 4 ", gameMap), [3, 2]);
  });

  for (const input of ["", "A", "5", "A0", "A11", "K1", "A1e0", "A-1", "A1.5", "AA1"]) {
    it(`rejects "${input}"`, () => {
      assert.equal(parseCoordinate(input, gameMap), null);
    });
  }
});

describe("fire", () => {
  it("records hits and misses and uses a missile for each", () => {
    const game = createGame(smallMap, 10, 0);
    assert.equal(fire(game, 0, 0), "hit");
    assert.equal(fire(game, 1, 1), "miss");
    assert.equal(game.missileCount, 8);
    assert.equal(game.hitsNeeded, 3);
    assert.deepEqual(game.targetingMap, [["hit", null, null], [null, "miss", null], [null, null, null]]);
  });

  it("doesn't use a missile on a repeated target", () => {
    const game = createGame(smallMap, 10, 0);
    fire(game, 0, 0);
    assert.equal(fire(game, 0, 0), "repeat");
    assert.equal(game.missileCount, 9);
    assert.equal(game.hitsNeeded, 3);
  });

  it("counts special cells as 2 hits", () => {
    const game = createGame(smallMap, 10, 4);
    assert.equal(game.hitsNeeded, 8);
    assert.equal(fire(game, 0, 0), "special");
    assert.equal(game.hitsNeeded, 6);
  });
});

describe("winning and losing", () => {
  it("is only won when every ship cell is hit, wherever the special cells are", () => {
    for (let round = 0; round < 200; round++) {
      const game = createGame(gameMap);
      assert.equal(game.specialShips.size, 3);

      for (const [row, column] of cells(gameMap, "1")) {
        assert.equal(getStatus(game), "playing");
        fire(game, row, column);
      }
      assert.equal(getStatus(game), "won");
    }
  });

  it("is won when the last missile sinks the last ship", () => {
    const game = createGame(smallMap, 4);
    cells(smallMap, "1").forEach(([row, column]) => fire(game, row, column));
    assert.equal(game.missileCount, 0);
    assert.equal(getStatus(game), "won");
  });

  it("is lost when the missiles run out", () => {
    const game = createGame(gameMap, 2);
    cells(gameMap, "0").slice(0, 2).forEach(([row, column]) => fire(game, row, column));
    assert.equal(getStatus(game), "lost");
  });
});
