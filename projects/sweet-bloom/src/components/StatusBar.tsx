import type { Difficulty } from '../types/game'

type StatusBarProps = {
  difficulty: Difficulty
  flaggedCount: number
  timerText: string
  progress: number
}

export function StatusBar({ difficulty, flaggedCount, timerText, progress }: StatusBarProps) {
  return (
    <section className="status-row">
      <div className="capsule glass">
        <span className="label">坏糖</span>
        <strong>{Math.max(difficulty.mines - flaggedCount, 0)}</strong>
      </div>
      <div className="capsule glass">
        <span className="label">时间</span>
        <strong>{timerText}</strong>
      </div>
      <div className="capsule glass">
        <span className="label">进度</span>
        <strong>{progress}%</strong>
      </div>
    </section>
  )
}
