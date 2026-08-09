// Global Tuning Parameters
const Params = {
    // Match-3 Parameters
    cascadeSpeed: 0.18,
    bounceElasticity: 0.35,
    swapDuration: 0.22,

    // Companion Variables
    eyeSpeed: 0.12,
    squishIntensity: 0.25,
    jumpForce: 1.4,

    // Toon Shader Settings
    lightDirectionX: 0.4,
    lightDirectionY: 1.2,
    lightDirectionZ: 0.9,
    shadowThreshold: 0.3,
    specularThreshold: 0.85,
    outlineWidth: 0.035,
    outlineColor: '#130c26',

    // Audio
    soundEnabled: true
};

// Level Configurations (100 Levels) — generated with a smooth difficulty curve
const LEVEL_CONFIGS = (() => {
    const biomes = [
        "Cozy Garden", "Sunny Sanctuary", "Starry Playroom", "Prism Citadel",
        "Crystal Haven", "Lush Lagoon", "Glowstone Cavern", "Celestial Temple",
        "Dragon's Valley", "Prism Realm", "Frosted Peaks", "Ember Hollow",
        "Moonlit Grotto", "Coral Abyss", "Thunder Spire", "Phantom Mire",
        "Aurora Summit", "Obsidian Forge", "Blossom Drift", "Infinity Nexus"
    ];
    const tiers = ["I", "II", "III", "IV", "V"];
    // ponytail: score grows ~800→250k via power curve; time drops 60→25s in 5 tiers
    const timeTiers = [60, 55, 50, 45, 40, 35, 35, 30, 30, 25]; // per-10-level bracket
    return Array.from({ length: 100 }, (_, i) => {
        const lvl = i + 1;
        const target = Math.round(800 * Math.pow(lvl, 1.55) / 10) * 10; // smooth curve, round to 10
        const time = timeTiers[Math.min(Math.floor(i / 10), 9)];
        const name = `${biomes[i % 20]} ${tiers[Math.floor(i / 20)]}`;
        return { level: lvl, name, target, time };
    });
})();

// Global Game State Management with LocalStorage Persistence
const loadSavedProgress = () => {
    try {
        const savedUnlocked = localStorage.getItem('prism_pals_max_unlocked');
        const savedStars = localStorage.getItem('prism_pals_level_stars');
        return {
            maxUnlocked: savedUnlocked ? parseInt(savedUnlocked, 10) : 0,
            stars: savedStars ? JSON.parse(savedStars) : {}
        };
    } catch (e) {
        return { maxUnlocked: 0, stars: {} };
    }
};

const savedData = loadSavedProgress();

const GameState = {
    mode: 'MENU', // MENU, MAP, PLAYING, PAUSED, LEVEL_COMPLETE, GAME_OVER
    currentLevelIdx: savedData.maxUnlocked,
    maxUnlockedLevelIdx: savedData.maxUnlocked,
    levelStars: savedData.stars, // { 0: 3, 1: 2, ... }
    score: 0,
    targetScore: 800,
    timeLeft: 60,
    timerInterval: null
};

const saveProgress = () => {
    try {
        localStorage.setItem('prism_pals_max_unlocked', GameState.maxUnlockedLevelIdx.toString());
        localStorage.setItem('prism_pals_level_stars', JSON.stringify(GameState.levelStars));
    } catch (e) {}
};

// Gem Types Definition (Using User Custom Gem Artworks)
const GEM_TYPES = [
    { type: 0, name: 'Ruby', color: '#ff2a4b', shadow: '#990018', shape: 'diamond', texture: 'assets/gem_red.png' },
    { type: 1, name: 'Topaz', color: '#ffbe1a', shadow: '#996b00', shape: 'octagon', texture: 'assets/gem_yellow.png' },
    { type: 2, name: 'Emerald', color: '#00d655', shadow: '#006622', shape: 'pyramid', texture: 'assets/gem_green.png' },
    { type: 3, name: 'Sapphire', color: '#38b6ff', shadow: '#005b99', shape: 'square', texture: 'assets/gem_blue.png' },
    { type: 4, name: 'Amethyst', color: '#a020f0', shadow: '#4d0080', shape: 'curved', texture: 'assets/gem_purple.png' }
];
