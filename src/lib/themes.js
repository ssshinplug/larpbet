// Site themes: CSS variables consumed by tailwind.config.js (colors volt/ink).
export const THEMES = {
  volt: { name: 'Чёрно-жёлтая', accent: '#FACC15', deep: '#EAB308', soft: '#FDE68A', ink: ['#0B0B0D', '#121215', '#18181C', '#1F1F24', '#26262B'] },
  toxic: { name: 'Токсик', accent: '#A3E635', deep: '#84CC16', soft: '#D9F99D', ink: ['#090B09', '#10130F', '#161A15', '#1D221B', '#283026'] },
  ruby: { name: 'Рубин', accent: '#FB7185', deep: '#F43F5E', soft: '#FECDD3', ink: ['#0D0A0B', '#151012', '#1B1518', '#231B1F', '#33262C'] },
  ocean: { name: 'Океан', accent: '#22D3EE', deep: '#06B6D4', soft: '#A5F3FC', ink: ['#080B10', '#0E131A', '#141B24', '#1A232E', '#243041'] },
  violet: { name: 'Фиолет', accent: '#C084FC', deep: '#A855F7', soft: '#E9D5FF', ink: ['#0B0910', '#120F19', '#181421', '#1F1A2A', '#2C2539'] },
  ice: { name: 'Белый лёд', accent: '#F4F4F5', deep: '#D4D4D8', soft: '#FFFFFF', ink: ['#09090B', '#111114', '#18181B', '#1F1F23', '#2A2A30'] },
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ')
let current = THEMES.volt
export function applyTheme(id) {
  const t = THEMES[id] || THEMES.volt
  current = t
  const r = document.documentElement.style
  r.setProperty('--volt', rgb(t.accent)); r.setProperty('--volt-deep', rgb(t.deep)); r.setProperty('--volt-soft', rgb(t.soft))
  ;['950', '900', '800', '700', 'line'].forEach((k, i) => r.setProperty(`--ink-${k}`, rgb(t.ink[i])))
}
/** accent as hex, for canvas code */
export const accent = () => current.accent
