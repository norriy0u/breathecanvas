// --- CONFIG & STATE ---
const PATTERNS = {
  '4-7-8': { in: 4, hold1: 7, out: 8, hold2: 0, label: 'Inhale... 4s / Hold... 7s / Exhale... 8s' },
  '4-4-4-4': { in: 4, hold1: 4, out: 4, hold2: 4, label: 'Inhale 4s / Hold 4s / Exhale 4s / Hold 4s' },
  '5-0-5-0': { in: 5, hold1: 0, out: 5, hold2: 0, label: 'Inhale 5s / Exhale 5s' }
};

let currentPattern = PATTERNS['4-7-8'];
let isSessionActive = false;
let sessionStartTime = 0;
let breathData = []; // Array of phase lengths for trace drawing

// Web Audio API
let audioCtx = null;
let masterGain = null;
let oscLeft = null;
let oscRight = null;
let noiseSource = null;
let isMuted = false;

// DOM Elements
const body = document.body;
const phaseLabel = document.getElementById('phaseLabel');
const instructionText = document.getElementById('instructionText');
const btnSession = document.getElementById('sessionBtn');
const btnMute = document.getElementById('muteBtn');
const pills = document.querySelectorAll('.pill');
const resultsView = document.getElementById('resultsView');
const closeResultsBtn = document.getElementById('closeResultsBtn');

// Progress Circle
const rootStyle = document.documentElement.style;

// --- INITIALIZATION ---
function init() {
  initBackgroundCanvas();
  
  // Pattern selection
  pills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      if (isSessionActive) return;
      pills.forEach(p => p.classList.remove('active'));
      e.target.classList.add('active');
      currentPattern = PATTERNS[e.target.dataset.pattern];
      phaseLabel.textContent = currentPattern.label;
    });
  });

  btnSession.addEventListener('click', toggleSession);
  btnMute.addEventListener('click', toggleMute);
  closeResultsBtn.addEventListener('click', closeResults);
  document.getElementById('shareBtn').addEventListener('click', () => alert('Shared your calm! (Simulated)'));

  updateStatsDisplay();
}

// --- BACKGROUND PARTICLES ---
function initBackgroundCanvas() {
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  for (let i = 0; i < 35; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 4 + 2,
      vx: (Math.random() - 0.5) * 0.2,
      vy: Math.random() * -0.5 - 0.1,
      color: Math.random() > 0.5 ? '#5eead4' : '#c4b5fd'
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) p.y = canvas.height + 10;
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// --- AUDIO ENGINE ---
function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0; // Start silent
  masterGain.connect(audioCtx.destination);

  // Binaural Beats (100Hz Left, 110Hz Right -> 10Hz Alpha beat)
  oscLeft = audioCtx.createOscillator();
  oscLeft.frequency.value = 100;
  const panLeft = audioCtx.createStereoPanner();
  panLeft.pan.value = -1;
  oscLeft.connect(panLeft).connect(masterGain);

  oscRight = audioCtx.createOscillator();
  oscRight.frequency.value = 110;
  const panRight = audioCtx.createStereoPanner();
  panRight.pan.value = 1;
  oscRight.connect(panRight).connect(masterGain);

  // Ocean Noise (Filtered White Noise)
  const bufferSize = audioCtx.sampleRate * 2;
  const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }
  noiseSource = audioCtx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 400; // Deep rumble

  const noiseGain = audioCtx.createGain();
  noiseGain.gain.value = 0.15; // Soft volume

  noiseSource.connect(filter).connect(noiseGain).connect(masterGain);

  oscLeft.start();
  oscRight.start();
  noiseSource.start();
}

function toggleMute() {
  isMuted = !isMuted;
  const svg = isMuted 
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M9 9v6a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path><path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>';
  btnMute.innerHTML = svg;
  
  if (masterGain && isSessionActive) {
    masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.8, audioCtx.currentTime, 0.5);
  }
}

// --- BREATHING ENGINE ---
let animFrame;
let phaseStart = 0;
let currentPhase = '';

function toggleSession() {
  if (isSessionActive) {
    endSession();
  } else {
    startSession();
  }
}

function startSession() {
  isSessionActive = true;
  breathData = [];
  sessionStartTime = Date.now();
  body.classList.add('focus-mode');
  btnSession.textContent = 'END SESSION';
  
  if (!audioCtx) initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  if (!isMuted) masterGain.gain.setTargetAtTime(0.8, audioCtx.currentTime, 1);

  // Start loop
  runPhase('in', currentPattern.in);
}

function endSession() {
  isSessionActive = false;
  cancelAnimationFrame(animFrame);
  body.classList.remove('focus-mode');
  btnSession.textContent = 'BEGIN SESSION';
  
  instructionText.textContent = 'Ready';
  rootStyle.setProperty('--circle-scale', 1);
  rootStyle.setProperty('--circle-color', 'var(--bg-cream)');
  rootStyle.setProperty('--ring-progress', 0);
  document.title = "🌿 Breathe";

  if (masterGain) masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 1);

  showResults();
}

