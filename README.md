# 💎 Prism Pals: Toon Match-3 & Reactive Companion

<p align="center">
  <img src="assets/logo.png" alt="Prism Pals Logo" width="360" />
</p>

<p align="center">
  <b>A vibrant 3D Match-3 puzzle adventure featuring a reactive toon dragon companion, 100 level world map, and 3-star rating system!</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Three.js-r128-black?style=for-the-badge&logo=three.js" alt="Three.js" />
  <img src="https://img.shields.io/badge/WebGL-Custom_Toon_Shader-success?style=for-the-badge&logo=webgl" alt="WebGL Shader" />
  <img src="https://img.shields.io/badge/JavaScript-ES6+-yellow?style=for-the-badge&logo=javascript" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.0-38bdf8?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

---

## 🌟 Overview

**Prism Pals** combines classic **Match-3 puzzle mechanics** with a live **3D interactive mascot**. Match colorful toon gems to feed your hungry dragon companion! Watch your Pal react dynamically with joyous squishes, jumps, and celebratory animations as you trigger score cascades.

Journey through a **100-level Duolingo-style World Map** spanning 20 magical biomes—from the *Cozy Garden* to the *Infinity Nexus*!

---

## ✨ Features

- 🐉 **Interactive 3D Dragon Companion**: Powered by Three.js with custom GLSL toon shaders featuring cell-shading, rim lighting, and ink outlines.
- 🗺️ **Duolingo-Style World Map**: Scrollable S-curve path featuring 100 level nodes, section headers, milestone rewards, and an active character marker.
- ⭐ **3-Star Rating System**: Earn 1 to 3 stars per level depending on your score multiplier. Unlocked levels display earned stars on the map!
- 💥 **Dynamic Match-3 Engine**: Smooth gem swaps, cascade combo multipliers, floating score popups, and sound effects.
- 📱 **Mobile & Desktop Compatible**: Touch-optimized controls and responsive layouts for playing on PC, tablet, or smartphone browser over Wi-Fi.
- 💾 **Automatic Progress Saving**: High scores, max unlocked level, and earned star ratings are automatically saved in `localStorage`.

---

## 🎮 How to Play

1. **Swap & Match**: Drag or click adjacent gems to align 3 or more of the same color horizontally or vertically.
2. **Feed Your Pal**: Matching gems fills your dragon companion's **Fullness Meter**.
3. **Beat the Clock**: Reach the **Target Goal** before time runs out to complete the level.
4. **Earn 3 Stars**:
   - ⭐ **1 Star**: Reached the Target Goal
   - ⭐⭐ **2 Stars**: Reached 1.25× Target Goal
   - ⭐⭐⭐ **3 Stars**: Reached 1.50× Target Goal

---

## 🛠️ Tech Stack & Architecture

- **Rendering Engine**: [Three.js (r128)](https://threejs.org/)
- **Shaders**: Custom GLSL Vertex & Fragment Toon Shaders (`js/shader.js`)
- **Styling**: Tailwind CSS & Vanilla CSS Design System (`css/styles.css`)
- **Audio Engine**: Web Audio API synthesis & sound FX manager (`js/audio.js`)
- **State & Storage**: Pure ES6 state management with `localStorage` persistence

```
new game/
├── assets/                  # Game artwork, gem textures & dragon mascot
│   ├── dragon.png
│   ├── gem_red.png ...
│   └── button_green.png
├── css/
│   └── styles.css           # Toon UI design system & Duolingo map styles
├── js/
│   ├── config.js            # Global params, level generation (100 levels) & state
│   ├── shader.js            # Custom WebGL Toon Shader material
│   ├── render.js            # Three.js WebGL scene & camera management
│   ├── companion.js         # 3D mascot animation & reactivity controller
│   ├── grid.js             # Match-3 logic, cascade detection & board solver
│   ├── fx.js                # Particle FX & floating score popups
│   ├── audio.js             # Web Audio sound FX generator
│   ├── ui.js                # Duolingo map rendering & UI modal controllers
│   └── main.js              # Application bootstrapper
├── index.html               # Main entry point & HTML overlay templates
└── README.md
```

---

## 🚀 Local Setup & Playing on Phone

### Running Locally (PC)

You can run the game with any local HTTP server (Node, Python, VS Code Live Server, etc.):

#### Using Python:
```bash
python -m http.server 8080
```

#### Using Node (`http-server` or `serve`):
```bash
npx http-server -p 8080
```

Open your browser at `http://localhost:8080`.

---

### Playing on Your Phone 📱

1. Connect your phone to the **same Wi-Fi network** as your computer.
2. Find your computer's local IP address (`ipconfig` on Windows or `ifconfig` on Mac/Linux).
3. Open Safari or Chrome on your phone and navigate to:
```http
http://<YOUR_LOCAL_IP>:8080
```
*(Example: `http://192.168.0.12:8080`)*

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<p align="center">
  Made with ❤️ for puzzle & 3D game lovers!
</p>
