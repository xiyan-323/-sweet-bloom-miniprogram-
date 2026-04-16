import type { Difficulty, DifficultyStats, GamePreferences, GameStats, RewardSummary, RewardTier } from './types'

export const PREFERENCES_STORAGE_KEY = 'sweet-bloom/preferences'
export const STATS_STORAGE_KEY = 'sweet-bloom/stats'

export function formatTimer(timer: number) {
  return `${String(Math.floor(timer / 60)).padStart(2, '0')}:${String(timer % 60).padStart(2, '0')}`
}

export function createDefaultStats(): GameStats {
  return {
    easy: { played: 0, wins: 0, bestTime: null },
    normal: { played: 0, wins: 0, bestTime: null },
    hard: { played: 0, wins: 0, bestTime: null },
  }
}

export function getStoredPreferences(): Partial<GamePreferences> {
  try {
    const raw = wx.getStorageSync<Partial<GamePreferences>>(PREFERENCES_STORAGE_KEY) || {}
    return {
      longPressEnabled: true,
      soundEnabled: true,
      vibrateEnabled: true,
      ...raw,
    }
  } catch {
    return {
      longPressEnabled: true,
      soundEnabled: true,
      vibrateEnabled: true,
    }
  }
}

export function getStoredStats(): GameStats {
  try {
    const raw = wx.getStorageSync<GameStats>(STATS_STORAGE_KEY)
    return raw ? { ...createDefaultStats(), ...raw } : createDefaultStats()
  } catch {
    return createDefaultStats()
  }
}

export function savePreferences(preferences: GamePreferences) {
  wx.setStorageSync(PREFERENCES_STORAGE_KEY, preferences)
}

export function saveStats(stats: GameStats) {
  wx.setStorageSync(STATS_STORAGE_KEY, stats)
}

export function formatBestTime(bestTime: number | null) {
  if (bestTime === null) return '--:--'
  return formatTimer(bestTime)
}

export function getRewardTier(timer: number, difficulty: Difficulty): RewardTier {
  const pace = timer / Math.max(difficulty.rows * difficulty.cols - difficulty.mines, 1)
  if (pace <= 0.9) return 'crown'
  if (pace <= 1.4) return 'sparkle'
  return 'sweet'
}

export function createRewardSummary(timer: number, difficulty: Difficulty, isNewBest: boolean, wins: number): RewardSummary {
  const tier = getRewardTier(timer, difficulty)
  const tierMap: Record<RewardTier, { stars: number; coins: number; title: string; summary: string }> = {
    sweet: {
      stars: 1,
      coins: difficulty.mines * 2,
      title: '糖纸收纳员',
      summary: '稳稳清场，甜度达标，糖果罐里又多了一点小库存。',
    },
    sparkle: {
      stars: 2,
      coins: difficulty.mines * 3,
      title: '闪光糖豆达人',
      summary: '这一局又快又稳，像顺手把一整盘糖豆排得服服帖帖。',
    },
    crown: {
      stars: 3,
      coins: difficulty.mines * 5,
      title: '糖果王冠选手',
      summary: '清图速度和手感都在线，今天这盒糖果明显怕你。',
    },
  }

  const reward = tierMap[tier]
  const streak = Math.max(1, wins)

  return {
    ...reward,
    tier,
    streak,
    isNewBest,
    summary: isNewBest ? `${reward.summary} 还顺手刷新了最佳成绩。` : reward.summary,
  }
}

export function updateDifficultyStats(currentDifficultyStats: DifficultyStats, win: boolean, timer: number): DifficultyStats {
  return {
    played: currentDifficultyStats.played + 1,
    wins: currentDifficultyStats.wins + (win ? 1 : 0),
    bestTime:
      win && (currentDifficultyStats.bestTime === null || timer < currentDifficultyStats.bestTime)
        ? timer
        : currentDifficultyStats.bestTime,
  }
}
