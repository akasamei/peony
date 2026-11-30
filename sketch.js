
// ==============================
// IMAGE ASSETS
// ==============================

let fgImg;
let peony1;
let peony2;


// ==============================
// SETTINGS
// ==============================

const phrase = "游园惊梦 Peony Pavilion";

const bgColor = 0;
const inkHex = "#920000";

const speed = 1.2;
const topMargin = 60;

// Glitch settings

const glitchRate = 0.75;
const glitchBurstRate = 1.0;
const maxJitter = 10;
const ghostShift = 30;

// Column settings

let colOffsets = [];
let colScroll = [];
let colSpeeds = [];
let lastCols = 0;


// ==============================
// PRELOAD
// ==============================

function preload() {
  fgImg = loadImage("project1.png");

  // White peony
  peony1 = loadImage("peony1.png");

  // Burgundy peony
  peony2 = loadImage("peony2.png");
}


// ==============================
// SETUP
// ==============================

function setup() {
  const container = document.getElementById("sketch-container");

  let canvas = createCanvas(
    container.clientWidth,
    container.clientHeight
  );

  canvas.parent(container);

  pixelDensity(1);
  textFont("sans-serif");
  textAlign(CENTER, CENTER);
  noStroke();
}


// ==============================
// MAIN DRAW
// ==============================

function draw() {
  background(bgColor);

  // Layer 1: Glitching typography
  drawGlitchTextWall();

  // Layer 2: Background flowers
  drawBackgroundPeonies();

  // Layer 3: Main photograph
  drawForegroundImage();

  // Layer 4: Foreground flowers
  drawForegroundPeonies();
}


// ==============================
// GLITCH TEXT WALL
// ==============================

function drawGlitchTextWall() {
  const ink = color(inkHex);

  const fs = clamp(
    26 + min(width, height) * 0.004,
    16,
    34
  );

  textSize(fs);

  const chars = Array.from(phrase);

  const lineStep = fs;
  const colGap = fs * 1.3;
  const blockGap = fs;

  // Calculate the actual height of one phrase

  const phraseH = chars.reduce((total, ch) => {
    if (ch === " ") return total + lineStep * 0.85;
    if (ch === "/") return total + lineStep * 1.05;
    return total + lineStep;
  }, 0);

  const cycleH = phraseH + blockGap;

  const cols = floor(width / colGap) + 2;

  // Generate individual column positions and speeds

  if (cols !== lastCols) {
    colOffsets = [];
    colScroll = [];
    colSpeeds = [];

    randomSeed(1337);

    for (let i = 0; i < cols; i++) {
      colOffsets.push(random(0, cycleH));
      colScroll.push(random(0, cycleH));
      colSpeeds.push(random(0.35, 2.8));
    }

    lastCols = cols;
  }

  // Independent upward movement

  for (let i = 0; i < cols; i++) {
    colScroll[i] -= speed * colSpeeds[i];

    colScroll[i] =
      ((colScroll[i] % cycleH) + cycleH) % cycleH;
  }

  // Draw all columns

  for (let ci = 0; ci < cols; ci++) {
    const x = (ci - 0.5) * colGap;

    const burst =
      noise(ci * 0.2, frameCount * 0.02) > 0.92 ||
      random() < glitchBurstRate;

    for (
      let y0 = -cycleH * 2;
      y0 <= height + cycleH * 2;
      y0 += cycleH
    ) {
      const yTop =
        y0 + colScroll[ci] - colOffsets[ci];

      drawVerticalCharsGlitchy(
        x,
        yTop,
        chars,
        fs,
        lineStep,
        ink,
        ci,
        burst
      );
    }
  }
}


// ==============================
// INDIVIDUAL GLITCH CHARACTERS
// ==============================

function drawVerticalCharsGlitchy(
  x,
  yTop,
  chars,
  fs,
  lineStep,
  ink,
  colIndex,
  burst
) {
  let yCursor = yTop;

  for (let i = 0; i < chars.length; i++) {

    const ch = chars[i];

    let step = lineStep;

    if (ch === " ") step = lineStep * 0.85;
    if (ch === "/") step = lineStep * 1.05;

    // Skip characters outside the canvas

    if (yCursor < -60 || yCursor > height + 60) {
      yCursor += step;
      continue;
    }

    const n = noise(
      colIndex * 0.13,
      i * 0.09,
      frameCount * 0.03
    );

    const willGlitch =
      (n > 0.86 && random() < glitchRate) ||
      (burst && n > 0.6);

    if (ch !== " ") {

      let drawCh = ch;

      // Character substitution

      if (willGlitch && random() < 0.35) {
        drawCh = glitchSwap(ch);
      }

      // Character displacement

      const jx = willGlitch
        ? random(-maxJitter, maxJitter)
        : 0;

      const jy = willGlitch
        ? random(-maxJitter, maxJitter)
        : 0;

      // Opacity flickering

      const baseA = burst ? 160 : 120;

      const a = willGlitch
        ? random(40, 200)
        : baseA;

      const main = color(ink);
      main.setAlpha(a);

      // Ghosting effect

      if (willGlitch && random() < 0.5) {

        const ghost = color(ink);
        ghost.setAlpha(a * 0.45);

        fill(ghost);

        text(
          drawCh,
          x + jx + ghostShift,
          yCursor + jy
        );

        text(
          drawCh,
          x + jx - ghostShift,
          yCursor + jy
        );
      }

      // Horizontal glitch displacement

      let sliceShift = 0;

      if (willGlitch && random() < 0.25) {
        sliceShift = random([-10, -6, 6, 10]);
      }

      fill(main);

      // Draw character

      if ("/-:".includes(drawCh)) {

        push();

        textSize(fs * 0.95);

        text(
          drawCh,
          x + jx + sliceShift,
          yCursor + jy
        );

        pop();

      } else {

        text(
          drawCh,
          x + jx + sliceShift,
          yCursor + jy
        );

      }
    }

    yCursor += step;
  }
}


