const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const bestElement = document.getElementById("best");
const finalScoreElement = document.getElementById("finalScore");
const startOverlay = document.getElementById("startOverlay");
const gameOverOverlay = document.getElementById("gameOverOverlay");

const keys = { left: false, right: false };
let running = false;
let lastTime = 0;
let score = 0;
let speed = 260;
let spawnTimer = 0;
let best = Number(localStorage.getItem("skyRunnerBest") || 0);

const world = {
  groundY: 455,
  scroll: 0
};

const player = {
  x: 170,
  y: 380,
  width: 38,
  height: 75,
  vy: 0,
  grounded: true
};

let obstacles = [];

bestElement.textContent = String(best).padStart(5, "0");

function resetGame() {
  score = 0;
  speed = 260;
  spawnTimer = 0.8;
  obstacles = [];
  player.x = 170;
  player.y = world.groundY - player.height;
  player.vy = 0;
  player.grounded = true;
  scoreElement.textContent = "00000";
  gameOverOverlay.classList.add("hidden");
  running = true;
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

function jump() {
  if (running && player.grounded) {
    player.vy = -680;
    player.grounded = false;
  }
}

function spawnObstacle() {
  const types = [
    { width: 38, height: 58, color: "#ff657a" },
    { width: 30, height: 78, color: "#ff8c57" },
    { width: 68, height: 34, color: "#b56cff" }
  ];
  const type = types[Math.floor(Math.random() * types.length)];
  obstacles.push({
    x: canvas.width + 40,
    y: world.groundY - type.height,
    ...type
  });
}

function update(dt) {
  world.scroll += speed * dt;
  score += dt * 12;
  speed = Math.min(520, 260 + score * 0.65);

  if (keys.left) player.x -= 280 * dt;
  if (keys.right) player.x += 280 * dt;
  player.x = Math.max(20, Math.min(canvas.width - player.width - 20, player.x));

  player.vy += 1800 * dt;
  player.y += player.vy * dt;

  if (player.y >= world.groundY - player.height) {
    player.y = world.groundY - player.height;
    player.vy = 0;
    player.grounded = true;
  }

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnObstacle();
    spawnTimer = 1.05 + Math.random() * 0.75 - Math.min(0.25, score / 1000);
  }

  obstacles.forEach((obstacle) => obstacle.x -= speed * dt);
  obstacles = obstacles.filter((obstacle) => obstacle.x + obstacle.width > -20);

  for (const obstacle of obstacles) {
    if (
      player.x < obstacle.x + obstacle.width - 7 &&
      player.x + player.width > obstacle.x + 7 &&
      player.y < obstacle.y + obstacle.height - 5 &&
      player.y + player.height > obstacle.y + 5
    ) {
      endGame();
      break;
    }
  }

  const displayScore = Math.floor(score);
  scoreElement.textContent = String(displayScore).padStart(5, "0");
}

function drawBackground() {
  ctx.fillStyle = "#14263a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#1d3b58";
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = -100; x <= canvas.width + 100; x += 180) {
    const offset = (world.scroll * 0.12 + x) % 1080;
    ctx.lineTo(offset - 180, 300);
    ctx.lineTo(offset - 90, 230);
  }
  ctx.lineTo(canvas.width, world.groundY);
  ctx.lineTo(0, world.groundY);
  ctx.fill();

  ctx.fillStyle = "#0b1420";
  ctx.fillRect(0, world.groundY, canvas.width, canvas.height - world.groundY);

  ctx.fillStyle = "#30485d";
  for (let x = -(world.scroll % 64); x < canvas.width; x += 64) {
    ctx.fillRect(x, world.groundY, 38, 7);
  }
  ctx.fillStyle = "#54c8ff";
  ctx.fillRect(0, world.groundY - 3, canvas.width, 3);
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.fillStyle = "#54c8ff";
  ctx.fillRect(5, 18, 28, 45);
  ctx.fillStyle = "#dff5ff";
  ctx.fillRect(10, 0, 22, 24);
  ctx.fillStyle = "#14283a";
  ctx.fillRect(23, 9, 5, 5);
  ctx.fillStyle = "#237da8";
  ctx.fillRect(0, 58, 14, 17);
  ctx.fillRect(24, 58, 14, 17);
  ctx.restore();
}

function drawObstacles() {
  obstacles.forEach((obstacle) => {
    ctx.fillStyle = obstacle.color;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.fillRect(obstacle.x + 5, obstacle.y + 5, 5, obstacle.height - 10);
  });
}

function draw() {
  drawBackground();
  drawObstacles();
  drawPlayer();
}

function endGame() {
  running = false;
  const finalScore = Math.floor(score);
  if (finalScore > best) {
    best = finalScore;
    localStorage.setItem("skyRunnerBest", String(best));
    bestElement.textContent = String(best).padStart(5, "0");
  }
  finalScoreElement.textContent = finalScore;
  gameOverOverlay.classList.remove("hidden");
}

function loop(time) {
  if (!running) return;
  const dt = Math.min((time - lastTime) / 1000, 0.033);
  lastTime = time;
  update(dt);
  draw();
  if (running) requestAnimationFrame(loop);
}

function bindHold(button, key) {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    keys[key] = true;
  });
  button.addEventListener("pointerup", () => keys[key] = false);
  button.addEventListener("pointerleave", () => keys[key] = false);
  button.addEventListener("pointercancel", () => keys[key] = false);
}

document.getElementById("startButton").addEventListener("click", () => {
  startOverlay.classList.add("hidden");
  resetGame();
});
document.getElementById("restartButton").addEventListener("click", resetGame);
document.getElementById("jumpButton").addEventListener("pointerdown", jump);

bindHold(document.getElementById("leftButton"), "left");
bindHold(document.getElementById("rightButton"), "right");

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "a", "A"].includes(event.key)) keys.left = true;
  if (["ArrowRight", "d", "D"].includes(event.key)) keys.right = true;
  if ([" ", "ArrowUp", "w", "W"].includes(event.key)) {
    event.preventDefault();
    jump();
  }
});

window.addEventListener("keyup", (event) => {
  if (["ArrowLeft", "a", "A"].includes(event.key)) keys.left = false;
  if (["ArrowRight", "d", "D"].includes(event.key)) keys.right = false;
});

draw();
