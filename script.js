
// =====================================
// FRUIT CATCHER - PROFESSIONAL ARCADE
// Developer: TANISH CHOUHAN
// Roll No: 0818CS241336
// =====================================

// HTML Elements
const gameArea = document.getElementById("gameArea");
const basket = document.getElementById("basket");

const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const bestDisplay = document.getElementById("best");

const startScreen = document.getElementById("startScreen");
const pauseScreen = document.getElementById("pauseScreen");
const gameOverScreen = document.getElementById("gameOver");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const resumeBtn = document.getElementById("resumeBtn");
const pauseBtn = document.getElementById("pauseBtn");
const soundBtn = document.getElementById("soundBtn");
const homeBtn = document.getElementById("homeBtn");
const restartPauseBtn = document.getElementById("restartPauseBtn");

const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const difficultySelect = document.getElementById("difficulty");

// Game Variables
let score = 0;
let lives = 3;
let basketX = 50;

let gameRunning = false;
let gamePaused = false;

let objects = [];
let animationId = null;
let lastSpawn = 0;

let bestScore =
    Number(localStorage.getItem("fruitBest")) || 0;

bestDisplay.textContent = bestScore;

// Fruits
const fruits = ["🍎", "🍊", "🍌", "🍇", "🍉", "🍓"];

// Difficulty Settings
const difficultySettings = {
    easy: {
        speed: 1.8,
        spawn: 1200,
        bomb: 0.12
    },

    medium: {
        speed: 2.8,
        spawn: 850,
        bomb: 0.22
    },

    hard: {
        speed: 4,
        spawn: 650,
        bomb: 0.32
    }
};

let currentDifficulty = "medium";

// Sound Variables
let soundEnabled = true;
let audioContext = null;

// =====================================
// SOUND SYSTEM
// =====================================

