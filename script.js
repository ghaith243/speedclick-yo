const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');

const gameBoard = document.getElementById('gameBoard');
const startOverlay = document.getElementById('startOverlay');

const scoreValue = document.getElementById('scoreValue');
const timeValue = document.getElementById('timeValue');
const bestScore = document.getElementById('bestScore');
const badClicksValue = document.getElementById('badClicksValue');
const timeProgress = document.getElementById('timeProgress');

const rulesModal = document.getElementById('rulesModal');
const openRulesButton = document.getElementById('openRules');
const closeRulesButton = document.getElementById('closeRules');
const closeRulesFooter = document.getElementById('closeRulesFooter');

const resultModal = document.getElementById('resultModal');
const closeResultButton = document.getElementById('closeResult');
const resultBadge = document.getElementById('resultBadge');
const resultTitle = document.getElementById('resultTitle');
const resultText = document.getElementById('resultText');
const finalScore = document.getElementById('finalScore');
const finalBest = document.getElementById('finalBest');
const finalReward = document.getElementById('finalReward');

const bottleImages = [
  'images/choco.png',
  'images/coco.png',
  'images/pista.png'
];

const fakeBottleImage = 'images/faussebouteille1.png';

const GAME_DURATION = 30;
const WIN_SCORE = 50;
const MAX_BAD_CLICKS = 3;

let score = 0;
let timeLeft = GAME_DURATION;
let timerId = null;
let spawnTimeoutId = null;
let gameActive = false;
let currentSpeed = 1150;
let badClicks = 0;

const savedBest = Number(localStorage.getItem('speedclick-best-score') || 0);
bestScore.textContent = savedBest;

function openModal(modal) {
  modal.classList.remove('hidden');
}

function closeModal(modal) {
  modal.classList.add('hidden');
}

function updateHud() {
  scoreValue.textContent = score;
  timeValue.textContent = timeLeft;
  badClicksValue.textContent = badClicks;

  const progress = Math.max(0, timeLeft / GAME_DURATION);
  timeProgress.style.transform = `scaleX(${progress})`;
}

