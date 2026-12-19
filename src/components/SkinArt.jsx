import { useId } from 'react'

/*
 * Original vector weapon models (viewBox 0 0 200 72), drawn barrel-right and mirrored so the
 * muzzle points left like an inventory render. Every part has a role:
 *   p — painted (gets the skin finish), m — steel, d — black polymer, h — cut-out / port,
 *   l — detail line (stroke only).
 * Parts are smooth paths, shaded per part with a soft top-light gradient.
 */
const p = (d) => ({ r: 'p', d }), m = (d) => ({ r: 'm', d }), k = (d) => ({ r: 'd', d }), h = (d) => ({ r: 'h', d }), l = (d) => ({ r: 'l', d })
const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

const AK = [
  m('M154 29.5 L186 29 L186 33.5 L154 34 Z'), m('M156 34.6 L182 34.4 L182 36 L156 36.2 Z'),
  m('M185 27.6 L196 28 C197.5 28 197.5 34.8 196 34.8 L185 35.2 Z'), m('M175.5 22.5 L179.5 22.5 L181.5 29.3 L173.5 29.5 Z'),
  m('M152 20.8 L160 20.8 C161 20.8 161 30.5 160 30.5 L152 30.5 Z'),
  p('M4 31 C4 27 8 26 14 26 L54 24.6 L57 27 L57 38.4 L50 40.4 L16 52 C9 54.4 4 52 4 46.5 Z'),
  p('M56 24 L114 24 L116 26.2 L116 38.4 L56 38.4 Z'), p('M58 24.8 C76 20.6 99 20.4 113 23.4 L113 25.4 L58 25.6 Z'),
  m('M112 20.4 L123 21.2 L123 24.6 L112 24.6 Z'),
  p('M123 21.2 L153 22 C155 22 155 26 153 26 L123 26 Z'), p('M116 26.4 L153.5 27.2 C155 27.4 155 35.5 153.5 36 C139 38.4 126 39.2 116 38.4 Z'),
  p('M92 38 L110.5 38 C112.5 48.5 116.5 56 124.5 62.5 L108 69.5 C100 60.5 94.5 50.5 92 38 Z'),
  k('M68 38 L80.5 38 L78.5 55.5 C77.8 60 74.5 60.6 70.5 59.6 L64.5 57.6 C63 57.2 62.6 56 63.2 54.6 Z'),
  h('M73 28 L99 28 L99 32.4 L73 32.4 Z'),
  l('M80.5 38.4 L80.5 44 C84 46.6 89.5 45.6 92 38.4'), l('M84.6 38.6 L83.6 43'), l('M60 34.6 L88 34.6'), l('M95 44 C97 51 101 57 106 62'),
  l('M126 31 L150 31.4'), l('M20 34 L50 30.6'),
]
const M4_CORE = [
  m('M38 26.4 L60 26.4 L60 33.6 L38 33.6 Z'),
  k('M5 26.8 L38 22.8 C40 22.6 42 23.6 42 25.6 L42 36 C42 37.6 40.6 38.6 39 38.6 L6 41.4 C3.6 41.6 2.4 40.4 2.4 38 L2.4 30 C2.4 28.2 3.4 27 5 26.8 Z'),
  p('M57 26 L110 26 L110 37.6 L98 40.6 L65 40.6 L57 36.4 Z'), p('M57 17.6 L113 17.6 L113 27 L57 27 Z'),
  m('M59 13.4 L105 13.4 L105 17.8 L59 17.8 Z'),
  p('M87 39 L101.5 39 C103.5 48.5 105.5 56 109.5 62 L96 66.4 C92.5 58 89.5 49 87 39 Z'),
  k('M62 39 L75 39 L71 56 C70.4 59.4 67 59.8 63.5 58.6 L58.6 56.6 C57.4 56 57.2 54.8 57.8 53.6 Z'),
  h('M72 20.6 L96 20.6 L96 24.6 L72 24.6 Z'), k('M106 21 C108.5 21 108.5 25.4 106 25.4 L104 25.4 L104 21 Z'),
  l('M75 40.8 L75 46.4 C79 48.6 84 47.8 87 40.8'), l('M79 41 L78 45.4'),
  l('M62 13.4 L62 17.8 M66 13.4 L66 17.8 M70 13.4 L70 17.8 M74 13.4 L74 17.8 M78 13.4 L78 17.8 M82 13.4 L82 17.8 M86 13.4 L86 17.8 M90 13.4 L90 17.8 M94 13.4 L94 17.8 M98 13.4 L98 17.8 M102 13.4 L102 17.8'),
]
const M4 = [
  m('M157 22.6 L185 22.6 L185 27.4 L157 27.4 Z'), m('M184 20.8 L196 21.4 C197.6 21.5 197.6 28.6 196 28.8 L184 29.2 Z'),
  m('M148.5 7.6 L153.5 7.6 L156.5 17.6 L146.5 17.6 Z'),
  ...M4_CORE,
  p('M112 17 L156 17 C158.4 17 158.4 19.4 158.4 19.4 L158.4 32.8 C158.4 35 156 35 156 35 L112 35 Z'),
  l('M118 20 L152 20 M118 32 L152 32'), h('M122 23.6 L130 23.6 L130 28.4 L122 28.4 Z M134 23.6 L142 23.6 L142 28.4 L134 28.4 Z'),
]
const M4S = [
  m('M150 19.4 L196 19.4 C198.4 19.4 198.4 21.6 198.4 21.6 L198.4 28.4 C198.4 30.6 196 30.6 196 30.6 L150 30.6 Z'),
  ...M4_CORE,
  p('M112 17.4 L150 17.4 C152 17.4 152 19.4 152 19.4 L152 32.4 C152 34.4 150 34.4 150 34.4 L112 34.4 Z'),
  l('M118 20.4 L146 20.4 M118 31.6 L146 31.6'), l('M160 19.6 L160 30.4 M188 19.6 L188 30.4'),
]
const AWP = [
  m('M118 25.2 L183 26 L183 30 L118 31 Z'), m('M181.5 24 L196 24 C197.6 24 197.6 32 196 32 L181.5 32 Z'),
  m('M70 16 L75 16 L75 22.4 L70 22.4 Z'), m('M98 16 L103 16 L103 22.4 L98 22.4 Z'),
  p('M2.4 26 C2.4 21.6 6 20 12 20 L62 21.6 L66 33.6 L60 39.6 C53 42.6 46.4 42.2 40.6 38.6 L32 36 C25.4 40.4 19 46 12.4 48 L6.4 48.2 C3.6 48.2 2.4 46.4 2.4 44 Z M30 27.6 C34 25.6 45 25.4 49.6 27.6 C50.4 32 45.6 34.4 39 34.4 C34.6 34.4 30.4 32.4 30 27.6 Z'),
  p('M60 21.6 L118 21.6 L119 34.4 L66 34.4 Z'),
  k('M89.6 34 L104.4 34 L104 43 L90 43 Z'),
  k('M61 8.4 L111 8.4 C113 8.4 113 10 113 10 L113 14.6 C113 16.4 111 16.4 111 16.4 L61 16.4 Z'),
  k('M104 5.6 L119.4 4.4 C121 4.4 121 19.6 119.4 19.6 L104 18.4 Z'), k('M54.6 7 L65 8 L65 16.6 L54.6 17.6 C53 17.6 53 7 54.6 7 Z'),
  k('M81.4 2.4 L90.4 2.4 L90.4 8.6 L81.4 8.6 Z'),
  m('M70 29.6 L65 38.6 C64.2 40.6 67.4 41.8 68.6 40 L75 31 Z'), m(circ(66.6, 40, 2.8)),
  l('M66 34.4 L66 40 C70 44 80 43 84 34.4'), l('M72 35 L71 40'), l('M120 28 L180 28.4'),
]
const SSG = [
  m('M116 26.4 L190 27 L190 30 L116 30.6 Z'), m('M189 25.6 L197 25.6 C198.4 25.6 198.4 31.4 197 31.4 L189 31.4 Z'),
  m('M72 16.4 L76 16.4 L76 22.4 L72 22.4 Z'), m('M96 16.4 L100 16.4 L100 22.4 L96 22.4 Z'),
  p('M3 25 C3 22.4 5 21.6 9 21.6 L62 23 L64 33 L56 37.6 C48 40 40 39 34 36.4 L24 34 C18 38 12 42 7 42.6 C4 43 3 41.4 3 39 Z'),
  p('M62 22.4 L116 22.4 L117 32.6 L64 33 Z'), p('M117 23.4 L160 24 C162 24 162 31 160 31.4 L117 32 Z'),
  k('M62 9.4 L108 9.4 C110 9.4 110 11 110 11 L110 15 C110 16.6 108 16.6 108 16.6 L62 16.6 Z'), k('M102 7.6 L114 6.8 C115.4 6.8 115.4 18.2 114 18.2 L102 17.4 Z'),
  k('M84 3.6 L90 3.6 L90 9.6 L84 9.6 Z'), k('M88 32 L98 32 L98 40 L88 40 Z'),
  m('M68 28.6 L64 36 C63.4 37.6 66 38.6 67 37 L72 29.6 Z'), m(circ(65.4, 37, 2.4)),
  l('M64 33 L64 37.6 C68 41 77 40.4 80 33'), l('M125 27.6 L156 27.8'),
]
const DEAGLE = [
  p('M38 18.4 L164 18.4 C166.4 18.4 167 20.4 167 22 L167 34.4 C167 35.8 166 36.4 164.6 36.4 L38 36.4 C36.6 36.4 36 35.4 36 34 L36 21 C36 19.4 36.8 18.4 38 18.4 Z'),
  m('M158 15.6 L162.6 15.6 L163.6 18.6 L157.6 18.6 Z'), m('M40 15.6 L48 15.6 L48 18.6 L40 18.6 Z'),
  p('M48 36 L150 36 L146 43 L62 43.4 L50 40.4 Z'),
  k('M48 40 L82 40 L76.6 64.6 C75.8 68.6 72.6 70 68 69.6 L47 67.6 C44.4 67.2 43.4 65.4 44 63 Z'),
  m('M36.6 19 L31 22.6 L32.6 27 L37 25 Z'),
  l('M84 43.4 C84 53.4 97 54.6 101 43.4'), l('M90 43.8 L88.6 50'), l('M60 26 L150 26 M60 30 L150 30'), l('M52 46 L74 47.4 M51 51 L73 52.4 M50 56 L72 57.4'),
  h('M126 21.6 L146 21.6 L146 24.4 L126 24.4 Z'),
]
const PISTOL = [
  p('M44 21.4 L154 21.4 C157 21.4 158 23 158 25 L158 35 C158 36 157.4 36.6 156.4 36.6 L44 36.6 C42.6 36.6 42 35.6 42 34.4 L42 23.6 C42 22.2 42.8 21.4 44 21.4 Z'),
  m('M150 18.6 L154 18.6 L155 21.6 L149.4 21.6 Z'), m('M46 18.6 L53 18.6 L53 21.6 L46 21.6 Z'),
  k('M50 36 L152 36 L150 42 L118 42.6 C110 43 106 45 102 45 L70 45 L52 42.4 Z'),
  k('M52 40 L80 40 L74 65.4 C73.4 68.6 70.4 69.6 67 69 L49 66.4 C46.4 66 45.6 64.4 46.4 62 Z'),
  l('M82 43.6 C82 53 95 54.4 100 44.4'), l('M88 44 L86.8 50'), l('M50 26 L70 26 M50 29 L70 29 M50 32 L70 32'), l('M52 48 L72 50.4 M51 53 L71 55.4 M50 58 L70 60.4'),
  h('M110 24 L136 24 L136 27.4 L110 27.4 Z'),
]
const USP = [
  m('M154 22.4 L194 22.4 C197 22.4 197 24.4 197 24.4 L197 33.6 C197 35.6 194 35.6 194 35.6 L154 35.6 Z'),
  ...PISTOL.slice(0, 1), ...PISTOL.slice(2),
  l('M164 22.6 L164 35.4 M186 22.6 L186 35.4'),
]
const SMG = [
  m('M10 23.4 L52 23.4 L52 27.6 L16 27.6 L16 34 L52 33 L52 37.4 L10 40.4 C8 40.6 7 39.4 7 37.6 L7 26.4 C7 24.6 8 23.4 10 23.4 Z'),
  m('M140 24.4 L170 24.4 L170 31.6 L140 31.6 Z'), m('M168 23 L180 23 C181.4 23 181.4 33 180 33 L168 33 Z'),
  p('M50 19.6 L142 19.6 C144 19.6 144 21.4 144 21.4 L144 34.4 C144 36.4 142 36.4 142 36.4 L50 36.4 Z'),
  m('M56 15.6 L128 15.6 L128 19.8 L56 19.8 Z'),
  p('M94 36 L110 36 L112.6 64 C112.8 66 111.4 67 109.6 67 L98.4 67 C96.6 67 95.6 66 95.4 64 Z'),
  k('M68 36 L82 36 L79.6 57 C79 61 75.8 61.6 72 60.6 L65.6 58.6 C64.4 58.2 64 57 64.6 55.6 Z'),
  k('M118 36 L140 36 L138 46 L120 46 Z'), h('M64 23.4 L88 23.4 L88 28 L64 28 Z'),
  l('M82 38 L82 43 C85 45 90 44.4 93 38'), l('M60 15.6 L60 19.8 M66 15.6 L66 19.8 M72 15.6 L72 19.8 M78 15.6 L78 19.8 M84 15.6 L84 19.8 M90 15.6 L90 19.8 M96 15.6 L96 19.8 M102 15.6 L102 19.8 M108 15.6 L108 19.8 M114 15.6 L114 19.8 M120 15.6 L120 19.8'),
]
const KNIFE = [
  k('M12 29 C12 26 15 25.6 19 26 L78 28.6 L78 42.4 L19 45 C15 45.4 12 45 12 42 Z'), m('M2.6 29 C2.6 27.4 4 27 5.6 27 L13 27 L13 45 L5.6 45 C4 45 2.6 44.6 2.6 43 Z'),
  m('M76 21.4 C76 20 77 19.6 78.4 19.6 L84 19.6 C85.4 19.6 86 20.4 86 21.6 L86 48.4 C86 49.6 85.4 50.4 84 50.4 L78.4 50.4 C77 50.4 76 50 76 48.6 Z'),
  p('M86 28.4 L150 26.2 C167 25.6 182 28.6 196 35 C180 40.6 162 42.6 141 42.6 L86 41.4 Z'),
  l('M90 38.6 L148 38.6 C168 38.4 182 36.8 194 35'), l('M92 30.6 L146 29.4'),
  l('M24 31 L70 32.4 M24 39.6 L70 38.6'), m(circ(32, 35.4, 1.6)), m(circ(62, 35.4, 1.6)),
]
const BAYONET = [
  k('M10 28.4 C10 26 12.6 25.4 16 25.6 L74 27.6 L74 42.6 L16 44.6 C12.6 44.8 10 44.2 10 41.6 Z'), m('M2.4 28 C2.4 26.6 3.6 26 5 26 L11 26 L11 44.4 L5 44.4 C3.6 44.4 2.4 43.8 2.4 42.4 Z'),
  m('M72 19.4 C72 18 73 17.6 74.4 17.6 L82 17.6 C83.4 17.6 84 18.4 84 19.6 L84 50.6 C84 51.8 83.4 52.6 82 52.6 L74.4 52.6 C73 52.6 72 52.2 72 50.8 Z'), m(circ(78, 13, 6) + circ(78, 13, 3.4)),
  p('M84 27.6 L166 27.6 L196 34.8 L166 42.6 L84 42.6 Z M108 27.6 L111 24.6 L114 27.6 L117 24.6 L120 27.6 L123 24.6 L126 27.6 L129 24.6 L132 27.6 L135 24.6 L138 27.6 Z'),
  l('M92 33.2 L160 33.2'), l('M88 39.4 L166 39.4 L194 34.8'),
  l('M18 29 L18 41.6 M26 29.2 L26 41.4 M34 29.4 L34 41.2 M42 29.6 L42 41 M50 29.8 L50 40.8 M58 30 L58 40.6 M66 30.2 L66 40.4'),
]
const KARAMBIT = [
  m(circ(16, 38, 11) + circ(16, 38, 6.4)),
  k('M24 30.6 C42 30.6 72 33.6 104 35.4 L101 48.6 C72 46.6 46 44.4 26 44.6 C24 44.6 22.6 43 22.6 41 L22.6 33 C22.6 31.6 23.2 30.6 24 30.6 Z'),
  m('M98 30.4 L106 30.4 L106 52.4 L98 52.4 Z'),
  p('M105 35.6 C131 39.4 160 33 184 9.4 C187 8 188.4 9.4 187 12 C179 34.6 158 52.6 121 53.2 C114 53.2 108 52 104 50.4 Z'),
  l('M108 46.4 C138 48 164 36 184 12'), l('M30 33.4 L96 36.6 M30 42.6 L96 45'), m(circ(40, 38.6, 1.6)), m(circ(84, 40.4, 1.6)),
]
const BUTTERFLY = [
  m('M8 23.6 L100 27.4 L100 32.4 L8 32.4 C4.6 32.4 4 23.6 8 23.6 Z M18 27.2 L36 27.6 L36 29.6 L18 29.6 Z M44 27.8 L62 28.2 L62 30.2 L44 30.2 Z M70 28.4 L88 28.8 L88 30.8 L70 30.8 Z'),
  m('M8 37.6 L100 37.6 L100 42.6 L8 46.4 C4 46.4 4.6 37.6 8 37.6 Z M18 40.4 L36 40.4 L36 42.4 L18 42.8 Z M44 40.4 L62 40.4 L62 42 L44 42.4 Z M70 40.4 L88 40.4 L88 41.8 L70 42 Z'),
  m('M3 33 L12 33 L12 37 L3 37 Z'),
  p('M98 29.6 L168 28.6 C180 28.6 189 31.4 197 35.2 C187 39.6 177 41.2 166 41.2 L98 41.2 Z'),
  l('M102 37.6 L166 37.6 C178 37.4 188 36.4 196 35.2'), m(circ(100, 35.4, 2.4)),
]
const GLOVES = [
  k('M38 20 C38 17 40 15.6 43 15.6 L64 16.4 L66 57.6 L43 58.4 C40 58.4 38 57 38 54 Z'),
  l('M44 20 L44 54 M50 20 L50 54 M56 20 L56 54'),
  p('M62 18 C80 12.6 112 12.4 130 16.6 C135 18 137 22 137 26 L137 48.6 C137 53.4 133 56.6 127 57.4 C108 59.6 82 59.6 64 57 Z'),
  p('M128 14.6 L170 13.6 C176 13.6 176 22 170 22.2 L128 23.4 Z'), p('M130 24.6 L182 24.4 C188 24.4 188 32.6 182 32.8 L130 33.4 Z'),
  p('M130 35 L178 35.6 C184 35.8 184 44 178 44 L130 44 Z'), p('M128 45.8 L164 47.6 C170 48 169.4 56 163.6 55.8 L127 55.2 Z'),
  p('M80 54.4 C92 55.6 104 58.6 114 64.4 C119 67.4 115.6 72 110.6 70.4 C98 66.6 86 64.6 76 63.4 Z'),
  k('M120 14.4 C124 14.4 126 17 126 20 L126 52 C126 55 124 57.4 120 57.4 L114 57.4 L114 14.4 Z'), k('M76 22 L106 21 L107 31 L77 32 Z'),
  l('M150 14 L150 22 M156 25 L156 32.8 M152 35.6 L152 44 M146 47 L146 55.4'),
]
const MODELS = { ak: AK, m4: M4, m4s: M4S, awp: AWP, ssg: SSG, deagle: DEAGLE, pistol: PISTOL, usp: USP, smg: SMG, knife: KNIFE, bayonet: BAYONET, karambit: KARAMBIT, butterfly: BUTTERFLY, gloves: GLOVES }

