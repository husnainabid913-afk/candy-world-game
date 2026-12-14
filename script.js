
// ======================================
// CANDY WORLD - LEVEL PROGRESSION
// ======================================

// ===============================
// GAME SOUND EFFECTS
// ===============================

// SOUND ON / OFF CONTROL

let soundEnabled = true;

const soundToggle = document.getElementById("sound-toggle");

if (soundToggle) {

    soundToggle.addEventListener("click", function () {

        soundEnabled = !soundEnabled;

        soundToggle.innerText = soundEnabled
            ? "🔊 Sound ON"
            : "🔇 Sound OFF";

    });

}

// ===============================
// BACKGROUND MUSIC CONTROL
// ===============================

const backgroundMusic =
    document.getElementById("background-music");

const musicToggle =
    document.getElementById("music-toggle");

let musicEnabled = false;

if (musicToggle && backgroundMusic) {

    musicToggle.addEventListener("click", function () {

        if (musicEnabled) {

            backgroundMusic.pause();

            musicEnabled = false;

            musicToggle.innerText = "🎵 Music OFF";

        } else {

            backgroundMusic.play()
                .then(() => {

                    musicEnabled = true;

                    musicToggle.innerText = "🎵 Music ON";

                })
                .catch(error => {

                    console.log("Music could not play:", error);

                });

        }

    });

}
// ===============================
// MUSIC VOLUME CONTROL
// ===============================

const musicVolume =
    document.getElementById("music-volume");

if (musicVolume && backgroundMusic) {

    backgroundMusic.volume = 0.3;

    musicVolume.addEventListener("input", function () {

        backgroundMusic.volume =
            musicVolume.value / 100;

    });

}
// ===============================
// GAME SETTINGS SYSTEM
// ===============================

const playerNameInput =
    document.getElementById("player-name-input");

const playerNameDisplay =
    document.getElementById("player-name-display");

const settingsSound =
    document.getElementById("settings-sound");

const settingsMusic =
    document.getElementById("settings-music");

const saveSettings =
    document.getElementById("save-settings");

// LOAD SAVED PLAYER NAME

const savedName =
    localStorage.getItem("candyWorldPlayerName");

if (savedName && playerNameDisplay) {

    playerNameDisplay.innerText = savedName;

    playerNameInput.value = savedName;

}

// SAVE SETTINGS

if (saveSettings) {

    saveSettings.addEventListener("click", function () {

        // PLAYER NAME

        let playerName = playerNameInput.value.trim();

        if (playerName === "") {
            playerName = "Candy Player";
        }

        localStorage.setItem(
            "candyWorldPlayerName",
            playerName
        );

        playerNameDisplay.innerText = playerName;

        // SOUND SETTINGS

        soundEnabled = settingsSound.checked;

        soundToggle.innerText = soundEnabled
            ? "🔊 Sound ON"
            : "🔇 Sound OFF";

        // MUSIC SETTINGS

        if (settingsMusic.checked) {

            backgroundMusic.play()
                .then(() => {

                    musicEnabled = true;

                    musicToggle.innerText = "🎵 Music ON";

                })
                .catch(error => {

                    console.log("Music Error:", error);

                });

        } else {

            backgroundMusic.pause();

            musicEnabled = false;

            musicToggle.innerText = "🎵 Music OFF";

        }

        alert("Settings Saved Successfully!");

    });

}


const matchSound = document.getElementById("match-sound");
const winSound = document.getElementById("win-sound");

function playMatchSound() {
    if (soundEnabled && matchSound) {
        matchSound.currentTime = 0;
        matchSound.play().catch(() => {});
    }
}

function playWinSound() {
    if (soundEnabled && winSound) {
        winSound.currentTime = 0;
        winSound.play().catch(() => {});
    }
}

const board = document.getElementById("board");

const candies = ["🍬", "🍭", "🍫", "🍩", "🍪", "🍒"];

const width = 8;

let candyBoard = []
let score = 0;
let moves = 30;

let currentLevel =
    Number(localStorage.getItem("candyWorldLevel")) || 1;

let highestLevel = currentLevel;

