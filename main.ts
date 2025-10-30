type Cell = 0 | 1;
type Board = Cell[][];

const SpriteKindTile = SpriteKind.create();
const SpriteKindCursor = SpriteKind.create();

const sizBoard = 5;
const nFlips = 5;

const flipCell = (board: Board, x: number, y: number): void => {
    const toReverse = [[x, y], [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]];

    for (const pos of toReverse) {
        [x, y] = pos;
        if (0 <= x && x < sizBoard && 0 <= y && y < sizBoard) {
            board[y][x] = board[y][x] === 0 ? 1 : 0;
        }
    }
};

const seed = (): [Board, number] => {
    const board: Cell[][] = [];

    for (let i = 0; i < sizBoard; i++) {
        const row: Board[number] = [];
        for (let j = 0; j < sizBoard; j++) {
            row.push(0);
        }
        board.push(row);
    }

    const used = ['0-0'];
    for (let k = 0; k < nFlips; k++) {
        let x = 0, y = 0;
        while (used.some(z => z === `${x}-${y}`)) {
            x = Math.floor(Math.random() * sizBoard);
            y = Math.floor(Math.random() * sizBoard);
        }

        flipCell(board, x, y);
        used.push(`${x}-${y}`);
    }

    return [board, nFlips];
};

const state = {
    board: undefined as Board,
    curX: 0,
    curY: 0,
    moves: [] as [number, number][],
};

const init = () => {
    const [board, nFlips] = seed();
    state.board = board;
    scene.setBackgroundColor(3);
};

game.onUpdate(() => {
    sprites.destroyAllSpritesOfKind(SpriteKindTile);
    sprites.destroyAllSpritesOfKind(SpriteKindCursor);

    const [x0, y0] = [20, 20];
    const sizCell = 20;

    for (let y2 = 0; y2 <= sizBoard - 1; y2++) {
        for (let x2 = 0; x2 <= sizBoard - 1; x2++) {
            const tile = state.board[y2][x2] === 1 ?
                assets.image`tile_x` :
                assets.image`tile_o`;

            const s = sprites.create(tile, SpriteKindTile);
            s.setPosition(x0 + sizCell * x2, y0 + sizCell * y2);
        }
    }

    const cursor = sprites.create(assets.image`cursor`, SpriteKindCursor);
    cursor.setPosition(x0 + sizCell * state.curX, y0 + sizCell * state.curY);

    const img_moves = (() => {
        switch (nFlips - state.moves.length) {
            case 5:
                return assets.image`moves_5`;
            case 4:
                return assets.image`moves_4`;
            case 3:
                return assets.image`moves_3`;
            case 2:
                return assets.image`moves_2`;
            case 1:
                return assets.image`moves_1`;
            case 0:
                return assets.image`moves_0`;
            default:
                throw 'unexpected condition';
        }
    })();

    const moves = sprites.create(img_moves, SpriteKindCursor);
    moves.setPosition(135, 60);
});

controller.left.onEvent(ControllerButtonEvent.Pressed, () => {
    if (0 < state.curX) {
        state.curX -= 1;
    }
});

controller.up.onEvent(ControllerButtonEvent.Pressed, () => {
    if (0 < state.curY) {
        state.curY -= 1;
    }
});

controller.right.onEvent(ControllerButtonEvent.Pressed, () => {
    if (state.curX < sizBoard - 1) {
        state.curX += 1;
    }
});

controller.down.onEvent(ControllerButtonEvent.Pressed, () => {
    if (state.curY < sizBoard - 1) {
        state.curY += 1;
    }
});

controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
    if (state.moves.length === nFlips) {
        return;
    }

    flipCell(state.board, state.curX, state.curY);
    state.moves.push([state.curX, state.curY])

    if (state.board.every(r => r.every(c => c === 0))) {
        setTimeout(() => game.gameOver(true), 10);
    }
});

controller.B.onEvent(ControllerButtonEvent.Pressed, () => {
    if (state.moves.length == 0) {
        return;
    }

    const [x, y] = state.moves.pop();
    flipCell(state.board, x, y);
});

init();
