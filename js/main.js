window.addEventListener('load', () => {
    const container = document.getElementById('canvas-container');

    const renderSystem = new RenderSystem(container);
    const companion = new CompanionController(renderSystem.scene);
    const fxSystem = new FXSystem(renderSystem.scene, container);
    const gridEngine = new GridEngine(renderSystem.scene, companion, fxSystem, renderSystem);
    const inputHandler = new InputHandler(renderSystem, gridEngine, companion);

    setUIGlobals(companion, gridEngine);

    setupUIEvents();
    renderLevelButtons();
    renderDuolingoMap();
    updateSelectedLevelInfo();

    let lastTime = performance.now();
    function animate(now) {
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        const timeSec = now / 1000;

        companion.update(dt, timeSec);
        fxSystem.update(dt);
        gridEngine.update(dt);
        renderSystem.update(timeSec);

        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
});