let selectedCandy = null;
let isProcessing = false;
let levelCompleted = false;

let targetScore = 500;


// LEVEL DIFFICULTY

function getLevelSettings(level) {

    return {
        target: 500 + (level - 1) * 150,
        moves: Math.max(10, 30 - Math.floor((level - 1) / 5))
    };

}


// RANDOM CANDY

function randomCandy() {

    return candies[
        Math.floor(Math.random() * candies.length)
    ];

}


// UPDATE LEVEL INFORMATION

function updateLevelInfo() {

    document.getElementById("level").innerText = currentLevel;

    document.getElementById("current-level").innerText = currentLevel;
    // UPDATE PLAYER PROFILE LEVEL

const profileLevel =
    document.getElementById("profile-level");

if (profileLevel) {
    profileLevel.innerText = currentLevel;
}
// LOAD COMPLETED LEVELS

const completedLevelsDisplay =
    document.getElementById("completed-levels");

if (completedLevelsDisplay) {

    completedLevelsDisplay.innerText =
        Number(localStorage.getItem("candyWorldCompletedLevels")) || 0;

}

    document.getElementById("score").innerText = score;

    document.getElementById("moves").innerText = moves;

    document.getElementById("target-score").innerText = targetScore;

    let progress = Math.min(100, Math.floor(score / targetScore * 100));

    const progressText = document.getElementById("progress");

if (progressText) {
    progressText.innerText = progress + "%";
}
    const progressBar = document.getElementById("progress-bar");

if (progressBar) {
    progressBar.style.width = progress + "%";
    if (progress < 40) {
    progressBar.style.background = "#ff69b4";
}
else if (progress < 75) {
    progressBar.style.background = "#ff9800";
}
else {
    progressBar.style.background = "#22c55e";
}
}
    // LOAD TOTAL STARS

const totalStarsDisplay =
    document.getElementById("total-stars");

if (totalStarsDisplay) {

    totalStarsDisplay.innerText =
        Number(localStorage.getItem("candyWorldTotalStars")) || 0;

}

}



// CREATE BOARD

function createBoard() {

    board.innerHTML = "";

    candyBoard = [];

    for (let i = 0; i < width * width; i++) {

        candyBoard.push(randomCandy());

        let cell = document.createElement("div");

        cell.className = "candy";

        cell.dataset.index = i;

        cell.addEventListener("click", selectCandy);

        board.appendChild(cell);

    }

    let matches = findMatches();

    while (matches.size > 0) {

        matches.forEach(index => {
            candyBoard[index] = randomCandy();
        });

        matches = findMatches();

    }

    updateBoard();

}


// SELECT CANDY

function selectCandy(event) {

    if (isProcessing || moves <= 0) return;

    let index = Number(event.currentTarget.dataset.index);

    if (selectedCandy === null) {

        selectedCandy = index;

        event.currentTarget.classList.add("selected");

    }

    else {

        let first = selectedCandy;

        selectedCandy = null;

        document.querySelectorAll(".candy")
            .forEach(cell => cell.classList.remove("selected"));

        swapCandies(first, index);

    }

}


// CHECK ADJACENT

function isAdjacent(first, second) {

    let row1 = Math.floor(first / width);
    let col1 = first % width;

    let row2 = Math.floor(second / width);
    let col2 = second % width;

    return (
        Math.abs(row1 - row2) +
        Math.abs(col1 - col2) === 1
    );

}


// SWAP CANDIES

async function swapCandies(first, second) {

    if (!isAdjacent(first, second)) return;

    isProcessing = true;

    [candyBoard[first], candyBoard[second]] =
        [candyBoard[second], candyBoard[first]];

    updateBoard();

    if (findMatches().size === 0) {

        await delay(300);

        [candyBoard[first], candyBoard[second]] =
            [candyBoard[second], candyBoard[first]];

        updateBoard();

        isProcessing = false;

        return;

    }

    moves--;

    updateLevelInfo();

    await processMatches();

    isProcessing = false;

    checkGameStatus();

}


// FIND MATCHES

