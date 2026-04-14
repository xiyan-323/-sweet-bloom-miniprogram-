import {
  calculateAdjacents,
  cloneBoard,
  countFlaggedNeighbors,
  createBoard,
  defaultDifficulty,
  difficultyMap,
  floodFill,
  getNeighbors,
  placeMines,
  revealAllMines,
} from '../../utils/board'
import {
  createDefaultStats,
  createRewardSummary,
  formatBestTime,
  formatTimer,
  getStoredPreferences,
  getStoredStats,
  savePreferences,
  saveStats,
  updateDifficultyStats,
} from '../../utils/storage'
import type {
  Cell,
  Difficulty,
  DifficultyKey,
  DifficultyStats,
  GameMode,
  GamePreferences,
  GameStats,
  RewardSummary,
} from '../../utils/types'

type ViewCell = Cell & {
  viewClass: string
  viewText: string
}

type PageData = {
  difficultyKey: DifficultyKey
  difficulty: Difficulty
  difficultyOptions: Difficulty[]
  board: ViewCell[][]
  mode: GameMode
  modeText: string
  timer: number
  timerText: string
  progress: number
  minesRemaining: number
  bestTimeText: string
  statusText: string
  showTips: boolean
  showResultModal: boolean
  gameOver: boolean
  win: boolean
  resultSummary: string
  rewardSummary: RewardSummary | null
  cellSize: number
  playedText: string
  winsText: string
  streakText: string
  vibeText: string
  canShare: boolean
}

let boardState: Cell[][] = []
let firstClick = true
let openedCount = 0
let flaggedCount = 0
let roundRecorded = false
let timerId: number | null = null
let statsState: GameStats = createDefaultStats()
let longPressEnabled = true

function getCellPresentation(cell: Cell) {
  let viewClass = 'cell'
  let viewText = ''

  if (cell.isOpen) {
    viewClass += ' open'
    if (cell.isMine) {
      viewClass += ' mine'
      viewText = '💥'
    } else if (cell.adjacent > 0) {
      viewClass += ` num-${cell.adjacent}`
      viewText = String(cell.adjacent)
    }
  } else if (cell.isFlagged) {
    viewClass += ' flagged'
    viewText = '🎀'
  }

  return { ...cell, viewClass, viewText }
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId)
    timerId = null
  }
}

