const board = document.getElementById('game-board');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const peekBtn = document.getElementById('peekBtn');
const difficultySelect = document.getElementById('difficulty');
const timerSpan = document.getElementById('timer');
const flipsSpan = document.getElementById('flips');
const matchesLeftSpan = document.getElementById('matchesLeft');

let cards = [], flippedCards = [], matchedCards = [];
let flipCount = 0, timer = 0, timerInterval = null;
let currentSize = 4;

// Fun emoji pool
const EMOJIS = ['🐶','🐱','🦊','🐼','🐨','🐯','🦁','🐸','🐵','🐔','🦄','🐙','🐳','🦋','🌸','🍎','🍌','🍓','🍕','🎈','🎀','🎃','⚡','🌈','☀️','🌙','⭐','🎵','🚀','🏰','🦖'];

// Timer
function startTimer() {
  clearInterval(timerInterval);
  timer = 0;
  timerSpan.textContent = timer;
  timerInterval = setInterval(() => {
    timer++;
    timerSpan.textContent = timer;
  }, 1000);
}

// Initialize game
function initGame(size = 4) {
  clearInterval(timerInterval);
  currentSize = size;
  flipCount = 0; flipsSpan.textContent = flipCount;
  flippedCards = []; matchedCards = [];
  board.innerHTML = '';

  const pairCount = (size*size)/2;
  let selectedEmojis = EMOJIS.slice(0, pairCount);
  cards = [...selectedEmojis, ...selectedEmojis].sort(() => Math.random() - 0.5);

  board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
  matchesLeftSpan.textContent = pairCount;

  cards.forEach(emoji => {
    const card = document.createElement('div');
    card.classList.add('card');

    const cardInner = document.createElement('div');
    cardInner.classList.add('card-inner');

    const cardFront = document.createElement('div');
    cardFront.classList.add('card-front');
    cardFront.textContent = '❓';

    const cardBack = document.createElement('div');
    cardBack.classList.add('card-back');
    cardBack.textContent = emoji;

    cardInner.appendChild(cardFront);
    cardInner.appendChild(cardBack);
    card.appendChild(cardInner);

    card.addEventListener('click', () => flipCard(card));
    board.appendChild(card);
  });

  adjustCardSizes();
  startTimer();
}

// Adjust card sizes
function adjustCardSizes() {
  const size = currentSize;
  const boardWidth = board.clientWidth;
  const boardHeight = window.innerHeight - board.offsetTop - 120;

  const gap = 6;
  const cardWidth = (boardWidth - (size - 1) * gap) / size;
  const cardHeight = (boardHeight - (size - 1) * gap) / size;
  const cardSize = Math.min(cardWidth, cardHeight);

  document.querySelectorAll('.card').forEach(c => {
    c.style.width = `${cardSize}px`;
    c.style.height = `${cardSize}px`;
    c.querySelector('.card-inner').style.fontSize = `${cardSize/2}px`;
  });

  board.style.gridGap = `${gap}px`;
}

// Flip card
function flipCard(card) {
  if (flippedCards.length >= 2 || card.classList.contains('flipped') || card.classList.contains('matched')) return;

  card.classList.add('flipped');
  flippedCards.push(card);
  flipCount++;
  flipsSpan.textContent = flipCount;

  if (flippedCards.length === 2) checkMatch();
}

// Check match
function checkMatch() {
  const [card1, card2] = flippedCards;
  const emoji1 = card1.querySelector('.card-back').textContent;
  const emoji2 = card2.querySelector('.card-back').textContent;

  if (emoji1 === emoji2) {
    // Mark as matched, keep flipped permanently
    flippedCards.forEach(c => c.classList.add('matched'));
    // Do NOT remove .flipped; keeps matched cards visible
    matchedCards.push(...flippedCards);
    flippedCards = [];
    matchesLeftSpan.textContent = ((currentSize*currentSize)/2 - matchedCards.length/2);

    if (matchedCards.length === cards.length) {
      clearInterval(timerInterval);
      setTimeout(() => alert(`🎉 You Won! Time: ${timer}s, Flips: ${flipCount}`), 300);
    }
  } else {
    setTimeout(() => {
      flippedCards.forEach(c => {
        if (!c.classList.contains('matched')) c.classList.remove('flipped');
      });
      flippedCards = [];
    }, 1000);
  }
}

// Peek
peekBtn.addEventListener('click', () => {
  document.querySelectorAll('.card').forEach(c => {
    if (!c.classList.contains('matched')) c.classList.add('flipped');
  });
  setTimeout(() => {
    document.querySelectorAll('.card').forEach(c => {
      if (!c.classList.contains('matched')) c.classList.remove('flipped');
    });
  }, 3000);
});

// Event listeners
startBtn.addEventListener('click', () => initGame(parseInt(difficultySelect.value)));
restartBtn.addEventListener('click', () => initGame(currentSize));
window.addEventListener('resize', adjustCardSizes);
