import type { Cell, Difficulty, DifficultyKey } from './types'

export const difficultyMap: Record<DifficultyKey, Difficulty> = {
  easy: { key: 'easy', label: '轻松', rows: 8, cols: 8, mines: 10 },
  normal: { key: 'normal', label: '标准', rows: 10, cols: 10, mines: 18 },
  hard: { key: 'hard', label: '挑战', rows: 12, cols: 12, mines: 30 },
}

export const defaultDifficulty = difficultyMap.easy

export function createCell(row: number, col: number): Cell {
  return { row, col, isMine: false, isOpen: false, isFlagged: false, adjacent: 0 }
}

export function createBoard(difficulty: Difficulty): Cell[][] {
  return Array.from({ length: difficulty.rows }, (_, row) =>
    Array.from({ length: difficulty.cols }, (_, col) => createCell(row, col))
  )
}

export function cloneBoard(board: Cell[][]): Cell[][] {
  return board.map((row) => row.map((cell) => ({ ...cell })))
}

export function getNeighbors(row: number, col: number, difficulty: Difficulty): Array<[number, number]> {
  const list: Array<[number, number]> = []

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const nr = row + dr
      const nc = col + dc
      if (nr >= 0 && nr < difficulty.rows && nc >= 0 && nc < difficulty.cols) {
        list.push([nr, nc])
      }
    }
  }

  return list
}

export function placeMines(
  board: Cell[][],
  excludeRow: number,
  excludeCol: number,
  difficulty: Difficulty
): Cell[][] {
  const next = cloneBoard(board)
  const protectedSet = new Set([`${excludeRow},${excludeCol}`])

  getNeighbors(excludeRow, excludeCol, difficulty).forEach(([row, col]) => {
    protectedSet.add(`${row},${col}`)
  })

  let placed = 0
  while (placed < difficulty.mines) {
    const row = Math.floor(Math.random() * difficulty.rows)
    const col = Math.floor(Math.random() * difficulty.cols)
    const key = `${row},${col}`

    if (next[row][col].isMine || protectedSet.has(key)) continue

    next[row][col].isMine = true
    placed += 1
  }

  return next
}

export function calculateAdjacents(board: Cell[][], difficulty: Difficulty): Cell[][] {
  const next = cloneBoard(board)

  next.flat().forEach((cell) => {
    if (cell.isMine) return
    cell.adjacent = getNeighbors(cell.row, cell.col, difficulty).filter(
      ([row, col]) => next[row][col].isMine
    ).length
  })

  return next
}

export function floodFill(
  board: Cell[][],
  startRow: number,
  startCol: number,
  difficulty: Difficulty
): { board: Cell[][]; opened: number } {
  const next = cloneBoard(board)
  const queue: Array<[number, number]> = [[startRow, startCol]]
  let opened = 0

  while (queue.length) {
    const [row, col] = queue.shift()!

    for (const [neighborRow, neighborCol] of getNeighbors(row, col, difficulty)) {
      const cell = next[neighborRow][neighborCol]
      if (cell.isOpen || cell.isFlagged || cell.isMine) continue

      cell.isOpen = true
      opened += 1

      if (cell.adjacent === 0) {
        queue.push([neighborRow, neighborCol])
      }
    }
  }

  return { board: next, opened }
}

export function revealAllMines(board: Cell[][]): Cell[][] {
  return board.map((row) => row.map((cell) => (cell.isMine ? { ...cell, isOpen: true } : cell)))
}

export function countFlaggedNeighbors(board: Cell[][], row: number, col: number, difficulty: Difficulty): number {
  return getNeighbors(row, col, difficulty).filter(([neighborRow, neighborCol]) => {
    return board[neighborRow][neighborCol].isFlagged
  }).length
}
