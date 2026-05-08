// --- Game Constants & Variables ---
const column = 10; // Grid width
const row = 20;    // Grid height
let board = [];    // 2D array storing the grid state
let currentShape;  // The active falling piece layout
let currentColor;  // The active falling piece color

// --- Score System ---
let score = 0;
let highScore = localStorage.getItem("tetrisHighScore") || 0;

// Create and style the score UI
let scoreBoard = document.createElement("div");
scoreBoard.style.fontFamily = "sans-serif";
scoreBoard.style.fontSize = "20px";
scoreBoard.style.fontWeight = "bold";
scoreBoard.style.marginBottom = "10px";
document.body.appendChild(scoreBoard);

// Updates the visible score text
function updateScoreDisplay() {
    scoreBoard.innerHTML = `Score: ${score} | High Score: ${highScore}`;
}
updateScoreDisplay();

// --- Tetrimino (Shape) Classes ---

// Base class for all pieces
class Block {
    constructor(shape, color) {
        this.shape = shape; // 2D array representing the shape (1s and 0s)
        this.color = color;
    }
}

// Individual piece definitions
class IBlock extends Block {
    constructor() { super([[1, 1, 1, 1]], "cyan"); }
}

class OBlock extends Block {
    constructor() { super([[1, 1], [1, 1]], "yellow"); }
}

class TBlock extends Block {
    constructor() { super([[0, 1, 0], [1, 1, 1]], "purple"); }
}

class LBlock extends Block {
    constructor() { super([[1, 0, 0], [1, 1, 1]], "orange"); }
}

class JBlock extends Block {
    constructor() { super([[0, 0, 1], [1, 1, 1]], "blue"); }
}

class SBlock extends Block {
    constructor() { super([[0, 1, 1], [1, 1, 0]], "green"); }
}

class ZBlock extends Block {
    constructor() { super([[1, 1, 0], [0, 1, 1]], "red"); }
}

// Array to easily pick a random piece
const blockTypes = [IBlock, OBlock, TBlock, LBlock, JBlock, SBlock, ZBlock];

// --- Board Generation ---

// Builds the HTML table and populates the board array
function createBoard() {
    let grid = document.createElement(`table`);
    grid.style.borderCollapse = "collapse";
    grid.style.backgroundColor = "black";
     
    for (let r = 0; r < row; r++) {
        let tableRow = document.createElement(`tr`);
        let rowArray = []; 
        
        for (let c = 0; c < column; c++) {
            let cell = new Cell(c, r); // Create a new cell object
            rowArray.push(cell); 
            tableRow.appendChild(cell.td);
        }
        board.push(rowArray); 
        grid.appendChild(tableRow);
    }
    document.body.appendChild(grid);
}

// Represents a single square on the grid
class Cell {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.td = this.generateCellDiv(); // The visual HTML element
        this.collide = false; // Tracks if a locked piece occupies this cell
    } 
    
    // Creates the HTML table data cell
    generateCellDiv() {
        let td = document.createElement(`td`);
        td.style.width = "15px";
        td.style.height = "15px"; 
        td.style.backgroundColor = "transparent";
        return td;
    }
}

// --- Player Logic ---

// Handles the active piece and controls
class player {
    constructor () {
        this.spawnPiece();

        // Keyboard controls
        document.addEventListener('keydown', function(key) {
            switch (key.keyCode) {
                case 38: // Up Arrow - Rotate
                    let rotatedShape = [];
                    // Matrix rotation math
                    for (let c = 0; c < currentShape[0].length; c++) {
                        let newRow = [];
                        for (let r = currentShape.length - 1; r >= 0; r--) {
                            newRow.push(currentShape[r][c]);
                        }
                        rotatedShape.push(newRow);
                    }
                    // Apply rotation if it doesn't hit anything
                    if (activePlayer.checkCollision(rotatedShape, activePlayer.x, activePlayer.y) == false) {
                        currentShape = rotatedShape;
                        update();
                    }
                    break;

                case 37: // Left Arrow - Move Left
                    if (activePlayer.checkCollision(currentShape, activePlayer.x - 1, activePlayer.y) == false) {
                        activePlayer.x--;
                        update();
                    }
                    break;
                
                case 39: // Right Arrow - Move Right
                    if (activePlayer.checkCollision(currentShape, activePlayer.x + 1, activePlayer.y) == false) {
                        activePlayer.x++;
                        update();
                    }
                    break;
                
                case 40: // Down Arrow - Move Down Faster
                    if (activePlayer.checkCollision(currentShape, activePlayer.x, activePlayer.y + 1) == false) {
                        activePlayer.y++;
                        update();
                    }
                    break;
            }
        });
    }
    