Page<PageData>({
  data: {
    difficultyKey: defaultDifficulty.key,
    difficulty: defaultDifficulty,
    difficultyOptions: Object.values(difficultyMap),
    board: createBoard(defaultDifficulty).map((row) => row.map(getCellPresentation)),
    mode: 'open',
    modeText: '翻开模式',
    timer: 0,
    timerText: '00:00',
    progress: 0,
    minesRemaining: defaultDifficulty.mines,
    bestTimeText: '--:--',
    statusText: '等待第一步',
    showTips: true,
    showResultModal: false,
    gameOver: false,
    win: false,
    resultSummary: '',
    rewardSummary: null,
    cellSize: 78,
    playedText: '0',
    winsText: '0',
    streakText: '0',
    vibeText: '糖纸已经铺好，等你翻开第一颗。',
    canShare: true,
  },

  onLoad() {
    const preferences = getStoredPreferences()
    statsState = getStoredStats()

    const difficultyKey = preferences.difficultyKey ?? defaultDifficulty.key
    const difficulty = difficultyMap[difficultyKey] ?? defaultDifficulty
    const mode = preferences.mode ?? 'open'
    longPressEnabled = preferences.longPressEnabled ?? true

    this.bootstrapGame(difficultyKey, difficulty, mode, preferences)
  },

  onUnload() {
    stopTimer()
  },

  bootstrapGame(
    difficultyKey: DifficultyKey,
    difficulty: Difficulty,
    mode: GameMode,
    preferences?: Partial<GamePreferences>
  ) {
    boardState = createBoard(difficulty)
    firstClick = true
    openedCount = 0
    flaggedCount = 0
    roundRecorded = false
    stopTimer()

    const cellSize = this.calculateCellSize(difficulty)

    this.setData({
      difficultyKey,
      difficulty,
      mode,
      modeText: mode === 'open' ? '翻开模式' : '标记模式',
      board: boardState.map((row) => row.map(getCellPresentation)),
      timer: 0,
      timerText: '00:00',
      progress: 0,
      minesRemaining: difficulty.mines,
      bestTimeText: formatBestTime(statsState[difficultyKey].bestTime),
      statusText: '等待第一步',
      showTips: preferences?.longPressEnabled === false ? true : true,
      showResultModal: false,
      gameOver: false,
      win: false,
      resultSummary: '',
      rewardSummary: null,
      cellSize,
      playedText: String(statsState[difficultyKey].played),
      winsText: String(statsState[difficultyKey].wins),
      streakText: String(statsState[difficultyKey].wins),
      vibeText: '糖纸已经铺好，等你翻开第一颗。',
      canShare: true,
    })

    savePreferences({
      difficultyKey,
      mode,
      longPressEnabled,
    })
  },

  calculateCellSize(difficulty: Difficulty) {
    const maxWidthRpx = 702
    const gapRpx = 10
    const totalGap = Math.max(0, difficulty.cols - 1) * gapRpx
    return Math.floor((maxWidthRpx - totalGap) / difficulty.cols)
  },

  renderBoard() {
    this.setData({
      board: boardState.map((row) => row.map(getCellPresentation)),
    })
  },

  getVibeText() {
    if (this.data.win) return '这一盘糖果收得很漂亮。'
    if (this.data.gameOver) return '坏糖翻到了，下局继续稳住。'
    if (firstClick) return '糖纸已经铺好，等你翻开第一颗。'
    if (this.data.mode === 'flag') return '现在是标记模式，适合先圈坏糖。'
    if (this.data.progress >= 75) return '快清完了，胜利就在眼前。'
    if (this.data.progress >= 35) return '手感起来了，继续稳步推进。'
    return '慢慢拆糖纸，小心别碰到坏糖。'
  },

  syncSummary() {
    const difficulty = this.data.difficulty
    const safeCells = difficulty.rows * difficulty.cols - difficulty.mines
    const progress = safeCells > 0 ? Math.round((openedCount / safeCells) * 100) : 0
    const currentStats: DifficultyStats = statsState[this.data.difficultyKey]
    const bestTimeText = formatBestTime(currentStats.bestTime)

    let statusText = '进行中'
    if (firstClick) statusText = '等待第一步'
    if (this.data.gameOver) statusText = '踩到坏糖'
    if (this.data.win) statusText = '整理完成'

    this.setData({
      progress,
      minesRemaining: difficulty.mines - flaggedCount,
      bestTimeText,
      statusText,
      playedText: String(currentStats.played),
      winsText: String(currentStats.wins),
      streakText: String(currentStats.wins),
      vibeText: this.getVibeText(),
    })
  },

  startTimer() {
    if (timerId !== null) return
    timerId = setInterval(() => {
      const timer = this.data.timer + 1
      this.setData({
        timer,
        timerText: formatTimer(timer),
      })
    }, 1000) as unknown as number
  },

  handleDifficultyTap(event: WechatMiniprogram.TouchEvent) {
    const key = event.currentTarget.dataset.key as DifficultyKey
    const difficulty = difficultyMap[key]
    this.bootstrapGame(key, difficulty, this.data.mode)
  },

  handleModeChange(event: WechatMiniprogram.TouchEvent) {
    const mode = event.currentTarget.dataset.mode as GameMode
    this.setData({
      mode,
      modeText: mode === 'open' ? '翻开模式' : '标记模式',
    })

    savePreferences({
      difficultyKey: this.data.difficultyKey,
      mode,
      longPressEnabled,
    })
  },

  handleReset() {
    this.bootstrapGame(this.data.difficultyKey, this.data.difficulty, this.data.mode)
  },

  handleShare() {
    wx.showToast({
      title: '可接入右上角转发能力',
      icon: 'none',
      duration: 1600,
    })
  },

  handleCellTap(event: WechatMiniprogram.TouchEvent) {
    const row = Number(event.currentTarget.dataset.row)
    const col = Number(event.currentTarget.dataset.col)
    const cell = boardState[row][col]

    if (this.data.gameOver || this.data.win) return

    if (cell.isOpen) {
      this.chordOpenCell(row, col)
      return
    }

    if (this.data.mode === 'flag') {
      this.toggleFlag(row, col)
      return
    }

    this.openCell(row, col)
  },

  handleCellLongPress(event: WechatMiniprogram.TouchEvent) {
    if (!longPressEnabled || this.data.gameOver || this.data.win) return
    const row = Number(event.currentTarget.dataset.row)
    const col = Number(event.currentTarget.dataset.col)
    this.toggleFlag(row, col)
  },

  openCell(row: number, col: number) {
    if (this.data.gameOver || this.data.win) return

    let nextBoard = cloneBoard(boardState)
    let nextOpenedCount = openedCount
    let cell = nextBoard[row][col]

    if (cell.isOpen || cell.isFlagged) return

    if (firstClick) {
      nextBoard = calculateAdjacents(placeMines(nextBoard, row, col, this.data.difficulty), this.data.difficulty)
      firstClick = false
      this.startTimer()
      cell = nextBoard[row][col]
    }

    if (cell.isMine) {
      boardState = revealAllMines(nextBoard)
      this.finishRound(false)
      return
    }

    cell.isOpen = true
    nextOpenedCount += 1

    if (cell.adjacent === 0) {
      const result = floodFill(nextBoard, row, col, this.data.difficulty)
      nextBoard = result.board
      nextOpenedCount += result.opened
    }

    boardState = nextBoard
    openedCount = nextOpenedCount
    this.renderBoard()

    if (!this.finishIfWin(nextOpenedCount)) {
      this.syncSummary()
    }
  },

  chordOpenCell(row: number, col: number) {
    if (this.data.gameOver || this.data.win || firstClick) return

    const currentCell = boardState[row][col]
    if (!currentCell.isOpen || currentCell.adjacent === 0) return

    const flaggedNeighbors = countFlaggedNeighbors(boardState, row, col, this.data.difficulty)
    if (flaggedNeighbors !== currentCell.adjacent) return

    let nextBoard = cloneBoard(boardState)
    let nextOpenedCount = openedCount

    for (const [neighborRow, neighborCol] of getNeighbors(row, col, this.data.difficulty)) {
      const neighborCell = nextBoard[neighborRow][neighborCol]
      if (neighborCell.isOpen || neighborCell.isFlagged) continue

      if (neighborCell.isMine) {
        boardState = revealAllMines(nextBoard)
        this.finishRound(false)
        return
      }

      neighborCell.isOpen = true
      nextOpenedCount += 1

      if (neighborCell.adjacent === 0) {
        const result = floodFill(nextBoard, neighborRow, neighborCol, this.data.difficulty)
        nextBoard = result.board
        nextOpenedCount += result.opened
      }
    }

    boardState = nextBoard
    openedCount = nextOpenedCount
    this.renderBoard()

    if (!this.finishIfWin(nextOpenedCount)) {
      this.syncSummary()
    }
  },

  toggleFlag(row: number, col: number) {
    const nextBoard = cloneBoard(boardState)
    const cell = nextBoard[row][col]
    if (cell.isOpen) return

    cell.isFlagged = !cell.isFlagged
    flaggedCount += cell.isFlagged ? 1 : -1
    boardState = nextBoard
    this.renderBoard()
    this.syncSummary()
  },

  finishIfWin(nextOpenedCount: number) {
    const safeCells = this.data.difficulty.rows * this.data.difficulty.cols - this.data.difficulty.mines
    if (nextOpenedCount >= safeCells) {
      this.finishRound(true)
      return true
    }
    return false
  },

  finishRound(win: boolean) {
    stopTimer()

    if (!roundRecorded) {
      const currentStats = statsState[this.data.difficultyKey]
      statsState = {
        ...statsState,
        [this.data.difficultyKey]: updateDifficultyStats(currentStats, win, this.data.timer),
      }
      saveStats(statsState)
      roundRecorded = true
    }

    const difficultyStats = statsState[this.data.difficultyKey]
    const rewardSummary = win
      ? createRewardSummary(
          this.data.timer,
          this.data.difficulty,
          difficultyStats.bestTime === this.data.timer,
          difficultyStats.wins
        )
      : null

    this.setData({
      gameOver: !win,
      win,
      showResultModal: true,
      rewardSummary,
      resultSummary: win
        ? rewardSummary?.summary ?? '这局糖果收得真漂亮。'
        : '别担心，坏糖已经都翻出来了，再来一局就能赢回来。',
    })

    if (win) {
      wx.showToast({
        title: '胜利啦！',
        icon: 'success',
        duration: 1200,
      })
    } else {
      wx.showToast({
        title: '踩雷了，再试试',
        icon: 'none',
        duration: 1200,
      })
    }

    this.renderBoard()
    this.syncSummary()
  },

  closeResultModal() {
    this.setData({
      showResultModal: false,
    })
  },
})