export const baseName = (name) => name.replace(/^(StatTrak™|Souvenir)\s+/, '')
export function weaponKey(skin) {
  const w = baseName(skin.name).split(' | ')[0]
  if (skin.type === 'gloves') return 'gloves'
  if (/Karambit|Talon/.test(w)) return 'karambit'
  if (/Butterfly/.test(w)) return 'butterfly'
  if (/Bayonet/.test(w)) return 'bayonet'
  if (skin.type === 'knife') return 'knife'
  if (/AK-47|Galil/.test(w)) return 'ak'
  if (/M4A1-S/.test(w)) return 'm4s'
  if (/M4A4|FAMAS|SG 553/.test(w)) return 'm4'
  if (/AWP|SCAR/.test(w)) return 'awp'
  if (/SSG/.test(w)) return 'ssg'
  if (/Desert Eagle/.test(w)) return 'deagle'
  if (/USP/.test(w)) return 'usp'
  if (/Glock|P250/.test(w)) return 'pistol'
  if (/MP9|UMP|P90|MAC/.test(w)) return 'smg'
  return 'm4'
}

// [pattern, [base, accent, accent2], style?]
const PALETTES = [
  [/Blue Gem/, ['#1d4ed8', '#3b82f6', '#fbbf24'], 'case'], [/Case Hardened/, ['#64748b', '#2563eb', '#ca8a04'], 'case'],
  [/Black Pearl/, ['#1e1b4b', '#7c3aed', '#0b1020'], 'gem'], [/Ruby/, ['#b91c1c', '#ef4444', '#450a0a'], 'gem'], [/Sapphire/, ['#1d4ed8', '#60a5fa', '#0b1b4d'], 'gem'],
  [/Gamma Emerald|Emerald/, ['#059669', '#34d399', '#022c22'], 'gem'], [/Gamma Doppler/, ['#22c55e', '#06b6d4', '#065f46'], 'gem'], [/Doppler/, ['#7c3aed', '#ec4899', '#111827'], 'gem'],
  [/Marble Fade/, ['#ef4444', '#facc15', '#3b82f6'], 'fade'], [/Fade/, ['#f472b6', '#a855f7', '#facc15'], 'fade'],
  [/Crimson Web|Crimson Weave/, ['#991b1b', '#18181b', '#ef4444'], 'web'], [/Tiger Tooth/, ['#facc15', '#92400e', '#fde68a'], 'tiger'],
  [/Asiimov/, ['#f4f4f5', '#f97316', '#18181b'], 'bands'], [/Redline/, ['#18181b', '#dc2626', '#3f3f46'], 'bands'],
  [/Lore/, ['#facc15', '#92400e', '#fde68a'], 'ornate'], [/Dragon/, ['#d4d4d8', '#16a34a', '#b91c1c'], 'ornate'], [/Howl/, ['#f97316', '#7f1d1d', '#fbbf24'], 'ornate'],
  [/Neon|Cyber/, ['#e879f9', '#22d3ee', '#1e1b4b'], 'geo'], [/Printstream/, ['#f5f5f5', '#18181b', '#a1a1aa'], 'bands'], [/Vulcan/, ['#e5e7eb', '#2563eb', '#0f172a'], 'geo'],
  [/Serpent/, ['#15803d', '#f59e0b', '#052e16'], 'tiger'], [/Medusa/, ['#a3a3a3', '#16a34a', '#e7e5e4'], 'ornate'], [/Gungnir/, ['#3b82f6', '#e5e7eb', '#1e3a8a'], 'ornate'],
  [/Lotus/, ['#14532d', '#facc15', '#ec4899'], 'ornate'], [/Hyper Beast/, ['#22c55e', '#ec4899', '#facc15'], 'geo'], [/Kimono/, ['#dc2626', '#18181b', '#fca5a5'], 'geo'],
  [/Pandora/, ['#a855f7', '#18181b', '#e9d5ff'], 'geo'], [/King Snake/, ['#d6d3d1', '#18181b', '#78716c'], 'tiger'], [/Crimson/, ['#991b1b', '#27272a', '#ef4444'], 'web'],
  [/Night/, ['#27272a', '#52525b', '#18181b'], 'solid'], [/Safari|Sand/, ['#a8a29e', '#78716c', '#d6d3d1'], 'camo'],
  [/Slaughter/, ['#fca5a5', '#e5e7eb', '#dc2626'], 'camo'], [/Emperor/, ['#1d4ed8', '#fbbf24', '#0f172a'], 'ornate'], [/Cobalt/, ['#1d4ed8', '#e5e7eb', '#0f172a'], 'geo'],
  [/Vice/, ['#ec4899', '#22d3ee', '#fafafa'], 'bands'], [/Polygon/, ['#18181b', '#f4f4f5', '#71717a'], 'geo'], [/Atheris/, ['#18181b', '#22d3ee', '#a3e635'], 'tiger'],
  [/Gold Arabesque/, ['#eab308', '#a16207', '#fef08a'], 'ornate'], [/X-Ray/, ['#1f2937', '#a3e635', '#d9f99d'], 'bands'], [/Hydroponic/, ['#16a34a', '#facc15', '#ef4444'], 'camo'],
  [/Poseidon/, ['#0ea5e9', '#e5e7eb', '#1e3a8a'], 'tiger'], [/Knight/, ['#d4d4d8', '#71717a', '#fafafa'], 'ornate'], [/Prince/, ['#fbbf24', '#18181b', '#dc2626'], 'ornate'],
  [/Jungle/, ['#16a34a', '#fbbf24', '#064e3b'], 'tiger'], [/Hot Rod/, ['#dc2626', '#991b1b', '#fca5a5'], 'solid'], [/Blue Phosphor/, ['#2563eb', '#22d3ee', '#1e3a8a'], 'fade'],
  [/Lightning/, ['#4c1d95', '#e9d5ff', '#1e1b4b'], 'bands'], [/Hydra/, ['#d6a75c', '#16a34a', '#78350f'], 'tiger'], [/Jet Set/, ['#fafafa', '#18181b', '#a1a1aa'], 'bands'],
  [/Empress/, ['#dc2626', '#facc15', '#18181b'], 'ornate'], [/Blaze/, ['#18181b', '#f97316', '#facc15'], 'fade'], [/Golden Koi/, ['#facc15', '#1e3a8a', '#f97316'], 'tiger'],
  [/Nuclear/, ['#facc15', '#18181b', '#84cc16'], 'bands'], [/Containment/, ['#18181b', '#84cc16', '#fef08a'], 'geo'], [/Temukau/, ['#ec4899', '#18181b', '#60a5fa'], 'geo'],
  [/Blood in the Water/, ['#e5e7eb', '#2563eb', '#dc2626'], 'tiger'], [/Traitor/, ['#dc2626', '#fafafa', '#18181b'], 'bands'], [/Kitty/, ['#ec4899', '#f9a8d4', '#18181b'], 'camo'],
  [/Wild Child/, ['#ec4899', '#22d3ee', '#facc15'], 'geo'], [/Starlight/, ['#4c1d95', '#fbbf24', '#1e1b4b'], 'geo'], [/Hedge Maze/, ['#16a34a', '#f5f5f4', '#14532d'], 'bands'],
  [/Superconductor/, ['#38bdf8', '#18181b', '#e0f2fe'], 'bands'], [/Spearmint/, ['#2dd4bf', '#f5f5f5', '#134e4a'], 'bands'],
]
const hash = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0 }
function rng(seed) { let s = seed || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296 }