function findMatches() {

    let matched = new Set();

    // HORIZONTAL

    for (let row = 0; row < width; row++) {

        for (let col = 0; col < width - 2; col++) {

            let i = row * width + col;

            if (
                candyBoard[i] &&
                candyBoard[i] === candyBoard[i + 1] &&
                candyBoard[i] === candyBoard[i + 2]
            ) {

                matched.add(i);
                matched.add(i + 1);
                matched.add(i + 2);

            }

        }

    }

    // VERTICAL

    for (let col = 0; col < width; col++) {

        for (let row = 0; row < width - 2; row++) {

            let i = row * width + col;

            if (
                candyBoard[i] &&
                candyBoard[i] === candyBoard[i + width] &&
                candyBoard[i] === candyBoard[i + width * 2]
            ) {

                matched.add(i);
                matched.add(i + width);
                matched.add(i + width * 2);

            }

        }

    }

    return matched;

}


// PROCESS MATCHES

async function processMatches() {

    let matches = findMatches();

    while (matches.size > 0) {

        score += matches.size * 10;
        playMatchSound();

        updateLevelInfo();

        matches.forEach(index => {
            candyBoard[index] = null;
        });

        updateBoard();

        await delay(250);

        applyGravity();

        fillEmptySpaces();

        updateBoard();

        await delay(250);

        matches = findMatches();

    }

}


// GRAVITY

function applyGravity() {

    for (let col = 0; col < width; col++) {

        let remaining = [];

        for (let row = width - 1; row >= 0; row--) {

            let index = row * width + col;

            if (candyBoard[index] !== null) {
                remaining.push(candyBoard[index]);
            }

        }

        for (let row = width - 1; row >= 0; row--) {

            let index = row * width + col;

            let position = width - 1 - row;

            candyBoard[index] = remaining[position] || null;

        }

    }

}


// FILL EMPTY SPACES

function fillEmptySpaces() {

    for (let i = 0; i < candyBoard.length; i++) {

        if (candyBoard[i] === null) {
            candyBoard[i] = randomCandy();
        }

    }

}


// UPDATE BOARD

function updateBoard() {

    const cells = document.querySelectorAll(".candy");

    cells.forEach((cell, index) => {

        cell.innerText = candyBoard[index] || "";

    });

}


// CHECK GAME STATUS

function checkGameStatus() {

    if (score >= targetScore) {

        let firstCompletion = !levelCompleted;

        levelCompleted = true;
        saveLeaderboardRecord();

        // CALCULATE STARS

        let starsEarned = 1;

        if (score >= targetScore + 100) {

            starsEarned = 3;

        } else if (score >= targetScore + 50) {

            starsEarned = 2;

        }

        // LOAD PREVIOUS STARS

        let levelStars =
            JSON.parse(localStorage.getItem("candyWorldLevelStars")) || {};

        let previousStars = levelStars[currentLevel] || 0;

        // SAVE BEST STARS

        if (starsEarned > previousStars) {

            levelStars[currentLevel] = starsEarned;

            localStorage.setItem(
                "candyWorldLevelStars",
                JSON.stringify(levelStars)
            );

        }

        // CALCULATE TOTAL STARS

        let totalStars = 0;

        for (let level in levelStars) {
            totalStars += levelStars[level];
        }

        localStorage.setItem("candyWorldTotalStars", totalStars);

        document.getElementById("total-stars").innerText = totalStars;

        // SAVE COMPLETED LEVELS

        let completedLevels =
            Number(localStorage.getItem("candyWorldCompletedLevels")) || 0;

        if (currentLevel > completedLevels) {

            completedLevels = currentLevel;

            localStorage.setItem(
                "candyWorldCompletedLevels",
                completedLevels
            );

        }

        document.getElementById("completed-levels").innerText =
            completedLevels;

        // SHOW MESSAGE

        document.getElementById("game-message").innerText =
            "🎉 LEVEL " + currentLevel +
            " COMPLETED! You earned " +
            "⭐".repeat(starsEarned);
            document.getElementById("game-message")
    .classList.add("completed");
    if (firstCompletion) {
    startConfetti();
}

        // ACTIVATE NEXT LEVEL BUTTON

        document.getElementById("next-button").disabled = false;

        createLevelButtons();
        savePlayerData();

        if (firstCompletion) {
            playWinSound();
        }

    }

    else if (moves <= 0) {

        document.getElementById("game-message").innerText =
            "😢 LEVEL FAILED! Try Again.";

    }

}


