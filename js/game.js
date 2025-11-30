// Game configuration and State
const API_BASE = "backend/api/";

let gameState = {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    timer: 0,
    timerInterval: null,
    isProcessing: false,
    difficulty: 'easy',
    startTime: null,
    currentMatch: null, // To store the currently matched cards waiting for name input
    attempts: 0 // To track attempts for the current match
};

// Difficulty Configuration
const difficultyConfig = {
    easy: { rows: 4, cols: 4 },
    medium: { rows: 4, cols: 5 }
};

// Card Symbols (Images with Names)
const cardSymbols = [
    { name: "HTML", icon: "images/languages/html.png" },
    { name: "CSS", icon: "images/languages/css.svg" },
    { name: "JavaScript", icon: "images/languages/javascript.svg" },
    { name: "PHP", icon: "images/languages/php.svg" },
    { name: "Python", icon: "images/languages/python.svg" },
    { name: "Java", icon: "images/languages/java.svg" },
    { name: "C++", icon: "images/languages/cplusplus.svg" },
    { name: "Ruby", icon: "images/languages/ruby.svg" }
];

document.addEventListener('DOMContentLoaded', () => {
    // Check login
    const username = sessionStorage.getItem("username");
    if (!username) {
        window.location.href = "index.html";
        return;
    }
    
    document.getElementById("playerName").textContent = username;

    // DOM Elements
    const restartButton = document.getElementById('restart');
    const playAgainButton = document.getElementById('playAgain');
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    const submitAnswerButton = document.getElementById('submitAnswer');
    const languageInput = document.getElementById('languageInput');
    
    // Event Listeners
    restartButton.addEventListener('click', initGame);
    
    playAgainButton.addEventListener('click', () => {
        document.getElementById('winMessage').style.display = 'none';
        initGame();
    });
    
    difficultyButtons.forEach(button => {
        button.addEventListener('click', () => {
            difficultyButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            gameState.difficulty = button.dataset.difficulty;
            initGame();
        });
    });

    submitAnswerButton.addEventListener('click', submitLanguageAnswer);
    languageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') submitLanguageAnswer();
    });
    
    // Start initial game
    initGame();
});

function initGame() {
    clearInterval(gameState.timerInterval);
    gameState.matchedPairs = 0;
    gameState.moves = 0;
    gameState.timer = 0;
    gameState.flippedCards = [];
    gameState.isProcessing = false;
    gameState.startTime = Date.now();
    gameState.currentMatch = null;
    gameState.attempts = 0;
    
    updateDisplay();
    createCards();
    renderCards();
    startTimer();
}

function updateDisplay() {
    document.getElementById('moves').textContent = gameState.moves;
    document.getElementById('matches').textContent = gameState.matchedPairs;
    document.getElementById('timer').textContent = '00:00';
}

function createCards() {
    const config = difficultyConfig[gameState.difficulty];
    const totalCards = config.rows * config.cols;
    const pairsNeeded = totalCards / 2;
    
    // Select symbols randomly
    const selectedSymbols = [];
    while (selectedSymbols.length < pairsNeeded) {
        if (selectedSymbols.length >= cardSymbols.length) {
             const randomSymbol = cardSymbols[Math.floor(Math.random() * cardSymbols.length)];
             selectedSymbols.push(randomSymbol);
        } else {
            const randomSymbol = cardSymbols[Math.floor(Math.random() * cardSymbols.length)];
            if (!selectedSymbols.includes(randomSymbol)) {
                selectedSymbols.push(randomSymbol);
            }
        }
    }
    
    // Create pairs
    gameState.cards = [];
    selectedSymbols.forEach(symbol => {
        gameState.cards.push({ symbol: symbol, matched: false });
        gameState.cards.push({ symbol: symbol, matched: false });
    });
    
    // Shuffle
    gameState.cards = shuffleArray(gameState.cards);
    
    // Update grid layout
    document.getElementById('gameBoard').style.gridTemplateColumns = `repeat(${config.cols}, 1fr)`;
}

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function renderCards() {
    const gameBoard = document.getElementById('gameBoard');
    gameBoard.innerHTML = '';
    
    gameState.cards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.dataset.index = index;
        
        cardElement.innerHTML = `
            <div class="card-face card-front">؟</div>
            <div class="card-face card-back">
                <img 
                    src="${card.symbol.icon}" 
                    class="card-icon" 
                    alt="${card.symbol.name}"
                    onerror="this.style.display='none'; this.parentElement.innerHTML='<span style=\'font-size:1.5rem\'>${card.symbol.name}</span>'"
                >
            </div>
        `;
        
        cardElement.addEventListener('click', () => handleCardClick(index));
        gameBoard.appendChild(cardElement);
    });
}

function handleCardClick(index) {
    if (gameState.isProcessing) return;
    
    const card = gameState.cards[index];
    const cardElement = document.querySelector(`[data-index="${index}"]`);
    
    if (card.matched || gameState.flippedCards.includes(index)) return;
    
    // Add flip effect
    cardElement.classList.add('flipped');
    gameState.flippedCards.push(index);
    
    // Play flip sound if available
    if (window.ParticleEffects && window.ParticleEffects.playFlipSound) {
        window.ParticleEffects.playFlipSound();
    }
    
    if (gameState.flippedCards.length === 2) {
        gameState.isProcessing = true;
        gameState.moves++;
        document.getElementById('moves').textContent = gameState.moves;
        
        setTimeout(() => checkMatch(), 600);
    }
}

