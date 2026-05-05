const x = 10;
const y = 20;
let board = [];
let currentShape;
let currentColor;

// Moved to global scope so all functions and classes can access them
const pieces = [
    [[1,1,1,1]],           // | piece
    [[1,1],[1,1]],         // ■ piece
    [[0,1,0],[1,1,1]],     // T piece
    [[1,0,0],[1,1,1]],     // L piece
    [[0,0,1],[1,1,1]],     // ⅃ piece
    [[0,1,1],[1,1,0]],     // S piece
    [[1,1,0],[0,1,1]]      // Z piece
];

const colors = ["cyan", "yellow", "purple", "orange", "blue", "green", "red"];

class Cell {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.value = 0; // 0 means empty, a string means it contains a locked color
        this.td = this.generateCellDiv(); 
        this.placed = false;
    } 
    
    generateCellDiv() {
        let td = document.createElement(`td`);
        td.style.width = "20px";
        td.style.height = "20px"; 
        td.style.backgroundColor = "transparent";
        // Added a faint border so you can actually see the grid!
        td.style.border = "1px solid #333"; 
        return td;
    }

    // Helper method to change the cell's color
    setColor(color) {
        this.td.style.backgroundColor = color;
    }
}


class Player {
    
    constructor() {
        // Create Block
        this.spawnPiece();

        // Arrow Key event listners
        document.addEventListener('keydown', (event) => {
            switch (event.key) {
                case 'ArrowUp':
                    let rotatedShape = [];
                    for (let c = 0; c < currentShape[0].length; c++) {
                        let newRow = [];
                        for (let r = currentShape.length - 1; r >= 0; r--) {
                            newRow.push(currentShape[r][c]);
                        }
                        rotatedShape.push(newRow);
                    }
                    // Apply the rotation back to the global variable!
                    if (checkCollision(currentShape, currentX, currentY) == false) {
                        currentShape = rotatedShape; 
                        update(); // Force a screen update
                        break;
                    } else {

                    }

                case 'ArrowDown':
                    if (checkCollision(currentShape, currentX, currentY) == false) {
                        this.y++
                        update()
                        break;
                    }

                case 'ArrowLeft':
                    if (checkCollision(currentShape, currentX, currentY) == false) {
                        this.x--
                        update()
                        break;
                    }

                case 'ArrowRight':
                    if (checkCollision(currentShape, currentX, currentY) == false) {
                        this.x++
                        update()
                        break;
                    }
            }
        })

    }


    spawnPiece() {
        let randomIndex = Math.floor(Math.random() * pieces.length);
        currentShape = pieces[randomIndex];
        currentColor = colors[randomIndex];
        this.x = 3; // Start near the middle
        this.y = 0; // Start at the top
    }

    // You called this grabity() - let's make it actually move the piece!
    applyGravity() {
        this.y++
        // Note: No collision detection here yet! The piece will fall off the screen.
    }

    checkCollision(cs, checkX, checkY) {
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (cs[r][c] == 1) {
                    let testX = checkX + c;
                    let testY = checkY + r;

                    // Check wall & floor
                    if (testX < 0 || testX >= x || testY >= y) {
                        return true;
                    }

                    // Check if it hit a block
                    if (testY >= 0 && tbl[testY][testX].placed == true) {
                        return true;
                    }
                }
            }
        }
        // No collision
        return false;
    }
}



function createBoard() {
    let grid = document.createElement(`table`);
    grid.style.borderCollapse = "collapse";
    grid.style.backgroundColor = "#111"; // Dark background for the board

    for (let r = 0; r < y; r++) {
        let tableRow = document.createElement(`tr`);
        let rowArray = []; 
        
        for (let c = 0; c < x; c++) {
            let cell = new Cell(c, r);
            rowArray.push(cell); 
            tableRow.appendChild(cell.td);
        }
        board.push(rowArray); 
        grid.appendChild(tableRow);
    }
    document.body.appendChild(grid);
}




///add placed values


// Visual update function: Maps our JavaScript variables to the HTML table
function update() {
    // 1. Clear the entire board back to empty/locked colors
    for (let r = 0; r < y; r++) {
        for (let c = 0; c < x; c++) {
            let cellColor;
            if (board[r][c].value == 0) {
                cellColor = "transparent"

            } else {
                cellColor = board[r][c].value;
            }
        board[r][c].setColor(cellColor);
        }
    }

    // 2. Draw the active player piece on top of the board
    for (let r = 0; r < currentShape.length; r++) {
        for (let c = 0; c < currentShape[r].length; c++) {
            if (currentShape[r][c] === 1) { // If part of the shape exists here
                let updateY = activePlayer.y + r;
                let updateX = activePlayer.x + c;

                // Ensure we don't try to draw outside the bounds of our table array
                if (updateY < y && updateX >= 0 && updateX < x) {
                    board[updateY][updateX].setColor(currentColor);
                }
            }
        }
    }
}

// --- Game Initialization ---

createBoard();
let activePlayer = new Player();

// Game Loop: Every 200 milliseconds, apply gravity and redraw the screen
setInterval(function() {
    activePlayer.applyGravity();
    update();
}, 200);