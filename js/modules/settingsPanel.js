// =====================================================
// SETTINGS PANEL - Plugin para game.js
// Painel de configuracoes completo estilo Dragon Ball
// =====================================================

setTimeout(function(){

// ========== DEFAULTS ==========
var DEFAULT_KEYBINDS = {
    moveUp: 'w',
    moveDown: 's',
    moveLeft: 'a',
    moveRight: 'd',
    jump: ' ',
    chargeKi: 'r',
    punchLight: 'mouse0',
    kiBlast: 'mouse2',
    kamehameha: '1',
    teleport: '2',
    dragonRush: '3',
    barrier: '4',
    vanish: 'v',
    superDash: 'e',
    snapBack: 'g',
    meteorSmash: 'f',
    energyBurst: 'h',
    kaiokenRush: 'n',
    block: 'shift'
};

var DEFAULT_P2_KEYBINDS = {
    p2Up: 'i',
    p2Down: 'k',
    p2Left: 'j',
    p2Right: 'l',
    p2Jump: 'o',
    p2Attack1: 'u',
    p2Attack2: 'p',
    p2Sp1: '7',
    p2Sp2: '8',
    p2Sp3: '9',
    p2Sp4: '0'
};

var DEFAULT_AUDIO = {
    master: 80,
    music: 70,
    effects: 80,
    voices: 75
};

var DEFAULT_GRAPHICS = {
    quality: 'high',
    shadowRes: 2048,
    antialiasing: true,
    postProcessing: true
};

var DEFAULT_GAMEPLAY = {
    aiDifficulty: 'normal',
    fightTimer: 90,
    screenShake: true,
    slowMotionKO: true
};

// ========== SETTINGS STATE ==========
var settingsData = {
    keybinds: {},
    p2Keybinds: {},
    audio: {},
    graphics: {},
    gameplay: {}
};

function deepCopy(obj) {
    return JSON.parse(JSON.stringify(obj));
}

function loadSettingsData() {
    try {
        var saved = localStorage.getItem('dbz_settings_panel');
        if (saved) {
            var parsed = JSON.parse(saved);
            settingsData.keybinds = Object.assign(deepCopy(DEFAULT_KEYBINDS), parsed.keybinds || {});
            settingsData.p2Keybinds = Object.assign(deepCopy(DEFAULT_P2_KEYBINDS), parsed.p2Keybinds || {});
            settingsData.audio = Object.assign(deepCopy(DEFAULT_AUDIO), parsed.audio || {});
            settingsData.graphics = Object.assign(deepCopy(DEFAULT_GRAPHICS), parsed.graphics || {});
            settingsData.gameplay = Object.assign(deepCopy(DEFAULT_GAMEPLAY), parsed.gameplay || {});
        } else {
            resetToDefaults();
        }
    } catch (e) {
        resetToDefaults();
    }
}

function resetToDefaults() {
    settingsData.keybinds = deepCopy(DEFAULT_KEYBINDS);
    settingsData.p2Keybinds = deepCopy(DEFAULT_P2_KEYBINDS);
    settingsData.audio = deepCopy(DEFAULT_AUDIO);
    settingsData.graphics = deepCopy(DEFAULT_GRAPHICS);
    settingsData.gameplay = deepCopy(DEFAULT_GAMEPLAY);
}

function saveSettingsData() {
    try {
        localStorage.setItem('dbz_settings_panel', JSON.stringify(settingsData));
    } catch (e) {}
    applyAllSettings();
}

// ========== APPLY SETTINGS ==========
function applyAllSettings() {
    // Sync with game.js gameSettings if available
    if (typeof gameSettings !== 'undefined') {
        var kb = settingsData.keybinds;
        gameSettings.keys.up = kb.moveUp;
        gameSettings.keys.down = kb.moveDown;
        gameSettings.keys.left = kb.moveLeft;
        gameSettings.keys.right = kb.moveRight;
        gameSettings.keys.jump = kb.jump === ' ' ? 'space' : kb.jump;
        gameSettings.keys.chargeKi = kb.chargeKi;
        gameSettings.keys.vanish = kb.vanish;
        gameSettings.keys.superDash = kb.superDash;
        gameSettings.keys.snapBack = kb.snapBack;
        gameSettings.keys.sparking = kb.meteorSmash;
        gameSettings.keys.sp1 = kb.kamehameha;
        gameSettings.keys.sp2 = kb.teleport;
        gameSettings.keys.sp3 = kb.dragonRush;
        gameSettings.keys.sp4 = kb.barrier;
        if (typeof saveSettings === 'function') saveSettings();
    }

    // Apply audio
    var aud = settingsData.audio;
    if (typeof musicaJogo !== 'undefined' && musicaJogo) {
        musicaJogo.volume = (aud.master / 100) * (aud.music / 100);
    }
    if (typeof actx !== 'undefined' && actx && actx.destination) {
        // Master volume via gain node if available
    }

    // Apply graphics
    var gfx = settingsData.graphics;
    if (typeof qualityLevel !== 'undefined') {
        window.qualityLevel = gfx.quality;
    }
    if (typeof renderer !== 'undefined' && renderer) {
        switch (gfx.quality) {
            case 'low':
                renderer.setPixelRatio(0.5);
                renderer.shadowMap.enabled = false;
                break;
            case 'medium':
                renderer.setPixelRatio(0.75);
                renderer.shadowMap.enabled = true;
                renderer.shadowMap.type = typeof THREE !== 'undefined' ? THREE.BasicShadowMap : 0;
                break;
            case 'high':
                renderer.setPixelRatio(1.0);
                renderer.shadowMap.enabled = true;
                if (typeof THREE !== 'undefined') renderer.shadowMap.type = THREE.PCFSoftShadowMap;
                break;
            case 'ultra':
                renderer.setPixelRatio(window.devicePixelRatio || 1);
                renderer.shadowMap.enabled = true;
                if (typeof THREE !== 'undefined') renderer.shadowMap.type = THREE.PCFSoftShadowMap;
                // Activate unreal graphics if available
                if (typeof gameSettings !== 'undefined') gameSettings.graphics.quality = 'unreal';
                if (window.enhanceGraphics) {
                    var ok = window.enhanceGraphics();
                    if (!ok) {
                        setTimeout(function(){ if (window.enhanceGraphics) window.enhanceGraphics(); }, 1000);
                    }
                }
                break;
        }
    }

    if (typeof applyGraphicsSettings === 'function') {
        applyGraphicsSettings();
    }
}

// ========== KEY DISPLAY NAMES ==========
function keyDisplayName(k) {
    if (!k) return '?';
    if (k === ' ') return 'SPACE';
    if (k === 'space') return 'SPACE';
    if (k === 'escape') return 'ESC';
    if (k === 'shift') return 'SHIFT';
    if (k === 'control') return 'CTRL';
    if (k === 'alt') return 'ALT';
    if (k === 'tab') return 'TAB';
    if (k === 'enter') return 'ENTER';
    if (k === 'backspace') return 'BACKSPACE';
    if (k === 'arrowup') return 'SETA CIMA';
    if (k === 'arrowdown') return 'SETA BAIXO';
    if (k === 'arrowleft') return 'SETA ESQ';
    if (k === 'arrowright') return 'SETA DIR';
    if (k === 'mouse0') return 'MOUSE ESQ';
    if (k === 'mouse2') return 'MOUSE DIR';
    if (k === 'mouse1') return 'MOUSE MEIO';
    return k.toUpperCase();
}

// ========== CSS STYLES ==========
var CSS_INJECT = '\
@keyframes settingsPanelOpen { \
    from { opacity: 0; transform: scale(0.9); } \
    to { opacity: 1; transform: scale(1.0); } \
} \
@keyframes settingsTabGlow { \
    0% { text-shadow: 0 0 5px rgba(255,165,0,0.5); } \
    50% { text-shadow: 0 0 15px rgba(255,165,0,0.9), 0 0 25px rgba(255,215,0,0.5); } \
    100% { text-shadow: 0 0 5px rgba(255,165,0,0.5); } \
} \
.sp-overlay { \
    position: fixed; top: 0; left: 0; width: 100%; height: 100%; \
    background: rgba(0,0,0,0.85); \
    backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); \
    z-index: 9999; display: flex; justify-content: center; align-items: center; \
    font-family: "Arial Black", "Impact", sans-serif; \
    animation: settingsPanelOpen 0.35s ease-out; \
} \
.sp-container { \
    width: 90%; max-width: 850px; max-height: 85vh; \
    background: linear-gradient(180deg, rgba(20,15,30,0.98), rgba(10,8,20,0.99)); \
    border: 2px solid rgba(255,165,0,0.6); \
    border-radius: 16px; \
    box-shadow: 0 0 40px rgba(255,140,0,0.3), inset 0 0 60px rgba(0,0,0,0.5); \
    overflow: hidden; display: flex; flex-direction: column; \
} \
.sp-header { \
    display: flex; justify-content: space-between; align-items: center; \
    padding: 16px 24px; \
    background: linear-gradient(90deg, rgba(255,140,0,0.2), rgba(255,215,0,0.1), rgba(255,140,0,0.2)); \
    border-bottom: 2px solid rgba(255,165,0,0.4); \
} \
.sp-title { \
    color: #ffd700; font-size: 1.5em; margin: 0; \
    text-shadow: 0 0 15px rgba(255,165,0,0.7); letter-spacing: 2px; \
} \
.sp-close-btn { \
    background: rgba(255,50,50,0.3); color: #ff6666; border: 1px solid rgba(255,50,50,0.5); \
    padding: 8px 16px; border-radius: 8px; cursor: pointer; \
    font-family: "Arial Black", sans-serif; font-size: 1em; \
    transition: all 0.2s; \
} \
.sp-close-btn:hover { background: rgba(255,50,50,0.6); color: #fff; } \
.sp-tabs { \
    display: flex; gap: 0; \
    background: rgba(0,0,0,0.4); \
    border-bottom: 2px solid rgba(255,165,0,0.3); \
    overflow-x: auto; flex-shrink: 0; \
} \
.sp-tab { \
    padding: 12px 18px; cursor: pointer; \
    color: #888; font-size: 0.8em; font-family: "Arial Black", sans-serif; \
    border: none; background: transparent; \
    transition: all 0.25s; white-space: nowrap; \
    border-bottom: 3px solid transparent; letter-spacing: 1px; \
} \
.sp-tab:hover { color: #ddd; background: rgba(255,165,0,0.08); } \
.sp-tab.active { \
    color: #ffd700; background: rgba(255,165,0,0.12); \
    border-bottom-color: #ff8c00; \
    animation: settingsTabGlow 2s ease-in-out infinite; \
} \
.sp-body { \
    flex: 1; overflow-y: auto; padding: 20px 24px; \
    scrollbar-width: thin; scrollbar-color: #ff8c00 rgba(0,0,0,0.3); \
} \
.sp-body::-webkit-scrollbar { width: 8px; } \
.sp-body::-webkit-scrollbar-track { background: rgba(0,0,0,0.3); } \
.sp-body::-webkit-scrollbar-thumb { background: #ff8c00; border-radius: 4px; } \
.sp-section { display: none; } \
.sp-section.active { display: block; } \
.sp-row { \
    display: flex; justify-content: space-between; align-items: center; \
    padding: 10px 14px; margin-bottom: 6px; \
    background: rgba(255,255,255,0.03); border-radius: 8px; \
    border: 1px solid rgba(255,255,255,0.05); \
    transition: background 0.15s; \
} \
.sp-row:hover { background: rgba(255,165,0,0.06); } \
.sp-row-label { color: #ccc; font-size: 0.85em; } \
.sp-keybind-btn { \
    background: rgba(255,165,0,0.12); color: #ffd700; \
    border: 1px solid rgba(255,165,0,0.4); \
    padding: 6px 16px; border-radius: 6px; cursor: pointer; \
    font-family: "Consolas", "Courier New", monospace; font-size: 0.85em; \
    min-width: 80px; text-align: center; transition: all 0.2s; \
} \
.sp-keybind-btn:hover { background: rgba(255,215,0,0.25); color: #fff; } \
.sp-keybind-btn.listening { \
    background: rgba(255,100,0,0.5); color: #fff; \
    border-color: #ff6600; \
    animation: settingsTabGlow 0.8s ease-in-out infinite; \
} \
.sp-slider-container { display: flex; align-items: center; gap: 12px; } \
.sp-slider { \
    -webkit-appearance: none; appearance: none; \
    width: 180px; height: 6px; border-radius: 3px; \
    background: rgba(255,255,255,0.1); outline: none; cursor: pointer; \
} \
.sp-slider::-webkit-slider-thumb { \
    -webkit-appearance: none; appearance: none; \
    width: 18px; height: 18px; border-radius: 50%; \
    background: linear-gradient(135deg, #ff8c00, #ffd700); \
    border: 2px solid #fff; cursor: pointer; \
    box-shadow: 0 0 8px rgba(255,165,0,0.6); \
} \
.sp-slider::-moz-range-thumb { \
    width: 18px; height: 18px; border-radius: 50%; \
    background: linear-gradient(135deg, #ff8c00, #ffd700); \
    border: 2px solid #fff; cursor: pointer; \
} \
.sp-slider-val { \
    color: #ffd700; font-size: 0.85em; font-family: "Consolas", monospace; \
    min-width: 40px; text-align: right; \
} \
.sp-option-group { display: flex; gap: 6px; flex-wrap: wrap; } \
.sp-option-btn { \
    padding: 6px 14px; border-radius: 6px; cursor: pointer; \
    font-family: "Arial Black", sans-serif; font-size: 0.75em; \
    border: 1px solid rgba(255,255,255,0.15); \
    background: rgba(255,255,255,0.05); color: #888; \
    transition: all 0.2s; letter-spacing: 0.5px; \
} \
.sp-option-btn:hover { background: rgba(255,165,0,0.15); color: #ddd; } \
.sp-option-btn.selected { \
    background: rgba(255,165,0,0.25); color: #ffd700; \
    border-color: rgba(255,165,0,0.6); \
    box-shadow: 0 0 10px rgba(255,140,0,0.2); \
} \
.sp-option-btn.ultra-btn { \
    background: linear-gradient(135deg, #667eea, #764ba2); \
    color: #fff; border: 2px solid #a78bfa; \
    box-shadow: 0 0 15px rgba(118,75,162,0.4); font-weight: bold; \
} \
.sp-option-btn.ultra-btn.selected { \
    box-shadow: 0 0 25px rgba(118,75,162,0.7), 0 0 10px rgba(255,215,0,0.3); \
    border-color: #ffd700; \
} \
.sp-toggle-btn { \
    padding: 6px 20px; border-radius: 6px; cursor: pointer; \
    font-family: "Arial Black", sans-serif; font-size: 0.8em; \
    transition: all 0.2s; min-width: 60px; text-align: center; \
} \
.sp-toggle-on { \
    background: rgba(0,220,0,0.2); color: #4f4; \
    border: 1px solid rgba(0,220,0,0.5); \
} \
.sp-toggle-off { \
    background: rgba(220,0,0,0.2); color: #f66; \
    border: 1px solid rgba(220,0,0,0.5); \
} \
.sp-footer { \
    padding: 14px 24px; \
    background: rgba(0,0,0,0.4); \
    border-top: 1px solid rgba(255,165,0,0.2); \
    display: flex; justify-content: center; gap: 16px; \
} \
.sp-footer-btn { \
    padding: 10px 28px; border-radius: 8px; cursor: pointer; \
    font-family: "Arial Black", sans-serif; font-size: 0.9em; \
    transition: all 0.25s; letter-spacing: 1px; \
} \
.sp-reset-btn { \
    background: rgba(255,50,50,0.15); color: #f88; \
    border: 1px solid rgba(255,50,50,0.4); \
} \
.sp-reset-btn:hover { background: rgba(255,50,50,0.35); color: #fff; } \
.sp-save-btn { \
    background: linear-gradient(135deg, #ff8c00, #ff4500); color: #fff; \
    border: 2px solid #ffd700; \
    box-shadow: 0 0 15px rgba(255,140,0,0.3); \
} \
.sp-save-btn:hover { \
    box-shadow: 0 0 25px rgba(255,140,0,0.6); \
    transform: scale(1.03); \
} \
.sp-section-title { \
    color: #ff8c00; font-size: 0.9em; margin: 0 0 14px 0; \
    padding-bottom: 8px; border-bottom: 1px solid rgba(255,165,0,0.2); \
    letter-spacing: 1px; \
} \
';

// Inject CSS once
var styleEl = document.getElementById('sp-styles');
if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'sp-styles';
    styleEl.textContent = CSS_INJECT;
    document.head.appendChild(styleEl);
}

// ========== BUILD PANEL ==========
function buildSettingsPanel() {
    var overlay = document.createElement('div');
    overlay.className = 'sp-overlay';
    overlay.id = 'settingsPanelOverlay';

    var container = document.createElement('div');
    container.className = 'sp-container';

    // HEADER
    var header = document.createElement('div');
    header.className = 'sp-header';
    var title = document.createElement('h1');
    title.className = 'sp-title';
    title.textContent = 'CONFIGURACOES';
    var closeBtn = document.createElement('button');
    closeBtn.className = 'sp-close-btn';
    closeBtn.textContent = 'X FECHAR';
    closeBtn.onclick = function() { closeSettingsPanel(); };
    header.appendChild(title);
    header.appendChild(closeBtn);
    container.appendChild(header);

    // TABS
    var tabNames = ['CONTROLES', 'AUDIO', 'GRAFICOS', 'GAMEPLAY', 'JOGADOR 2'];
    var tabIds = ['controls', 'audio', 'graphics', 'gameplay', 'player2'];
    var tabBar = document.createElement('div');
    tabBar.className = 'sp-tabs';
    for (var t = 0; t < tabNames.length; t++) {
        var tab = document.createElement('button');
        tab.className = 'sp-tab' + (t === 0 ? ' active' : '');
        tab.textContent = tabNames[t];
        tab.dataset.tab = tabIds[t];
        tab.onclick = function() {
            var allTabs = tabBar.querySelectorAll('.sp-tab');
            for (var i = 0; i < allTabs.length; i++) allTabs[i].classList.remove('active');
            this.classList.add('active');
            var allSections = body.querySelectorAll('.sp-section');
            for (var i = 0; i < allSections.length; i++) allSections[i].classList.remove('active');
            var target = body.querySelector('#sp-section-' + this.dataset.tab);
            if (target) target.classList.add('active');
        };
        tabBar.appendChild(tab);
    }
    container.appendChild(tabBar);

    // BODY
    var body = document.createElement('div');
    body.className = 'sp-body';

    // === CONTROLS SECTION ===
    var controlsSection = document.createElement('div');
    controlsSection.className = 'sp-section active';
    controlsSection.id = 'sp-section-controls';

    var controlsTitle = document.createElement('h2');
    controlsTitle.className = 'sp-section-title';
    controlsTitle.textContent = 'MAPEAMENTO DE CONTROLES';
    controlsSection.appendChild(controlsTitle);

    var controlsList = [
        ['moveUp', 'Mover Cima'],
        ['moveDown', 'Mover Baixo'],
        ['moveLeft', 'Mover Esquerda'],
        ['moveRight', 'Mover Direita'],
        ['jump', 'Pular'],
        ['chargeKi', 'Carregar Ki'],
        ['punchLight', 'Soco Leve'],
        ['kiBlast', 'Ki Blast'],
        ['kamehameha', 'Kamehameha'],
        ['teleport', 'Teletransporte'],
        ['dragonRush', 'Dragon Rush'],
        ['barrier', 'Barreira'],
        ['vanish', 'Vanish'],
        ['superDash', 'Super Dash'],
        ['snapBack', 'Snap Back'],
        ['meteorSmash', 'Meteor Smash'],
        ['energyBurst', 'Energy Burst'],
        ['kaiokenRush', 'Kaioken Rush'],
        ['block', 'Bloquear']
    ];

    for (var c = 0; c < controlsList.length; c++) {
        var row = createKeybindRow(controlsList[c][0], controlsList[c][1], settingsData.keybinds);
        controlsSection.appendChild(row);
    }
    body.appendChild(controlsSection);

    // === AUDIO SECTION ===
    var audioSection = document.createElement('div');
    audioSection.className = 'sp-section';
    audioSection.id = 'sp-section-audio';

    var audioTitle = document.createElement('h2');
    audioTitle.className = 'sp-section-title';
    audioTitle.textContent = 'CONFIGURACOES DE AUDIO';
    audioSection.appendChild(audioTitle);

    var audioSliders = [
        ['master', 'Volume Master'],
        ['music', 'Volume Musica'],
        ['effects', 'Volume Efeitos'],
        ['voices', 'Volume Vozes']
    ];

    for (var a = 0; a < audioSliders.length; a++) {
        var row = createSliderRow(audioSliders[a][0], audioSliders[a][1], settingsData.audio);
        audioSection.appendChild(row);
    }
    body.appendChild(audioSection);

    // === GRAPHICS SECTION ===
    var graphicsSection = document.createElement('div');
    graphicsSection.className = 'sp-section';
    graphicsSection.id = 'sp-section-graphics';

    var gfxTitle = document.createElement('h2');
    gfxTitle.className = 'sp-section-title';
    gfxTitle.textContent = 'CONFIGURACOES DE GRAFICOS';
    graphicsSection.appendChild(gfxTitle);

    // Quality
    var qualRow = document.createElement('div');
    qualRow.className = 'sp-row';
    var qualLabel = document.createElement('span');
    qualLabel.className = 'sp-row-label';
    qualLabel.textContent = 'Qualidade';
    qualRow.appendChild(qualLabel);
    var qualGroup = document.createElement('div');
    qualGroup.className = 'sp-option-group';
    var qualities = [
        ['low', 'LOW'],
        ['medium', 'MEDIUM'],
        ['high', 'HIGH'],
        ['ultra', 'ULTRA']
    ];
    for (var q = 0; q < qualities.length; q++) {
        var qBtn = document.createElement('button');
        var isUltra = qualities[q][0] === 'ultra';
        qBtn.className = 'sp-option-btn' + (isUltra ? ' ultra-btn' : '') + (settingsData.graphics.quality === qualities[q][0] ? ' selected' : '');
        qBtn.textContent = qualities[q][1];
        qBtn.dataset.value = qualities[q][0];
        qBtn.dataset.group = 'quality';
        qBtn.onclick = function() {
            settingsData.graphics.quality = this.dataset.value;
            var siblings = this.parentElement.querySelectorAll('.sp-option-btn');
            for (var i = 0; i < siblings.length; i++) siblings[i].classList.remove('selected');
            this.classList.add('selected');
            saveSettingsData();
        };
        qualGroup.appendChild(qBtn);
    }
    qualRow.appendChild(qualGroup);
    graphicsSection.appendChild(qualRow);

    // Quality description
    var qualDesc = document.createElement('div');
    qualDesc.style.cssText = 'color:#777;font-size:0.7em;padding:4px 14px 10px;line-height:1.5';
    qualDesc.innerHTML = '<b style="color:#f88">LOW:</b> pixelRatio 0.5, sem sombras, sem bloom<br>'
        + '<b style="color:#fa0">MEDIUM:</b> pixelRatio 0.75, sombras basicas, bloom leve<br>'
        + '<b style="color:#4f4">HIGH:</b> pixelRatio 1.0, sombras PCFSoft, bloom normal<br>'
        + '<b style="color:#a78bfa">ULTRA:</b> pixelRatio nativo, sombras PCFSoft 4096, bloom forte, SSAO, color grading, motion blur, aberracao cromatica, film grain';
    graphicsSection.appendChild(qualDesc);

    // Shadow Resolution
    var shadowRow = document.createElement('div');
    shadowRow.className = 'sp-row';
    var shadowLabel = document.createElement('span');
    shadowLabel.className = 'sp-row-label';
    shadowLabel.textContent = 'Resolucao de Sombras';
    shadowRow.appendChild(shadowLabel);
    var shadowGroup = document.createElement('div');
    shadowGroup.className = 'sp-option-group';
    var shadowOpts = [1024, 2048, 4096];
    for (var s = 0; s < shadowOpts.length; s++) {
        var sBtn = document.createElement('button');
        sBtn.className = 'sp-option-btn' + (settingsData.graphics.shadowRes === shadowOpts[s] ? ' selected' : '');
        sBtn.textContent = shadowOpts[s] + '';
        sBtn.dataset.value = shadowOpts[s];
        sBtn.onclick = function() {
            settingsData.graphics.shadowRes = parseInt(this.dataset.value);
            var siblings = this.parentElement.querySelectorAll('.sp-option-btn');
            for (var i = 0; i < siblings.length; i++) siblings[i].classList.remove('selected');
            this.classList.add('selected');
            saveSettingsData();
        };
        shadowGroup.appendChild(sBtn);
    }
    shadowRow.appendChild(shadowGroup);
    graphicsSection.appendChild(shadowRow);

    // Anti-aliasing
    graphicsSection.appendChild(createToggleRow('Anti-aliasing', settingsData.graphics, 'antialiasing'));

    // Post-processing
    graphicsSection.appendChild(createToggleRow('Post-Processing', settingsData.graphics, 'postProcessing'));

    body.appendChild(graphicsSection);

    // === GAMEPLAY SECTION ===
    var gameplaySection = document.createElement('div');
    gameplaySection.className = 'sp-section';
    gameplaySection.id = 'sp-section-gameplay';

    var gpTitle = document.createElement('h2');
    gpTitle.className = 'sp-section-title';
    gpTitle.textContent = 'CONFIGURACOES DE GAMEPLAY';
    gameplaySection.appendChild(gpTitle);

    // AI Difficulty
    var aiRow = document.createElement('div');
    aiRow.className = 'sp-row';
    var aiLabel = document.createElement('span');
    aiLabel.className = 'sp-row-label';
    aiLabel.textContent = 'Dificuldade da IA';
    aiRow.appendChild(aiLabel);
    var aiGroup = document.createElement('div');
    aiGroup.className = 'sp-option-group';
    var aiOpts = [
        ['easy', 'FACIL'],
        ['normal', 'NORMAL'],
        ['hard', 'DIFICIL'],
        ['insane', 'INSANO']
    ];
    for (var ai = 0; ai < aiOpts.length; ai++) {
        var aiBtn = document.createElement('button');
        aiBtn.className = 'sp-option-btn' + (settingsData.gameplay.aiDifficulty === aiOpts[ai][0] ? ' selected' : '');
        aiBtn.textContent = aiOpts[ai][1];
        aiBtn.dataset.value = aiOpts[ai][0];
        aiBtn.onclick = function() {
            settingsData.gameplay.aiDifficulty = this.dataset.value;
            var siblings = this.parentElement.querySelectorAll('.sp-option-btn');
            for (var i = 0; i < siblings.length; i++) siblings[i].classList.remove('selected');
            this.classList.add('selected');
            saveSettingsData();
        };
        aiGroup.appendChild(aiBtn);
    }
    aiRow.appendChild(aiGroup);
    gameplaySection.appendChild(aiRow);

    // Fight Timer
    var timerRow = document.createElement('div');
    timerRow.className = 'sp-row';
    var timerLabel = document.createElement('span');
    timerLabel.className = 'sp-row-label';
    timerLabel.textContent = 'Timer de Luta';
    timerRow.appendChild(timerLabel);
    var timerGroup = document.createElement('div');
    timerGroup.className = 'sp-option-group';
    var timerOpts = [
        [60, '60s'],
        [90, '90s'],
        [120, '120s'],
        [0, 'INFINITO']
    ];
    for (var ti = 0; ti < timerOpts.length; ti++) {
        var tiBtn = document.createElement('button');
        tiBtn.className = 'sp-option-btn' + (settingsData.gameplay.fightTimer === timerOpts[ti][0] ? ' selected' : '');
        tiBtn.textContent = timerOpts[ti][1];
        tiBtn.dataset.value = timerOpts[ti][0];
        tiBtn.onclick = function() {
            settingsData.gameplay.fightTimer = parseInt(this.dataset.value);
            var siblings = this.parentElement.querySelectorAll('.sp-option-btn');
            for (var i = 0; i < siblings.length; i++) siblings[i].classList.remove('selected');
            this.classList.add('selected');
            saveSettingsData();
        };
        timerGroup.appendChild(tiBtn);
    }
    timerRow.appendChild(timerGroup);
    gameplaySection.appendChild(timerRow);

    // Screen Shake
    gameplaySection.appendChild(createToggleRow('Screen Shake', settingsData.gameplay, 'screenShake'));

    // Slow Motion KO
    gameplaySection.appendChild(createToggleRow('Slow Motion KO', settingsData.gameplay, 'slowMotionKO'));

    body.appendChild(gameplaySection);

    // === PLAYER 2 SECTION ===
    var p2Section = document.createElement('div');
    p2Section.className = 'sp-section';
    p2Section.id = 'sp-section-player2';

    var p2Title = document.createElement('h2');
    p2Title.className = 'sp-section-title';
    p2Title.textContent = 'CONTROLES DO JOGADOR 2 (LOCAL)';
    p2Section.appendChild(p2Title);

    var p2List = [
        ['p2Up', 'Mover Cima'],
        ['p2Down', 'Mover Baixo'],
        ['p2Left', 'Mover Esquerda'],
        ['p2Right', 'Mover Direita'],
        ['p2Jump', 'Pular'],
        ['p2Attack1', 'Atacar 1'],
        ['p2Attack2', 'Atacar 2'],
        ['p2Sp1', 'Especial 1'],
        ['p2Sp2', 'Especial 2'],
        ['p2Sp3', 'Especial 3'],
        ['p2Sp4', 'Especial 4']
    ];

    for (var p = 0; p < p2List.length; p++) {
        var row = createKeybindRow(p2List[p][0], p2List[p][1], settingsData.p2Keybinds);
        p2Section.appendChild(row);
    }
    body.appendChild(p2Section);

    container.appendChild(body);

    // FOOTER
    var footer = document.createElement('div');
    footer.className = 'sp-footer';

    var resetBtn = document.createElement('button');
    resetBtn.className = 'sp-footer-btn sp-reset-btn';
    resetBtn.textContent = 'RESTAURAR PADRAO';
    resetBtn.onclick = function() {
        resetToDefaults();
        saveSettingsData();
        closeSettingsPanel();
        showSettings();
    };

    var saveBtn = document.createElement('button');
    saveBtn.className = 'sp-footer-btn sp-save-btn';
    saveBtn.textContent = 'SALVAR & FECHAR';
    saveBtn.onclick = function() {
        saveSettingsData();
        closeSettingsPanel();
    };

    footer.appendChild(resetBtn);
    footer.appendChild(saveBtn);
    container.appendChild(footer);

    overlay.appendChild(container);

    // Click outside to close
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) closeSettingsPanel();
    });

    // ESC to close
    overlay._escHandler = function(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeSettingsPanel();
        }
    };
    document.addEventListener('keydown', overlay._escHandler, true);

    return overlay;
}