function checkMatch() {
    const [index1, index2] = gameState.flippedCards;
    const card1 = gameState.cards[index1];
    const card2 = gameState.cards[index2];
    
    if (card1.symbol.name === card2.symbol.name) {
        // Match found, but wait for name input
        gameState.currentMatch = { card1, card2, index1, index2 };
        gameState.attempts = 0;
        showLanguageInput();
    } else {
        // No match
        const cardElement1 = document.querySelector(`[data-index="${index1}"]`);
        const cardElement2 = document.querySelector(`[data-index="${index2}"]`);
        
        cardElement1.classList.remove('flipped');
        cardElement2.classList.remove('flipped');
        
        gameState.flippedCards = [];
        gameState.isProcessing = false;
    }
}

function showLanguageInput() {
    const modal = document.getElementById('inputModal');
    const input = document.getElementById('languageInput');
    const hintContainer = document.getElementById('hintContainer');
    
    input.value = '';
    hintContainer.textContent = ''; // Clear previous hints
    modal.style.display = 'flex';
    input.focus();
}

function submitLanguageAnswer() {
    const input = document.getElementById('languageInput');
    const answer = input.value.trim().toLowerCase();
    const correctAnswer = gameState.currentMatch.card1.symbol.name.toLowerCase();
    
    if (answer === correctAnswer) {
        // Correct answer
        document.getElementById('inputModal').style.display = 'none';
        finalizeMatch();
    } else {
        // Wrong answer
        gameState.attempts++;
        const hint = generateHint(gameState.currentMatch.card1.symbol.name, gameState.attempts);
        document.getElementById('hintContainer').textContent = hint;
        input.value = '';
        input.focus();
        
        // Visual feedback for error
        input.style.borderColor = 'var(--accent-color)';
        setTimeout(() => {
            input.style.borderColor = '#ddd';
        }, 500);
    }
}

function generateHint(name, attempts) {
    let hint = '';
    for (let i = 0; i < name.length; i++) {
        if (i < attempts) {
            hint += name[i] + ' ';
        } else {
            hint += '_ ';
        }
    }
    return hint.trim();
}

function finalizeMatch() {
    const { card1, card2, index1, index2 } = gameState.currentMatch;
    
    card1.matched = true;
    card2.matched = true;
    
    const cardElement1 = document.querySelector(`[data-index="${index1}"]`);
    const cardElement2 = document.querySelector(`[data-index="${index2}"]`);
    
    cardElement1.classList.add('matched');
    cardElement2.classList.add('matched');
    
    // Add match visual effects
    if (window.ParticleEffects && window.ParticleEffects.createMatchEffect) {
        window.ParticleEffects.createMatchEffect(cardElement1);
        window.ParticleEffects.createMatchEffect(cardElement2);
    }
    
    gameState.matchedPairs++;
    document.getElementById('matches').textContent = gameState.matchedPairs;
    
    gameState.flippedCards = [];
    gameState.isProcessing = false;
    gameState.currentMatch = null;
    
    const config = difficultyConfig[gameState.difficulty];
    const totalPairs = (config.rows * config.cols) / 2;
    
    if (gameState.matchedPairs === totalPairs) {
        endGame();
    }
}

function startTimer() {
    gameState.timerInterval = setInterval(() => {
        gameState.timer++;
        const minutes = Math.floor(gameState.timer / 60).toString().padStart(2, '0');
        const seconds = (gameState.timer % 60).toString().padStart(2, '0');
        document.getElementById('timer').textContent = `${minutes}:${seconds}`;
    }, 1000);
}

async function endGame() {
    clearInterval(gameState.timerInterval);
    
    document.getElementById('finalMoves').textContent = gameState.moves;
    document.getElementById('finalTime').textContent = document.getElementById('timer').textContent;
    
    const winMessage = document.getElementById('winMessage');
    const saveStatus = document.getElementById('saveStatus');
    
    saveStatus.textContent = "جاري حفظ النتيجة...";
    saveStatus.style.color = "#666";
    
    winMessage.style.display = 'flex';
    
    // Save to backend
    const result = await saveCompletionTime(gameState.timer);
    
    if (result.success) {
        saveStatus.textContent = "تم حفظ النتيجة بنجاح!";
        saveStatus.style.color = "var(--success-color)";
        if (result.is_new_record) {
            saveStatus.textContent += " 🎉 رقم قياسي جديد!";
        }
    } else {
        saveStatus.textContent = "فشل حفظ النتيجة: " + (result.error || "خطأ غير معروف");
        saveStatus.style.color = "var(--accent-color)";
    }
}

async function saveCompletionTime(seconds) {
    try {
        const response = await fetch(API_BASE + "save-time.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                completion_time: seconds,
            }),
        });

        return await response.json();
    } catch (error) {
        console.error("Error saving time:", error);
        return { success: false, error: "Network error" };
    }
}
