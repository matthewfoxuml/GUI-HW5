// File: script.js
// GUI Assignment 5: Creating a single line Scrabble
// Matt Fox, UML CS, matthew_fox1@student.uml.edu
// Date: December 15, 2025
// Description: JS for single line Scrabble game 

const PIECE_DATA = {
  "pieces": [
    {"letter":"A", "value":1, "amount":9},
    {"letter":"B", "value":3, "amount":2},
    {"letter":"C", "value":3, "amount":2},
    {"letter":"D", "value":2, "amount":4},
    {"letter":"E", "value":1, "amount":12},
    {"letter":"F", "value":4, "amount":2},
    {"letter":"G", "value":2, "amount":3},
    {"letter":"H", "value":4, "amount":2},
    {"letter":"I", "value":1, "amount":9},
    {"letter":"J", "value":8, "amount":1},
    {"letter":"K", "value":5, "amount":1},
    {"letter":"L", "value":1, "amount":4},
    {"letter":"M", "value":3, "amount":2},
    {"letter":"N", "value":1, "amount":5},
    {"letter":"O", "value":1, "amount":8},
    {"letter":"P", "value":3, "amount":2},
    {"letter":"Q", "value":10, "amount":1},
    {"letter":"R", "value":1, "amount":6},
    {"letter":"S", "value":1, "amount":4},
    {"letter":"T", "value":1, "amount":6},
    {"letter":"U", "value":1, "amount":4},
    {"letter":"V", "value":4, "amount":2},
    {"letter":"W", "value":4, "amount":2},
    {"letter":"X", "value":8, "amount":1},
    {"letter":"Y", "value":4, "amount":2},
    {"letter":"Z", "value":10, "amount":1}
  ]
};


let TILE_INFO = {};

PIECE_DATA.pieces.forEach(piece => {
  TILE_INFO[piece.letter] = {
    count: piece.amount,
    value: piece.value
  };
});


let bag = [];
let totalScore = 0;
let tileCounter = 0;

$(function () {
  buildBoard();
  startNewGame();
  $("#play-word-btn").on("click", scoreWord);
  $("#new-game-btn").on("click", startNewGame);
});


function buildBoard() {
  const $row = $("#board-row");
  $row.empty();

  for (let i = 0; i < 7; i++) {
    let bonus = "normal";

    if (i === 5) {
      bonus = "dl";
    }

    if (i === 6) {
      bonus = "dw";
    }

    const $square = $("<div>")
      .addClass("square")
      .addClass(bonus)
      .attr("data-bonus", bonus)
      .attr("data-index", i);

    if (bonus === "dl") {
      $square.text("DL");
    }

    if (bonus === "dw") {
      $square.text("DW");
    }

    $square.droppable({
      accept: ".tile",
      drop: function (event, ui) {

        const $square = $(this);
        const index = parseInt($square.attr("data-index"));
        const $tile = ui.draggable;

        let hasTile = $square.find(".tile").length > 0;

        function doesSquareHaveTile(i) {
          const sq = $("#board-row .square[data-index='" + i + "']");
          return sq.find(".tile").length > 0;
        }

        const tileCount = $("#board-row .square .tile").length;

        if (tileCount === 0) {
        }
        else {
          const leftFilled = doesSquareHaveTile(index - 1);
          const rightFilled = doesSquareHaveTile(index + 1);

          if (!leftFilled && !rightFilled) {
            $tile.draggable("option", "revert", true);
            return;
          }
        }

        if (hasTile) {
          const $existing = $square.find(".tile");
          resetTilePosition($existing);
          $("#rack").append($existing);
        }

        $square.empty();
        $square.append($tile);
        resetTilePosition($tile);
      }

    });

    $row.append($square);
  }
}

function startNewGame() {
  bag = [];

  for (const letter in TILE_INFO) {
    const info = TILE_INFO[letter];
    for (let i = 0; i < info.count; i++) {
      bag.push(letter);
    }
  }

  totalScore = 0;
  $("#total-score").text(totalScore);

  $("#board-row .square").each(function () {
    const bonus = $(this).attr("data-bonus");
    $(this).empty();
    if (bonus === "dl") {
      $(this).text("DL");
    }

    if (bonus === "dw") {
       $(this).text("DW");
    }
  });

  $("#rack").empty();
  fillRack();

  $("#rack").droppable({
    accept: ".tile",
    drop: function (event, ui) {
      $("#rack").append(ui.draggable);
      resetTilePosition(ui.draggable);
    }
  });
}


function fillRack() {
  const $rack = $("#rack");

  while ($rack.children(".tile").length < 7 && bag.length > 0) {
    const letter = drawFromBag();
    if (!letter) {
      break;
    }
    const value = TILE_INFO[letter].value;
    const $tile = createTile(letter, value);
    $rack.append($tile);
  }

  makeTilesDraggable();
}

function drawFromBag() {
  if (bag.length === 0) {
    return null;
  }
  const index = Math.floor(Math.random()* bag.length);
  const letter = bag[index];

  bag[index] = bag[bag.length - 1];
  bag.pop();

  return letter;
}


function createTile(letter, value) {
  tileCounter++;

  const $tile = $("<div>")
    .addClass("tile")
    .attr("data-letter", letter)
    .attr("data-value", value)
    .attr("id", "tile-" + tileCounter)
    .text(letter);

  const $valueSpan = $("<span>").addClass("value").text(value);
  $tile.append($valueSpan);

  return $tile;
}

function makeTilesDraggable() {
  $(".tile").draggable({
    containment: "body",
    revert: "invalid"
  });
}

function resetTilePosition($tile) {
  $tile.css({ top: "0px", left: "0px" });
}

function scoreWord() {
  let letterSum = 0;
  let scoreMultiplier = 1;

  $("#board-row .square").each(function () {
    const $tile = $(this).find(".tile");

    if ($tile.length > 0) {
      const value = parseInt($tile.attr("data-value"), 10);
      const bonus = $(this).attr("data-bonus");

      let tileScore = value;

      if (bonus === "dl") {
        tileScore = value * 2;
      }
      letterSum += tileScore;

      if (bonus === "dw") {
        scoreMultiplier *= 2;
      }
    }
  });

  const wordScore = letterSum * scoreMultiplier;
  totalScore += wordScore;
  $("#total-score").text(totalScore);

  $("#board-row .square").each(function () {
    const bonus = $(this).attr("data-bonus");
    $(this).find(".tile").remove();
    $(this).empty();

    if (bonus === "dl") {
      $(this).text("DL");
    }

    if (bonus === "dw") {
      $(this).text("DW");
    }
  });

  fillRack();
}
