
// ----- State -----
let player;
let fireflies = [];
let particles = [];
let score = 0;
let timeLeft = 60;
let running = false;
let lastSecond = 0;

// ----- Setup/Loop -----
function setup() {
  createCanvas(800, 480);
  resetGame();
}

function draw() {
  drawBackground();
  drawHUD();

  updatePlayer();
  drawPlayer();

  // update & draw fireflies (for loop)
  for (let i = fireflies.length - 1; i >= 0; i--) {
    const f = fireflies[i];

    // motion & bounce
    f.x += f.vx;
    f.y += f.vy;
    if (f.x < 8 || f.x > width - 8) f.vx *= -1;
    if (f.y < 8 || f.y > height - 8) f.vy *= -1;

    drawFirefly(f);

    // collision
    if (running && catchCheck(player, f)) {
      score++;
      // pop particles
      for (let j = 0; j < 6; j++) {
        particles.push({
          x: f.x,
          y: f.y,
          ttl: 12,
          vx: random(-1, 1),
          vy: random(-1, 1),
        });
      }
      // respawn this firefly
      fireflies[i] = makeFirefly();
    }
  }

  // particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.ttl--;

    noStroke();
    fill(255, 200, 120, map(p.ttl, 0, 12, 0, 160));
    circle(p.x, p.y, 4);

    if (p.ttl <= 0) particles.splice(i, 1);
  }

  // timer
  if (running) {
    const s = floor(millis() / 1000);
    if (s !== lastSecond) {
      lastSecond = s;
      timeLeft = max(0, timeLeft - 1);

      // small difficulty ramp: add more fireflies
      if (timeLeft % 10 === 0 && fireflies.length < 30) {
        fireflies.push(makeFirefly());
      }
    }
    if (timeLeft === 0) running = false;
  } else {
    drawOverlay();
  }
}

// ----- Game helpers -----
function resetGame() {
  score = 0;
  timeLeft = 60;
  running = false;
  lastSecond = floor(millis() / 1000);

  player = { x: width / 2, y: height - 60, w: 80, h: 18, speed: 6 };
  fireflies = [];
  particles = [];
  spawnFireflies(16);
}

function spawnFireflies(n) {
  for (let i = 0; i < n; i++) fireflies.push(makeFirefly());
}

function makeFirefly() {
  return {
    x: random(20, width - 20),
    y: random(80, height - 100),
    vx: random(-1.2, 1.2),
    vy: random(-1.2, 1.2),
    seed: random(1000),
  };
}

function catchCheck(p, f) {
  // Rect (player) vs circle (firefly) approximation
  const cx = constrain(f.x, p.x - p.w / 2, p.x + p.w / 2);
  const cy = constrain(f.y, p.y - p.h / 2, p.y + p.h / 2);
  const dx = f.x - cx;
  const dy = f.y - cy;
  return dx * dx + dy * dy <= 100; // radius ≈ 10
}

// ----- Player -----
function updatePlayer() {
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) player.x -= player.speed;   // A
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) player.x += player.speed;  // D
  player.x = constrain(player.x, player.w / 2, width - player.w / 2);
}

function drawPlayer() {
  push();
  translate(player.x, player.y);
  rectMode(CENTER);
  noStroke();
  fill(91, 192, 190);
  rect(0, 0, player.w, player.h, 6);                 // net rim
  fill(180, 230, 230, 80);
  rect(0, -player.h * 0.6, player.w * 0.9, player.h * 0.9, 6); // mesh
  stroke(200);
  strokeWeight(4);
  line(0, player.h / 2, 0, player.h / 2 + 30);       // handle
  pop();
}

// ----- Visuals -----
function drawFirefly(f) {
  const glow = 170 + 85 * sin(frameCount * 0.1 + f.seed);
  noStroke();
  fill(255, 255, 160, 50); circle(f.x, f.y, 18);
  fill(255, 255, 120);     circle(f.x, f.y, 8);
  fill(255, glow, 80);     circle(f.x, f.y, 4);
}

function drawBackground() {
  // vertical gradient
  for (let y = 0; y < height; y++) {
    const c = lerpColor(color(5, 10, 25), color(12, 18, 40), y / height);
    stroke(c); line(0, y, width, y);
  }
  // stars (seeded so they don’t flicker positions)
  randomSeed(42);
  for (let i = 0; i < 120; i++) {
    noStroke();
    fill(255, 255, 255, random(80, 160));
    circle(random(width), random(height), random(1, 2));
  }
  // moon
  noStroke();
  fill(240, 240, 255, 220); circle(width - 90, 90, 48);
  fill(15, 20, 40, 200);    circle(width - 80, 84, 38);
}

// HUD with safe padding + auto width so nothing gets clipped
function drawHUD() {
  const pad = 16;
  const x = 20, y = 16;
  textSize(22);
  textStyle(BOLD);
  textAlign(LEFT, TOP);

  const t1 = "Score: " + score;
  const t2 = "Time:  " + nf(timeLeft, 2);
  const w = max(textWidth(t1), textWidth(t2)) + pad * 2;
  const h = 64;

  noStroke();
  fill(28, 37, 65, 220);
  rect(x, y, w, h, 12);

  fill(230);
  text(t1, x + pad, y + 8);
  text(t2, x + pad, y + 34);
}

function drawOverlay() {
  noStroke();
  fill(0, 120); rect(0, 0, width, height);
  fill(255);
  textAlign(CENTER, CENTER);

  if (timeLeft === 0) {
    textSize(28); text("Time's Up!", width / 2, height / 2 - 40);
    textSize(18); text("Final Score: " + score, width / 2, height / 2 - 10);
    text("Click to play again", width / 2, height / 2 + 22);
  } else {
    textSize(28); text("Firefly Catcher", width / 2, height / 2 - 40);
    textSize(18); text("Catch as many fireflies as you can!", width / 2, height / 2 - 6);
    text("Move with ← → or A/D. Click to start.", width / 2, height / 2 + 22);
  }
}

// ----- Input -----
function mousePressed() {
  if (!running) {
    running = true;
    if (timeLeft === 0) resetGame();
  }
}
