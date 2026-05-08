// Board Dimensions
let x = 10;
let y = 20;

// Global table to hold our cells
let tbl = [];

class Cell {
    x;
    y;
    isLocked = false; // Tells us if a fallen piece is stuck here
    table;

    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.table = this.generateCellDiv(); 
    } 
    
    generateCellDiv() {
        let td = document.createElement(`td`);
        
        // Slightly smaller cells so a height of 40 fits on screen
        td.style.width = "15px";
        td.style.height = "15px"; 
        td.style.border = "1px solid #444"; // Grid lines
        td.style.backgroundColor = "transparent";
                
        return td;
    }
}

// 1. Build the board
function createBoard() {
    let grid = document.createElement(`table`);
    grid.style.borderCollapse = "collapse";
    grid.style.backgroundColor = "#111"; // Dark background for the game
    tbl = []; 

    for (let r = 0; r < y; r++) {
        let tableRow = document.createElement(`tr`);
        let rowArray = []; 
        
        for (let c = 0; c < x; c++) {
            let tableColumn = new Cell(c, r);
            rowArray.push(tableColumn); 
            tableRow.appendChild(tableColumn.table);
        }
        tbl.push(rowArray); 
        grid.appendChild(tableRow);
    }
    document.body.appendChild(grid);
}

// 2. Tetris Shapes and Game Variables
let pieces = [
    [[1,1,1,1]], // I piece
    [[1,1],[1,1]], // O piece
    [[0,1,0],[1,1,1]], // T piece
    [[1,0,0],[1,1,1]], // L piece
    [[0,0,1],[1,1,1]], // J piece
    [[0,1,1],[1,1,0]], // S piece
    [[1,1,0],[0,1,1]]  // Z piece
];

let colors = ["cyan", "yellow", "purple", "orange", "blue", "green", "red"];

let currentShape;
let currentColor;
let currentX = 0;
let currentY = 0;
let gameInterval;

// 3. Spawning a new piece at the top
function spawnPiece() {
    let randomIndex = Math.floor(Math.random() * pieces.length);
    currentShape = pieces[randomIndex];
    currentColor = colors[randomIndex];
    currentX = 3; // Start near the middle of the 10-width board
    currentY = 0;

    // If it instantly collides when spawning, the board is full!
    if (checkCollision(currentShape, currentX, currentY) == true) {
        alert("Game Over!");
        clearInterval(gameInterval);
    }
}

// 4. Checking if a move is allowed
function checkCollision(shape, checkX, checkY) {
    for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
            
            // If this part of the shape is solid
            if (shape[r][c] == 1) {
                let newX = checkX + c;
                let newY = checkY + r;

                // Did it hit the walls or the floor?
                if (newX < 0 || newX >= x || newY >= y) {
                    return true;
                }
                
                // Did it hit a locked piece on the board?
                if (newY >= 0 && tbl[newY][newX].isLocked == true) {
                    return true;
                }
            }
        }
    }
    return false; // No collision found!
}

// 5. Locking the piece into the grid when it hits the bottom
function lockPiece() {
    for (let r = 0; r < currentShape.length; r++) {
        for (let c = 0; c < currentShape[r].length; c++) {
            if (currentShape[r][c] == 1) {
                let lockY = currentY + r;
                let lockX = currentX + c;
                
                if (lockY >= 0) {
                    tbl[lockY][lockX].isLocked = true;
                    tbl[lockY][lockX].table.style.backgroundColor = currentColor;
                }
            }
        }
    }
    
    clearLines();
    spawnPiece(); // Bring in the next block!
}

// 6. Clearing full rows and shifting things down
function clearLines() {
    // Check from bottom to top
    for (let r = y - 1; r >= 0; r--) {
        let isFull = true;
        
        for (let c = 0; c < x; c++) {
            if (tbl[r][c].isLocked == false) {
                isFull = false;
                break;
            }
        }

        // If the row is totally filled
        if (isFull == true) {
            
            // Shift every row above this one DOWN by 1
            for (let moveRow = r; moveRow > 0; moveRow--) {
                for (let c = 0; c < x; c++) {
                    tbl[moveRow][c].isLocked = tbl[moveRow - 1][c].isLocked;
                    tbl[moveRow][c].table.style.backgroundColor = tbl[moveRow - 1][c].table.style.backgroundColor;
                }   
            }
            
            // Empty the very top row
            for (let c = 0; c < x; c++) {
                tbl[0][c].isLocked = false;
                tbl[0][c].table.style.backgroundColor = "transparent";
            }
            
            r++; // Check this same row number again, since new blocks just fell into it
        }
    }
}

// 7. Coloring the board to show the falling piece
function drawBoard() {
    // Clear all unlocked cells to transparent
    for (let r = 0; r < y; r++) {
        for (let c = 0; c < x; c++) {
            if (tbl[r][c].isLocked == false) {
                tbl[r][c].table.style.backgroundColor = "transparent";
            }
        }
    }

    // Paint the currently falling shape
    for (let r = 0; r < currentShape.length; r++) {
        for (let c = 0; c < currentShape[r].length; c++) {
            if (currentShape[r][c] == 1) {
                let drawY = currentY + r;
                let drawX = currentX + c;
                
                if (drawY >= 0) {
                    tbl[drawY][drawX].table.style.backgroundColor = currentColor;
                }
            }
        }
    }
}

// 8. The Game Loop (runs every 0.3 seconds)
function gameStep() {
    // If it can move down, move it down
    if (checkCollision(currentShape, currentX, currentY + 1) == false) {
        currentY++;
    } else {
        // Otherwise, lock it in place
        lockPiece();
    }
    drawBoard();
}

// 9. Keyboard Controls
document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowLeft") {
        if (checkCollision(currentShape, currentX - 1, currentY) == false) {
            currentX--;
            drawBoard();
        }
    }
    if (event.key === "ArrowRight") {
        if (checkCollision(currentShape, currentX + 1, currentY) == false) {
            currentX++;
            drawBoard();
        }
    }
    if (event.key === "ArrowDown") {
        if (checkCollision(currentShape, currentX, currentY + 1) == false) {
            currentY++;
            drawBoard();
        }
    }
    if (event.key === "ArrowUp") {
        // Rotate the shape array 90 degrees
        let rotatedShape = [];
        for (let c = 0; c < currentShape[0].length; c++) {
            let newRow = [];
            for (let r = currentShape.length - 1; r >= 0; r--) {
                newRow.push(currentShape[r][c]);
            }
            rotatedShape.push(newRow);
        }

        // Only rotate if the new rotated shape doesn't hit a wall
        if (checkCollision(rotatedShape, currentX, currentY) == false) {
            currentShape = rotatedShape;
            drawBoard();
        }
    }
});

// START THE GAME
createBoard();
spawnPiece();
gameInterval = setInterval(gameStep, 300); // 300ms speed