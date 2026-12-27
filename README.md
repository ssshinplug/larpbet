# LARPBET — песочница-казино (этапы 1–2)

Шуточное казино без реальных денег. Всё хранится в `localStorage` (ключ `larpbet.v1`).

## Запуск
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # готовая сборка в dist/
```

## Структура
- `src/config.js` — бренд, фото стартового экрана (`LANDING_BG` и вырезанная из него машина `LANDING_CAR`), стартовый профиль
- `src/store.jsx` — профиль, балансы USD/SOL, история, тосты, `useRound()` для игр (ставка доигрывается, даже если игрок ушёл посреди раунда)
- `src/components/` — Landing, Shell (сайдбар + хедер), Lobby, Profile, общие BetControls/GameLayout
- `src/games/registry.jsx` — список игр. Флаг `soon: true` прячет раздел за экраном «скоро»;
  новые игры добавляются одной записью в GAMES
- `src/games/` — Crash, Mines, Plinko, Dice, Roulette, MineSlot (Block Fortune) + `slotLogic.js`, `sprites.js`
- Этап 2: `CaseBattle`, `Upgrader`, `DragRace`, `F1`, `Axiom` + `src/lib/skins.js` (скины и 10 кейсов) и `src/lib/f1data.js` (трассы, пилоты, симуляция)
- Правки: валюта (`src/lib/format.js`, курсы там же), темы (`src/lib/themes.js`), иконки скинов (`src/components/SkinArt.jsx`), мемкойн $GTA6 (`src/games/Axiom.jsx`), BTC-терминал (`src/games/LarpBitcoin.jsx`), общий генератор цен для графиков (`src/lib/market.js`)
