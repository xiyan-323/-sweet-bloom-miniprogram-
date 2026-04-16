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
  key: DifficultyKey
  label: string
  rows: number
  cols: number
  mines: number
}

export type DifficultyKey = 'easy' | 'normal' | 'hard'

export type GamePreferences = {
  difficultyKey: DifficultyKey
  mode: GameMode
  longPressEnabled: boolean
  soundEnabled: boolean
  vibrateEnabled: boolean
}

export type DifficultyStats = {
  played: number
  wins: number
  bestTime: number | null
}

export type GameStats = Record<DifficultyKey, DifficultyStats>

export type RewardTier = 'sweet' | 'sparkle' | 'crown'

export type RewardSummary = {
  stars: number
  coins: number
  tier: RewardTier
  title: string
  summary: string
  streak: number
  isNewBest: boolean
}
