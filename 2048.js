let score = 0;
let isGameOverFlag = false;
let history = [];
const MAX_HISTORY = 20;

const valueDisplay = document.getElementById('counter-values');
function updateScore(points){
    score += points;
    valueDisplay.textContent = score;
}
//常数的设置
const colorBtn = document.getElementById('switch-color');
const restart  = document.getElementById('restart');
const showRulesBtn = document.getElementById('rule');
const closeRulesBtn = document.getElementById('return-to-game');
const rulesPage = document.getElementById('rule-page');
const chehuiBtn = document.getElementById('chehui');

function toggleRulesPage(show) {
    if (show) {
        rulesPage.classList.add('show');
    } else {
        rulesPage.classList.remove('show');
    }
}



//按钮部分设置
colorBtn.addEventListener('click', () => {
    const newimage = getCurrentImageIndex();
    document.body.style.backgroundImage = `url('${newimage}')`;;
    bgcolor.textContent = newimage;
})

restart.addEventListener('click', () => {
    initializeGame();
})

showRulesBtn.addEventListener('click', () => {
    toggleRulesPage(true);
})

closeRulesBtn.addEventListener('click', () => {
    toggleRulesPage(false);
})

chehuiBtn.addEventListener('click',undoMove);


document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && rulesPage.style.display === 'flex') {
        toggleRulesPage(false);
    }
});

//图片部分设置

const TILE_IMAGES = {
    2:   '1.jpg',
    4:   '2.jpg',
    8:   '3.jpg',
    16:  '4.jpg',
    32:  '5.jpg',
    64:  '6.jpg',
    128: '7.jpg',
    256: '8.jpg',
    512: '9.jpg',
    1024: '10.jpg'
};

const BACKGROUND_IMAGES = [
    'bg1.jpg',
    'bg2.jpg'
];

let currentImageIndex = 0;

function getCurrentImageIndex() {
    imagePath = BACKGROUND_IMAGES[currentImageIndex];
    currentImageIndex = (currentImageIndex + 1) % BACKGROUND_IMAGES.length;
    return imagePath;
}



// function generateRandomHexColor() {
//     let hexColor = '#';
//     const randomDecimal = Math.floor(Math.random() * 16777216);
//     let hexString = randomDecimal.toString(16);
//     while (hexString.length < 6){
//         hexString = '0' + hexString;
//     }
//     hexColor += hexString;
//     return hexColor;
// }




//网格渲染部分开始
const GRID_SIZE = 4;                                 
let gameGrid = [];
const gameBoard = document.getElementById('gameGrid');


