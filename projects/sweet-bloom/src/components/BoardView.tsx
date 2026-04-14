import type { Cell, Difficulty } from '../types/game'

type BoardViewProps = {
  board: Cell[][]
  difficulty: Difficulty
  onCellClick: (row: number, col: number) => void
  onCellRightClick: (event: React.MouseEvent<HTMLButtonElement>, row: number, col: number) => void
}

function getCellPresentation(cell: Cell) {
  let className = 'cell'
  let content = ''

  if (cell.isOpen) {
    className += ' open'
    if (cell.isMine) {
      className += ' mine'
      content = '💥'
    } else if (cell.adjacent > 0) {
      className += ` num-${cell.adjacent}`
      content = String(cell.adjacent)
    }
  } else if (cell.isFlagged) {
    className += ' flagged'
    content = '🎀'
  }

  return { className, content }
}

export function BoardView({ board, difficulty, onCellClick, onCellRightClick }: BoardViewProps) {
  return (
    <main className="board-panel glass">
      <div className="board" style={{ gridTemplateColumns: `repeat(${difficulty.cols}, 1fr)` }}>
        {board.map((row) =>
          row.map((cell) => {
            const { className, content } = getCellPresentation(cell)

            return (
              <button
                key={`${cell.row}-${cell.col}`}
                className={className}
                onClick={() => onCellClick(cell.row, cell.col)}
                onContextMenu={(event) => onCellRightClick(event, cell.row, cell.col)}
              >
                {content}
              </button>
            )
          })
        )}
      </div>
    </main>
  )
}
