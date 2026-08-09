class RenderSystem {
    constructor(container) {
        this.container = container;
        this.scene = new THREE.Scene();
        
        // Load user's crystal dais background image into Three.js scene
        new THREE.TextureLoader().load('assets/bg_scene.jpg', (texture) => {
            texture.encoding = THREE.sRGBEncoding;
            this.scene.background = texture;
        });

        const isMobile = window.innerWidth < 600;
        const initialZ = isMobile ? (window.innerHeight < 700 ? 18.2 : 16.5) : 14.2;

        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
        this.camera.position.set(0, -0.2, initialZ);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = false;
        container.appendChild(this.renderer.domElement);

        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
        this.scene.add(this.ambientLight);

        this.shakeIntensity = 0;

        this.buildEnvironment();

        window.addEventListener('resize', () => this.onWindowResize());
    }

    buildEnvironment() {
        // Transparent stage base over user crystal dais background
        const baseStageGeo = new THREE.CylinderGeometry(5.2, 5.8, 1.2, 32);
        const baseStage = createToonGroup(baseStageGeo, '#3a2068', '#221142', 1.02);
        baseStage.group.position.set(0, -5.8, 0.5);
        this.scene.add(baseStage.group);

        const topStageGeo = new THREE.CylinderGeometry(4.2, 4.8, 0.8, 32);
        const topStage = createToonGroup(topStageGeo, '#4d2b88', '#2b1552', 1.02);
        topStage.group.position.set(0, -4.9, 0.8);
        this.scene.add(topStage.group);


        this.decorations = [];
        const decPositions = [
            { x: -5.2, y: 2.8, z: -3.5, scale: 0.5 },
            { x: -5.8, y: -0.2, z: -3.2, scale: 0.55 },
            { x: 5.5, y: 3.2, z: -3.5, scale: 0.52 },
            { x: 5.2, y: 0.8, z: -3.2, scale: 0.58 }
        ];

        decPositions.forEach((p, idx) => {
            const decGeo = new THREE.DodecahedronGeometry(p.scale);
            const dec = createToonGroup(decGeo, '#ffbe1a', '#996b00', 1.08);
            dec.group.position.set(p.x, p.y, p.z);
            this.scene.add(dec.group);
            this.decorations.push({
                mesh: dec.group,
                baseY: p.y,
                speed: 1.2 + idx * 0.3,
                phase: idx * 1.5
            });
        });
    }

    triggerShake(intensity) {
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        const isMobile = window.innerWidth < 600;
        this.camera.position.z = isMobile ? (window.innerHeight < 700 ? 18.2 : 16.5) : 14.2;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    update(timeSec) {
        if (this.decorations) {
            this.decorations.forEach(dec => {
                dec.mesh.position.y = dec.baseY + Math.sin(timeSec * dec.speed + dec.phase) * 0.18;
                dec.mesh.rotation.x += 0.008;
                dec.mesh.rotation.y += 0.012;
            });
        }

        if (this.shakeIntensity > 0.001) {
            this.camera.position.x = (Math.random() - 0.5) * this.shakeIntensity;
            this.camera.position.y = -0.2 + (Math.random() - 0.5) * this.shakeIntensity;
            this.shakeIntensity *= 0.88;
        } else {
            this.camera.position.x = 0;
            this.camera.position.y = -0.2;
        }

        this.renderer.render(this.scene, this.camera);
    }
}