function runPhase(phase, durationSec) {
  if (!isSessionActive) return;
  if (durationSec === 0) {
    // Skip 0 length phases
    nextPhase(phase);
    return;
  }

  currentPhase = phase;
  phaseStart = Date.now();
  const durationMs = durationSec * 1000;
  
  breathData.push(durationSec); // For the trace

  // UI Updates per phase
  if (phase === 'in') {
    instructionText.textContent = 'Inhale';
    rootStyle.setProperty('--circle-color', 'var(--teal-soft)');
    document.title = "🌿 Inhale...";
  } else if (phase === 'hold1' || phase === 'hold2') {
    instructionText.textContent = 'Hold';
    rootStyle.setProperty('--circle-color', 'var(--lavender)');
    document.title = "⏸️ Hold...";
  } else if (phase === 'out') {
    instructionText.textContent = 'Exhale';
    rootStyle.setProperty('--circle-color', 'var(--bg-cream)');
    document.title = "💨 Exhale...";
  }

  function tick() {
    if (!isSessionActive) return;
    const elapsed = Date.now() - phaseStart;
    const progress = Math.min(elapsed / durationMs, 1);
    
    // Update SVG Ring
    rootStyle.setProperty('--ring-progress', progress * 100);

    // Update Circle Scale (1 to 1.83) = 120px to 220px
    let scale = 1;
    if (phase === 'in') {
      scale = 1 + (0.83 * progress);
    } else if (phase === 'hold1') {
      scale = 1.83;
    } else if (phase === 'out') {
      scale = 1.83 - (0.83 * progress);
    } else if (phase === 'hold2') {
      scale = 1;
    }
    rootStyle.setProperty('--circle-scale', scale);
    
    // Counter text scaling to remain visually stable
    instructionText.style.transform = `scale(${1/scale})`;

    if (progress < 1) {
      animFrame = requestAnimationFrame(tick);
    } else {
      nextPhase(phase);
    }
  }
  animFrame = requestAnimationFrame(tick);
}

function nextPhase(current) {
  if (current === 'in') runPhase('hold1', currentPattern.hold1);
  else if (current === 'hold1') runPhase('out', currentPattern.out);
  else if (current === 'out') runPhase('hold2', currentPattern.hold2);
  else if (current === 'hold2') runPhase('in', currentPattern.in);
}

// --- POST SESSION RESULTS ---
function showResults() {
  const elapsedMinutes = (Date.now() - sessionStartTime) / 60000;
  if (elapsedMinutes < 0.1) return; // Don't show if stopped instantly

  // Calculate and Save
  let sessions = parseInt(localStorage.getItem('bc_sessions') || '0') + 1;
  let totalMins = parseFloat(localStorage.getItem('bc_mins') || '0') + elapsedMinutes;
  localStorage.setItem('bc_sessions', sessions);
  localStorage.setItem('bc_mins', totalMins.toFixed(1));

  updateStatsDisplay();

  // Simulated HRV (Range 65-85)
  const hrv = Math.floor(Math.random() * 20) + 65;
  document.getElementById('hrvScore').textContent = hrv;
  
  // Set gauge fill
  const maxOffset = 251.2;
  const targetOffset = maxOffset - (maxOffset * ((hrv - 50) / 50)); // Map 50-100 to 0-1
  setTimeout(() => {
    document.getElementById('gaugeFill').style.strokeDashoffset = targetOffset;
  }, 100);

  const impr = Math.floor(Math.random() * 15) + 5;
  document.getElementById('stressMsg').textContent = `Your stress score improved by ${impr}%`;

  drawTrace();

  resultsView.classList.remove('hidden');
}

function closeResults() {
  resultsView.classList.add('hidden');
  document.getElementById('gaugeFill').style.strokeDashoffset = 251.2;
}

function updateStatsDisplay() {
  document.getElementById('statSessions').textContent = localStorage.getItem('bc_sessions') || '0';
  document.getElementById('statMinutes').textContent = Math.floor(localStorage.getItem('bc_mins') || 0);
}

function drawTrace() {
  const canvas = document.getElementById('traceCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (breathData.length === 0) return;

  ctx.beginPath();
  ctx.moveTo(0, canvas.height);

  const sliceWidth = canvas.width / Math.min(breathData.length, 20); // Cap drawing length
  let x = 0;
  let y = canvas.height;

  // Draw smooth lines based on phase lengths
  const drawData = breathData.slice(0, 20);
  for (let i = 0; i < drawData.length; i++) {
    const isHold = drawData[i] === currentPattern.hold1 || drawData[i] === currentPattern.hold2;
    const isExhale = drawData[i] === currentPattern.out;
    
    // Logic: Inhale goes up, Exhale goes down, Hold stays level
    let targetY;
    if (i % 4 === 0) targetY = 10; // Inhale
    else if (i % 4 === 1) targetY = y; // Hold1
    else if (i % 4 === 2) targetY = canvas.height - 10; // Exhale
    else targetY = y; // Hold2

    // Curve
    ctx.bezierCurveTo(
      x + sliceWidth/2, y,
      x + sliceWidth/2, targetY,
      x + sliceWidth, targetY
    );
    
    x += sliceWidth;
    y = targetY;
  }

  ctx.lineWidth = 3;
  ctx.strokeStyle = '#5eead4';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// Run
document.addEventListener('DOMContentLoaded', init);
