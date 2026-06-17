const cells = Array.from(document.querySelectorAll(".cell"));
const statusMessage = document.getElementById("status-message");
const statusDot = document.getElementById("status-dot");
const restartButton = document.getElementById("restart-button");
const resetScoreButton = document.getElementById("reset-score-button");

const xScoreElement = document.getElementById("x-score");
const oScoreElement = document.getElementById("o-score");
const drawScoreElement = document.getElementById("draw-score");

const winningPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let scores = loadScores();

updateScoreboard();

function loadScores() {
  try {
    const savedScores = localStorage.getItem("tictacpro-scores");
    if (!savedScores) return { X: 0, O: 0, draws: 0 };

    const parsedScores = JSON.parse(savedScores);
    return {
      X: Number(parsedScores.X) || 0,
      O: Number(parsedScores.O) || 0,
      draws: Number(parsedScores.draws) || 0,
    };
  } catch (error) {
    return { X: 0, O: 0, draws: 0 };
  }
}

function saveScores() {
  try {
    localStorage.setItem("tictacpro-scores", JSON.stringify(scores));
  } catch (error) {
    console.warn("Could not save scores:", error);
  }
}

function updateScoreboard() {
  xScoreElement.textContent = scores.X;
  oScoreElement.textContent = scores.O;
  drawScoreElement.textContent = scores.draws;
}

function handleCellClick(event) {
  const cell = event.currentTarget;
  const index = Number(cell.dataset.index);

  if (!gameActive || board[index] !== "") return;

  board[index] = currentPlayer;
  renderMove(cell, currentPlayer);

  const winningPattern = winningPatterns.find((pattern) =>
    pattern.every((position) => board[position] === currentPlayer)
  );

  if (winningPattern) {
    finishGameWithWinner(currentPlayer, winningPattern);
    return;
  }

  if (board.every((value) => value !== "")) {
    finishGameWithDraw();
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateTurnMessage();
}

function renderMove(cell, player) {
  cell.textContent = player;
  cell.classList.add(player.toLowerCase(), "marked");
  cell.disabled = true;

  window.setTimeout(() => cell.classList.remove("marked"), 250);
}

function finishGameWithWinner(player, pattern) {
  gameActive = false;
  scores[player] += 1;
  saveScores();
  updateScoreboard();

  pattern.forEach((index) => cells[index].classList.add("winner"));
  cells.forEach((cell) => (cell.disabled = true));

  statusMessage.textContent = `Player ${player} wins!`;
  statusDot.className = "status-dot game-over";
}

function finishGameWithDraw() {
  gameActive = false;
  scores.draws += 1;
  saveScores();
  updateScoreboard();

  cells.forEach((cell) => (cell.disabled = true));
  statusMessage.textContent = "It's a draw!";
  statusDot.className = "status-dot game-over";
}

function updateTurnMessage() {
  statusMessage.textContent = `Player ${currentPlayer}'s turn`;
  statusDot.className =
    currentPlayer === "X" ? "status-dot x-turn" : "status-dot o-turn";
}

function restartGame() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.disabled = false;
    cell.className = "cell";
  });

  updateTurnMessage();
  cells[0].focus();
}

function resetScores() {
  if (!window.confirm("Reset the entire scoreboard?")) return;

  scores = { X: 0, O: 0, draws: 0 };
  saveScores();
  updateScoreboard();
  restartGame();
}

cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
restartButton.addEventListener("click", restartGame);
resetScoreButton.addEventListener("click", resetScores);