function clearBoard() {
  Array.from(gameBoard.querySelectorAll('.bottle, .float-score')).forEach((element) => {
    element.remove();
  });
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function createFloatingText(text, x, y, type) {
  const floatText = document.createElement('div');
  floatText.className = `float-score ${type}`;
  floatText.textContent = text;
  floatText.style.left = `${x}px`;
  floatText.style.top = `${y}px`;

  gameBoard.appendChild(floatText);

  setTimeout(() => {
    floatText.remove();
  }, 800);
}

function createBottle() {
  if (!gameActive) return;

  const bottle = document.createElement('button');
  bottle.type = 'button';
  bottle.className = 'bottle';

  const boardWidth = gameBoard.clientWidth;
  const boardHeight = gameBoard.clientHeight;

  const bottleWidth = window.innerWidth <= 760 ? 60 : 74;
  const bottleHeight = window.innerWidth <= 760 ? 78 : 96;

  const maxX = Math.max(12, boardWidth - bottleWidth - 12);
  const maxY = Math.max(12, boardHeight - bottleHeight - 12);

  const x = randomBetween(12, maxX);
  const y = randomBetween(12, maxY);

  bottle.style.left = `${x}px`;
  bottle.style.top = `${y}px`;

  const image = document.createElement('img');
  image.alt = 'Bouteille YOYO';

  const roll = Math.random();

  if (roll < 0.10) {
    bottle.dataset.points = '3';
    bottle.classList.add('bottle--gold');
    bottle.title = 'Bouteille dorée : +3 points';
    image.src = bottleImages[Math.floor(Math.random() * bottleImages.length)];
  } else if (roll < 0.20) {
    bottle.dataset.points = '-5';
    bottle.classList.add('bottle--bad');
    bottle.title = 'Fausse bouteille : -5 points';
    image.src = fakeBottleImage;
  } else {
    bottle.dataset.points = '1';
    bottle.title = 'Bouteille normale : +1 point';
    image.src = bottleImages[Math.floor(Math.random() * bottleImages.length)];
  }

  bottle.appendChild(image);
  bottle.addEventListener('click', handleBottleClick);

  gameBoard.appendChild(bottle);

  const lifeTime = Math.max(750, 1900 - score * 12);

  setTimeout(() => {
    bottle.remove();
  }, lifeTime);
}

function handleBottleClick(event) {
  if (!gameActive) return;

  const bottle = event.currentTarget;
  const points = Number(bottle.dataset.points) || 0;

  const x = bottle.offsetLeft + bottle.offsetWidth / 2;
  const y = bottle.offsetTop;

  if (points < 0) {
    badClicks += 1;
    score = Math.max(0, score + points);
    createFloatingText('-5', x, y, 'negative');

    if (badClicks >= MAX_BAD_CLICKS) {
      updateHud();
      bottle.remove();
      endGame('lose');
      return;
    }
  } else {
    score += points;
    createFloatingText(`+${points}`, x, y, 'positive');
  }

  bottle.remove();
  updateHud();
}

function spawnLoop() {
  if (!gameActive) return;

  createBottle();

  currentSpeed = Math.max(330, currentSpeed - 24);
  spawnTimeoutId = setTimeout(spawnLoop, currentSpeed);
}

function startGame() {
  score = 0;
  timeLeft = GAME_DURATION;
  badClicks = 0;
  currentSpeed = 1150;
  gameActive = true;

  closeModal(resultModal);
  clearBoard();

  startOverlay.classList.add('hidden');
  startButton.textContent = 'Rejouer';

  updateHud();

  clearInterval(timerId);
  clearTimeout(spawnTimeoutId);

  timerId = setInterval(() => {
    timeLeft -= 1;
    updateHud();

    if (timeLeft <= 0) {
      endGame('time');
    }
  }, 1000);

  spawnLoop();
}

function endGame(reason) {
  if (!gameActive) return;

  gameActive = false;

  clearInterval(timerId);
  clearTimeout(spawnTimeoutId);

  clearBoard();

  const previousBest = Number(localStorage.getItem('speedclick-best-score') || 0);

  if (score > previousBest) {
    localStorage.setItem('speedclick-best-score', score);
    bestScore.textContent = score;
  }

  const currentBest = Number(localStorage.getItem('speedclick-best-score') || score);

  finalScore.textContent = score;
  finalBest.textContent = currentBest;

  if (reason === 'lose') {
    resultBadge.textContent = 'Défaite';
    resultTitle.textContent = 'Attention aux fausses bouteilles';
    resultText.innerHTML = `
      Tu as cliqué sur <strong>3 fausses bouteilles</strong>.
      Ton score final est de <strong>${score}</strong> points.
    `;
    finalReward.textContent = 'Non';
  } else if (score >= WIN_SCORE) {
    resultBadge.textContent = 'Victoire';
    resultTitle.textContent = 'Bravo, objectif atteint !';
    resultText.innerHTML = `
      Tu as marqué <strong>${score}</strong> points.
      Tu entres dans le <strong>tirage au sort YOYO</strong> pour tenter de gagner une <strong>PS5</strong>.
    `;
    finalReward.textContent = 'Oui';
  } else {
    resultBadge.textContent = 'Terminé';
    resultTitle.textContent = 'Temps écoulé';
    resultText.innerHTML = `
      Ton score final est de <strong>${score}</strong> points.
      Atteins <strong>${WIN_SCORE} points</strong> pour débloquer le tirage PS5.
    `;
    finalReward.textContent = 'Non';
  }

  openModal(resultModal);

  startOverlay.classList.remove('hidden');
  startOverlay.querySelector('h3').textContent = 'Nouvelle tentative ?';
  startOverlay.querySelector('p').innerHTML = `
    Clique sur <strong>Rejouer</strong> pour retenter ta chance et viser le tirage PS5.
  `;
}

openRulesButton.addEventListener('click', () => openModal(rulesModal));
closeRulesButton.addEventListener('click', () => closeModal(rulesModal));
closeRulesFooter.addEventListener('click', () => closeModal(rulesModal));

closeResultButton.addEventListener('click', () => closeModal(resultModal));
restartButton.addEventListener('click', startGame);
startButton.addEventListener('click', startGame);

rulesModal.addEventListener('click', (event) => {
  if (event.target === rulesModal) closeModal(rulesModal);
});

resultModal.addEventListener('click', (event) => {
  if (event.target === resultModal) closeModal(resultModal);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeModal(rulesModal);
    closeModal(resultModal);
  }
});

updateHud();