const board = document.getElementById('game-board');
const turnText = document.getElementById('turn-indicator');
const p1ScoreEl = document.getElementById('p1-score');
const p2ScoreEl = document.getElementById('p2-score');
const modal = document.getElementById('winner-modal');
const winnerMsg = document.getElementById('winner-message');

const allSymbols = ['🔥', '⭐', '🚀', '💎', '🍀', '🌈', '🍎', '👻', '🍕', '🎸', '⚽', '🎨'];
let flippedCards = [], p1Score = 0, p2Score = 0, currentPlayer = 1, isLocked = false, totalPairs = 0;

const levels = {
    easy: { pairs: 8, cols: 4 },
    medium: { pairs: 10, cols: 5 },
    hard: { pairs: 12, cols: 6 }
};

function createBoard() {
    modal.classList.add('hidden');
    const level = levels[document.getElementById('difficulty').value];
    const mode = document.getElementById('gameMode').value;
    totalPairs = level.pairs;
    
    const gameSet = [...allSymbols.slice(0, totalPairs), ...allSymbols.slice(0, totalPairs)].sort(() => Math.random() - 0.5);
    
    board.innerHTML = '';
    board.style.gridTemplateColumns = `repeat(${level.cols}, 70px)`;
    p1Score = 0; p2Score = 0; currentPlayer = 1; isLocked = false; flippedCards = [];
    
    p1ScoreEl.innerText = `P1: 0`;
    p2ScoreEl.innerText = mode === 'computer' ? `CPU: 0` : `P2: 0`;
    p2ScoreEl.classList.toggle('hidden', mode === 'solo');
    
    updateTurnText();
    gameSet.forEach(symbol => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.dataset.symbol = symbol;
        card.onclick = () => handleMove(card);
        board.appendChild(card);
    });
}

function handleMove(card) {
    if (isLocked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (currentPlayer === 2 && document.getElementById('gameMode').value === 'computer') return;

    revealCard(card);
    if (flippedCards.length === 2) {
        isLocked = true;
        setTimeout(checkMatch, 800);
    }
}

function revealCard(card) {
    card.classList.add('flipped');
    card.innerText = card.dataset.symbol;
    flippedCards.push(card);
}

function checkMatch() {
    const [c1, c2] = flippedCards;
    const isMatch = c1.dataset.symbol === c2.dataset.symbol;

    if (isMatch) {
        c1.classList.add('matched'); c2.classList.add('matched');
        if (currentPlayer === 1) p1Score++; else p2Score++;
        updateScores();
        checkGameOver();
        isLocked = false; // Stay on current player for another turn if matched
    } else {
        c1.classList.remove('flipped'); c2.classList.remove('flipped');
        c1.innerText = ''; c2.innerText = '';
        if (document.getElementById('gameMode').value !== 'solo') {
            currentPlayer = currentPlayer === 1 ? 2 : 1;
        }
        isLocked = false;
    }
    
    flippedCards = [];
    updateTurnText();

    // If it's now the computer's turn, trigger it
    if (currentPlayer === 2 && document.getElementById('gameMode').value === 'computer') {
        isLocked = true;
        setTimeout(computerTurn, 1000);
    }
}

function computerTurn() {
    const available = Array.from(document.querySelectorAll('.card:not(.matched):not(.flipped)'));
    if (available.length < 2) return;

    // Pick first card
    const randomIndex1 = Math.floor(Math.random() * available.length);
    const card1 = available.splice(randomIndex1, 1)[0]; // [0] gets the element out of the array
    revealCard(card1);

    // Pause before picking second card to look natural
    setTimeout(() => {
        const randomIndex2 = Math.floor(Math.random() * available.length);
        const card2 = available[randomIndex2];
        revealCard(card2);

        // Pause before checking match
        setTimeout(checkMatch, 800);
    }, 800);
}

function checkGameOver() {
    if (p1Score + p2Score === totalPairs) {
        setTimeout(() => {
            const mode = document.getElementById('gameMode').value;
            modal.classList.remove('hidden');
            if (mode === 'solo') {
                winnerMsg.innerText = "Congratulations! 🎉";
            } else {
                const p2Name = mode === 'computer' ? 'Computer' : 'Player 2';
                if (p1Score > p2Score) winnerMsg.innerText = "🏆 Player 1 Wins!";
                else if (p2Score > p1Score) winnerMsg.innerText = `🏆 ${p2Name} Wins!`;
                else winnerMsg.innerText = "🤝 It's a Draw!";
            }
        }, 500);
    }
}

function updateScores() {
    p1ScoreEl.innerText = `P1: ${p1Score}`;
    p2ScoreEl.innerText = `${document.getElementById('gameMode').value === 'computer' ? 'CPU' : 'P2'}: ${p2Score}`;
}

function updateTurnText() {
    const mode = document.getElementById('gameMode').value;
    if (mode === 'solo') turnText.innerText = "Find all pairs!";
    else turnText.innerText = currentPlayer === 1 ? "Player 1's Turn" : (mode === 'computer' ? "Computer is thinking..." : "Player 2's Turn");
}

function resetGame() { createBoard(); }
createBoard();