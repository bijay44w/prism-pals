class FXSystem {
    constructor(scene, container) {
        this.scene = scene;
        this.container = container;
        this.particles = [];
    }

    spawnComboText(screenPos, text, colorClass = "text-amber-300") {
        const containerEl = document.getElementById('popups-container') || this.container;
        if (!containerEl) return;

        const popup = document.createElement('div');
        popup.className = `combo-popup text-xl sm:text-3xl font-black ${colorClass}`;
        popup.style.left = `${screenPos.x}px`;
        popup.style.top = `${screenPos.y}px`;
        popup.innerText = text;

        containerEl.appendChild(popup);

        setTimeout(() => {
            if (popup.parentNode) {
                popup.parentNode.removeChild(popup);
            }
        }, 1200);
    }

    spawnMatchParticles(startWorldPos, getMouthPos, colorHex, count = 5, onReachMouth = null) {
        for (let i = 0; i < count; i++) {
            const geo = new THREE.DodecahedronGeometry(0.12, 0);
            const toon = createToonGroup(geo, colorHex, '#1a0d33', 1.08);

            const spawnPos = startWorldPos.clone();
            spawnPos.x += (Math.random() - 0.5) * 0.5;
            spawnPos.y += (Math.random() - 0.5) * 0.5;
            toon.group.position.copy(spawnPos);
            this.scene.add(toon.group);

            this.particles.push({
                toon,
                startPos: spawnPos,
                getMouthPosFn: typeof getMouthPos === 'function' ? getMouthPos : () => getMouthPos,
                progress: 0,
                speed: 1.8 + Math.random() * 0.8,
                onReachMouth,
                hasReached: false,
                randOffset: new THREE.Vector3((Math.random() - 0.5) * 1.5, 0.8 + Math.random() * 1.0, 0)
            });
        }
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.progress += dt * p.speed;

            const t = Math.min(p.progress, 1.0);
            const targetPos = p.getMouthPosFn();
            const mid = p.startPos.clone().add(targetPos).multiplyScalar(0.5).add(p.randOffset);

            const oneMinusT = 1.0 - t;
            const pos = new THREE.Vector3()
                .addScaledVector(p.startPos, oneMinusT * oneMinusT)
                .addScaledVector(mid, 2 * oneMinusT * t)
                .addScaledVector(targetPos, t * t);

            p.toon.group.position.copy(pos);
            p.toon.group.rotation.x += dt * 5;
            p.toon.group.rotation.y += dt * 5;

            const scale = 1.0 - t * 0.5;
            p.toon.group.scale.setScalar(scale);

            if (t >= 0.85 && !p.hasReached) {
                p.hasReached = true;
                if (p.onReachMouth) {
                    p.onReachMouth();
                }
            }

            if (t >= 1.0) {
                this.scene.remove(p.toon.group);
                p.toon.group.traverse(child => {
                    if (child.geometry) child.geometry.dispose();
                    if (child.material) {
                        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
                        else child.material.dispose();
                    }
                });
                this.particles.splice(i, 1);
            }
        }
    }
}
