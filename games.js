/* ============================================
   THE MAKERS MEET — MIND GAMES CORNER
   Full game logic for Memory, Color Mixer, Pattern
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNavScroll();
  initTabs();
  initMemoryGame();
  initColorGame();
  initPatternGame();
});

/* =====================
   PARTICLE BACKGROUND
   ===================== */
function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const PARTICLE_COUNT = 40;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.25 + 0.05;
      this.hue = Math.random() > 0.5 ? 22 : 30; // copper tones
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
        this.reset();
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 55%, 50%, ${this.opacity})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

/* =====================
   NAV SCROLL EFFECT
   ===================== */
function initNavScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });
}

/* =====================
   TAB SWITCHING
   ===================== */
function initTabs() {
  const tabs = document.querySelectorAll('.game-tab');
  const containers = document.querySelectorAll('.game-container');

  function switchTab(gameId) {
    const tab = document.getElementById(`tab-${gameId}`);
    if (!tab) return;
    
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    containers.forEach(c => {
      c.classList.remove('active');
      if (c.id === `game-${gameId}`) {
        c.classList.add('active');
      }
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const game = tab.dataset.game;
      switchTab(game);
      // Update hash without scrolling jump
      history.replaceState(null, null, `#${game}`);
    });
  });

  function handleHash() {
    const hash = window.location.hash.substring(1);
    if (hash && ['memory', 'color', 'pattern'].includes(hash)) {
      switchTab(hash);
    }
  }

  // Check on load
  handleHash();

  // Check on hashchange
  window.addEventListener('hashchange', handleHash);
}

/* ==============================
   GAME 1: MEMORY MATCH
   ============================== */
