import { useEffect, useMemo, useState } from 'react'
import { BoardView } from './components/BoardView'
import { ControlBar } from './components/ControlBar'
import { GameResultModal } from './components/GameResultModal'
import { StatusBar } from './components/StatusBar'
import {
  calculateAdjacents,
  cloneBoard,
  createBoard,
  defaultDifficulty,
  floodFill,
  placeMines,
  revealAllMines,
} from './game/board'
import type { Cell, GameMode } from './types/game'

const difficulty = defaultDifficulty

function formatTimer(timer: number) {
  return `${String(Math.floor(timer / 60)).padStart(2, '0')}:${String(timer % 60).padStart(2, '0')}`
}

export default function App() {
  const [board, setBoard] = useState<Cell[][]>(() => createBoard(difficulty))
  const [firstClick, setFirstClick] = useState(true)
  const [gameOver, setGameOver] = useState(false)
  const [win, setWin] = useState(false)
  const [mode, setMode] = useState<GameMode>('open')
  const [openedCount, setOpenedCount] = useState(0)
  const [flaggedCount, setFlaggedCount] = useState(0)
  const [timer, setTimer] = useState(0)

  const safeCells = useMemo(() => difficulty.rows * difficulty.cols - difficulty.mines, [])
  const progress = Math.round((openedCount / safeCells) * 100)
  const timerText = formatTimer(timer)

  useEffect(() => {
    if (firstClick || gameOver || win) return
    const id = window.setInterval(() => setTimer((current) => current + 1), 1000)
    return () => window.clearInterval(id)
  }, [firstClick, gameOver, win])

  function resetGame() {
    setBoard(createBoard(difficulty))
    setFirstClick(true)
    setGameOver(false)
    setWin(false)
    setMode('open')
    setOpenedCount(0)
    setFlaggedCount(0)
    setTimer(0)
  }

  function openCell(row: number, col: number) {
    if (gameOver || win) return

    let nextBoard = cloneBoard(board)
    let nextOpenedCount = openedCount
    let cell = nextBoard[row][col]

    if (cell.isOpen || cell.isFlagged) return

    if (firstClick) {
      nextBoard = calculateAdjacents(placeMines(nextBoard, row, col, difficulty), difficulty)
      setFirstClick(false)
      cell = nextBoard[row][col]
    }

    if (cell.isMine) {
      setBoard(revealAllMines(nextBoard))
      setGameOver(true)
      return
    }

    cell.isOpen = true
    nextOpenedCount += 1

    if (cell.adjacent === 0) {
      const result = floodFill(nextBoard, row, col, difficulty)
      nextBoard = result.board
      nextOpenedCount += result.opened
    }

    setBoard(nextBoard)
    setOpenedCount(nextOpenedCount)

    if (nextOpenedCount >= safeCells) {
      setWin(true)
    }
  }

  function toggleFlag(row: number, col: number) {
    if (gameOver || win) return

    const nextBoard = cloneBoard(board)
    const cell = nextBoard[row][col]
    if (cell.isOpen) return

    cell.isFlagged = !cell.isFlagged
    setFlaggedCount((count) => count + (cell.isFlagged ? 1 : -1))
    setBoard(nextBoard)
  }

  function handleCellClick(row: number, col: number) {
    if (mode === 'flag') {
      toggleFlag(row, col)
      return
    }

    openCell(row, col)
  }

  function handleCellRightClick(event: React.MouseEvent<HTMLButtonElement>, row: number, col: number) {
    event.preventDefault()
    toggleFlag(row, col)
  }

  return (
    <>
      <div className="app-shell">
        <header className="topbar glass">
          <button className="icon-btn">←</button>
          <div className="title-wrap">
            <h1>Sweet Bloom</h1>
            <p>React 工程原型</p>
          </div>
          <button className="icon-btn">⚙</button>
        </header>

        <StatusBar
          difficulty={difficulty}
          flaggedCount={flaggedCount}
          timerText={timerText}
          progress={progress}
        />

        <BoardView
          board={board}
          difficulty={difficulty}
          onCellClick={handleCellClick}
          onCellRightClick={handleCellRightClick}
        />

        <ControlBar mode={mode} onModeChange={setMode} onReset={resetGame} />
      </div>

      {(gameOver || win) && <GameResultModal win={win} onReset={resetGame} />}
    </>
  )
}
