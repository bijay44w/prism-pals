class CompanionController {
    constructor(scene) {
        this.scene = scene;
        this.state = 'IDLE';
        this.stateTimer = 0;

        this.basePos = new THREE.Vector3(0, 3.25, -0.5);
        this.currentPos = this.basePos.clone();
        this.targetLookPos = new THREE.Vector3(0, 0, 5);
        this.currentLookPos = new THREE.Vector3(0, 0, 5);

        this.squashScale = new THREE.Vector3(1, 1, 1);
        this.jumpOffset = new THREE.Vector3(0, 0, 0);

        this.isSwooping = false;

        this.buildMascot();
    }

    buildMascot() {
        this.rootGroup = new THREE.Group();
        this.rootGroup.position.copy(this.basePos);

        const bodyGeo = new THREE.SphereGeometry(1.05, 18, 18);
        this.body = createToonGroup(bodyGeo, '#00e07d', '#007d43', 1.05);
        this.rootGroup.add(this.body.group);

        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 0.75, 0.2);
        const headGeo = new THREE.SphereGeometry(0.8, 16, 16);
        this.head = createToonGroup(headGeo, '#00e07d', '#007d43', 1.06);
        this.headGroup.add(this.head.group);

        const hornGeo = new THREE.ConeGeometry(0.22, 0.65, 8);
        const leftHorn = createToonGroup(hornGeo, '#ff3355', '#99001a');
        leftHorn.group.position.set(-0.35, 0.82, -0.05);
        leftHorn.group.rotation.set(-0.15, 0, -0.3);
        this.headGroup.add(leftHorn.group);

        const rightHorn = createToonGroup(hornGeo, '#ff3355', '#99001a');
        rightHorn.group.position.set(0.35, 0.82, -0.05);
        rightHorn.group.rotation.set(-0.15, 0, 0.3);
        this.headGroup.add(rightHorn.group);

        this.eyesGroup = new THREE.Group();
        this.eyesGroup.position.set(0, 0.08, 0.68);

        const eyeWhiteGeo = new THREE.SphereGeometry(0.22, 12, 12);
        const eyeWhiteMat = createToonMaterial('#ffffff', '#dddddd');

        this.leftEye = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
        this.leftEye.position.set(-0.28, 0, 0);
        this.leftEye.scale.set(1, 1.2, 0.5);

        const pupilGeo = new THREE.SphereGeometry(0.1, 10, 10);
        const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0a2218 });
        this.leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
        this.leftPupil.position.set(0, 0, 0.18);
        this.leftEye.add(this.leftPupil);

        const specGeo = new THREE.SphereGeometry(0.04, 8, 8);
        const specMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const leftSpec = new THREE.Mesh(specGeo, specMat);
        leftSpec.position.set(0.04, 0.04, 0.08);
        this.leftPupil.add(leftSpec);

        this.rightEye = this.leftEye.clone();
        this.rightEye.position.set(0.28, 0, 0);

        this.eyesGroup.add(this.leftEye);
        this.eyesGroup.add(this.rightEye);
        this.headGroup.add(this.eyesGroup);

        const mouthGeo = new THREE.SphereGeometry(0.22, 12, 12);
        const mouthMat = new THREE.MeshBasicMaterial({ color: 0x3d001a });
        this.mouth = new THREE.Mesh(mouthGeo, mouthMat);
        this.mouth.position.set(0, -0.28, 0.68);
        this.mouth.scale.set(1, 0.15, 0.5);
        this.headGroup.add(this.mouth);

        this.rootGroup.add(this.headGroup);
        this.scene.add(this.rootGroup);
    }

    setLookTarget(pos) {
        if (pos) this.targetLookPos.copy(pos);
    }

    setState(newState) {
        this.state = newState;
        const moodText = document.getElementById('pal-mood-text');
        if (moodText) {
            switch (newState) {
                case 'INTERESTED': moodText.innerText = 'PAL: WATCHING'; break;
                case 'DELIGHTED': moodText.innerText = 'PAL: HAPPY!'; break;
                case 'CONFUSED': moodText.innerText = 'PAL: HUH?'; break;
                case 'EATING': moodText.innerText = 'PAL: NOM NOM!'; break;
                default: moodText.innerText = 'PAL: HUNGRY'; break;
            }
        }
    }

    triggerConfused() {
        this.setState('CONFUSED');
        this.squashScale.set(1.2, 0.8, 1.2);
        setTimeout(() => this.setState('IDLE'), 1200);
    }

    triggerDelight(duration = 1.5) {
        this.setState('DELIGHTED');
        this.jumpOffset.y = Params.jumpForce;
        this.squashScale.set(0.8, 1.3, 0.8);
        setTimeout(() => this.setState('IDLE'), duration * 1000);
    }

    async swoopAndEat(targetWorldPos) {
        this.setState('EATING');

        this.jumpOffset.y = 0.5;
        this.squashScale.set(1.2, 0.8, 1.2);
        await new Promise(res => setTimeout(res, 180));
        this.squashScale.set(0.85, 1.25, 0.85);
        await new Promise(res => setTimeout(res, 180));

        this.setState('IDLE');
    }

    getMouthWorldPosition() {
        if (!this.mouth) return this.basePos.clone();
        const worldPos = new THREE.Vector3();
        this.mouth.getWorldPosition(worldPos);
        return worldPos;
    }

    update(dt, time) {
        this.currentLookPos.lerp(this.targetLookPos, dt * 8);

        if (this.headGroup) {
            const localTarget = this.rootGroup.worldToLocal(this.currentLookPos.clone());
            this.headGroup.rotation.y = THREE.MathUtils.clamp(localTarget.x * 0.15, -0.4, 0.4);
            this.headGroup.rotation.x = THREE.MathUtils.clamp(-localTarget.y * 0.12, -0.3, 0.3);
        }

        if (this.leftPupil && this.rightPupil) {
            const pupilX = THREE.MathUtils.clamp((this.currentLookPos.x - this.basePos.x) * 0.05, -0.08, 0.08);
            const pupilY = THREE.MathUtils.clamp((this.currentLookPos.y - this.basePos.y) * 0.05, -0.06, 0.06);
            this.leftPupil.position.set(pupilX, pupilY, 0.18);
            this.rightPupil.position.set(pupilX, pupilY, 0.18);
        }

        if (this.mouth) {
            if (this.state === 'DELIGHTED' || this.state === 'EATING') {
                this.mouth.scale.set(1.4, 1.1, 0.9);
            } else if (this.state === 'CONFUSED') {
                this.mouth.scale.set(0.6, 0.2, 0.4);
            } else if (this.state === 'INTERESTED') {
                this.mouth.scale.set(0.8, 0.5, 0.6);
            } else {
                this.mouth.scale.set(1.0, 0.15, 0.5);
            }
        }

        this.squashScale.lerp(new THREE.Vector3(1, 1, 1), dt * 6);
        this.jumpOffset.y = THREE.MathUtils.lerp(this.jumpOffset.y, 0, dt * 8);

        const breath = Math.sin(time * 3) * 0.03;

        if (!this.isSwooping) {
            this.currentPos.copy(this.basePos);
        }
        this.rootGroup.position.copy(this.currentPos).add(this.jumpOffset);
        this.rootGroup.scale.set(
            this.squashScale.x,
            this.squashScale.y + breath,
            this.squashScale.z
        );
    }
}
