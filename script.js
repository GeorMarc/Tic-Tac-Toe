const cells = document.querySelectorAll(".cell");
const statusText = document.querySelector(".status");
const resetBtn = document.querySelector(".reset");
const modeBtns = document.querySelectorAll(".mode-btn");
const clickSound = document.getElementById("click-sound");
const winSound = document.getElementById("win-sound");
const themeToggle = document.querySelector(".theme-toggle");

let mode = "pvp";
let currentPlayer = "X";
let board = Array(9).fill("");
let running = true;

const winPatterns = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

cells.forEach(c => c.addEventListener("click", handleClick));
resetBtn.addEventListener("click", restart);
modeBtns.forEach(btn => btn.addEventListener("click", setMode));
themeToggle.addEventListener("click", toggleTheme);

function setMode() {
    modeBtns.forEach(btn => btn.classList.remove("active"));
    this.classList.add("active");
    mode = this.dataset.mode;
    restart();
}

function toggleTheme() {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
    this.textContent = document.body.classList.contains("dark") ? "🌙" : "☀️";
}

function handleClick() {
    const i = this.dataset.index;
    if (board[i] || !running) return;

    clickSound.play();
    board[i] = currentPlayer;
    this.textContent = currentPlayer;

    if (checkWin()) return;
    if (checkDraw()) return;

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.textContent = `Player ${currentPlayer} Turn`;

    if (mode === "ai" && currentPlayer === "O") {
        setTimeout(aiMove, 300);
    }
}

function aiMove() {
    let best = bestMove();
    board[best] = "O";
    cells[best].textContent = "O";
    clickSound.play();

    if (checkWin()) return;
    if (checkDraw()) return;

    currentPlayer = "X";
    statusText.textContent = "Player X Turn";
}

function bestMove() {
    let bestScore = -Infinity;
    let move = 0;

    for (let i=0;i<9;i++){
        if(!board[i]){
            board[i] = "O";
            let score = minimax(board, 0, false);
            board[i] = "";
            if(score > bestScore){
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

const scores = { X:-1, O:1, tie:0 };

function minimax(board, depth, isMax){
    if(checkLogicWin("X")) return scores.X;
    if(checkLogicWin("O")) return scores.O;
    if(board.every(v=>v)) return scores.tie;

    if(isMax){
        let best = -Infinity;
        for(let i=0;i<9;i++){
            if(!board[i]){
                board[i]="O";
                let score = minimax(board, depth+1, false);
                board[i]="";
                best = Math.max(score, best);
            }
        }
        return best;
    } else {
        let best = Infinity;
        for(let i=0;i<9;i++){
            if(!board[i]){
                board[i]="X";
                let score = minimax(board, depth+1, true);
                board[i]="";
                best = Math.min(score, best);
            }
        }
        return best;
    }
}

function checkWin() {
    for (let pattern of winPatterns){
        const [a,b,c]=pattern;
        if(board[a] && board[a]===board[b] && board[a]===board[c]){
            winSound.play();
            running=false;
            statusText.textContent = `${currentPlayer} Wins! 🎉`;
            [a,b,c].forEach(i => cells[i].classList.add("winner"));
            return true;
        }
    }
    return false;
}

function checkLogicWin(p){
    return winPatterns.some(([a,b,c])=> board[a]===p && board[b]===p && board[c]===p);
}

function checkDraw(){
    if(board.every(v=>v)){
        statusText.textContent = "Draw 😐";
        document.querySelector(".board").classList.add("draw-shake");
        setTimeout(()=>document.querySelector(".board").classList.remove("draw-shake"),600);
        running=false;
        return true;
    }
    return false;
}

function restart(){
    board.fill("");
    running = true;
    currentPlayer = "X";
    statusText.textContent = "Player X Turn";
    cells.forEach(c => {
        c.textContent = "";
        c.classList.remove("winner");
    });
}