function Finish({ id, pal, style, seed }) {
  const r = rng(seed)
  const blobs = Array.from({ length: 18 }, () => [r() * 200, r() * 72, 6 + r() * 16, Math.floor(r() * 2), r() * 180])
  switch (style) {
    case 'fade':
      return <rect width="200" height="72" fill={`url(#fd${id})`} />
    case 'gem':
      return <>
        <rect width="200" height="72" fill={pal[0]} />
        <g filter={`url(#bl${id})`}>{blobs.map(([x, y, s, c], i) => <ellipse key={i} cx={x} cy={y} rx={s * 1.3} ry={s * 0.7} fill={c ? pal[1] : pal[2]} opacity=".85" transform={`rotate(${x % 60 - 30} ${x} ${y})`} />)}</g>
      </>
    case 'case':
      return <>
        <rect width="200" height="72" fill={pal[0]} />
        <g filter={`url(#bl${id})`}>{blobs.concat(blobs.map(([x, y, s, c, a]) => [200 - x, 72 - y, s * 0.8, 1 - c, a])).map(([x, y, s, c], i) => <ellipse key={i} cx={x} cy={y} rx={s} ry={s * 0.6} fill={c ? pal[1] : pal[2]} opacity=".9" />)}</g>
      </>
    case 'camo':
      return <>
        <rect width="200" height="72" fill={pal[0]} />
        <g filter={`url(#bs${id})`}>{blobs.map(([x, y, s, c, a], i) => <ellipse key={i} cx={x} cy={y} rx={s} ry={s * 0.55} fill={pal[1 + c]} transform={`rotate(${a} ${x} ${y})`} />)}</g>
      </>
    case 'tiger':
      return <>
        <rect width="200" height="72" fill={pal[0]} />
        {Array.from({ length: 14 }, (_, i) => { const x = i * 15 - 6 + r() * 6; return <path key={i} d={`M${x} -4 C${x + 10} 14 ${x - 8} 30 ${x + 4} 46 C${x + 12} 58 ${x} 70 ${x + 6} 78 L${x + 11} 78 C${x + 6} 66 ${x + 18} 56 ${x + 9} 44 C${x + 2} 30 ${x + 16} 14 ${x + 6} -4 Z`} fill={pal[1 + (i % 2)]} opacity=".9" /> })}
      </>
    case 'web':
      return <>
        <rect width="200" height="72" fill={pal[0]} />
        <g fill="none" stroke={pal[1]} strokeWidth="1.4" opacity=".9">
          {[0, 1, 2].map((c) => { const cx = 40 + c * 65 + r() * 10, cy = 20 + r() * 30; return <g key={c}>
            {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * 70} y2={cy + Math.sin(a) * 70} /> })}
            {[8, 18, 30, 44].map((rr) => <circle key={rr} cx={cx} cy={cy} r={rr} strokeDasharray="10 3" />)}
          </g> })}
        </g>
      </>
    case 'bands':
      return <>
        <rect width="200" height="72" fill={pal[0]} />
        <path d="M0 44 L200 30 L200 40 L0 54 Z" fill={pal[1]} /><path d="M0 50 L200 36 L200 38.6 L0 52.6 Z" fill={pal[2]} />
        <path d="M70 0 L96 0 L60 72 L34 72 Z" fill={pal[1]} opacity=".85" /><path d="M150 0 L160 0 L124 72 L114 72 Z" fill={pal[2]} opacity=".8" />
      </>
    case 'ornate':
      return <>
        <rect width="200" height="72" fill={`url(#fd${id})`} />
        <g fill="none" stroke={pal[2]} strokeWidth="1.2" opacity=".8">
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 24 - 10} 36 C${i * 24} 14 ${i * 24 + 18} 14 ${i * 24 + 14} 30 C${i * 24 + 10} 42 ${i * 24 - 2} 38 ${i * 24 + 4} 30 M${i * 24 - 10} 36 C${i * 24} 58 ${i * 24 + 18} 58 ${i * 24 + 14} 44`} />)}
        </g>
      </>
    case 'geo':
      return <>
        <rect width="200" height="72" fill={pal[0]} />
        {blobs.map(([x, y, s, c, a], i) => <polygon key={i} points={`${x},${y - s} ${x + s},${y + s * 0.6} ${x - s},${y + s * 0.6}`} fill={pal[1 + c]} opacity=".9" transform={`rotate(${a} ${x} ${y})`} />)}
      </>
    default:
      return <>
        <rect width="200" height="72" fill={`url(#fd${id})`} />
        <path d="M0 40 L200 34 L200 37 L0 43 Z" fill={pal[2]} opacity=".7" />
      </>
  }
}