// NEXT LEVEL

document.getElementById("next-button").addEventListener("click", function() {

    if (!levelCompleted) return;
    currentLevel++;

if (currentLevel > highestLevel) {
    highestLevel = currentLevel;
}

localStorage.setItem("candyWorldLevel", highestLevel);

startLevel();

createLevelButtons();

});


// START LEVEL

function startLevel() {
    localStorage.setItem("candyWorldLevel", currentLevel);

    let settings = getLevelSettings(currentLevel);

    targetScore = settings.target;

    moves = settings.moves;

    score = 0;

    levelCompleted = false;

    selectedCandy = null;

    isProcessing = false;

    document.getElementById("next-button").disabled = true;

    document.getElementById("game-message").innerText =
        "Complete Level " + currentLevel + "!";
        document.getElementById("game-message")
    .classList.remove("completed");
        document.getElementById("game-message").style.background =
    "linear-gradient(135deg, #ff69b4, #9b59b6)";

    updateLevelInfo();
    document.getElementById("confetti-container").innerHTML = "";

    createBoard();

}


// RESTART LEVEL

document.getElementById("restart-button").addEventListener("click", function() {

    startLevel();

});


// DELAY

function delay(ms) {

    return new Promise(resolve => setTimeout(resolve, ms));

}


// START GAME

startLevel();
createLevelButtons();

function createLevelButtons() {

    const container = document.getElementById("level-buttons");

    container.innerHTML = "";

    for (let i = 1; i <= 50; i++) {

        const button = document.createElement("button");

        button.className = "level-button";

        // SHOW LEVEL NUMBER AND EARNED STARS

let levelStars =
    JSON.parse(localStorage.getItem("candyWorldLevelStars")) || {};

let earnedStars = levelStars[i] || 0;

button.innerText =
    i + " " + "⭐".repeat(earnedStars);

        if (i <= highestLevel) {

            button.classList.add("active");

            button.addEventListener("click", function() {

                currentLevel = i;

                startLevel();

            });

        } else {

            button.classList.add("locked");

            button.innerText = "🔒 " + i;

            button.disabled = true;

        }

        container.appendChild(button);

    }

}
// CONFETTI CELEBRATION FUNCTION

function startConfetti() {

    const container =
        document.getElementById("confetti-container");

    const colors = [
        "#ff0000",
        "#ffff00",
        "#00ff00",
        "#00bfff",
        "#ff69b4",
        "#9b59b6",
        "#ff9900"
    ];

    for (let i = 0; i < 100; i++) {

        const confetti = document.createElement("div");

        confetti.classList.add("confetti");

        confetti.style.left = Math.random() * 100 + "%";

        confetti.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        confetti.style.animationDelay =
            Math.random() * 2 + "s";

        container.appendChild(confetti);

        confetti.addEventListener("animationend", function () {
            confetti.remove();
        });
    }
}
// PLAY GAME BUTTON

const playButton = document.getElementById("play-button");

if (playButton) {
    playButton.addEventListener("click", function () {

        document.getElementById("game").scrollIntoView({
            behavior: "smooth"
        });

    });
}
// SETTINGS BUTTON

const settingsButton =
    document.getElementById("settings-button");

if (settingsButton) {
    settingsButton.addEventListener("click", function () {

        document.getElementById("settings-form").scrollIntoView({
            behavior: "smooth"
        });

    });
}