function renderGrid() {
    gameBoard.innerHTML = ''
    gameBoard.style.display = 'grid' ;
    gameBoard.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 1fr)`;
    // const cellElement = document.createElement('div');
    // cellElement.classList.add('cell');
    for (let row = 0; row < GRID_SIZE; row++){
        for (let col = 0; col < GRID_SIZE; col++){
            const tileValue = gameGrid[row][col];
            const cellElement = document.createElement('div');
            cellElement.classList.add('cell');

            if (tileValue !==0){
                const imagesPath = TILE_IMAGES[tileValue];
                if (imagesPath){
                    cellElement.style.backgroundImage = `url('${imagesPath}')`;
                    cellElement.classList.add('image-tile');
                }else{
                    console.warn(`Missing the images`);
                    cellElement.textContent = tileValue;
                }
                cellElement.classList.add(`tile-${tileValue}`);
            }else{
                cellElement.textContent = '';
            }
            gameBoard.appendChild(cellElement);
        }
    }
}

function getEmptyCells(){
    const emptyCells = [];
    for (let row = 0; row < GRID_SIZE; row++){
        for(let col = 0; col < GRID_SIZE; col ++){
            if(gameGrid[row][col] === 0){
                emptyCells.push({row: row, col: col});    
            }
        }
    }
    return emptyCells;
}

function getRandomNum(){
    if(Math.random() < 0.9){
        return 2;
    }else{
        return 4;
    } 
}

function addRandomTile(){
    const emptyCells = getEmptyCells();
    if(emptyCells.length === 0){
        console.log("没有空位了，游戏结束");

        return false;
    }
    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    const {row: randomRow, col: randomCol} = emptyCells[randomIndex];
    const newValue = getRandomNum();
    gameGrid[randomRow][randomCol] = newValue;
    return true;
}

//撤回部分代码
function saveHistory() {
    history.push({
        grid:JSON.parse(JSON.stringify(gameGrid)),
        score : score
    });

    if (history.length > MAX_HISTORY){
        history.shift();
    }
    updateUndoButtonState();
}

function undoMove(){
    if (history.length ===0 ){
        alert('没有可撤回的步骤');
        return; 
    }
    const previousState = history.pop();
    gameGrid = JSON.parse(JSON.stringify(previousState.grid));
    score = previousState.score;
    valueDisplay.textContent = score;
    renderGrid();
    updateUndoButtonState();
}

function updateUndoButtonState(){
    chehuiBtn.disabled = history.length === 0;
}

//游戏的初始化
function initializeGame(){
    score = 0;
    isGameOverFlag = false;
    history = [];
    gameGrid = Array(GRID_SIZE).fill(0).map(() => Array(GRID_SIZE).fill(0));
    addRandomTile();
    addRandomTile();
    updateScore(0);
    valueDisplay.textContent = score;
    renderGrid();
    updateUndoButtonState();
}

//其他设置
function canMove(){
    if (getEmptyCells().length > 0){
        return true;
    }
    for (let row = 0; row < GRID_SIZE; row++)
    {
        for (let col = 0; col < GRID_SIZE - 1; col++){
            if(gameGrid[row][col] !== 0 && gameGrid[row][col] === gameGrid[row][col + 1]){
                return true;
            }
        }
    }
    for (let col = 0; col < GRID_SIZE; col++)
    {
        for (let row = 0; row < GRID_SIZE - 1; row++){
        if(gameGrid[row][col] !== 0 && gameGrid[row][col] === gameGrid[row + 1][col]){
            return true;
            }
        }
    }
    return false;
}

function gameOver(){
    return !canMove();
}

//方块的移动
document.addEventListener('keydown', handleKeyInput);
function handleKeyInput(event){
    if (isGameOverFlag){
        return;
    }

    let moved = false;

    const stateBefore = {
        grid: JSON.parse(JSON.stringify(gameGrid)),
        score: score
    };

    switch (event.key){
        case 'ArrowUp':
            moved = move(0);
            break;
        case 'ArrowDown':
            moved = move(1);
            break;
        case 'ArrowLeft':
            moved = move(2);
            break;
        case 'ArrowRight':
            moved = move(3);
            break;
        default:
            return;
    }
    event.preventDefault();

    if(moved){

        history.push(stateBefore);
        if(history.length > MAX_HISTORY){
            history.shift();
        }

        updateUndoButtonState();
        saveHistory();
        addRandomTile();
        renderGrid();
        if(gameOver()){
            isGameOverFlag = true;
            setTimeout(() => {
                alert('Game Over!');
            }, 100);        
        }
    }
}

function slide(row){
    let nonZero = row.filter(val => val !== 0);
    let zeros = Array(GRID_SIZE - nonZero.length).fill(0);
    return nonZero.concat(zeros);
}

function merge(row){
    for(let i = 0; i < GRID_SIZE - 1; i++){
        if(row[i] !== 0 && row[i] === row[i + 1]){
            row[i] *= 2;
            updateScore(row[i]);
            row[i + 1] = 0;
            i++;
        }
    }
    return row; 
}

function move(direction){
    let moved = false;
    let oldGrid = JSON.parse(JSON.stringify(gameGrid));
    for (let i = 0; i < GRID_SIZE; i++){
        let currentLine = [];
        if(direction === 2 || direction === 3){
            currentLine = [...gameGrid[i]];
        }else{
            for(let j = 0; j < GRID_SIZE; j++){
                currentLine.push(gameGrid[j][i]);
            }
        }
        if(direction === 1 || direction === 3){
            currentLine.reverse();
        }
        let processedLine = slide(currentLine);
        processedLine = merge(processedLine);
        processedLine = slide(processedLine);
        if(direction === 1 || direction === 3){
                processedLine.reverse();
            }
        if(direction === 2 || direction === 3){ 
            gameGrid[i] = [...processedLine];
        }else{
            for(let j = 0; j < GRID_SIZE; j++){
                gameGrid[j][i] = processedLine[j];
            }
        }
    }
    moved = JSON.stringify(oldGrid) !== JSON.stringify(gameGrid);
    return moved;
}


initializeGame();
updateUndoButtonState();