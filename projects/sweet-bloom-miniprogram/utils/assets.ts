export const candyIcons = {
  closed: '🍬',
  empty: '·',
  flagged: '🎀',
  mine: '🧨',
  sparkle: '✨',
  crown: '👑',
} as const

export const rewardTierTheme = {
  sweet: {
    icon: '🍓',
    label: '甜甜过关',
  },
  sparkle: {
    icon: '✨',
    label: '闪亮过关',
  },
  crown: {
    icon: '👑',
    label: '王冠过关',
  },
} as const

export const soundSpriteMap = {
  tap: '/assets/audio/tap.mp3',
  flag: '/assets/audio/flag.mp3',
  win: '/assets/audio/win.mp3',
  lose: '/assets/audio/lose.mp3',
  mode: '/assets/audio/mode.mp3',
  share: '/assets/audio/share.mp3',
} as const