// SAVE PLAYER RECORD
function saveLeaderboardRecord() {

    const playerName =
        localStorage.getItem("candyWorldPlayerName") || "Candy Player";

    const level =
        Number(localStorage.getItem("candyWorldLevel")) || 1;

    const stars =
        Number(localStorage.getItem("candyWorldTotalStars")) || 0;

    let players =
        JSON.parse(localStorage.getItem("candyWorldLeaderboard")) || [];

    let player = players.find(
        p => p.name.toLowerCase() === playerName.toLowerCase()
    );

    if (player) {
        player.level = Math.max(player.level, level);
        player.stars = Math.max(player.stars, stars);
    } else {
        players.push({
            name: playerName,
            level: level,
            stars: stars
        });
    }

    localStorage.setItem(
        "candyWorldLeaderboard",
        JSON.stringify(players)
    );
    // SAVE LEADERBOARD DATA IN FIREBASE

savePlayerData()
    .then(() => {
        console.log("Leaderboard Saved in Firebase!");
    })
    .catch(error => {
        console.error("Leaderboard Firebase Error:", error);
    });
}

// UPDATE LEADERBOARD
function updateLeaderboard() {

    let players =
        JSON.parse(localStorage.getItem("candyWorldLeaderboard")) || [];

    players.sort((a, b) => {
        return b.level - a.level || b.stars - a.stars;
    });
    // SHOW ONLY TOP 10 PLAYERS
players = players.slice(0, 10);

    const leaderboardList =
        document.getElementById("leaderboard-list");

    if (!leaderboardList) return;

    leaderboardList.innerHTML = "";
    // CHECK EMPTY LEADERBOARD
if (players.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 4;
    cell.textContent = "No Players Yet! Play a Level First.";

    row.appendChild(cell);
    leaderboardList.appendChild(row);

    return;
}

    players.forEach((player, index) => {

        const row = document.createElement("tr");

// TOP 3 PLAYER COLORS
if (index === 0) {
    row.style.background = "#fff2b2";
}
else if (index === 1) {
    row.style.background = "#e5e7eb";
}
else if (index === 2) {
    row.style.background = "#f8d7c0";
}

        [index + 1, player.name, player.level, player.stars + " ⭐"]
            .forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

        leaderboardList.appendChild(row);
    });
}


// LEADERBOARD BUTTON

const leaderboardButton =
    document.getElementById("leaderboard-button");

if (leaderboardButton) {

    leaderboardButton.addEventListener("click", function () {

        updateLeaderboard();

        document.getElementById("leaderboard-section")
            .scrollIntoView({ behavior: "smooth" });

    });
}
// REFRESH LEADERBOARD BUTTON

const refreshLeaderboard =
    document.getElementById("refresh-leaderboard");

if (refreshLeaderboard) {
    refreshLeaderboard.addEventListener("click", function () {
        updateLeaderboard();
    });
}

// RESET GAME DATA BUTTON

const resetGameData =
    document.getElementById("reset-game-data");

if (resetGameData) {
    resetGameData.addEventListener("click", function () {

        const confirmReset = confirm(
    "⚠️ RESET GAME DATA?\n\nYour level progress, stars, completed levels and leaderboard records will be permanently deleted.\n\nYour player name will remain saved."
);

        if (confirmReset) {

            localStorage.removeItem("candyWorldLevel");
            localStorage.removeItem("candyWorldCompletedLevels");
            localStorage.removeItem("candyWorldTotalStars");
            localStorage.removeItem("candyWorldLevelStars");
            localStorage.removeItem("candyWorldLeaderboard");

            alert("Game Data Reset Successfully!");

            location.reload();
        }
    });
}
// SAVE PLAYER DATA TO FIRESTORE

async function savePlayerData() {

    const auth = window.firebaseAuth;
    const db = window.firebaseDB;

    if (!auth || !auth.currentUser || !db) {
        console.log("Firebase not ready!");
        return;
    }

    const { doc, setDoc } = await import(
        "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js"
    );

    const playerName =
        localStorage.getItem("candyWorldPlayerName") || "Candy Player";

    const level =
        Number(localStorage.getItem("candyWorldLevel")) || 1;

    const stars =
        Number(localStorage.getItem("candyWorldTotalStars")) || 0;

    await setDoc(doc(db, "players", auth.currentUser.uid), {
        name: playerName,
        level: level,
        stars: stars,
        updatedAt: new Date()
    }, { merge: true });

    console.log("Player Data Saved Successfully!");
}