function initAudio() {

    const AudioClass =
        window.AudioContext ||
        window.webkitAudioContext;

    if (!AudioClass) return;

    if (!audioContext) {
        audioContext = new AudioClass();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function playSound(frequency, duration, type = "sine") {

    if (!soundEnabled) return;

    initAudio();

    if (!audioContext ||
        audioContext.state !== "running") return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(
        frequency,
        audioContext.currentTime
    );

    gain.gain.setValueAtTime(
        0.12,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.start();

    oscillator.stop(
        audioContext.currentTime + duration
    );
}

// Sound button
soundBtn.addEventListener("click", function() {

    soundEnabled = !soundEnabled;

    soundBtn.textContent = soundEnabled
        ? "🔊 SOUND ON"
        : "🔇 SOUND OFF";

    if (soundEnabled) {
        initAudio();
        playSound(600, 0.2);
    }
});

// =====================================
// START GAME
// =====================================

function startGame() {

    initAudio();

    cancelAnimationFrame(animationId);

    // Remove old objects
    objects.forEach(obj => obj.element.remove());

    objects = [];

    // Reset values
    score = 0;
    lives = 3;
    basketX = 50;

    currentDifficulty = difficultySelect.value;

    gameRunning = true;
    gamePaused = false;

    lastSpawn = 0;

    scoreDisplay.textContent = score;
    livesDisplay.textContent = "❤️❤️❤️";

    basket.style.left = basketX + "%";
    basket.style.display = "block";

    startScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");

    pauseBtn.textContent = "⏸ PAUSE";

    animationId = requestAnimationFrame(gameLoop);
}

// =====================================
// BASKET MOVEMENT
// =====================================

function moveBasket(direction) {

    if (!gameRunning || gamePaused) return;

    basketX += direction * 4;

    basketX = Math.max(5, Math.min(95, basketX));

    basket.style.left = basketX + "%";
}

// Keyboard Controls
document.addEventListener("keydown", function(event) {

    if (event.key === "ArrowLeft") {

        event.preventDefault();

        moveBasket(-1);
    }

    if (event.key === "ArrowRight") {

        event.preventDefault();

        moveBasket(1);
    }

    // Pause using Space
    if (event.code === "Space") {

        event.preventDefault();

        if (gameRunning) {
            if (gamePaused) {
                resumeGame();
            } else {
                pauseGame();
            }
        }
    }
});

// Mobile Hold Controls
let moveInterval = null;

function startMoving(direction, event) {

    event.preventDefault();

    moveBasket(direction);

    clearInterval(moveInterval);

    moveInterval = setInterval(function() {

        moveBasket(direction);

    }, 65);
}

function stopMoving() {

    clearInterval(moveInterval);

    moveInterval = null;
}

leftBtn.addEventListener("pointerdown", event => {
    startMoving(-1, event);
});

rightBtn.addEventListener("pointerdown", event => {
    startMoving(1, event);
});

[leftBtn, rightBtn].forEach(button => {

    button.addEventListener("pointerup", stopMoving);
    button.addEventListener("pointerleave", stopMoving);
    button.addEventListener("pointercancel", stopMoving);

});

// =====================================
// CREATE FALLING OBJECTS
// =====================================

function createObject() {

    const settings =
        difficultySettings[currentDifficulty];

    const isBomb = Math.random() < settings.bomb;

    const element = document.createElement("div");

    element.className = "fruit";

    element.textContent = isBomb
        ? "💣"
        : fruits[Math.floor(Math.random() * fruits.length)];

    const x = Math.random() * 88 + 3;

    element.style.left = x + "%";
    element.style.top = "-40px";

    gameArea.appendChild(element);

    objects.push({

        element: element,

        x: x,

        y: -40,

        speed: settings.speed + Math.random() * 1.5
            + Math.min(score / 300, 3),

        isBomb: isBomb

    });
}

// =====================================
// UPDATE SCORE
// =====================================

function updateScore() {

    scoreDisplay.textContent = score;

    if (score > bestScore) {

        bestScore = score;

        bestDisplay.textContent = bestScore;

        localStorage.setItem(
            "fruitBest",
            bestScore
        );
    }
}

// =====================================
// UPDATE LIVES
// =====================================

function updateLives() {

    livesDisplay.textContent =
        "❤️".repeat(lives) +
        "🖤".repeat(3 - lives);

    if (lives <= 0) {

        endGame();

    }
}

// =====================================
// GAME LOOP
// =====================================

function gameLoop(timestamp) {

    if (!gameRunning || gamePaused) return;

    const settings =
        difficultySettings[currentDifficulty];

    // Create falling objects
    if (timestamp - lastSpawn > settings.spawn) {

        createObject();

        lastSpawn = timestamp;
    }

    const basketRect =
        basket.getBoundingClientRect();

    for (let i = objects.length - 1; i >= 0; i--) {

        const obj = objects[i];

        // Move object
        obj.y += obj.speed;

        obj.element.style.top = obj.y + "px";

        const objRect =
            obj.element.getBoundingClientRect();

        // Collision detection
        const caught =

            objRect.bottom >= basketRect.top &&
            objRect.top <= basketRect.bottom &&
            objRect.right >= basketRect.left &&
            objRect.left <= basketRect.right;

        if (caught) {

            if (obj.isBomb) {

                lives--;

                updateLives();

                playSound(130, 0.35, "sawtooth");

            } else {

                score += 10;

                updateScore();

                playSound(650, 0.18);

            }

            obj.element.remove();

            objects.splice(i, 1);

            if (!gameRunning) return;

            continue;
        }

        // Remove objects below screen
        if (obj.y > gameArea.clientHeight) {

            obj.element.remove();

            objects.splice(i, 1);
        }
    }

    if (gameRunning && !gamePaused) {

        animationId =
            requestAnimationFrame(gameLoop);

    }
}

// =====================================
// PAUSE GAME
// =====================================

function pauseGame() {

    if (!gameRunning || gamePaused) return;

    gamePaused = true;

    cancelAnimationFrame(animationId);

    stopMoving();

    pauseScreen.classList.remove("hidden");

    pauseBtn.textContent = "▶ RESUME";
}

function resumeGame() {

    if (!gameRunning || !gamePaused) return;

    gamePaused = false;

    pauseScreen.classList.add("hidden");

    pauseBtn.textContent = "⏸ PAUSE";

    lastSpawn = performance.now();

    animationId =
        requestAnimationFrame(gameLoop);
}

pauseBtn.addEventListener("click", function() {

    if (!gameRunning) return;

    if (gamePaused) {

        resumeGame();

    } else {

        pauseGame();

    }
});

resumeBtn.addEventListener("click", resumeGame);

// =====================================
// GAME OVER
// =====================================

function endGame() {

    gameRunning = false;
    gamePaused = false;

    cancelAnimationFrame(animationId);

    stopMoving();

    objects.forEach(obj => obj.element.remove());

    objects = [];

    basket.style.display = "none";

    document.getElementById("finalScore").textContent =
        score;

    gameOverScreen.classList.remove("hidden");

    pauseScreen.classList.add("hidden");

    playSound(180, 0.5, "triangle");

}

// =====================================
// HOME SCREEN
// =====================================

function goHome() {

    gameRunning = false;
    gamePaused = false;

    cancelAnimationFrame(animationId);

    stopMoving();

    objects.forEach(obj => obj.element.remove());

    objects = [];

    basket.style.display = "none";

    pauseScreen.classList.add("hidden");

    gameOverScreen.classList.add("hidden");

    startScreen.classList.remove("hidden");

    pauseBtn.textContent = "⏸ PAUSE";

}

// =====================================
// BUTTON EVENTS
// =====================================

startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", startGame);

restartPauseBtn.addEventListener("click", startGame);

homeBtn.addEventListener("click", goHome);

// Initial setup
basket.style.display = "none";

pauseScreen.classList.add("hidden");

gameOverScreen.classList.add("hidden");

startScreen.classList.remove("hidden");
