"use client";

import { useRef, useState, type PointerEvent } from "react";

const BOARD_SIZE = 8;
const BLOCK_COLORS = ["#6b58d5", "#d5a33e", "#4c967b", "#d77962", "#5386b8"];

interface Shape {
  name: string;
  cells: [number, number][];
}

interface Piece {
  id: number;
  shapeIndex: number;
  color: string;
  used: boolean;
}

interface DragPosition {
  x: number;
  y: number;
  cellWidth: number;
  cellHeight: number;
  gapX: number;
  gapY: number;
  isOnBoard: boolean;
  isValid: boolean;
}

interface DragOffset {
  x: number;
  y: number;
}

interface BoardMetrics {
  firstCellLeft: number;
  firstCellTop: number;
  cellWidth: number;
  cellHeight: number;
  pitchX: number;
  pitchY: number;
  boardBounds: {
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
}

const SHAPES: Shape[] = [
  { name: "Single block", cells: [[0, 0]] },
  { name: "Two blocks", cells: [[0, 0], [0, 1]] },
  { name: "Three-block line", cells: [[0, 0], [0, 1], [0, 2]] },
  { name: "Vertical line", cells: [[0, 0], [1, 0], [2, 0]] },
  { name: "Square", cells: [[0, 0], [0, 1], [1, 0], [1, 1]] },
  { name: "Small L", cells: [[0, 0], [1, 0], [1, 1]] },
  { name: "T shape", cells: [[0, 0], [0, 1], [0, 2], [1, 1]] },
  { name: "Z shape", cells: [[0, 0], [0, 1], [1, 1], [1, 2]] },
  { name: "Large L", cells: [[0, 0], [1, 0], [2, 0], [2, 1]] },
];

const FIRST_HAND: Piece[] = [
  { id: 1, shapeIndex: 2, color: BLOCK_COLORS[0], used: false },
  { id: 2, shapeIndex: 4, color: BLOCK_COLORS[1], used: false },
  { id: 3, shapeIndex: 5, color: BLOCK_COLORS[2], used: false },
];

function createEmptyBoard() {
  return Array<string | null>(BOARD_SIZE * BOARD_SIZE).fill(null);
}

function getShapeLayout(shape: Shape) {
  const rows = Math.max(...shape.cells.map(([row]) => row)) + 1;
  const columns = Math.max(...shape.cells.map(([, column]) => column)) + 1;
  const occupied = new Set(shape.cells.map(([row, column]) => row * columns + column));
  return { rows, columns, occupied };
}

export default function BloxxGame() {
  const [board, setBoard] = useState<(string | null)[]>(createEmptyBoard);
  const [pieces, setPieces] = useState<Piece[]>(FIRST_HAND);
  const [selectedPieceId, setSelectedPieceId] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState("Choose a piece, then choose where it goes.");
  const [isGameOver, setIsGameOver] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const nextPieceId = useRef(4);
  const draggingPieceId = useRef<number | null>(null);
  const dragOffset = useRef<DragOffset | null>(null);
  const [dragPosition, setDragPosition] = useState<DragPosition | null>(null);
  const draggedPiece = pieces.find((piece) => piece.id === selectedPieceId) ?? null;
  const draggedShape = draggedPiece ? SHAPES[draggedPiece.shapeIndex] : null;
  const draggedShapeLayout = draggedShape ? getShapeLayout(draggedShape) : null;

  function createNewHand(): Piece[] {
    return Array.from({ length: 3 }, (_, index) => {
      const shapeIndex = Math.floor(Math.random() * SHAPES.length);
      return {
        id: nextPieceId.current++,
        shapeIndex,
        color: BLOCK_COLORS[(nextPieceId.current + index) % BLOCK_COLORS.length],
        used: false,
      };
    });
  }

  function canPlacePiece(currentBoard: (string | null)[], piece: Piece, row: number, column: number) {
    return SHAPES[piece.shapeIndex].cells.every(([rowOffset, columnOffset]) => {
      const targetRow = row + rowOffset;
      const targetColumn = column + columnOffset;
      return (
        targetRow < BOARD_SIZE &&
        targetColumn < BOARD_SIZE &&
        currentBoard[targetRow * BOARD_SIZE + targetColumn] === null
      );
    });
  }

  function hasAvailableMove(currentBoard: (string | null)[], currentPieces: Piece[]) {
    return currentPieces.some(
      (piece) =>
        !piece.used &&
        Array.from({ length: BOARD_SIZE }, (_, row) =>
          Array.from({ length: BOARD_SIZE }, (_, column) =>
            canPlacePiece(currentBoard, piece, row, column),
          ),
        ).some((row) => row.some(Boolean)),
    );
  }

  function getBoardMetrics(): BoardMetrics | null {
    const boardElement = boardRef.current;
    const firstCell = boardElement?.querySelector<HTMLElement>('[data-bloxx-index="0"]');
    const nextColumn = boardElement?.querySelector<HTMLElement>('[data-bloxx-index="1"]');
    const nextRow = boardElement?.querySelector<HTMLElement>(`[data-bloxx-index="${BOARD_SIZE}"]`);
    if (!boardElement || !firstCell || !nextColumn || !nextRow) return null;

    const firstRect = firstCell.getBoundingClientRect();
    const columnRect = nextColumn.getBoundingClientRect();
    const rowRect = nextRow.getBoundingClientRect();
    const boardRect = boardElement.getBoundingClientRect();
    const pitchX = columnRect.left - firstRect.left;
    const pitchY = rowRect.top - firstRect.top;
    if (pitchX <= 0 || pitchY <= 0) return null;

    return {
      firstCellLeft: firstRect.left,
      firstCellTop: firstRect.top,
      cellWidth: firstRect.width,
      cellHeight: firstRect.height,
      pitchX,
      pitchY,
      boardBounds: {
        left: boardRect.left,
        top: boardRect.top,
        right: boardRect.right,
        bottom: boardRect.bottom,
      },
    };
  }

  function getDragPlacement(
    clientX: number,
    clientY: number,
    offset: DragOffset,
    piece: Piece,
  ) {
    const metrics = getBoardMetrics();
    if (!metrics) return null;

    const shape = SHAPES[piece.shapeIndex];
    const { columns, rows } = getShapeLayout(shape);
    const rawLeft = clientX - offset.x;
    const rawTop = clientY - offset.y;
    const isOverBoard =
      clientX >= metrics.boardBounds.left &&
      clientX <= metrics.boardBounds.right &&
      clientY >= metrics.boardBounds.top &&
      clientY <= metrics.boardBounds.bottom;

    if (!isOverBoard) {
      return {
        position: {
          x: rawLeft,
          y: rawTop,
          cellWidth: metrics.cellWidth,
          cellHeight: metrics.cellHeight,
          gapX: metrics.pitchX - metrics.cellWidth,
          gapY: metrics.pitchY - metrics.cellHeight,
          isOnBoard: false,
          isValid: false,
        },
        startIndex: null,
      };
    }

    const column = Math.round((rawLeft - metrics.firstCellLeft) / metrics.pitchX);
    const row = Math.round((rawTop - metrics.firstCellTop) / metrics.pitchY);
    const isInBounds =
      row >= 0 &&
      column >= 0 &&
      row + rows <= BOARD_SIZE &&
      column + columns <= BOARD_SIZE;
    const startIndex = isInBounds ? row * BOARD_SIZE + column : null;
    const isValid = isInBounds && canPlacePiece(board, piece, row, column);

    return {
      position: {
        x: metrics.firstCellLeft + column * metrics.pitchX,
        y: metrics.firstCellTop + row * metrics.pitchY,
        cellWidth: metrics.cellWidth,
        cellHeight: metrics.cellHeight,
        gapX: metrics.pitchX - metrics.cellWidth,
        gapY: metrics.pitchY - metrics.cellHeight,
        isOnBoard: true,
        isValid,
      },
      startIndex,
    };
  }

  function placeSelectedPiece(startIndex: number, pieceId = selectedPieceId) {
    if (isGameOver) return;
    if (pieceId === null) {
      setMessage("Select one of your pieces first.");
      return;
    }

    const piece = pieces.find((candidate) => candidate.id === pieceId);
    if (!piece || piece.used) return;

    const row = Math.floor(startIndex / BOARD_SIZE);
    const column = startIndex % BOARD_SIZE;
    if (!canPlacePiece(board, piece, row, column)) {
      setMessage("That piece does not fit there. Try an empty space.");
      return;
    }

    const nextBoard = [...board];
    for (const [rowOffset, columnOffset] of SHAPES[piece.shapeIndex].cells) {
      nextBoard[(row + rowOffset) * BOARD_SIZE + column + columnOffset] = piece.color;
    }

    const completeRows = Array.from({ length: BOARD_SIZE }, (_, boardRow) => boardRow)
      .filter((boardRow) =>
        Array.from({ length: BOARD_SIZE }, (_, boardColumn) =>
          nextBoard[boardRow * BOARD_SIZE + boardColumn] !== null,
        ).every(Boolean),
      );
    const completeColumns = Array.from({ length: BOARD_SIZE }, (_, boardColumn) => boardColumn)
      .filter((boardColumn) =>
        Array.from({ length: BOARD_SIZE }, (_, boardRow) =>
          nextBoard[boardRow * BOARD_SIZE + boardColumn] !== null,
        ).every(Boolean),
      );

    const cellsToClear = new Set<number>();
    completeRows.forEach((completeRow) => {
      for (let boardColumn = 0; boardColumn < BOARD_SIZE; boardColumn += 1) {
        cellsToClear.add(completeRow * BOARD_SIZE + boardColumn);
      }
    });
    completeColumns.forEach((completeColumn) => {
      for (let boardRow = 0; boardRow < BOARD_SIZE; boardRow += 1) {
        cellsToClear.add(boardRow * BOARD_SIZE + completeColumn);
      }
    });
    cellsToClear.forEach((index) => {
      nextBoard[index] = null;
    });

    const usedPieces = pieces.map((candidate) =>
      candidate.id === piece.id ? { ...candidate, used: true } : candidate,
    );
    const nextPieces = usedPieces.every((candidate) => candidate.used)
      ? createNewHand()
      : usedPieces;
    const linesCleared = completeRows.length + completeColumns.length;

    setBoard(nextBoard);
    setPieces(nextPieces);
    setSelectedPieceId(null);
    setScore((currentScore) => currentScore + SHAPES[piece.shapeIndex].cells.length + linesCleared * 10);

    if (linesCleared > 0) {
      setMessage(`Cleared ${linesCleared} line${linesCleared === 1 ? "" : "s"}! Keep going.`);
    } else {
      setMessage("Nice placement. Choose another piece.");
    }

    if (!hasAvailableMove(nextBoard, nextPieces)) {
      setIsGameOver(true);
      setMessage("No more available moves. Start a new game to play again.");
    }
  }

  function handleGamePointerUp(event: PointerEvent<HTMLElement>) {
    const pieceId = draggingPieceId.current;
    const offset = dragOffset.current;
    if (pieceId === null || !offset) return;

    draggingPieceId.current = null;
    dragOffset.current = null;
    setDragPosition(null);

    const piece = pieces.find((candidate) => candidate.id === pieceId);
    if (!piece) return;
    const placement = getDragPlacement(event.clientX, event.clientY, offset, piece);
    if (!placement || !placement.position.isOnBoard) {
      setMessage("Drop the piece on an empty board cell, or tap a piece to select it.");
      return;
    }

    if (placement.startIndex === null) {
      setMessage("That piece does not fit on the board. Move it to an open area.");
      return;
    }
    placeSelectedPiece(placement.startIndex, pieceId);
  }

  function handlePiecePointerDown(event: PointerEvent<HTMLButtonElement>, piece: Piece) {
    if (piece.used || isGameOver) return;
    const metrics = getBoardMetrics();
    const shapeBounds = event.currentTarget
      .querySelector<HTMLElement>(".bloxx-piece-shape")
      ?.getBoundingClientRect();
    const shapeLayout = getShapeLayout(SHAPES[piece.shapeIndex]);
    const fractionX = shapeBounds
      ? Math.max(0, Math.min(1, (event.clientX - shapeBounds.left) / shapeBounds.width))
      : 0;
    const fractionY = shapeBounds
      ? Math.max(0, Math.min(1, (event.clientY - shapeBounds.top) / shapeBounds.height))
      : 0;
    const offset = metrics
      ? {
          x:
            fractionX *
            (shapeLayout.columns * metrics.cellWidth +
              (shapeLayout.columns - 1) * (metrics.pitchX - metrics.cellWidth)),
          y:
            fractionY *
            (shapeLayout.rows * metrics.cellHeight +
              (shapeLayout.rows - 1) * (metrics.pitchY - metrics.cellHeight)),
        }
      : { x: 0, y: 0 };
    dragOffset.current = offset;
    draggingPieceId.current = piece.id;
    const placement = getDragPlacement(event.clientX, event.clientY, offset, piece);
    setDragPosition(placement?.position ?? null);
    setSelectedPieceId(piece.id);
    setMessage(`Dragging ${SHAPES[piece.shapeIndex].name}. Drop it on the board.`);
  }

  function handleGamePointerMove(event: PointerEvent<HTMLElement>) {
    const pieceId = draggingPieceId.current;
    const offset = dragOffset.current;
    if (pieceId === null || !offset) return;
    const piece = pieces.find((candidate) => candidate.id === pieceId);
    if (!piece) return;
    const placement = getDragPlacement(event.clientX, event.clientY, offset, piece);
    setDragPosition(placement?.position ?? null);
  }

  function startNewGame() {
    setBoard(createEmptyBoard());
    setPieces(createNewHand());
    setSelectedPieceId(null);
    draggingPieceId.current = null;
    dragOffset.current = null;
    setDragPosition(null);
    setScore(0);
    setIsGameOver(false);
    setMessage("Choose a piece, then choose where it goes.");
  }

  return (
    <section
      className={`bloxx-panel${dragPosition ? " is-dragging" : ""}`}
      aria-label="Bloxx block puzzle game"
      onPointerUp={handleGamePointerUp}
      onPointerMove={handleGamePointerMove}
      onPointerCancel={() => {
        draggingPieceId.current = null;
        dragOffset.current = null;
        setDragPosition(null);
      }}
      onPointerLeave={() => {
        draggingPieceId.current = null;
        dragOffset.current = null;
        setDragPosition(null);
      }}
    >
      <header className="bloxx-header">
        <div>
          <p className="bloxx-kicker">QUICK PUZZLE</p>
          <h3>Bloxx</h3>
        </div>
        <div className="bloxx-score" aria-live="polite">
          <span>Score</span>
          <strong key={score}>{score}</strong>
        </div>
      </header>
      <p className="bloxx-instructions">
        Drag a piece onto the board, or tap a piece and an empty cell. Complete a row or column to clear it.
      </p>
      <div ref={boardRef} className="bloxx-board" role="group" aria-label="8 by 8 game board">
        {board.map((color, index) => (
          <button
            key={index}
            type="button"
            className={`bloxx-cell${color ? " occupied" : ""}`}
            data-bloxx-index={index}
            style={color ? { backgroundColor: color } : undefined}
            aria-label={`Row ${Math.floor(index / BOARD_SIZE) + 1}, column ${(index % BOARD_SIZE) + 1}, ${color ? "filled" : "empty"}`}
            disabled={isGameOver}
            onClick={() => placeSelectedPiece(index)}
          />
        ))}
      </div>
      <p className="bloxx-message" aria-live="polite">{message}</p>
      <div className="bloxx-tray" aria-label="Available pieces">
        {pieces.map((piece) => {
          const shape = SHAPES[piece.shapeIndex];
          const rows = Math.max(...shape.cells.map(([row]) => row)) + 1;
          const columns = Math.max(...shape.cells.map(([, column]) => column)) + 1;
          const occupied = new Set(shape.cells.map(([row, column]) => row * columns + column));

          return (
            <button
              key={piece.id}
              type="button"
              className={`bloxx-piece${selectedPieceId === piece.id ? " selected" : ""}${piece.used ? " used" : ""}`}
              aria-label={`${shape.name}${piece.used ? ", already placed" : ""}`}
              aria-pressed={selectedPieceId === piece.id}
              disabled={piece.used || isGameOver}
              onPointerDown={(event) => handlePiecePointerDown(event, piece)}
              onClick={() => {
                setSelectedPieceId(piece.id);
                setMessage(`${shape.name} selected. Choose an empty board cell.`);
              }}
            >
              <span
                className="bloxx-piece-shape"
                style={{ gridTemplateColumns: `repeat(${columns}, 12px)`, gridTemplateRows: `repeat(${rows}, 12px)` }}
                aria-hidden="true"
              >
                {Array.from({ length: rows * columns }, (_, index) => (
                  <span
                    key={index}
                    className="bloxx-piece-block"
                    style={occupied.has(index) ? { backgroundColor: piece.color } : undefined}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" className="bloxx-reset" onClick={startNewGame}>
        New game
      </button>
      {dragPosition && draggedPiece && draggedShape && draggedShapeLayout ? (
        <div
          className="bloxx-drag-preview"
          style={{ left: dragPosition.x, top: dragPosition.y }}
          aria-hidden="true"
        >
          <span
            className={`bloxx-drag-shape${dragPosition.isOnBoard ? " is-on-board" : ""}${dragPosition.isOnBoard && !dragPosition.isValid ? " is-invalid" : ""}`}
            style={{
              gridTemplateColumns: `repeat(${draggedShapeLayout.columns}, ${dragPosition.cellWidth}px)`,
              gridTemplateRows: `repeat(${draggedShapeLayout.rows}, ${dragPosition.cellHeight}px)`,
              gap: `${dragPosition.gapY}px ${dragPosition.gapX}px`,
            }}
          >
            {Array.from(
              { length: draggedShapeLayout.rows * draggedShapeLayout.columns },
              (_, index) => (
                <span
                  key={index}
                  className={`bloxx-drag-block${draggedShapeLayout.occupied.has(index) ? " is-filled" : ""}`}
                  style={{
                    width: dragPosition.cellWidth,
                    height: dragPosition.cellHeight,
                    ...(draggedShapeLayout.occupied.has(index)
                      ? { backgroundColor: draggedPiece.color }
                      : {}),
                  }}
                />
              ),
            )}
          </span>
        </div>
      ) : null}
    </section>
  );
}