    // Selects and positions a new random piece at the top
    spawnPiece() {
        let randomIndex = Math.floor(Math.random() * blockTypes.length);
        let newBlock = new blockTypes[randomIndex](); 
        
        currentShape = newBlock.shape;
        currentColor = newBlock.color;
        
        this.x = 3; // Center start position
        this.y = -1; // Starts slightly above the visible board
    }

    // Moves the piece down automatically
    gravity() {
        if (this.checkCollision(currentShape, this.x, this.y + 1) == false) {
            this.y++; // Drop down by 1
        } else {
            this.lockPiece(); // Stop moving if it hits the floor or another piece
        }
    }

    // Checks if a proposed move hits the walls, floor, or a locked block
    checkCollision(cs, checkX, checkY) {
        for (let r = 0; r < cs.length; r++) {
            for (let c = 0; c < cs[r].length; c++) {
                if (cs[r][c] == 1) { // Only check solid parts of the shape
                    let testX = checkX + c;
                    let testY = checkY + r;

                    // Out of bounds check
                    if (testX < 0 || testX >= column || testY >= row) {
                        return true; 
                    }

                    // Collision with locked blocks
                    if (testY >= 0 && board[testY][testX].collide == true) {
                        return true;
                    }
                }
            }
        }
        return false; // Move is safe
    }

    // Freezes the piece into the board array permanently
    lockPiece() {
        for (let r = 0; r < currentShape.length; r++) {
            for (let c = 0; c < currentShape[r].length; c++) {
                if (currentShape[r][c] == 1) {
                    let lockY = this.y + r;
                    let lockX = this.x + c;
                    
                    if (lockY >= 0) {
                        board[lockY][lockX].collide = true; // Mark cell as occupied
                        board[lockY][lockX].color = currentColor;
                        board[lockY][lockX].td.style.backgroundColor = currentColor;
                    }
                }
            }
        }
        
        this.clearLines(); // Check for scoring
        this.spawnPiece(); // Drop the next piece
    }

    // Checks for full rows, removes them, and drops blocks above
    clearLines() {
        let linesClearedThisTurn = 0;

        for (let r = row - 1; r >= 0; r--) { 
            let isFull = true;
            
            // Check if every cell in the row is filled
            for (let c = 0; c < column; c++) { 
                if (board[r][c].collide == false) {
                    isFull = false;
                    break;
                }
            }
            
            // Execute row clear
            if (isFull == true) {
                linesClearedThisTurn++;

                // Shift all rows above down by 1
                for (let moveRow = r; moveRow > 0; moveRow--) {
                    for (let c = 0; c < column; c++) { 
                        board[moveRow][c].collide = board[moveRow - 1][c].collide;
                        board[moveRow][c].td.style.backgroundColor = board[moveRow - 1][c].td.style.backgroundColor;
                    }
                }
                
                // Clear the very top row so it's fresh
                for (let c = 0; c < column; c++) { 
                    board[0][c].collide = false;
                    board[0][c].td.style.backgroundColor = "transparent";
                }
                
                r++; // Re-check the current row index since blocks shifted down
            }
        }

        // Apply scoring and save high score
        if (linesClearedThisTurn > 0) {
            score += (linesClearedThisTurn * 100);
            
            if (score > highScore) {
                highScore = score;
                localStorage.setItem("tetrisHighScore", highScore);
            }
            
            updateScoreDisplay();
        }
    }
}

// --- Visual Updates ---

// Redraws the board to show movement
function update() {
    // 1. Erase the active piece from its old position
    for (let r = 0; r < row; r++) {
        for (let c = 0; c < column; c++) {
            if (board[r][c].collide == false) { // Don't erase locked pieces!
                board[r][c].color = "transparent"; 
                board[r][c].td.style.backgroundColor = "transparent"; 
            }
        }
    }

    // 2. Draw the active piece in its new position
    for (let r = 0; r < currentShape.length; r++) {
        for (let c = 0; c < currentShape[r].length; c++) {
            if (currentShape[r][c] == 1) {
                let updateY = activePlayer.y + r;
                let updateX = activePlayer.x + c;

                // Ensure it's on screen before trying to color it
                if (updateY >= 0 && updateY < row && updateX >= 0 && updateX < column) {
                    board[updateY][updateX].color = currentColor;
                    board[updateY][updateX].td.style.backgroundColor = currentColor;
                }
            } 
        }
    }
}

// --- Initialization ---

createBoard();
let activePlayer = new player();

// Main game loop - triggers gravity and visual updates 5 times a second
setInterval(function() {
    activePlayer.gravity();
    update();
}, 200);