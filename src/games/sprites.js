// Original 16×16 pixel art for Block Fortune, rendered once to data URLs.
const MASKS = {
  ingot: [
    '................', '................', '................', '................',
    '................', '......kkkkkkkk..', '.....kHHHHHHHLk.', '....kHLLLLLLLMk.',
    '...kHLLLLLLLMMk.', '..kHLLLLLLLMMDk.', '.kLLLLLLLLMMDk..', '.kMMMMMMMMMDk...',
    '.kDDDDDDDDDk....', '..kkkkkkkkk.....', '................', '................',
  ],
  diamond: [
    '................', '................', '....kkkkkkkk....', '...kHHLHHLLMk...',
    '..kHLLHLLMMMDk..', '.kkkkkkkkkkkkkk.', '.kLLHLLLLMMMMDk.', '..kLLHLLLMMMDk..',
    '...kLLHLLMMDk...', '....kLLHMMDk....', '.....kLHMDk.....', '......kLDk......',
    '.......kk.......', '................', '................', '................',
  ],
  emerald: [
    '................', '......kkkk......', '.....kHHLLk.....', '....kHLLLLMk....',
    '...kHLLLLLMMk...', '...kHLLLLLMMk...', '...kHLHLLLMMk...', '...kLLHLLLMMk...',
    '...kLLLLLMMDk...', '...kLLLLLMMDk...', '....kLLLMMDk....', '.....kLMMDk.....',
    '......kkkk......', '................', '................', '................',
  ],
  apple: [
    '................', '.......kk.......', '.......kbk.gg...', '........kbgGg...',
    '....kkkk.kkg....', '...kHHLLkLLLk...', '..kHLLLLLLLLMk..', '.kHLHLLLLLLLMMk.',
    '.kHLLLLLLLLLMMk.', '.kLLLLLLLLLMMDk.', '.kLLLLLLLLLMMDk.', '.kLLLLLLLLMMDDk.',
    '..kLLLLLLMMMDk..', '..kMLLMMkMMDDk..', '...kkkk..kkkk...', '................',
  ],
  totem: [
    '................', '......kkkk......', '.....kLLLLk.....', '.....kLeLek.....',
    '.....kLLDLk.....', '..kkkkLLLLkkkk..', '.kLLLLLLLLLLLLk.', '.kLDkkLGGLkkDLk.',
    '..kk.kLGGLk.kk..', '.....kLLLLk.....', '.....kDLLDk.....', '.....kLkkLk.....',
    '.....kk..kk.....', '................', '................', '................',
  ],
}
const PAL = {
  iron: { k: '#3b3b3b', H: '#ffffff', L: '#d8d8d8', M: '#a8a8a8', D: '#6e6e6e' },
  gold: { k: '#5c3a05', H: '#fffbd0', L: '#fde047', M: '#eab308', D: '#a16207' },
  netherite: { k: '#120e10', H: '#8a7f86', L: '#4e4448', M: '#3a3236', D: '#251f22' },
  diamond: { k: '#0d3b3a', H: '#e8fffc', L: '#8ff0e6', M: '#3ec6c0', D: '#1f8e8b' },
  emerald: { k: '#053b1c', H: '#d1ffe0', L: '#4ade80', M: '#16a34a', D: '#0f6b32' },
  apple: { k: '#5c3a05', H: '#fffbd0', L: '#fde047', M: '#eab308', D: '#a16207', b: '#6b3f1d', g: '#22c55e', G: '#15803d' },
  totem: { k: '#3d2a03', L: '#fcd34d', D: '#d97706', G: '#22c55e', e: '#14532d' },
}
const SHAPE = { iron: 'ingot', gold: 'ingot', netherite: 'ingot', diamond: 'diamond', emerald: 'emerald', apple: 'apple', totem: 'totem' }

function seeded(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647) }
function block(x, cols, seed, grid) {
  const r = seeded(seed)
  for (let y = 0; y < 16; y++) for (let i = 0; i < 16; i++) {
    let c = cols[Math.floor(r() * cols.length)]
    if (grid && (y % 5 === 0 || (i + (Math.floor(y / 5) % 2) * 4) % 8 === 0) && r() < 0.8) c = grid
    x.fillStyle = c; x.fillRect(i, y, 1, 1)
  }
}

let cache = null
export function sprites() {
  if (cache) return cache
  cache = {}
  const mk = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); draw(x); return c.toDataURL() }
  const face = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 16; draw(c.getContext('2d')); return c }
  const grassTop = face((x) => block(x, ['#5d9e35', '#6cb23f', '#4f8a2c', '#79c049', '#64a83a'], 3))
  const grassSide = face((x) => {
    block(x, ['#866043', '#79553a', '#96704c', '#6b4a30', '#8d6647'], 7)
    const r = seeded(5)
    for (let i = 0; i < 16; i++) { const h = 2 + Math.floor(r() * 3); for (let y = 0; y < h; y++) { x.fillStyle = ['#5d9e35', '#6cb23f', '#4f8a2c'][Math.floor(r() * 3)]; x.fillRect(i, y, 1, 1) } }
  })
  const cobble = face((x) => block(x, ['#8f8f8f', '#7a7a7a', '#a3a3a3', '#6b6b6b'], 11, '#4a4a4a'))
  const cube = (top, side) => {
    const c = document.createElement('canvas'); c.width = c.height = 64
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false
    const S = 64 / 32
    const faceAt = (img, m, shade) => {
      x.save(); x.setTransform(...m.map((v, i) => (i < 4 ? v * S : v * S))); x.drawImage(img, 0, 0)
      if (shade) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(0,0,0,${shade})`; x.fillRect(0, 0, 16, 16) }
      x.restore()
    }
    faceAt(top, [1, 0.5, -1, 0.5, 16, 1], 0)
    faceAt(side, [1, 0.5, 0, 1, 0, 9], 0.18)
    faceAt(side, [1, -0.5, 0, 1, 16, 17], 0.38)
    return c.toDataURL()
  }
  cache.dirt = cube(grassTop, grassSide)
  cache.cobble = cube(cobble, cobble)
  for (const id of Object.keys(SHAPE)) {
    cache[id] = mk((x) => {
      MASKS[SHAPE[id]].forEach((row, y) => [...row.padEnd(16, '.').slice(0, 16)].forEach((ch, i) => {
        const col = PAL[id][ch]; if (col) { x.fillStyle = col; x.fillRect(i, y, 1, 1) }
      }))
    })
  }
  return cache
}
