let globalCompanionRef = null;
let globalGridEngineRef = null;

function setUIGlobals(companion, gridEngine) {
    globalCompanionRef = companion;
    globalGridEngineRef = gridEngine;
}

function updateScoreUI() {
    document.getElementById('score-text').innerText = GameState.score.toLocaleString();
    const pct = Math.min((GameState.score / GameState.targetScore) * 100, 100);
    document.getElementById('target-progress-bar').style.width = `${pct}%`;
}

function renderLevelButtons() {
    const container = document.getElementById('level-map-container');
    if (!container) return;
    container.innerHTML = '';

    const rowSize = 5;
    const totalLevels = LEVEL_CONFIGS.length;
    const totalRows = Math.ceil(totalLevels / rowSize);
    let selectedNodeEl = null;

    for (let r = 0; r < totalRows; r++) {
        const startIdx = r * rowSize;
        const endIdx = Math.min(startIdx + rowSize, totalLevels);
        const isReversed = (r % 2 === 1);

        // Zone banner every 10 levels
        if (startIdx % 10 === 0) {
            const zoneBanner = document.createElement('div');
            zoneBanner.className = 'level-zone-banner';
            const zoneNum = Math.floor(startIdx / 10) + 1;
            const zoneName = LEVEL_CONFIGS[startIdx].name;
            zoneBanner.innerText = `— ZONE ${zoneNum}: ${zoneName} —`;
            container.appendChild(zoneBanner);
        }

        // Create row container
        const rowEl = document.createElement('div');
        rowEl.className = 'level-map-row';

        // Prepare level indices for this row according to direction
        const indices = [];
        for (let i = startIdx; i < endIdx; i++) {
            indices.push(i);
        }
        if (isReversed) {
            indices.reverse();
        }

        indices.forEach((idx, posInRow) => {
            // Horizontal connector line before node (except first in visual row)
            if (posInRow > 0) {
                const hLine = document.createElement('div');
                const lineUnlocked = idx <= GameState.maxUnlockedLevelIdx && 
                                     (isReversed ? idx + 1 : idx) <= GameState.maxUnlockedLevelIdx;
                hLine.className = `level-path-h ${lineUnlocked ? 'unlocked' : ''}`;
                rowEl.appendChild(hLine);
            }

            // Create level node
            const btn = document.createElement('button');
            const isUnlocked = idx <= GameState.maxUnlockedLevelIdx;
            const isSelected = idx === GameState.currentLevelIdx;
            const isFrontier = idx === GameState.maxUnlockedLevelIdx + 1;

            if (isSelected && isUnlocked) {
                btn.className = 'level-node level-node-selected';
                btn.innerText = `${idx + 1}`;
                selectedNodeEl = btn;
            } else if (isUnlocked) {
                btn.className = 'level-node level-node-unlocked';
                btn.innerText = `${idx + 1}`;
            } else if (isFrontier) {
                btn.className = 'level-node level-node-frontier';
                btn.innerHTML = `<i class="fa-solid fa-lock text-[10px]"></i>`;
            } else {
                btn.className = 'level-node level-node-locked';
                btn.innerHTML = `<i class="fa-solid fa-lock text-[9px] opacity-40"></i>`;
            }

            if (isUnlocked) {
                btn.addEventListener('click', () => {
                    GameState.currentLevelIdx = idx;
                    renderLevelButtons();
                    updateSelectedLevelInfo();
                });
            }

            rowEl.appendChild(btn);
        });

        container.appendChild(rowEl);

        // Vertical connector between rows
        if (r < totalRows - 1) {
            const vWrap = document.createElement('div');
            // If row was normal (L->R), connection is on the right. If reversed (R->L), connection is on the left.
            const alignClass = isReversed ? 'align-left' : 'align-right';
            vWrap.className = `level-path-v-wrap ${alignClass}`;

            const vLine = document.createElement('div');
            const nextRowFirstIdx = (r + 1) * rowSize;
            const vUnlocked = nextRowFirstIdx <= GameState.maxUnlockedLevelIdx;
            vLine.className = `level-path-v ${vUnlocked ? 'unlocked' : ''}`;

            vWrap.appendChild(vLine);
            container.appendChild(vWrap);
        }
    }

    const unlockedEl = document.getElementById('unlocked-text');
    if (unlockedEl) {
        unlockedEl.innerText = `UNLOCKED ${GameState.maxUnlockedLevelIdx + 1}/${LEVEL_CONFIGS.length}`;
    }

    // Auto-scroll scrollable map to selected node
    if (selectedNodeEl) {
        setTimeout(() => {
            selectedNodeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
    }
}

function updateSelectedLevelInfo() {
    const cfg = LEVEL_CONFIGS[GameState.currentLevelIdx];
    document.getElementById('selected-level-name').innerText = `Level ${cfg.level}: ${cfg.name}`;
    document.getElementById('selected-level-target').innerText = `${cfg.target.toLocaleString()} pts`;
    document.getElementById('selected-level-time').innerText = `${cfg.time}s`;
}

function startLevelTimer() {
    if (GameState.timerInterval) clearInterval(GameState.timerInterval);

    const timerEl = document.getElementById('timer-text');

    GameState.timerInterval = setInterval(() => {
        if (GameState.mode !== 'PLAYING') return;

        GameState.timeLeft--;
        const mins = Math.floor(GameState.timeLeft / 60).toString().padStart(2, '0');
        const secs = (GameState.timeLeft % 60).toString().padStart(2, '0');
        timerEl.innerText = `${mins}:${secs}`;

        if (GameState.timeLeft <= 10) {
            timerEl.classList.remove('text-[#ff3355]');
            timerEl.classList.add('text-rose-400', 'animate-pulse');
        } else {
            timerEl.classList.remove('text-rose-400', 'animate-pulse');
            timerEl.classList.add('text-[#ff3355]');
        }

        if (GameState.timeLeft <= 0) {
            clearInterval(GameState.timerInterval);
            const isWin = GameState.score >= GameState.targetScore;
            triggerLevelEnd(isWin);
        }
    }, 1000);
}

function startSelectedLevel() {
    const cfg = LEVEL_CONFIGS[GameState.currentLevelIdx];
    GameState.score = 0;
    GameState.targetScore = cfg.target;
    GameState.timeLeft = cfg.time;
    GameState.mode = 'PLAYING';

    document.getElementById('level-badge').innerText = `LEVEL ${cfg.level}`;
    document.getElementById('target-score-text').innerText = cfg.target.toLocaleString();
    updateScoreUI();

    const timerEl = document.getElementById('timer-text');
    const mins = Math.floor(cfg.time / 60).toString().padStart(2, '0');
    const secs = (cfg.time % 60).toString().padStart(2, '0');
    timerEl.innerText = `${mins}:${secs}`;

    document.getElementById('main-menu-overlay').classList.add('hidden');
    document.getElementById('pause-overlay').classList.add('hidden');
    document.getElementById('end-level-overlay').classList.add('hidden');
    document.getElementById('game-header').classList.remove('hidden');

    if (globalGridEngineRef) globalGridEngineRef.initializeGrid();
    startLevelTimer();
}

function renderDuolingoMap() {
    const container = document.getElementById('duolingo-path-container');
    if (!container) return;
    container.innerHTML = '';

    // Calculate total stars earned
    const totalEarnedStars = Object.values(GameState.levelStars).reduce((acc, count) => acc + count, 0);
    const maxPossibleStars = LEVEL_CONFIGS.length * 3;
    
    const starsEl = document.getElementById('duolingo-total-stars');
    if (starsEl) starsEl.innerText = `${totalEarnedStars} / ${maxPossibleStars}`;
    
    const countEl = document.getElementById('duolingo-unlocked-count');
    if (countEl) countEl.innerText = `${GameState.maxUnlockedLevelIdx + 1} / ${LEVEL_CONFIGS.length}`;

    // Curved S-path offsets pattern (alternating X translations in px)
    const xOffsets = [0, 45, 80, 50, 0, -50, -80, -45];
    let selectedNodeEl = null;

    LEVEL_CONFIGS.forEach((cfg, idx) => {
        // Render Unit Section Banner every 10 levels
        if (idx % 10 === 0) {
            const unitNum = Math.floor(idx / 10) + 1;
            const banner = document.createElement('div');
            banner.className = 'duolingo-unit-banner text-center relative';
            
            // Calculate unit star progress
            let unitStars = 0;
            for (let u = idx; u < Math.min(idx + 10, LEVEL_CONFIGS.length); u++) {
                unitStars += (GameState.levelStars[u] || 0);
            }

            banner.innerHTML = `
                <div class="text-[11px] uppercase tracking-widest font-black opacity-80 mb-0.5">SECTION ${unitNum}</div>
                <div class="text-lg font-black tracking-wide drop-shadow-md mb-1">${cfg.name.split(' ')[0]}</div>
                <div class="text-xs font-bold bg-black/20 rounded-full px-3 py-1 inline-flex items-center gap-1">
                    <span>⭐ ${unitStars} / 30</span> • <span>10 Levels</span>
                </div>
            `;
            container.appendChild(banner);
        }

        const isUnlocked = idx <= GameState.maxUnlockedLevelIdx;
        const isCurrent = idx === GameState.currentLevelIdx;
        const starsCount = GameState.levelStars[idx] || 0;

        // Node Wrapper Div with curved horizontal offset
        const nodeWrap = document.createElement('div');
        nodeWrap.className = 'duolingo-node-wrapper';
        const offsetX = xOffsets[idx % xOffsets.length];
        nodeWrap.style.transform = `translateX(${offsetX}px)`;

        // If this is the active current level, add the bouncing mascot marker!
        if (isCurrent && isUnlocked) {
            const mascotMarker = document.createElement('div');
            mascotMarker.className = 'duolingo-mascot-marker';
            mascotMarker.innerHTML = `
                <div class="duolingo-speech-bubble">START LEVEL ${idx + 1}</div>
                <img src="assets/dragon.png" alt="Pal Mascot" class="w-10 h-10 object-contain drop-shadow-md mt-1">
            `;
            nodeWrap.appendChild(mascotMarker);
        }

        // Duolingo 3D Circular Node Button
        const btn = document.createElement('button');
        
        if (isCurrent && isUnlocked) {
            btn.className = 'duolingo-node-btn duolingo-node-active';
            btn.innerText = `${idx + 1}`;
            selectedNodeEl = nodeWrap;
        } else if (starsCount === 3) {
            btn.className = 'duolingo-node-btn duolingo-node-gold';
            btn.innerText = `${idx + 1}`;
        } else if (isUnlocked) {
            btn.className = 'duolingo-node-btn duolingo-node-unlocked';
            btn.innerText = `${idx + 1}`;
        } else {
            btn.className = 'duolingo-node-btn duolingo-node-locked';
            btn.innerHTML = `<i class="fa-solid fa-lock text-base opacity-60"></i>`;
        }

        if (isUnlocked) {
            btn.addEventListener('click', () => {
                GameState.currentLevelIdx = idx;
                openLevelModal(idx);
                renderDuolingoMap();
            });
        }

        nodeWrap.appendChild(btn);

        // Star rating row under node
        if (isUnlocked) {
            const starsBadge = document.createElement('div');
            starsBadge.className = 'duolingo-stars-badge';
            starsBadge.innerHTML = `
                <span class="${starsCount >= 1 ? 'opacity-100' : 'opacity-25 grayscale'}">⭐</span>
                <span class="${starsCount >= 2 ? 'opacity-100' : 'opacity-25 grayscale'}">⭐</span>
                <span class="${starsCount >= 3 ? 'opacity-100' : 'opacity-25 grayscale'}">⭐</span>
            `;
            nodeWrap.appendChild(starsBadge);
        }

        container.appendChild(nodeWrap);
    });

    // Auto-scroll map to active node
    if (selectedNodeEl) {
        setTimeout(() => {
            selectedNodeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    }
}

function openLevelModal(idx) {
    const cfg = LEVEL_CONFIGS[idx];
    const starsCount = GameState.levelStars[idx] || 0;

    document.getElementById('modal-level-title').innerText = `Level ${cfg.level}`;
    document.getElementById('modal-level-biome').innerText = cfg.name;
    document.getElementById('modal-level-target').innerText = `${cfg.target.toLocaleString()} pts`;
    document.getElementById('modal-level-time').innerText = `${cfg.time}s`;

    const starsContainer = document.getElementById('modal-level-stars');
    starsContainer.innerHTML = `
        <span class="${starsCount >= 1 ? 'opacity-100 scale-110' : 'opacity-25 grayscale'}">⭐</span>
        <span class="${starsCount >= 2 ? 'opacity-100 scale-110' : 'opacity-25 grayscale'}">⭐</span>
        <span class="${starsCount >= 3 ? 'opacity-100 scale-110' : 'opacity-25 grayscale'}">⭐</span>
    `;

    document.getElementById('duolingo-level-modal').classList.remove('hidden');
}

function triggerLevelEnd(isWin) {
    GameState.mode = isWin ? 'LEVEL_COMPLETE' : 'GAME_OVER';
    if (GameState.timerInterval) clearInterval(GameState.timerInterval);

    const modal = document.getElementById('end-level-overlay');
    const icon = document.getElementById('end-modal-icon');
    const title = document.getElementById('end-modal-title');
    const sub = document.getElementById('end-modal-subtitle');
    const primaryBtn = document.getElementById('end-primary-btn');

    document.getElementById('end-final-score').innerText = GameState.score.toLocaleString();
    document.getElementById('end-target-score').innerText = GameState.targetScore.toLocaleString();

    const star1El = document.getElementById('star-1');
    const star2El = document.getElementById('star-2');
    const star3El = document.getElementById('star-3');
    const starsRow = document.getElementById('end-stars-container');

    if (isWin) {
        audio.playWin();
        icon.innerText = '🏆';
        title.innerText = 'LEVEL COMPLETE!';
        title.className = 'text-3xl font-black text-[#f7c825] mb-1';
        sub.innerText = 'Your Pal is happy and well fed!';
        primaryBtn.innerText = 'NEXT LEVEL';

        // Calculate earned stars (1 to 3 stars based on score multiplier)
        let earnedStars = 1;
        if (GameState.score >= GameState.targetScore * 1.5) {
            earnedStars = 3;
        } else if (GameState.score >= GameState.targetScore * 1.25) {
            earnedStars = 2;
        }

        // Save high star count for this level
        const currentBest = GameState.levelStars[GameState.currentLevelIdx] || 0;
        GameState.levelStars[GameState.currentLevelIdx] = Math.max(currentBest, earnedStars);

        if (GameState.currentLevelIdx === GameState.maxUnlockedLevelIdx && GameState.maxUnlockedLevelIdx < LEVEL_CONFIGS.length - 1) {
            GameState.maxUnlockedLevelIdx++;
        }
        saveProgress();

        // Update Star Display on Win Modal
        if (starsRow) starsRow.classList.remove('hidden');
        if (star1El) star1El.className = earnedStars >= 1 ? 'opacity-100 scale-125 transition-transform duration-300' : 'opacity-20 grayscale';
        if (star2El) star2El.className = earnedStars >= 2 ? 'opacity-100 scale-125 transition-transform duration-300 delay-100' : 'opacity-20 grayscale';
        if (star3El) star3El.className = earnedStars >= 3 ? 'opacity-100 scale-125 transition-transform duration-300 delay-200' : 'opacity-20 grayscale';

        if (globalCompanionRef) globalCompanionRef.triggerDelight(3);
    } else {
        audio.playLose();
        icon.innerText = '⏰';
        title.innerText = "TIME'S UP!";
        title.className = 'text-3xl font-black text-rose-400 mb-1';
        sub.innerText = 'Target score not reached in time.';
        primaryBtn.innerText = 'TRY AGAIN';

        if (starsRow) starsRow.classList.add('hidden');
        if (globalCompanionRef) globalCompanionRef.triggerConfused();
    }

    modal.classList.remove('hidden');
}

function setupUIEvents() {
    document.getElementById('start-game-btn').addEventListener('click', startSelectedLevel);

    // Duolingo Map Navigation & Modals
    document.getElementById('open-duolingo-map-btn')?.addEventListener('click', () => {
        document.getElementById('main-menu-overlay').classList.add('hidden');
        document.getElementById('duolingo-map-screen').classList.remove('hidden');
        renderDuolingoMap();
    });

    document.getElementById('close-duolingo-map-btn')?.addEventListener('click', () => {
        document.getElementById('duolingo-map-screen').classList.add('hidden');
        document.getElementById('main-menu-overlay').classList.remove('hidden');
        renderLevelButtons();
    });

    document.getElementById('close-level-modal-btn')?.addEventListener('click', () => {
        document.getElementById('duolingo-level-modal').classList.add('hidden');
    });

    document.getElementById('modal-start-btn')?.addEventListener('click', () => {
        document.getElementById('duolingo-level-modal').classList.add('hidden');
        document.getElementById('duolingo-map-screen').classList.add('hidden');
        startSelectedLevel();
    });

    const togglePause = () => {
        if (GameState.mode === 'PLAYING') {
            GameState.mode = 'PAUSED';
            document.getElementById('pause-overlay').classList.remove('hidden');
        }
    };

    document.getElementById('pause-btn')?.addEventListener('click', togglePause);
    document.getElementById('pause-btn-mobile')?.addEventListener('click', togglePause);

    document.getElementById('resume-btn').addEventListener('click', () => {
        GameState.mode = 'PLAYING';
        document.getElementById('pause-overlay').classList.add('hidden');
    });

    document.getElementById('restart-btn').addEventListener('click', startSelectedLevel);

    document.getElementById('quit-btn').addEventListener('click', () => {
        GameState.mode = 'MENU';
        if (GameState.timerInterval) clearInterval(GameState.timerInterval);
        document.getElementById('pause-overlay').classList.add('hidden');
        document.getElementById('game-header').classList.add('hidden');
        document.getElementById('main-menu-overlay').classList.remove('hidden');
        renderLevelButtons();
    });

    document.getElementById('end-primary-btn').addEventListener('click', () => {
        if (GameState.mode === 'LEVEL_COMPLETE') {
            if (GameState.currentLevelIdx < LEVEL_CONFIGS.length - 1) {
                GameState.currentLevelIdx++;
            }
        }
        startSelectedLevel();
    });

    document.getElementById('end-secondary-btn').addEventListener('click', () => {
        GameState.mode = 'MENU';
        document.getElementById('end-level-overlay').classList.add('hidden');
        document.getElementById('game-header').classList.add('hidden');
        document.getElementById('main-menu-overlay').classList.remove('hidden');
        renderLevelButtons();
    });

    const toggleSound = () => {
        Params.soundEnabled = !Params.soundEnabled;
        const btnDesktop = document.getElementById('sound-btn');
        const btnMobile = document.getElementById('sound-btn-mobile');
        [btnDesktop, btnMobile].forEach(btn => {
            if (btn) {
                btn.classList.toggle('text-[#00f0b5]');
                btn.classList.toggle('text-slate-500');
            }
        });
    };

    document.getElementById('sound-btn')?.addEventListener('click', toggleSound);
    document.getElementById('sound-btn-mobile')?.addEventListener('click', toggleSound);
}
