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
  // Premium catalogue (Upgrader targets): rarer finishes, StatTrak™/Souvenir and blue gems
  ['smg', 'UMP-45 | Wild Child', 12], ['smg', 'MP9 | Starlight Protector', 18], ['smg', 'MAC-10 | Case Hardened', 30],
  ['pistol', 'USP-S | The Traitor', 60], ['smg', 'P90 | Death by Kitty', 70], ['pistol', 'USP-S | Printstream', 90],
  ['pistol', 'Desert Eagle | Golden Koi', 120], ['sniper', 'AWP | Printstream', 120], ['rifle', 'M4A4 | Temukau', 140],
  ['sniper', 'SSG 08 | Blood in the Water', 150], ['rifle', 'AK-47 | The Empress', 180], ['sniper', 'AWP | Containment Breach', 260],
  ['rifle', 'M4A1-S | Hot Rod', 450], ['pistol', 'Desert Eagle | Blaze', 650], ['pistol', 'P250 | Nuclear Threat', 700],
  ['rifle', 'AK-47 | Jet Set', 900], ['sniper', 'AWP | Lightning Strike', 900], ['rifle', 'AK-47 | Case Hardened', 1200],
  ['rifle', 'M4A1-S | Blue Phosphor', 1300], ['pistol', 'Glock-18 | Gamma Doppler', 1500], ['sniper', 'AWP | Fade', 1600],
  ['sniper', 'AWP | Desert Hydra', 2100], ['rifle', 'AK-47 | Hydroponic', 2400], ['rifle', 'M4A4 | Poseidon', 2600],
  ['rifle', 'M4A1-S | Knight', 2900], ['sniper', 'AWP | Prince', 4500], ['rifle', 'M4A1-S | Welcome to the Jungle', 4800],
  ['rifle', 'AK-47 | Gold Arabesque', 5200], ['rifle', 'AK-47 | X-Ray', 8500], ['rifle', 'StatTrak™ M4A4 | Howl', 14500],
  ['sniper', 'StatTrak™ AWP | Gungnir', 21000], ['rifle', 'StatTrak™ AK-47 | Wild Lotus', 25000], ['sniper', 'Souvenir AWP | Dragon Lore', 65000],
  ['knife', 'Huntsman Knife | Tiger Tooth', 450], ['knife', 'Ursus Knife | Fade', 700], ['knife', 'Flip Knife | Lore', 900],
  ['knife', 'Classic Knife | Fade', 1300], ['knife', 'Stiletto Knife | Fade', 1400], ['knife', 'Talon Knife | Doppler', 1500],
  ['knife', 'Bayonet | Lore', 1800], ['knife', 'Skeleton Knife | Fade', 2100], ['knife', 'Butterfly Knife | Crimson Web', 4500],
  ['knife', 'Karambit | Black Pearl', 12000], ['knife', 'Butterfly Knife | Doppler Black Pearl', 13500], ['knife', 'Karambit | Ruby', 14000],
  ['knife', 'M9 Bayonet | Sapphire', 15000], ['knife', 'Butterfly Knife | Gamma Emerald', 16000], ['knife', 'Karambit | Sapphire', 18000],
  ['knife', 'Butterfly Knife | Case Hardened Blue Gem', 95000], ['knife', 'Karambit | Case Hardened Blue Gem', 120000],
  ['gloves', 'Hand Wraps | Slaughter', 900], ['gloves', 'Driver Gloves | Crimson Weave', 1200], ['gloves', 'Moto Gloves | Spearmint', 1600],
  ['gloves', 'Specialist Gloves | Fade', 2100], ['gloves', 'Sport Gloves | Superconductor', 3800], ['gloves', 'Sport Gloves | Hedge Maze', 9000],
]
export const RARITY = {
  blue: { name: 'Армейское', color: '#4B69FF' },
  purple: { name: 'Запрещённое', color: '#8847FF' },
  pink: { name: 'Засекреченное', color: '#D32CE6' },
  red: { name: 'Тайное', color: '#EB4B4B' },
  gold: { name: 'Нож / Перчатки', color: '#FACC15' },
  contraband: { name: 'Контрабанда', color: '#FF9F1C' },
}
const rarityOf = (type, price) => (type === 'knife' || type === 'gloves' ? 'gold' : price >= 10000 ? 'contraband' : price < 3 ? 'blue' : price < 20 ? 'purple' : price < 100 ? 'pink' : 'red')
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const WEARS = ['FN', 'FN', 'MW', 'MW', 'FT', 'FN', 'MW', 'BS', 'WW']
const wearOf = (name, price) => (/Fade|Doppler|Black Pearl|Ruby|Sapphire|Emerald/.test(name) || price >= 5000 ? 'FN' : WEARS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % WEARS.length])
export const SKINS = RAW.map(([type, name, price]) => ({ id: slug(name), type, name, price, rarity: rarityOf(type, price), wear: wearOf(name, price) }))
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
