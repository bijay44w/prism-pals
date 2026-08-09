class InputHandler {
    constructor(renderSystem, gridEngine, companion) {
        this.renderSystem = renderSystem;
        this.gridEngine = gridEngine;
        this.companion = companion;

        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();

        this.touchStartPos = null;
        this.touchedGem = null;

        const dom = renderSystem.renderer.domElement;
        dom.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        dom.addEventListener('pointermove', (e) => this.onPointerMove(e));
        dom.addEventListener('pointerup', (e) => this.onPointerUp(e));
    }

    updateRaycast(e) {
        this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.pointer, this.renderSystem.camera);
    }

    getIntersectedGem() {
        const intersects = this.raycaster.intersectObjects(this.renderSystem.scene.children, true);
        for (let hit of intersects) {
            let obj = hit.object;
            while (obj.parent && obj.parent !== this.renderSystem.scene) {
                for (let r = 0; r < this.gridEngine.rows; r++) {
                    for (let c = 0; c < this.gridEngine.cols; c++) {
                        const gem = this.gridEngine.grid[r][c];
                        if (gem && gem.toonGroup.group === obj.parent) {
                            return gem;
                        }
                    }
                }
                obj = obj.parent;
            }
        }
        return null;
    }

    onPointerDown(e) {
        if (GameState.mode !== 'PLAYING') return;
        this.updateRaycast(e);
        const gem = this.getIntersectedGem();
        if (gem) {
            this.touchStartPos = { x: e.clientX, y: e.clientY };
            this.touchedGem = gem;
        }
    }

    onPointerMove(e) {
        this.updateRaycast(e);

        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.2);
        const targetWorld = new THREE.Vector3();
        this.raycaster.ray.intersectPlane(plane, targetWorld);
        if (targetWorld) {
            this.companion.setLookTarget(targetWorld);
        }

        if (GameState.mode !== 'PLAYING') return;

        if (this.touchedGem && this.touchStartPos) {
            const dx = e.clientX - this.touchStartPos.x;
            const dy = e.clientY - this.touchStartPos.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 30) {
                let dragR = this.touchedGem.row;
                let dragC = this.touchedGem.col;

                if (Math.abs(dx) > Math.abs(dy)) {
                    dragC += dx > 0 ? 1 : -1;
                } else {
                    dragR += dy > 0 ? -1 : 1;
                }

                if (dragR >= 0 && dragR < this.gridEngine.rows && dragC >= 0 && dragC < this.gridEngine.cols) {
                    this.gridEngine.executeSwap(this.touchedGem, this.gridEngine.grid[dragR][dragC]);
                }

                this.touchedGem = null;
                this.touchStartPos = null;
            }
        }
    }

    onPointerUp(e) {
        if (GameState.mode !== 'PLAYING') return;
        if (this.touchedGem && this.touchStartPos) {
            this.gridEngine.handleGemClick(this.touchedGem.row, this.touchedGem.col);
        }
        this.touchedGem = null;
        this.touchStartPos = null;
    }
}
