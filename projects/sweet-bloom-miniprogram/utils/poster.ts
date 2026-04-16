export function buildShareImageSvg(title: string, subtitle: string, accentText: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="720" height="576" viewBox="0 0 720 576" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFF7FB"/>
      <stop offset="100%" stop-color="#FFE7F0"/>
    </linearGradient>
    <linearGradient id="pill" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#FFB2CF"/>
      <stop offset="100%" stop-color="#FF7EAD"/>
    </linearGradient>
  </defs>
  <rect width="720" height="576" rx="36" fill="url(#bg)"/>
  <circle cx="110" cy="104" r="54" fill="#FFD3E3" opacity="0.65"/>
  <circle cx="616" cy="118" r="46" fill="#FFE1EB" opacity="0.9"/>
  <circle cx="594" cy="442" r="84" fill="#FFD6E7" opacity="0.58"/>
  <text x="70" y="112" font-size="42">🍭</text>
  <text x="590" y="132" font-size="36">🍬</text>
  <text x="564" y="454" font-size="48">✨</text>
  <text x="64" y="212" font-size="54" font-weight="700" fill="#6C465D">${title}</text>
  <text x="64" y="266" font-size="28" fill="#956E83">${subtitle}</text>
  <rect x="64" y="320" width="240" height="68" rx="34" fill="url(#pill)"/>
  <text x="96" y="364" font-size="28" font-weight="700" fill="#FFFFFF">${accentText}</text>
  <rect x="64" y="420" width="592" height="92" rx="28" fill="#FFFFFF" opacity="0.85"/>
  <text x="96" y="476" font-size="30" fill="#8C667A">先手安全 · 甜系小游戏感 · 微信小程序版</text>
</svg>`
}
