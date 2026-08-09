class GridEngine {
    constructor(scene, companion, fxSystem, renderSystem) {
        this.scene = scene;
        this.companion = companion;
        this.fxSystem = fxSystem;
        this.renderSystem = renderSystem;

        this.rows = 7;
        this.cols = 7;
        this.cellSize = 0.88;
        this.boardOffset = new THREE.Vector3(- (this.cols - 1) * this.cellSize / 2, -2.6, 1.2);

        this.grid = [];
        this.isBusy = false;
        this.selectedGem = null;
        this.comboCount = 0;

        // Preload User Gem Textures
        this.textureLoader = new THREE.TextureLoader();
        this.gemTextures = {};
        GEM_TYPES.forEach(gem => {
            if (gem.texture) {
                this.gemTextures[gem.texture] = this.textureLoader.load(gem.texture);
            }
        });

        this.buildBoardBacking();
        this.initializeGrid();
    }

    getGridWorldPos(r, c) {
        return new THREE.Vector3(
            this.boardOffset.x + c * this.cellSize,
            this.boardOffset.y + r * this.cellSize,
            this.boardOffset.z
        );
    }

    buildBoardBacking() {
        const width = this.cols * this.cellSize + 0.5;
        const height = this.rows * this.cellSize + 0.5;
        
        // Frame backing using user grid container artwork if available or dark toon box
        const frameGeo = new THREE.BoxGeometry(width, height, 0.25);
        const frame = createToonGroup(frameGeo, '#20183b', '#100b21', 1.03);
        frame.group.position.set(0, this.boardOffset.y + (this.rows - 1) * this.cellSize / 2, this.boardOffset.z - 0.25);
        this.scene.add(frame.group);

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const cellGeo = new THREE.BoxGeometry(0.8, 0.8, 0.05);
                const cellMat = createToonMaterial('#110c26', '#090517');
                const cellMesh = new THREE.Mesh(cellGeo, cellMat);
                const pos = this.getGridWorldPos(r, c);
                cellMesh.position.set(pos.x, pos.y, pos.z - 0.12);
                this.scene.add(cellMesh);
            }
        }
    }

    createGemMesh(gemType) {
        const group = new THREE.Group();

        // Render User's Exact Gem Artwork Texture Map
        const texture = this.gemTextures[gemType.texture];
        const planeGeo = new THREE.PlaneGeometry(0.76, 0.76);
        const planeMat = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            side: THREE.DoubleSide
        });
        const mesh = new THREE.Mesh(planeGeo, planeMat);
        group.add(mesh);

        // Add subtle 3D shadow disk behind gem for depth
        const shadowGeo = new THREE.CircleGeometry(0.32, 16);
        const shadowMat = new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.35
        });
        const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
        shadowMesh.position.set(0, -0.04, -0.02);
        group.add(shadowMesh);

        return { group, mesh };
    }

    initializeGrid() {
        if (this.grid.length) {
            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    const gem = this.grid[r][c];
                    if (gem && gem.toonGroup && gem.toonGroup.group) {
                        this.scene.remove(gem.toonGroup.group);
                        gem.toonGroup.group.traverse(child => {
                            if (child.geometry) child.geometry.dispose();
                            if (child.material) {
                                if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                                else child.material.dispose();
                            }
                        });
                    }
                }
            }
        }

        this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                let typeIdx;
                do {
                    typeIdx = Math.floor(Math.random() * GEM_TYPES.length);
                } while (
                    (c >= 2 && this.grid[r][c - 1]?.typeIndex === typeIdx && this.grid[r][c - 2]?.typeIndex === typeIdx) ||
                    (r >= 2 && this.grid[r - 1][c]?.typeIndex === typeIdx && this.grid[r - 2][c]?.typeIndex === typeIdx)
                );

                const gemData = GEM_TYPES[typeIdx];
                const toonGroup = this.createGemMesh(gemData);
                const pos = this.getGridWorldPos(r, c);
                toonGroup.group.position.copy(pos);
                this.scene.add(toonGroup.group);

                this.grid[r][c] = {
                    row: r,
                    col: c,
                    typeIndex: typeIdx,
                    gemData,
                    toonGroup,
                    targetPos: pos.clone(),
                    scale: 1,
                    targetScale: 1
                };
            }
        }
    }

    async handleGemClick(row, col) {
        if (this.isBusy || GameState.mode !== 'PLAYING') return;

        const clickedGem = this.grid[row][col];
        if (!clickedGem) return;

        if (!this.selectedGem) {
            this.selectedGem = clickedGem;
            clickedGem.targetScale = 1.25;
            this.companion.setState('INTERESTED');
            audio.playSwap();
        } else if (this.selectedGem === clickedGem) {
            this.selectedGem.targetScale = 1.0;
            this.selectedGem = null;
        } else {
            const rDiff = Math.abs(this.selectedGem.row - row);
            const cDiff = Math.abs(this.selectedGem.col - col);

            if (rDiff + cDiff === 1) {
                const gemA = this.selectedGem;
                const gemB = clickedGem;
                gemA.targetScale = 1.0;
                this.selectedGem = null;

                await this.executeSwap(gemA, gemB);
            } else {
                this.selectedGem.targetScale = 1.0;
                this.selectedGem = clickedGem;
                clickedGem.targetScale = 1.25;
                audio.playSwap();
            }
        }
    }

    async executeSwap(gemA, gemB) {
        this.isBusy = true;
        audio.playSwap();

        const rA = gemA.row, cA = gemA.col;
        const rB = gemB.row, cB = gemB.col;

        this.grid[rA][cA] = gemB;
        this.grid[rB][cB] = gemA;
        gemA.row = rB; gemA.col = cB;
        gemB.row = rA; gemB.col = cA;

        gemA.targetPos = this.getGridWorldPos(gemA.row, gemA.col);
        gemB.targetPos = this.getGridWorldPos(gemB.row, gemB.col);

        await this.animateGemMovements(Params.swapDuration);

        const matches = this.findMatches();
        if (matches.length === 0) {
            audio.playInvalid();
            this.companion.triggerConfused();
            this.grid[rA][cA] = gemA;
            this.grid[rB][cB] = gemB;
            gemA.row = rA; gemA.col = cA;
            gemB.row = rB; gemB.col = cB;

            gemA.targetPos = this.getGridWorldPos(rA, cA);
            gemB.targetPos = this.getGridWorldPos(rB, cB);

            await this.animateGemMovements(Params.swapDuration);
            this.isBusy = false;
        } else {
            this.comboCount = 0;
            await this.processCascadeLoop();
            this.isBusy = false;
        }
    }

    findMatches() {
        const matchedGems = new Set();

        for (let r = 0; r < this.rows; r++) {
            let matchLength = 1;
            for (let c = 0; c < this.cols; c++) {
                const checkNext = (c < this.cols - 1) &&
                    this.grid[r][c] && this.grid[r][c + 1] &&
                    this.grid[r][c].typeIndex === this.grid[r][c + 1].typeIndex;

                if (checkNext) {
                    matchLength++;
                } else {
                    if (matchLength >= 3) {
                        for (let k = c - matchLength + 1; k <= c; k++) {
                            matchedGems.add(this.grid[r][k]);
                        }
                    }
                    matchLength = 1;
                }
            }
        }

        for (let c = 0; c < this.cols; c++) {
            let matchLength = 1;
            for (let r = 0; r < this.rows; r++) {
                const checkNext = (r < this.rows - 1) &&
                    this.grid[r][c] && this.grid[r + 1][c] &&
                    this.grid[r][c].typeIndex === this.grid[r + 1][c].typeIndex;

                if (checkNext) {
                    matchLength++;
                } else {
                    if (matchLength >= 3) {
                        for (let k = r - matchLength + 1; k <= r; k++) {
                            matchedGems.add(this.grid[k][c]);
                        }
                    }
                    matchLength = 1;
                }
            }
        }

        return Array.from(matchedGems);
    }

    async processCascadeLoop() {
        let matches = this.findMatches();

        while (matches.length > 0) {
            this.comboCount++;
            audio.playMatch(this.comboCount);

            const centerGem = matches[Math.floor(matches.length / 2)];
            const matchWorldPos = centerGem.toonGroup.group.position.clone();

            if (this.comboCount >= 2 || matches.length >= 4) {
                this.renderSystem.triggerShake(0.18 * Math.min(this.comboCount, 4));
            }

            const points = matches.length * 100 * this.comboCount;
            GameState.score += points;
            updateScoreUI();

            const badge = document.getElementById('combo-badge');
            if (badge) {
                badge.classList.remove('hidden');
                badge.innerText = `CASCADE ${this.comboCount}x!`;
            }

            const screenPos = this.toScreenPosition(matchWorldPos);
            this.fxSystem.spawnComboText(
                screenPos,
                this.comboCount > 1 ? `COMBO ${this.comboCount}x!` : `NOM NOM!`,
                this.comboCount >= 3 ? "text-pink-400" : "text-amber-300"
            );

            matches.forEach(gem => {
                gem.targetScale = 0;

                this.fxSystem.spawnMatchParticles(
                    gem.toonGroup.group.position.clone(),
                    () => this.companion.getMouthWorldPosition(),
                    gem.gemData.color,
                    5,
                    () => audio.playNom()
                );

                this.grid[gem.row][gem.col] = null;
            });

            await Promise.all([
                this.companion.swoopAndEat(matchWorldPos),
                this.animateGemMovements(0.35)
            ]);

            matches.forEach(gem => {
                if (gem && gem.toonGroup && gem.toonGroup.group) {
                    this.scene.remove(gem.toonGroup.group);
                    gem.toonGroup.group.traverse(child => {
                        if (child.geometry) child.geometry.dispose();
                        if (child.material) {
                            if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                            else child.material.dispose();
                        }
                    });
                }
            });

            this.applyGravity();
            this.refillGrid();

            await this.animateGemMovements(Params.cascadeSpeed);

            matches = this.findMatches();
        }

        setTimeout(() => {
            const badge = document.getElementById('combo-badge');
            if (badge) badge.classList.add('hidden');
        }, 1000);

        if (GameState.score >= GameState.targetScore && GameState.mode === 'PLAYING') {
            triggerLevelEnd(true);
        }
    }

    applyGravity() {
        for (let c = 0; c < this.cols; c++) {
            let emptyRow = -1;
            for (let r = 0; r < this.rows; r++) {
                if (this.grid[r][c] === null) {
                    if (emptyRow === -1) emptyRow = r;
                } else if (emptyRow !== -1) {
                    const gem = this.grid[r][c];
                    this.grid[emptyRow][c] = gem;
                    this.grid[r][c] = null;
                    gem.row = emptyRow;
                    gem.targetPos = this.getGridWorldPos(emptyRow, c);
                    emptyRow++;
                }
            }
        }
    }

    refillGrid() {
        for (let c = 0; c < this.cols; c++) {
            let missingCount = 0;
            for (let r = 0; r < this.rows; r++) {
                if (this.grid[r][c] === null) {
                    missingCount++;
                    const typeIdx = Math.floor(Math.random() * GEM_TYPES.length);
                    const gemData = GEM_TYPES[typeIdx];
                    const toonGroup = this.createGemMesh(gemData);

                    const spawnPos = this.getGridWorldPos(this.rows - 1 + missingCount, c);
                    toonGroup.group.position.copy(spawnPos);
                    this.scene.add(toonGroup.group);

                    const newGem = {
                        row: r,
                        col: c,
                        typeIndex: typeIdx,
                        gemData,
                        toonGroup,
                        targetPos: this.getGridWorldPos(r, c),
                        scale: 0.1,
                        targetScale: 1.0
                    };

                    this.grid[r][c] = newGem;
                }
            }
        }
    }

    animateGemMovements(duration) {
        return new Promise(resolve => {
            const startTime = performance.now();

            const step = () => {
                const elapsed = (performance.now() - startTime) / 1000;
                const progress = Math.min(elapsed / duration, 1.0);

                for (let r = 0; r < this.rows; r++) {
                    for (let c = 0; c < this.cols; c++) {
                        const gem = this.grid[r][c];
                        if (gem) {
                            gem.toonGroup.group.position.lerp(gem.targetPos, progress);

                            gem.scale = THREE.MathUtils.lerp(gem.scale, gem.targetScale, progress);
                            gem.toonGroup.group.scale.setScalar(gem.scale);
                        }
                    }
                }

                if (progress < 1.0) {
                    requestAnimationFrame(step);
                } else {
                    resolve();
                }
            };

            step();
        });
    }

    toScreenPosition(worldPos) {
        const vector = worldPos.clone().project(this.renderSystem.camera);
        return {
            x: (vector.x * 0.5 + 0.5) * window.innerWidth,
            y: (-(vector.y * 0.5) + 0.5) * window.innerHeight
        };
    }

    update(dt) {
        if (this.selectedGem) {
            const pulse = 1.25 + Math.sin(performance.now() * 0.008) * 0.08;
            this.selectedGem.toonGroup.group.scale.setScalar(pulse);
        }
    }
}