// ========== HELPER: Create Keybind Row ==========
function createKeybindRow(keyId, label, dataObj) {
    var row = document.createElement('div');
    row.className = 'sp-row';

    var lbl = document.createElement('span');
    lbl.className = 'sp-row-label';
    lbl.textContent = label;
    row.appendChild(lbl);

    var btn = document.createElement('button');
    btn.className = 'sp-keybind-btn';
    btn.textContent = keyDisplayName(dataObj[keyId]);
    btn.dataset.keyid = keyId;

    var isMouse = (dataObj[keyId] === 'mouse0' || dataObj[keyId] === 'mouse2' || dataObj[keyId] === 'mouse1');

    btn.onclick = function() {
        var self = this;
        if (self.classList.contains('listening')) return;
        self.classList.add('listening');
        self.textContent = '... PRESSIONE UMA TECLA ...';

        var keyHandler = function(ev) {
            ev.preventDefault();
            ev.stopPropagation();
            var newKey = ev.key.toLowerCase();
            if (newKey === ' ') newKey = ' ';
            dataObj[self.dataset.keyid] = newKey;
            self.textContent = keyDisplayName(newKey);
            self.classList.remove('listening');
            document.removeEventListener('keydown', keyHandler, true);
            document.removeEventListener('mousedown', mouseHandler, true);
            saveSettingsData();
        };

        var mouseHandler = function(ev) {
            ev.preventDefault();
            ev.stopPropagation();
            var mouseKey = 'mouse' + ev.button;
            dataObj[self.dataset.keyid] = mouseKey;
            self.textContent = keyDisplayName(mouseKey);
            self.classList.remove('listening');
            document.removeEventListener('keydown', keyHandler, true);
            document.removeEventListener('mousedown', mouseHandler, true);
            saveSettingsData();
        };

        document.addEventListener('keydown', keyHandler, true);
        document.addEventListener('mousedown', mouseHandler, true);

        // Auto-cancel after 5 seconds
        setTimeout(function() {
            if (self.classList.contains('listening')) {
                self.classList.remove('listening');
                self.textContent = keyDisplayName(dataObj[self.dataset.keyid]);
                document.removeEventListener('keydown', keyHandler, true);
                document.removeEventListener('mousedown', mouseHandler, true);
            }
        }, 5000);
    };

    row.appendChild(btn);
    return row;
}

