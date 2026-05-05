const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');
const gamePanel = document.getElementById('gamePanel');
const gameBoard = document.getElementById('gameBoard');
const scoreValue = document.getElementById('scoreValue');
const timeValue = document.getElementById('timeValue');
const bestScore = document.getElementById('bestScore');

const bottleImages = [
  'images/choco.png',
  'images/coco.png',
  'images/pista.png'
];

let score = 0;
let timeLeft = 30;
let timerId = null;
let spawnIntervalId = null;
let gameActive = false;
let currentSpeed = 1200;
let badClicks = 0;

const best = localStorage.getItem('speedclick-best-score');
if (best) {
  bestScore.textContent = best;
}

function createBottle() {
  if (!gameActive) return;
  const bottle = document.createElement('button');
  bottle.type = 'button';
  bottle.className = 'bottle';
  bottle.style.top = `${Math.random() * 80}%`;
  bottle.style.left = `${Math.random() * 80}%`;
  bottle.style.zIndex = 1;

  const image = document.createElement('img');
  image.src = bottleImages[Math.floor(Math.random() * bottleImages.length)];
  image.alt = 'Bouteille YOYO';
  bottle.appendChild(image);

  const roll = Math.random();
  if (roll < 0.1) {
    bottle.dataset.points = '3';
    bottle.classList.add('bottle--gold');
    bottle.title = 'Bouteille dorée : +3 points';
  } else if (roll < 0.18) {
    bottle.dataset.points = '-5';
    bottle.classList.add('bottle--bad');
    bottle.title = 'Fausse bouteille : -5 points';
    image.src = 'images/faussebouteille1.png';
  } else {
    bottle.dataset.points = '1';
    bottle.title = 'Bouteille normale : +1 point';
  }

  bottle.addEventListener('click', handleBottleClick);
  gameBoard.appendChild(bottle);

  setTimeout(() => {
    bottle.remove();
  }, 2000);
}

function handleBottleClick(event) {
  if (!gameActive) return;
  const bottle = event.currentTarget;
  const points = Number(bottle.dataset.points) || 0;
  score += points;
  scoreValue.textContent = score;
  if (points === -5) {
    badClicks++;
    if (badClicks >= 3) {
      endGame(true);
      return;
    }
  }
  bottle.remove();
}

function spawnLoop() {
  createBottle();
  const nextDelay = Math.max(350, currentSpeed - 20);
  currentSpeed = nextDelay;
  spawnIntervalId = setTimeout(spawnLoop, nextDelay);
}

function startGame() {
  score = 0;
  timeLeft = 30;
  currentSpeed = 1200;
  badClicks = 0;
  gameActive = true;
  scoreValue.textContent = score;
  timeValue.textContent = timeLeft;
  gamePanel.classList.remove('hidden');
  document.querySelector('.rules-card').classList.add('hidden');
  gameBoard.innerHTML = '';

  timerId = setInterval(() => {
    timeLeft -= 1;
    timeValue.textContent = timeLeft;
    if (timeLeft <= 0) {
      endGame(false);
    }
  }, 1000);

  spawnLoop();
}

function endGame(isLose = false) {
  gameActive = false;
  clearInterval(timerId);
  clearTimeout(spawnIntervalId);
  Array.from(gameBoard.children).forEach((child) => child.remove());

  const savedBest = Number(localStorage.getItem('speedclick-best-score') || 0);
  if (score > savedBest) {
    localStorage.setItem('speedclick-best-score', score);
    bestScore.textContent = score;
  }

  const result = document.createElement('div');
  result.className = 'result-message';
  if (isLose) {
    result.innerHTML = `<p>Vous avez perdu ! Vous avez cliqué 3 fois sur une fausse bouteille. Score : <strong>${score}</strong></p>`;
  } else if (score >= 50) {
    result.innerHTML = `<p>Vous avez gagné ! Vous êtes entré dans un tirage au sort pour gagner un PS5 ! Score : <strong>${score}</strong></p>`;
  } else {
    result.innerHTML = `<p>Temps écoulé ! Votre score : <strong>${score}</strong></p>`;
  }
  gameBoard.appendChild(result);
}

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);
