// --- GET HTML ELEMENTS ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameOverScreen = document.getElementById('gameOverScreen');
const gameOverText = document.getElementById('gameOverText');
const restartBtn = document.getElementById('restartBtn');

// --- GAME CONSTANTS ---
const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 10;
const BALL_RADIUS = 10;
const PADDLE_SPEED = 8;
const BALL_SPEED = 5;

// Brick properties
const brickInfo = {
    rowCount: 5,
    columnCount: 9,
    width: 75,
    height: 20,
    padding: 10,
    offsetTop: 40,
    offsetLeft: 30
};

// --- GAME STATE VARIABLES ---
let paddle, ball, bricks, score, lives, gameState, animationId;

// --- INITIALIZE THE GAME ---
function init() {
    paddle = {
        x: canvas.width / 2 - PADDLE_WIDTH / 2,
        y: canvas.height - 20,
        width: PADDLE_WIDTH,
        height: PADDLE_HEIGHT,
        dx: 0
    };
    ball = {
        x: canvas.width / 2,
        y: canvas.height - 30,
        radius: BALL_RADIUS,
        speed: BALL_SPEED,
        dx: BALL_SPEED * (Math.random() < 0.5 ? 1 : -1), // Random start direction
        dy: -BALL_SPEED
    };
    score = 0;
    lives = 3;
    gameState = 'running';
    createBricks();
}

// --- CREATE BRICKS ---
function createBricks() {
    bricks = [];
    for (let c = 0; c < brickInfo.columnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickInfo.rowCount; r++) {
            const brickX = c * (brickInfo.width + brickInfo.padding) + brickInfo.offsetLeft;
            const brickY = r * (brickInfo.height + brickInfo.padding) + brickInfo.offsetTop;
            bricks[c][r] = { x: brickX, y: brickY, status: 1 };
        }
    }
}

// --- DRAWING FUNCTIONS ---
function drawPaddle() { ctx.fillStyle = '#0f0'; ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height); }
function drawBall() { ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2); ctx.fillStyle = '#0f0'; ctx.fill(); ctx.closePath(); }
function drawScore() { ctx.font = '20px "Courier New"'; ctx.fillStyle = '#fff'; ctx.fillText(`Score: ${score}`, 8, 20); }
function drawLives() { ctx.font = '20px "Courier New"'; ctx.fillStyle = '#fff'; ctx.fillText(`Lives: ${lives}`, canvas.width - 85, 20); }
function drawBricks() {
    bricks.forEach(column => {
        column.forEach(brick => {
            if (brick.status === 1) {
                ctx.fillStyle = '#0f0';
                ctx.fillRect(brick.x, brick.y, brickInfo.width, brickInfo.height);
            }
        });
    });
}

// --- MOVEMENT & COLLISION ---
function movePaddle() {
    paddle.x += paddle.dx;
    if (paddle.x < 0) paddle.x = 0;
    if (paddle.x + paddle.width > canvas.width) paddle.x = canvas.width - paddle.width;
}

function moveBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Wall collision (left/right)
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) ball.dx *= -1;
    // Wall collision (top)
    if (ball.y - ball.radius < 0) ball.dy *= -1;

    // Paddle collision (with improved physics)
    if (ball.x > paddle.x && ball.x < paddle.x + paddle.width && ball.y + ball.radius > paddle.y) {
        let collidePoint = ball.x - (paddle.x + paddle.width / 2);
        collidePoint = collidePoint / (paddle.width / 2);
        let angle = collidePoint * (Math.PI / 3);
        ball.dx = ball.speed * Math.sin(angle);
        ball.dy = -ball.speed * Math.cos(angle);
    }
    
    // Bottom wall (lose life)
    if (ball.y + ball.radius > canvas.height) {
        lives--;
        if (lives <= 0) {
            gameOver(false); // Lost
        } else {
            resetBallAndPaddle();
        }
    }
    
    // Brick collision
    bricks.forEach(column => {
        column.forEach(brick => {
            if (brick.status === 1) {
                if (ball.x > brick.x && ball.x < brick.x + brickInfo.width && ball.y > brick.y && ball.y < brick.y + brickInfo.height) {
                    ball.dy *= -1;
                    brick.status = 0;
                    score++;
                    if (score === brickInfo.rowCount * brickInfo.columnCount) {
                        gameOver(true); // Won
                    }
                }
            }
        });
    });
}

function resetBallAndPaddle() {
    ball.x = canvas.width / 2;
    ball.y = paddle.y - BALL_RADIUS;
    ball.dx = BALL_SPEED * (Math.random() < 0.5 ? 1 : -1);
    ball.dy = -BALL_SPEED;
}

// --- GAME LOOP ---
function update() {
    if (gameState !== 'running') return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawPaddle();
    drawBall();
    drawBricks();
    drawScore();
    drawLives();
    
    movePaddle();
    moveBall();
    
    animationId = requestAnimationFrame(update);
}

// --- GAME OVER & RESTART ---
function gameOver(isWin) {
    gameState = 'gameover';
    cancelAnimationFrame(animationId); // Cleanly stop the game loop
    gameOverScreen.style.display = 'flex';
    gameOverText.textContent = isWin ? 'YOU WIN!' : 'GAME OVER';
}

function restartGame() {
    gameOverScreen.style.display = 'none';
    init(); // Re-initialize all game variables
    update(); // Start the game loop again
}

// --- EVENT LISTENERS ---
document.addEventListener('keydown', e => {
    if (e.key === 'Right' || e.key === 'ArrowRight') paddle.dx = PADDLE_SPEED;
    else if (e.key === 'Left' || e.key === 'ArrowLeft') paddle.dx = -PADDLE_SPEED;
});
document.addEventListener('keyup', e => {
    if ((e.key === 'Right' || e.key === 'ArrowRight') || (e.key === 'Left' || e.key === 'ArrowLeft')) paddle.dx = 0;
});
restartBtn.addEventListener('click', restartGame);

// --- START THE GAME ---
init();
update();