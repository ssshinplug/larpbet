// Central config. Change LANDING_BG to any image URL (or keep the bundled photo).
// Note: when hosted as a Claude artifact, remote images are blocked — use a bundled file or data: URI.
import landingPhoto from './assets/landing-f1.webp'
import landingCar from './assets/landing-car.webp'

export const BRAND = 'LARPBET'
export const LANDING_BG = landingPhoto
// The same photo with everything except the car cut out: the start screen puts the wordmark between the two layers
// and drives this one into the camera. Replace both files together.
export const LANDING_CAR = landingCar
export const STORAGE_KEY = 'larpbet.v1'
export const DEFAULT_PROFILE = {
  nick: 'Larper',
  avatar: 'preset:0',
  usd: 10000,
  sol: 25,
  cur: 'USD',      // display currency: USD | RUB | KZT
  theme: 'volt',   // see lib/themes.js
  inventory: [], // CS skins (phase 2: Case Battle / Upgrader)
  history: [],   // last bets
  recent: [],    // ids of the last opened games
}
