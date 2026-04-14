type GameResultModalProps = {
  win: boolean
  onReset: () => void
}

export function GameResultModal({ win, onReset }: GameResultModalProps) {
  return (
    <div className="modal">
      <div className="modal-card glass">
        <h2>{win ? '整盒糖都整理好了' : '啊呀，咬到坏糖了'}</h2>
        <p>{win ? '完美避开坏糖，甜度满分。' : '这颗糖不太乖，再来一次吧。'}</p>
        <button className="primary-btn wide" onClick={onReset}>
          再来一局
        </button>
      </div>
    </div>
  )
}
