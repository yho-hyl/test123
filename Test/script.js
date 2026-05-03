const COLS = 10;
const ROWS = 20;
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
/*


       0  1  2             0  1  2
    0  1  2  3          0  7  4  1
    1  4  5  6          1  8  5  2
    2  7  8  9          2  9  6  3

*/

class Player {
    
    constructor() {
        this.spawnPiece();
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
                    currentShape = rotatedShape; 
                    console.log("Up arrow pressed")
                    draw(); // Force a screen update
                    break;
                case 'ArrowDown':
                    console.log('Down arrow pressed');
                    this.y++
                    break;
                case 'ArrowLeft':
                    console.log('Left arrow pressed');
                    this.x--
                    break;
                case 'ArrowRight':
                    console.log('Right arrow pressed');
                    this.x++
                    break;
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
        this.y++;
        // Note: No collision detection here yet! The piece will fall off the screen.
    }

    

}

function createBoard() {
    let grid = document.createElement(`table`);
    grid.style.borderCollapse = "collapse";
    grid.style.backgroundColor = "#111"; // Dark background for the board

    for (let r = 0; r < ROWS; r++) {
        let tableRow = document.createElement(`tr`);
        let rowArray = []; 
        
        for (let c = 0; c < COLS; c++) {
            let cell = new Cell(c, r);
            rowArray.push(cell); 
            tableRow.appendChild(cell.td);
        }
        board.push(rowArray); 
        grid.appendChild(tableRow);
    }
    document.body.appendChild(grid);
}

// Visual update function: Maps our JavaScript variables to the HTML table
function draw() {
    // 1. Clear the entire board back to empty/locked colors
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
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
                let drawY = activePlayer.y + r;
                let drawX = activePlayer.x + c;

                // Ensure we don't try to draw outside the bounds of our table array
                if (drawY < ROWS && drawX >= 0 && drawX < COLS) {
                    board[drawY][drawX].setColor(currentColor);
                }
            }
        }
    }
}

// --- Game Initialization ---

createBoard();
let activePlayer = new Player();

// Game Loop: Every 500 milliseconds, apply gravity and redraw the screen
setInterval(() => {
    activePlayer.applyGravity();
    draw();
}, 200);