# 🎅 SleighDash — Festive Frustration: The Rage Click Challenge

> **Live Demo:** https://sleighdash-ten.vercel.app  
> Built by **Himanshu** for **Hack Club VIT Chennai — Festive Frustration: The Rage Click Challenge**

**SleighDash** is a psychological comedy & ragebait web experience disguised as a festive Christmas delivery platform. You show up expecting a free Christmas greeting in 2 minutes—and immediately get trapped in a chaotic storefront, sabotage-filled cart, gaslighting customer support, rigged live auction, and hidden ending orchestrated by **Bingle**, an underpaid elf who eventually reveals himself as CEO.

---

## ✨ Features & Ragebait Mechanics

- **🎬 25s Kinetic Intro & Dummy Skip Trap (`src/components/IntroSequence.jsx`)**
  - Black-screen kinetic intro comparing SleighDash to Blinkit/Zepto with a flying SVG Santa sleigh and procedural Web Audio music-box chime (with a top-right `Mute Audio` toggle).
  - Clicking **`ESC / Skip`** escalates warnings until the 5th click triggers a boom and restarts the intro from the beginning.
- **📱 Mobile Troll Gate (`src/components/MobileTrollGate.jsx`)**
  - Opening SleighDash on a mobile viewport triggers a full-screen roast screen with a fake `"Converting your phone into a laptop..."` loader before letting you enter.
- **🛍️ Chaotic Christmas Storefront & Sabotage Cart (`src/stages/Storefront.jsx`, `src/components/CartDrawer.jsx`)**
  - Randomized catalog (`src/data/products.js`) with unique per-product sabotage behaviors (`src/data/productBehaviours.js`): partially eaten cake, stolen cookies, `"Just finished! lol hehe 😂"` stock traps, and Bingle-reserved luxury boxes.
  - Dynamic checkout minimum thresholds, absurd surcharges (`Packaging Fee`, `Christmas Happiness Fee`, `Bingle Service Charge`), `"Explore down too!"` scroll enforcement, and full cart wipes if you fail checkout.
  - Flying 3D SVG Santa sleigh (`src/components/RandomSanta.jsx`) dropping mystery presents, triggering a screen-flip glitch if clicked twice, and unlocking a hold-and-shake gift storm.
- **🗺️ North Pole Delivery & Map Investigation (`src/stages/DeliveryHub.jsx`, `src/components/DriverMap.jsx`)**
  - Calling Bingle gets your call rejected; sending delivery reminders increases your ETA.
  - Investigate 9 North Pole locations to collect hidden clues for the auction and later runs.
- **🤖 ClausGPT Support & Refund Hell (`src/stages/ChatSupportStage.jsx`, `src/components/BingleChat.jsx`)**
  - Randomized, context-aware passive-aggressive Bingle replies (`src/utils/bingleBrain.js`).
  - Toggle **ClausGPT Mode** to watch every complaint you type automatically autocomplete into glowing praise for Bingle before submitting.
- **🔨 CEO Bingle's Rigged Live Auction (`src/stages/AuctionStage.jsx`, `src/components/FakeCallOverlay.jsx`)**
  - Bid against bots (`Grinch_69`, `VIT_Hostel_WiFi`, etc.) for your own free Christmas greeting while dodging swapping buttons, surprise fees, and an interrupting fake incoming call from CEO Bingle.
- **🎁 Triple-Fakeout Finale & Run #2 Secret Trap (`src/stages/FinalDelivery.jsx`, `src/components/ending/SecretTrap.jsx`, `src/components/ending/BlackoutOutro.jsx`)**
  - Scratch through frost to reveal a fakeout card before unlocking your Spotify-Wrapped-style rage stats card and a hint for Run #2.
  - Collect the final Santa clue on Run #2 to unlock Bingle's secret map trap—culminating in a `FUCK OFF` → `BINGLE OFFF` screen smash, SVG shattered glass overlay, and blackout outro.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS v4
- **Animations & Visuals:** Framer Motion, Lucide React, `canvas-confetti`, custom SVGs
- **Audio Engine:** Procedural Web Audio API (`src/utils/soundFX.js`) — zero external audio assets
- **State & Persistence:** React Context (`src/context/GameContext.jsx`) + `localStorage`

---

## 🚀 Running Locally

```bash
# Clone the repository
git clone https://github.com/himanshu-1629/SleighDash.git
cd SleighDash

# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build
```

---

## 📁 Project Structure

```text
src/
├── App.jsx
├── main.jsx
├── index.css
├── context/
│   └── GameContext.jsx
├── components/
│   ├── BingleChat.jsx
│   ├── BingleInventoryModal.jsx
│   ├── CartDrawer.jsx
│   ├── ChristmasLights.jsx
│   ├── DriverMap.jsx
│   ├── FakeCallOverlay.jsx
│   ├── IntroSequence.jsx
│   ├── MobileTrollGate.jsx
│   ├── Navbar.jsx
│   ├── NotificationSystem.jsx
│   ├── OrderTracker.jsx
│   ├── RagePlaygroundWidgets.jsx
│   ├── RandomSanta.jsx
│   ├── SavingsCalculator.jsx
│   ├── Snowfall.jsx
│   └── ending/
│       ├── BlackoutOutro.jsx
│       └── SecretTrap.jsx
├── stages/
│   ├── AuctionStage.jsx
│   ├── ChatSupportStage.jsx
│   ├── ControlCentreStage.jsx
│   ├── DeliveryHub.jsx
│   ├── DriverStage.jsx
│   ├── ExploreStage.jsx
│   ├── FinalDelivery.jsx
│   ├── HallOfShameStage.jsx
│   ├── SettingsStage.jsx
│   ├── Storefront.jsx
│   └── SupportStage.jsx
├── data/
│   ├── productBehaviours.js
│   └── products.js
└── utils/
    ├── bingleBrain.js
    └── soundFX.js
```

---

*created by - Himanshu*
