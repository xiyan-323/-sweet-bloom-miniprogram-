export type GameMode = 'open' | 'flag'

export type Cell = {
  row: number
  col: number
  isMine: boolean
  isOpen: boolean
  isFlagged: boolean
  adjacent: number
}

export type Difficulty = {
  rows: number
  cols: number
  mines: number
}
