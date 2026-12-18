// CS skin catalogue + 10 cases. Drop weights are solved so each case returns ~90% of its price on average.
const RAW = [
  ['pistol', 'P250 | Sand Dune', 0.1], ['smg', 'MP9 | Storm', 0.15], ['pistol', 'Glock-18 | High Beam', 0.4],
  ['smg', 'UMP-45 | Briefing', 0.6], ['rifle', 'Galil AR | Rocket Pop', 0.8], ['pistol', 'USP-S | Torque', 1.2],
  ['sniper', 'SCAR-20 | Cardiac', 1.5], ['smg', 'MAC-10 | Neon Rider', 2], ['rifle', 'FAMAS | Commemoration', 2.5],
  ['pistol', 'Desert Eagle | Light Rail', 3], ['smg', 'P90 | Asiimov', 3.5], ['rifle', 'AK-47 | Phantom Disruptor', 5],
  ['rifle', 'M4A1-S | Decimator', 6], ['sniper', 'AWP | Atheris', 8], ['sniper', 'SSG 08 | Dragonfire', 9],
  ['rifle', 'M4A4 | Neo-Noir', 14], ['rifle', 'AK-47 | Redline', 18], ['pistol', 'USP-S | Kill Confirmed', 22],
  ['rifle', 'SG 553 | Integrale', 25], ['rifle', 'AK-47 | Neon Rider', 40], ['pistol', 'Desert Eagle | Printstream', 45],
  ['sniper', 'AWP | Hyper Beast', 55], ['rifle', 'M4A4 | The Emperor', 60], ['sniper', 'AWP | Asiimov', 110],
  ['rifle', 'M4A1-S | Printstream', 120], ['rifle', 'AK-47 | Vulcan', 160], ['rifle', 'AK-47 | Fire Serpent', 650],
  ['pistol', 'Glock-18 | Fade', 1800], ['sniper', 'AWP | Medusa', 3200], ['rifle', 'M4A4 | Howl', 3800],
  ['rifle', 'AK-47 | Wild Lotus', 7500], ['sniper', 'AWP | Gungnir', 9500], ['sniper', 'AWP | Dragon Lore', 11000],
  ['knife', 'Navaja Knife | Safari Mesh', 95], ['knife', 'Bowie Knife | Night', 220], ['knife', 'Falchion Knife | Slaughter', 340],
  ['knife', 'Skeleton Knife | Crimson Web', 900], ['knife', 'Talon Knife | Marble Fade', 1100], ['knife', 'Karambit | Doppler', 1400],
  ['knife', 'M9 Bayonet | Lore', 1600], ['knife', 'Karambit | Gamma Doppler', 2200], ['knife', 'Butterfly Knife | Fade', 2600],
  ['knife', 'Karambit | Emerald', 6000],
  ['gloves', 'Hydra Gloves | Emerald', 180], ['gloves', 'Hand Wraps | Cobalt Skulls', 260], ['gloves', 'Moto Gloves | Polygon', 380],
  ['gloves', 'Driver Gloves | King Snake', 650], ['gloves', 'Sport Gloves | Vice', 1900], ['gloves', 'Specialist Gloves | Crimson Kimono', 2400],
  ['gloves', 'Sport Gloves | Pandora\'s Box', 4200],
]
export const RARITY = {
  blue: { name: 'Армейское', color: '#4B69FF' },
  purple: { name: 'Запрещённое', color: '#8847FF' },
  pink: { name: 'Засекреченное', color: '#D32CE6' },
  red: { name: 'Тайное', color: '#EB4B4B' },
  gold: { name: 'Нож / Перчатки', color: '#FACC15' },
}
const rarityOf = (type, price) => (type === 'knife' || type === 'gloves' ? 'gold' : price < 3 ? 'blue' : price < 20 ? 'purple' : price < 100 ? 'pink' : 'red')
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const SKINS = RAW.map(([type, name, price]) => ({ id: slug(name), type, name, price, rarity: rarityOf(type, price) }))
const byName = Object.fromEntries(SKINS.map((s) => [s.name, s]))
export const skinById = Object.fromEntries(SKINS.map((s) => [s.id, s]))

