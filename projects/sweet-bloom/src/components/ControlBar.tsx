import type { GameMode } from '../types/game'

type ControlBarProps = {
  mode: GameMode
  onModeChange: (mode: GameMode) => void
  onReset: () => void
}

export function ControlBar({ mode, onModeChange, onReset }: ControlBarProps) {
  return (
    <footer className="bottom-bar glass">
      <button className={`mode-btn ${mode === 'open' ? 'active' : ''}`} onClick={() => onModeChange('open')}>
        翻开
      </button>
      <button className={`mode-btn ${mode === 'flag' ? 'active' : ''}`} onClick={() => onModeChange('flag')}>
        标记
      </button>
      <button className="primary-btn" onClick={onReset}>
        重新开始
      </button>
    </footer>
  )
}