const shade = (d, i) => <path key={i} d={d} fillRule="evenodd" />

/** Vector inventory render: smooth model, finish painted on the body, steel/polymer parts shaded. */
export default function SkinArt({ skin, rarityColor, className = '' }) {
  const id = useId().replace(/:/g, '')
  const parts = MODELS[weaponKey(skin)]
  const name = baseName(skin.name)
  const hit = PALETTES.find(([re]) => re.test(name))
  const seed = hash(name)
  const pal = hit ? hit[1] : [rarityColor || '#71717a', '#27272a', '#a1a1aa']
  const style = hit?.[2] || ['camo', 'geo', 'bands', 'tiger'][seed % 4]
  const solids = parts.filter((x) => x.r !== 'l')
  const painted = parts.filter((x) => x.r === 'p')
  return (
    <svg viewBox="0 0 200 72" className={className}>
      <defs>
        <clipPath id={`c${id}`}>{painted.map((x, i) => <path key={i} d={x.d} clipRule="evenodd" fillRule="evenodd" />)}</clipPath>
        <clipPath id={`a${id}`}>{solids.map((x, i) => <path key={i} d={x.d} clipRule="evenodd" fillRule="evenodd" />)}</clipPath>
        <linearGradient id={`fd${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={pal[0]} /><stop offset=".55" stopColor={pal[1]} /><stop offset="1" stopColor={pal[2]} /></linearGradient>
        <linearGradient id={`sh${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".42" /><stop offset=".35" stopColor="#fff" stopOpacity=".05" /><stop offset=".7" stopColor="#000" stopOpacity=".12" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></linearGradient>
        <linearGradient id={`mt${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9ca3af" /><stop offset=".45" stopColor="#4b5563" /><stop offset="1" stopColor="#1f2937" /></linearGradient>
        <linearGradient id={`dk${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f3f46" /><stop offset=".5" stopColor="#1c1c21" /><stop offset="1" stopColor="#0d0d10" /></linearGradient>
        <linearGradient id={`gl${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".28" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <filter id={`bl${id}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4" /></filter>
        <filter id={`bs${id}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2" /></filter>
        <filter id={`ds${id}`} x="-10%" y="-20%" width="120%" height="160%"><feGaussianBlur stdDeviation="2.4" /></filter>
      </defs>
      <g transform="matrix(-1 0 0 1 200 0)">
        <g transform="translate(0 4)" opacity=".55" filter={`url(#ds${id})`}>{solids.map((x, i) => <path key={i} d={x.d} fill="#000" fillRule="evenodd" />)}</g>
        {parts.map((x, i) => x.r === 'm' ? <path key={i} d={x.d} fill={`url(#mt${id})`} fillRule="evenodd" /> : x.r === 'd' ? <path key={i} d={x.d} fill={`url(#dk${id})`} fillRule="evenodd" /> : null)}
        <g clipPath={`url(#c${id})`}><Finish id={id} pal={pal} style={style} seed={seed} /></g>
        {parts.map((x, i) => x.r === 'h' ? <path key={i} d={x.d} fill="#0a0a0c" fillRule="evenodd" /> : null)}
        <g fill={`url(#sh${id})`}>{solids.map((x, i) => shade(x.d, i))}</g>
        <g clipPath={`url(#a${id})`}><path d="M60 -10 L100 -10 L70 90 L30 90 Z" fill={`url(#gl${id})`} /></g>
        {solids.map((x, i) => <path key={i} d={x.d} fill="none" fillRule="evenodd" stroke="#000" strokeOpacity=".55" strokeWidth=".7" strokeLinejoin="round" />)}
        {parts.map((x, i) => x.r === 'l' ? <path key={i} d={x.d} fill="none" stroke="#000" strokeOpacity=".45" strokeWidth=".8" strokeLinecap="round" /> : null)}
      </g>
    </svg>
  )
}