const CASE_DEFS = [
  ['recruit', 'Recruit Case', 2.5, '#4B69FF', ['P250 | Sand Dune', 'MP9 | Storm', 'Glock-18 | High Beam', 'Galil AR | Rocket Pop', 'UMP-45 | Briefing', 'USP-S | Torque', 'SCAR-20 | Cardiac', 'MAC-10 | Neon Rider', 'FAMAS | Commemoration', 'Desert Eagle | Light Rail', 'AK-47 | Phantom Disruptor', 'AWP | Atheris', 'AK-47 | Redline']],
  ['streetwear', 'Streetwear', 6, '#22C55E', ['Glock-18 | High Beam', 'UMP-45 | Briefing', 'USP-S | Torque', 'P90 | Asiimov', 'Desert Eagle | Light Rail', 'M4A1-S | Decimator', 'AK-47 | Phantom Disruptor', 'SSG 08 | Dragonfire', 'M4A4 | Neo-Noir', 'AK-47 | Redline', 'USP-S | Kill Confirmed', 'Desert Eagle | Printstream']],
  ['dust2', 'Dust II Classic', 15, '#D6A75C', ['FAMAS | Commemoration', 'P90 | Asiimov', 'AWP | Atheris', 'M4A4 | Neo-Noir', 'AK-47 | Redline', 'SG 553 | Integrale', 'USP-S | Kill Confirmed', 'AK-47 | Neon Rider', 'Desert Eagle | Printstream', 'AWP | Hyper Beast', 'M4A4 | The Emperor', 'AWP | Asiimov']],
  ['neon', 'Neon Cyber', 35, '#E879F9', ['MAC-10 | Neon Rider', 'SSG 08 | Dragonfire', 'USP-S | Kill Confirmed', 'AK-47 | Neon Rider', 'Desert Eagle | Printstream', 'M4A1-S | Printstream', 'AWP | Hyper Beast', 'AK-47 | Vulcan', 'Navaja Knife | Safari Mesh', 'Hydra Gloves | Emerald']],
  ['covert', 'Covert Vault', 90, '#EB4B4B', ['AK-47 | Neon Rider', 'M4A4 | The Emperor', 'AWP | Asiimov', 'M4A1-S | Printstream', 'AK-47 | Vulcan', 'Bowie Knife | Night', 'Hand Wraps | Cobalt Skulls', 'Falchion Knife | Slaughter', 'AK-47 | Fire Serpent', 'Driver Gloves | King Snake']],
  ['knife', 'Knife Only', 350, '#A1A1AA', ['Navaja Knife | Safari Mesh', 'Bowie Knife | Night', 'Falchion Knife | Slaughter', 'Skeleton Knife | Crimson Web', 'Talon Knife | Marble Fade', 'Karambit | Doppler', 'M9 Bayonet | Lore', 'Butterfly Knife | Fade', 'Karambit | Gamma Doppler']],
  ['gloves', 'Gloves Edition', 500, '#38BDF8', ['Hydra Gloves | Emerald', 'Hand Wraps | Cobalt Skulls', 'Moto Gloves | Polygon', 'Driver Gloves | King Snake', 'Sport Gloves | Vice', 'Specialist Gloves | Crimson Kimono', 'Sport Gloves | Pandora\'s Box']],
  ['lore', 'Dragon Lore Legacy', 900, '#F97316', ['AK-47 | Vulcan', 'AK-47 | Fire Serpent', 'Skeleton Knife | Crimson Web', 'Talon Knife | Marble Fade', 'Karambit | Doppler', 'Glock-18 | Fade', 'AWP | Medusa', 'M4A4 | Howl', 'AWP | Dragon Lore']],
  ['highroller', 'High Roller', 1500, '#FACC15', ['Talon Knife | Marble Fade', 'Karambit | Doppler', 'M9 Bayonet | Lore', 'Glock-18 | Fade', 'Butterfly Knife | Fade', 'Specialist Gloves | Crimson Kimono', 'AWP | Medusa', 'M4A4 | Howl', 'Sport Gloves | Pandora\'s Box', 'Karambit | Emerald', 'AK-47 | Wild Lotus']],
  ['billionaire', 'Billionaire Box', 2500, '#FDE68A', ['Glock-18 | Fade', 'Karambit | Gamma Doppler', 'Specialist Gloves | Crimson Kimono', 'Butterfly Knife | Fade', 'AWP | Medusa', 'M4A4 | Howl', 'Sport Gloves | Pandora\'s Box', 'Karambit | Emerald', 'AK-47 | Wild Lotus', 'AWP | Gungnir', 'AWP | Dragon Lore']],
]

function solveWeights(items, target) {
  const ev = (a) => { const w = items.map((s) => s.price ** -a); const W = w.reduce((x, y) => x + y); return [items.reduce((x, s, i) => x + s.price * w[i], 0) / W, w, W] }
  let lo = 0, hi = 12
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (ev(m)[0] > target) lo = m; else hi = m }
  const [, w, W] = ev((lo + hi) / 2)
  return items.map((s, i) => ({ ...s, chance: w[i] / W }))
}

export const CASES = CASE_DEFS.map(([id, name, price, color, names]) => {
  const items = solveWeights(names.map((n) => byName[n]), price * 0.9).sort((a, b) => b.price - a.price)
  return { id, name, price, color, items }
})
export const caseById = Object.fromEntries(CASES.map((c) => [c.id, c]))

export function rollCase(c, rnd = Math.random) {
  let r = rnd()
  for (const it of c.items) if ((r -= it.chance) < 0) return it
  return c.items[c.items.length - 1]
}
export const newUid = () => Math.random().toString(36).slice(2, 10)