// ========== HELPER: Create Slider Row ==========
function createSliderRow(key, label, dataObj) {
    var row = document.createElement('div');
    row.className = 'sp-row';

    var lbl = document.createElement('span');
    lbl.className = 'sp-row-label';
    lbl.textContent = label;
    row.appendChild(lbl);

    var sliderContainer = document.createElement('div');
    sliderContainer.className = 'sp-slider-container';

    var slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'sp-slider';
    slider.min = '0';
    slider.max = '100';
    slider.value = dataObj[key] || 80;

    var valDisplay = document.createElement('span');
    valDisplay.className = 'sp-slider-val';
    valDisplay.textContent = slider.value + '%';

    slider.oninput = function() {
        valDisplay.textContent = this.value + '%';
        dataObj[key] = parseInt(this.value);
        saveSettingsData();
    };

    sliderContainer.appendChild(slider);
    sliderContainer.appendChild(valDisplay);
    row.appendChild(sliderContainer);
    return row;
}

// ========== HELPER: Create Toggle Row ==========
function createToggleRow(label, dataObj, key) {
    var row = document.createElement('div');
    row.className = 'sp-row';

    var lbl = document.createElement('span');
    lbl.className = 'sp-row-label';
    lbl.textContent = label;
    row.appendChild(lbl);

    var btn = document.createElement('button');
    var isOn = dataObj[key];
    btn.className = 'sp-toggle-btn ' + (isOn ? 'sp-toggle-on' : 'sp-toggle-off');
    btn.textContent = isOn ? 'ON' : 'OFF';

    btn.onclick = function() {
        dataObj[key] = !dataObj[key];
        var on = dataObj[key];
        this.className = 'sp-toggle-btn ' + (on ? 'sp-toggle-on' : 'sp-toggle-off');
        this.textContent = on ? 'ON' : 'OFF';
        saveSettingsData();
    };

    row.appendChild(btn);
    return row;
}

// ========== SHOW / CLOSE ==========
function closeSettingsPanel() {
    var overlay = document.getElementById('settingsPanelOverlay');
    if (overlay) {
        if (overlay._escHandler) {
            document.removeEventListener('keydown', overlay._escHandler, true);
        }
        overlay.style.animation = 'none';
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.2s';
        setTimeout(function() {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        }, 200);
    }
}

// Override or create showSettings
window.showSettings = function() {
    // Remove existing panel if any
    var existing = document.getElementById('settingsPanelOverlay');
    if (existing) {
        closeSettingsPanel();
        return;
    }

    // Also remove old-style settings panel from game.js
    var oldPanel = document.getElementById('settingsPanel');
    if (oldPanel) oldPanel.remove();

    loadSettingsData();
    var panel = buildSettingsPanel();
    document.body.appendChild(panel);
};

// Make settings data globally accessible
window.settingsData = settingsData;
window.loadSettingsData = loadSettingsData;
window.saveSettingsData = saveSettingsData;

// Load settings on init
loadSettingsData();
applyAllSettings();

console.log('[SETTINGS PANEL] Plugin carregado com sucesso!');

}, 500);