// ==============================
// GLITCH SYMBOLS
// ==============================

function glitchSwap(ch) {

  const pool = {
    "A": ["A", "Λ", "∀"],
    "K": ["K", "Ҡ", "К"],
    "I": ["I", "丨", "1"],
    "M": ["M", "Μ", "爪"],
    "E": ["E", "Ǝ", "Ξ"],
    "/": ["/", "∕", "╱"],
    " ": [" "]
  };

  if (pool[ch]) {
    return random(pool[ch]);
  }

  if (/[A-Za-z]/.test(ch)) {

    const alts = [
      "#", "%", "?", "!",
      "*", "+", "=", "~"
    ];

    return random([ch, ch, random(alts)]);
  }

  return ch;
}


// ==============================
// MAIN FOREGROUND IMAGE
// ==============================

function drawForegroundImage() {

  if (!fgImg || !fgImg.width) return;

  push();

  imageMode(CORNER);
  noTint();

  const sideMargin = width * 0.08;

  const actualTopMargin = min(topMargin, height * 0.2);

  const targetH = height - actualTopMargin;

  const scaleFactor = targetH / fgImg.height;

  const scaledW = fgImg.width * scaleFactor;

  const targetW = width - sideMargin * 2;

  let dx = sideMargin;
  let dy = actualTopMargin;

  let dw = targetW;
  let dh = targetH;

  let sx = 0;
  let sy = 0;
  let sw = fgImg.width;
  let sh = fgImg.height;

  if (scaledW <= targetW) {

    dw = scaledW;
    dx = (width - dw) / 2;

  } else {

    sw = targetW / scaleFactor;
    sx = (fgImg.width - sw) / 2;

  }

  // Subtle shadow

  tint(0, 25);

  image(
    fgImg,
    dx + 6,
    dy + 6,
    dw,
    dh,
    sx,
    sy,
    sw,
    sh
  );

  // Main image

  noTint();

  image(
    fgImg,
    dx,
    dy,
    dw,
    dh,
    sx,
    sy,
    sw,
    sh
  );

  pop();
}


// ==============================
// BACKGROUND PEONIES
// ==============================

function drawBackgroundPeonies() {

  const unit = min(width, height);

  // White peony — upper left

  drawPeony(
    peony1,
    width * 0.25,
    height * 0.25,
    unit * 0.45,
    -20,
    180
  );

  // Burgundy peony — middle right

  drawPeony(
    peony2,
    width * 0.78,
    height * 0.45,
    unit * 0.38,
    25,
    160
  );
}


// ==============================
// FOREGROUND PEONIES
// ==============================

function drawForegroundPeonies() {

  const unit = min(width, height);

  // Burgundy peony — bottom left

  drawPeony(
    peony2,
    width * 0.22,
    height * 0.95,
    unit * 0.55,
    -15,
    255
  );

  // White peony — bottom right

  drawPeony(
    peony1,
    width * 0.83,
    height * 0.92,
    unit * 0.42,
    30,
    255
  );

  // Smaller white peony — left side

  drawPeony(
    peony1,
    width * 0.12,
    height * 0.72,
    unit * 0.22,
    -35,
    220
  );
}


// ==============================
// PEONY DRAWING FUNCTION
// ==============================

function drawPeony(img, x, y, size, angle, opacity) {

  if (!img || !img.width) return;

  push();

  imageMode(CENTER);

  translate(x, y);

  rotate(radians(angle));

  tint(255, opacity);

  const imgHeight = size * img.height / img.width;

  image(img, 0, 0, size, imgHeight);

  pop();
}


// ==============================
// WINDOW RESIZE
// ==============================

function windowResized() {

  const container = document.getElementById(
    "sketch-container"
  );

  resizeCanvas(
    container.clientWidth,
    container.clientHeight
  );

  lastCols = 0;
}


// ==============================
// HELPER FUNCTION
// ==============================

function clamp(v, a, b) {
  return min(max(v, a), b);
}