function initMemoryGame() {
  const EMOJIS = ['🧶', '🎨', '✂️', '🖌️', '🪡', '🧵', '🎭', '🪄'];
  let cards = [];
  let flippedCards = [];
  let matchedPairs = 0;
  let moves = 0;
  let timerInterval = null;
  let seconds = 0;
  let isLocked = false;

  const grid = document.getElementById('memory-grid');
  const movesEl = document.getElementById('memory-moves');
  const timerEl = document.getElementById('memory-timer');
  const pairsEl = document.getElementById('memory-pairs');
  const winOverlay = document.getElementById('memory-win');
  const winStats = document.getElementById('memory-win-stats');

  document.getElementById('memory-restart').addEventListener('click', resetGame);
  document.getElementById('memory-win-restart').addEventListener('click', resetGame);

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function createBoard() {
    grid.innerHTML = '';
    const pairs = shuffle([...EMOJIS, ...EMOJIS]);
    cards = pairs.map((emoji, i) => {
      const card = document.createElement('div');
      card.classList.add('memory-card');
      card.dataset.emoji = emoji;
      card.dataset.index = i;
      card.innerHTML = `
        <div class="card-face card-back"></div>
        <div class="card-face card-front">${emoji}</div>
      `;
      card.addEventListener('click', () => flipCard(card));
      grid.appendChild(card);
      return card;
    });
  }

  function flipCard(card) {
    if (isLocked) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (flippedCards.length >= 2) return;

    card.classList.add('flipped');
    flippedCards.push(card);

    // Start timer on first flip
    if (moves === 0 && flippedCards.length === 1 && !timerInterval) {
      startTimer();
    }

    if (flippedCards.length === 2) {
      moves++;
      updateStat(movesEl, moves);
      checkMatch();
    }
  }

  function checkMatch() {
    const [a, b] = flippedCards;
    const match = a.dataset.emoji === b.dataset.emoji;

    if (match) {
      a.classList.add('matched');
      b.classList.add('matched');
      a.classList.add('pop');
      b.classList.add('pop');
      matchedPairs++;
      updateStat(pairsEl, `${matchedPairs} / 8`);
      flippedCards = [];
      if (matchedPairs === 8) {
        setTimeout(winGame, 500);
      }
    } else {
      isLocked = true;
      setTimeout(() => {
        a.classList.add('shake');
        b.classList.add('shake');
        setTimeout(() => {
          a.classList.remove('flipped', 'shake');
          b.classList.remove('flipped', 'shake');
          flippedCards = [];
          isLocked = false;
        }, 400);
      }, 700);
    }
  }

  function startTimer() {
    seconds = 0;
    timerInterval = setInterval(() => {
      seconds++;
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      timerEl.textContent = `${m}:${s.toString().padStart(2, '0')}`;
    }, 1000);
  }

  function winGame() {
    clearInterval(timerInterval);
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    winStats.textContent = `${moves} moves in ${m}:${s.toString().padStart(2, '0')} — Amazing! 🌟`;
    winOverlay.classList.add('show');
    launchConfetti();
  }

  function resetGame() {
    clearInterval(timerInterval);
    timerInterval = null;
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    seconds = 0;
    isLocked = false;
    movesEl.textContent = '0';
    timerEl.textContent = '0:00';
    pairsEl.textContent = '0 / 8';
    winOverlay.classList.remove('show');
    createBoard();
  }

  function updateStat(el, val) {
    el.textContent = val;
    el.classList.add('updated');
    setTimeout(() => el.classList.remove('updated'), 300);
  }

  // Confetti
  function launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
    const pieces = [];
    const colors = ['#C46A3A', '#D4845A', '#F5F0EB', '#E8A87C', '#FFD700', '#FF6B6B', '#4CAF50', '#8E6BDB'];

    for (let i = 0; i < 100; i++) {
      pieces.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12 - 4,
        size: Math.random() * 8 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        gravity: 0.12,
        opacity: 1,
      });
    }

    let frame = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      pieces.forEach(p => {
        if (p.opacity <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.rotSpeed;
        p.opacity -= 0.008;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      frame++;
      if (alive && frame < 200) {
        requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    draw();
  }

  createBoard();
}

/* ==============================
   GAME 2: COLOR MIXER
   ============================== */
function initColorGame() {
  const COLOR_DATA = [
    { name: 'Red',    rgb: [220, 50, 50]  },
    { name: 'Blue',   rgb: [50, 80, 220]  },
    { name: 'Yellow', rgb: [240, 220, 40] },
    { name: 'White',  rgb: [240, 240, 240]},
    { name: 'Green',  rgb: [50, 180, 80]  },
    { name: 'Orange', rgb: [240, 140, 40] },
    { name: 'Purple', rgb: [150, 60, 200] },
    { name: 'Pink',   rgb: [240, 130, 170]},
    { name: 'Brown',  rgb: [140, 90, 50]  },
    { name: 'Teal',   rgb: [50, 180, 180] },
    { name: 'Gray',   rgb: [150, 150, 150]},
  ];

  // Predefined mix questions so the mixing results feel natural
  const MIX_QUESTIONS = [
    { c1: 'Red',    c2: 'Yellow', answer: 'Orange',  decoys: ['Green', 'Purple', 'Brown']  },
    { c1: 'Red',    c2: 'Blue',   answer: 'Purple',  decoys: ['Orange', 'Green', 'Brown']  },
    { c1: 'Blue',   c2: 'Yellow', answer: 'Green',   decoys: ['Orange', 'Purple', 'Teal']  },
    { c1: 'Red',    c2: 'White',  answer: 'Pink',    decoys: ['Orange', 'Purple', 'Gray']  },
    { c1: 'Blue',   c2: 'Green',  answer: 'Teal',    decoys: ['Purple', 'Brown', 'Gray']   },
    { c1: 'Red',    c2: 'Green',  answer: 'Brown',   decoys: ['Orange', 'Purple', 'Teal']  },
    { c1: 'Orange', c2: 'Red',    answer: 'Red',     decoys: ['Brown', 'Yellow', 'Pink']   },
    { c1: 'Yellow', c2: 'White',  answer: 'Yellow',  decoys: ['Orange', 'Green', 'Pink']   },
    { c1: 'Purple', c2: 'Red',    answer: 'Pink',    decoys: ['Orange', 'Brown', 'Blue']   },
    { c1: 'Blue',   c2: 'White',  answer: 'Blue',    decoys: ['Teal', 'Gray', 'Purple']    },
    { c1: 'Green',  c2: 'Yellow', answer: 'Green',   decoys: ['Teal', 'Brown', 'Orange']   },
    { c1: 'Orange', c2: 'Yellow', answer: 'Yellow',  decoys: ['Red', 'Green', 'Brown']     },
    { c1: 'Red',    c2: 'Orange', answer: 'Orange',  decoys: ['Brown', 'Pink', 'Purple']   },
    { c1: 'Purple', c2: 'Blue',   answer: 'Blue',    decoys: ['Teal', 'Pink', 'Gray']      },
    { c1: 'Green',  c2: 'White',  answer: 'Green',   decoys: ['Teal', 'Yellow', 'Gray']    },
  ];

  let round = 0;
  let score = 0;
  let totalRounds = 10;
  let currentQuestion = null;
  let isAnswering = false;
  let usedQuestions = [];

  const scoreEl = document.getElementById('color-score');
  const roundEl = document.getElementById('color-round');
  const swatch1 = document.getElementById('color-swatch-1');
  const swatch2 = document.getElementById('color-swatch-2');
  const resultSwatch = document.getElementById('color-result-swatch');
  const name1 = document.getElementById('color-name-1');
  const name2 = document.getElementById('color-name-2');
  const optionsEl = document.getElementById('color-options');
  const feedbackEl = document.getElementById('color-feedback');
  const winOverlay = document.getElementById('color-win');
  const winStats = document.getElementById('color-win-stats');

  document.getElementById('color-restart').addEventListener('click', resetGame);
  document.getElementById('color-win-restart').addEventListener('click', resetGame);

  function getColorByName(name) {
    return COLOR_DATA.find(c => c.name === name);
  }

  function rgbStr(rgb) {
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  }

  function mixRGB(a, b) {
    return [
      Math.round((a[0] + b[0]) / 2),
      Math.round((a[1] + b[1]) / 2),
      Math.round((a[2] + b[2]) / 2),
    ];
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nextRound() {
    if (round >= totalRounds) {
      endGame();
      return;
    }

    isAnswering = false;
    feedbackEl.textContent = '';
    feedbackEl.className = 'color-feedback';

    // Pick a question not yet used
    let available = MIX_QUESTIONS.filter((_, i) => !usedQuestions.includes(i));
    if (available.length === 0) {
      usedQuestions = [];
      available = MIX_QUESTIONS;
    }
    const idx = MIX_QUESTIONS.indexOf(available[Math.floor(Math.random() * available.length)]);
    usedQuestions.push(idx);
    currentQuestion = MIX_QUESTIONS[idx];

    const c1 = getColorByName(currentQuestion.c1);
    const c2 = getColorByName(currentQuestion.c2);
    const answer = getColorByName(currentQuestion.answer);

    // Set swatches
    swatch1.querySelector('.swatch-paint').style.background = rgbStr(c1.rgb);
    swatch2.querySelector('.swatch-paint').style.background = rgbStr(c2.rgb);
    name1.textContent = c1.name;
    name2.textContent = c2.name;

    // Reset result swatch
    const resultPaint = resultSwatch.querySelector('.swatch-paint');
    resultPaint.style.background = 'transparent';
    resultPaint.innerHTML = '<span class="question-mark">?</span>';
    resultSwatch.classList.remove('reveal');

    // Build options
    const allOptions = shuffle([currentQuestion.answer, ...currentQuestion.decoys]);
    optionsEl.innerHTML = '';
    allOptions.forEach(optName => {
      const c = getColorByName(optName);
      const btn = document.createElement('button');
      btn.classList.add('color-option');
      btn.innerHTML = `
        <div class="option-swatch" style="background: ${rgbStr(c.rgb)}"></div>
        <span class="option-label">${c.name}</span>
      `;
      btn.addEventListener('click', () => handleColorAnswer(optName, btn));
      optionsEl.appendChild(btn);
    });

    round++;
    roundEl.textContent = `${round} / ${totalRounds}`;
  }

  function handleColorAnswer(chosen, btn) {
    if (isAnswering) return;
    isAnswering = true;

    const isCorrect = chosen === currentQuestion.answer;
    const answer = getColorByName(currentQuestion.answer);

    // Disable all options
    optionsEl.querySelectorAll('.color-option').forEach(o => o.classList.add('disabled'));

    // Animate swatches
    swatch1.classList.add('mixing');
    swatch2.classList.add('mixing');
    setTimeout(() => {
      swatch1.classList.remove('mixing');
      swatch2.classList.remove('mixing');
    }, 800);

    // Reveal result
    const resultPaint = resultSwatch.querySelector('.swatch-paint');
    resultPaint.innerHTML = '';
    resultPaint.style.background = rgbStr(answer.rgb);
    resultSwatch.classList.add('reveal');

    if (isCorrect) {
      score++;
      btn.classList.add('correct');
      feedbackEl.textContent = '✅ Correct! Nice mixing!';
      feedbackEl.className = 'color-feedback correct';
    } else {
      btn.classList.add('incorrect');
      // Highlight correct
      optionsEl.querySelectorAll('.color-option').forEach(o => {
        if (o.querySelector('.option-label').textContent === currentQuestion.answer) {
          o.classList.add('correct');
        }
      });
      feedbackEl.textContent = `❌ It was ${currentQuestion.answer}!`;
      feedbackEl.className = 'color-feedback incorrect';
    }

    scoreEl.textContent = `${score} / ${round}`;

    setTimeout(() => {
      nextRound();
    }, 1800);
  }

  function endGame() {
    const percent = Math.round((score / totalRounds) * 100);
    let message = '';
    if (percent === 100) message = 'Perfect score! You are a color master! 🎨';
    else if (percent >= 70) message = 'Great job! You really know your colors! 🌈';
    else if (percent >= 40) message = 'Not bad! Keep practicing your mixing! 🖌️';
    else message = `Keep exploring colors — you'll get there! 💪`;

    winStats.textContent = `${score} / ${totalRounds} correct — ${message}`;
    winOverlay.classList.add('show');
  }

  function resetGame() {
    round = 0;
    score = 0;
    usedQuestions = [];
    scoreEl.textContent = '0 / 0';
    roundEl.textContent = '1 / 10';
    winOverlay.classList.remove('show');
    nextRound();
  }

  nextRound();
}

/* ==============================
   GAME 3: PATTERN PUZZLE
   ============================== */
function initPatternGame() {
  let round = 0;
  let score = 0;
  let totalRounds = 10;
  let isAnswering = false;

  const scoreEl = document.getElementById('pattern-score');
  const roundEl = document.getElementById('pattern-round');
  const diffEl = document.getElementById('pattern-difficulty');
  const sequenceEl = document.getElementById('pattern-sequence');
  const optionsEl = document.getElementById('pattern-options');
  const feedbackEl = document.getElementById('pattern-feedback');
  const winOverlay = document.getElementById('pattern-win');
  const winStats = document.getElementById('pattern-win-stats');

  document.getElementById('pattern-restart').addEventListener('click', resetGame);
  document.getElementById('pattern-win-restart').addEventListener('click', resetGame);

  // === Pattern generators ===
  const SHAPES = ['●', '■', '▲', '◆', '★'];
  const COLORS_PAT = [
    { name: 'red',    css: '#e74c3c' },
    { name: 'blue',   css: '#3498db' },
    { name: 'green',  css: '#2ecc71' },
    { name: 'orange', css: '#e67e22' },
    { name: 'purple', css: '#9b59b6' },
    { name: 'pink',   css: '#e84393' },
    { name: 'teal',   css: '#00cec9' },
    { name: 'yellow', css: '#f1c40f' },
  ];
  const SIZES = ['1.2rem', '1.6rem', '2rem', '2.4rem', '2.8rem'];

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getDifficulty() {
    if (round < 3) return 'Easy';
    if (round < 6) return 'Medium';
    return 'Hard';
  }

  function generatePattern() {
    const diff = getDifficulty();
    const type = pickPatternType(diff);
    return type();
  }

  function pickPatternType(diff) {
    const types = [];

    // Easy: simple repeating color or shape
    if (diff === 'Easy') {
      types.push(genRepeatingShape, genRepeatingColor, genAlternatingEmoji);
    }
    // Medium: color sequences, growing sizes
    else if (diff === 'Medium') {
      types.push(genColorCycle, genGrowingSize, genAlternatingShape);
    }
    // Hard: combined shape+color, reverse, complex cycles
    else {
      types.push(genComplexCycle, genShapeColorCombo, genDoubleCycle);
    }

    return types[Math.floor(Math.random() * types.length)];
  }

  // --- EASY PATTERNS ---
  function genRepeatingShape() {
    // AB AB A? => answer is B
    const [a, b] = shuffle(SHAPES).slice(0, 2);
    const color = COLORS_PAT[Math.floor(Math.random() * COLORS_PAT.length)];
    const seq = [a, b, a, b, a];
    const answer = b;
    const items = seq.slice(0, 4).map(s => ({ text: s, color: color.css, size: '2rem' }));
    const answerItem = { text: answer, color: color.css, size: '2rem' };
    const decoys = shuffle(SHAPES.filter(s => s !== answer)).slice(0, 3)
      .map(s => ({ text: s, color: color.css, size: '2rem' }));
    return { items, answerItem, decoys };
  }

  function genRepeatingColor() {
    // Color A, B, A, B, A => answer B
    const [ca, cb] = shuffle(COLORS_PAT).slice(0, 2);
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const colors = [ca, cb, ca, cb, ca];
    const answer = cb;
    const items = colors.slice(0, 4).map(c => ({ text: shape, color: c.css, size: '2rem' }));
    const answerItem = { text: shape, color: answer.css, size: '2rem' };
    const decoys = shuffle(COLORS_PAT.filter(c => c.name !== answer.name)).slice(0, 3)
      .map(c => ({ text: shape, color: c.css, size: '2rem' }));
    return { items, answerItem, decoys };
  }

  function genAlternatingEmoji() {
    // A B C A B => answer C
    const [a, b, c] = shuffle(SHAPES).slice(0, 3);
    const color = COLORS_PAT[Math.floor(Math.random() * COLORS_PAT.length)];
    const seq = [a, b, c, a, b];
    const answer = c;
    const items = seq.slice(0, 4).map(s => ({ text: s, color: color.css, size: '2rem' }));
    const answerItem = { text: answer, color: color.css, size: '2rem' };
    const decoys = shuffle(SHAPES.filter(s => s !== answer)).slice(0, 3)
      .map(s => ({ text: s, color: color.css, size: '2rem' }));
    return { items, answerItem, decoys };
  }

  // --- MEDIUM PATTERNS ---
  function genColorCycle() {
    // A B C A B => answer C
    const [ca, cb, cc] = shuffle(COLORS_PAT).slice(0, 3);
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const colors = [ca, cb, cc, ca, cb];
    const answer = cc;
    const items = colors.slice(0, 4).map(c => ({ text: shape, color: c.css, size: '2rem' }));
    const answerItem = { text: shape, color: answer.css, size: '2rem' };
    const decoys = shuffle(COLORS_PAT.filter(c => c.name !== answer.name)).slice(0, 3)
      .map(c => ({ text: shape, color: c.css, size: '2rem' }));
    return { items, answerItem, decoys };
  }

  function genGrowingSize() {
    // Increasing sizes
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const color = COLORS_PAT[Math.floor(Math.random() * COLORS_PAT.length)];
    const sizes = SIZES.slice(0, 5);
    const items = sizes.slice(0, 4).map(s => ({ text: shape, color: color.css, size: s }));
    const answerItem = { text: shape, color: color.css, size: sizes[4] };
    // Decoys: other sizes
    const decoys = shuffle(['1rem', '1.4rem', '3.2rem']).slice(0, 3)
      .map(s => ({ text: shape, color: color.css, size: s }));
    return { items, answerItem, decoys };
  }

  function genAlternatingShape() {
    // A A B B A => answer A
    const [a, b] = shuffle(SHAPES).slice(0, 2);
    const color = COLORS_PAT[Math.floor(Math.random() * COLORS_PAT.length)];
    const seq = [a, a, b, b, a];
    const answer = a;
    const items = seq.slice(0, 4).map(s => ({ text: s, color: color.css, size: '2rem' }));
    const answerItem = { text: answer, color: color.css, size: '2rem' };
    const decoys = shuffle(SHAPES.filter(s => s !== answer)).slice(0, 3)
      .map(s => ({ text: s, color: color.css, size: '2rem' }));
    return { items, answerItem, decoys };
  }

  // --- HARD PATTERNS ---
  function genComplexCycle() {
    // A B C D A => answer B
    const [a, b, c, d] = shuffle(SHAPES).slice(0, 4);
    const color = COLORS_PAT[Math.floor(Math.random() * COLORS_PAT.length)];
    const seq = [a, b, c, d, a];
    const answer = seq[4]; // a
    // Actually let's make it: A B C D B (missing is B at pos 4)
    // Better: seq of 5, last is answer
    const items = seq.slice(0, 4).map(s => ({ text: s, color: color.css, size: '2rem' }));
    const answerItem = { text: answer, color: color.css, size: '2rem' };
    const decoys = shuffle(SHAPES.filter(s => s !== answer)).slice(0, 3)
      .map(s => ({ text: s, color: color.css, size: '2rem' }));
    return { items, answerItem, decoys };
  }

  function genShapeColorCombo() {
    // Shape+color combo: same shape cycles colors AND shapes alternate
    const [s1, s2] = shuffle(SHAPES).slice(0, 2);
    const [c1, c2] = shuffle(COLORS_PAT).slice(0, 2);
    // Pattern: (s1,c1), (s2,c2), (s1,c1), (s2,c2), (s1,c1)
    const seq = [
      { text: s1, color: c1.css },
      { text: s2, color: c2.css },
      { text: s1, color: c1.css },
      { text: s2, color: c2.css },
      { text: s1, color: c1.css },
    ];
    const items = seq.slice(0, 4).map(s => ({ ...s, size: '2rem' }));
    const answerItem = { text: seq[4].text, color: seq[4].color, size: '2rem' };
    // Decoys: mix wrong shape/color combos
    const decoys = [
      { text: s2, color: c1.css, size: '2rem' },
      { text: s1, color: c2.css, size: '2rem' },
      { text: s2, color: c2.css, size: '2rem' },
    ];
    return { items, answerItem, decoys };
  }

  function genDoubleCycle() {
    // A B A C A => answer varies
    const [a, b, c] = shuffle(SHAPES).slice(0, 3);
    const color = COLORS_PAT[Math.floor(Math.random() * COLORS_PAT.length)];
    const seq = [a, b, a, c, a];
    // Here the pattern is: a always at odd positions
    // Showing first 4: a, b, a, c => next is a
    const answer = a;
    const items = seq.slice(0, 4).map(s => ({ text: s, color: color.css, size: '2rem' }));
    const answerItem = { text: answer, color: color.css, size: '2rem' };
    const decoys = shuffle(SHAPES.filter(s => s !== answer)).slice(0, 3)
      .map(s => ({ text: s, color: color.css, size: '2rem' }));
    return { items, answerItem, decoys };
  }

  function renderItem(item) {
    const span = document.createElement('span');
    span.textContent = item.text;
    span.style.color = item.color;
    span.style.fontSize = item.size;
    return span;
  }

  function nextRound() {
    if (round >= totalRounds) {
      endGame();
      return;
    }

    isAnswering = false;
    feedbackEl.textContent = '';
    feedbackEl.className = 'pattern-feedback';

    const diff = getDifficulty();
    diffEl.textContent = diff;

    const pattern = generatePattern();
    round++;
    roundEl.textContent = `${round} / ${totalRounds}`;

    // Render sequence
    sequenceEl.innerHTML = '';
    pattern.items.forEach((item, i) => {
      const div = document.createElement('div');
      div.classList.add('pattern-item');
      div.style.setProperty('--i', i);
      div.appendChild(renderItem(item));
      sequenceEl.appendChild(div);
    });
    // Mystery spot
    const mystery = document.createElement('div');
    mystery.classList.add('pattern-item', 'mystery');
    mystery.style.setProperty('--i', 4);
    mystery.id = 'mystery-slot';
    sequenceEl.appendChild(mystery);

    // Render options
    const allOptions = shuffle([pattern.answerItem, ...pattern.decoys]);
    optionsEl.innerHTML = '';
    allOptions.forEach(opt => {
      const btn = document.createElement('button');
      btn.classList.add('pattern-option');
      btn.appendChild(renderItem(opt));
      // Store answer check
      const isAnswer = opt.text === pattern.answerItem.text &&
                        opt.color === pattern.answerItem.color &&
                        opt.size === pattern.answerItem.size;
      btn.addEventListener('click', () => handlePatternAnswer(isAnswer, btn, pattern.answerItem));
      optionsEl.appendChild(btn);
    });
  }

  function handlePatternAnswer(isCorrect, btn, answerItem) {
    if (isAnswering) return;
    isAnswering = true;

    optionsEl.querySelectorAll('.pattern-option').forEach(o => o.classList.add('disabled'));

    // Reveal the answer in the mystery slot
    const mystery = document.getElementById('mystery-slot');
    mystery.classList.remove('mystery');
    mystery.innerHTML = '';
    mystery.appendChild(renderItem(answerItem));
    mystery.style.animation = 'pop 0.3s ease-out';

    if (isCorrect) {
      score++;
      btn.classList.add('correct');
      feedbackEl.textContent = '✅ Correct! Great pattern recognition!';
      feedbackEl.className = 'pattern-feedback correct';
    } else {
      btn.classList.add('incorrect');
      // Highlight correct option
      optionsEl.querySelectorAll('.pattern-option').forEach(o => {
        const span = o.querySelector('span');
        if (span && span.textContent === answerItem.text &&
            span.style.color === answerItem.color &&
            span.style.fontSize === answerItem.size) {
          o.classList.add('correct');
        }
      });
      feedbackEl.textContent = '❌ Not quite — check the pattern!';
      feedbackEl.className = 'pattern-feedback incorrect';
    }

    scoreEl.textContent = `${score} / ${round}`;

    setTimeout(() => {
      nextRound();
    }, 1800);
  }

  function endGame() {
    const percent = Math.round((score / totalRounds) * 100);
    let message = '';
    if (percent === 100) message = 'Perfect! Your pattern skills are unmatched! 🧩';
    else if (percent >= 70) message = 'Awesome! You see patterns everywhere! ✨';
    else if (percent >= 40) message = 'Nice effort! Keep training your eye! 👁️';
    else message = 'Patterns can be tricky — keep at it! 💪';

    winStats.textContent = `${score} / ${totalRounds} correct — ${message}`;
    winOverlay.classList.add('show');
  }

  function resetGame() {
    round = 0;
    score = 0;
    scoreEl.textContent = '0 / 0';
    roundEl.textContent = '1 / 10';
    diffEl.textContent = 'Easy';
    winOverlay.classList.remove('show');
    nextRound();
  }

  nextRound();
}
