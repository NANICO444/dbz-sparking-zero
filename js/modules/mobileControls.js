/*
 * mobileControls.js - Plugin de controles mobile e gamepad para DBZ Game
 * Carrega DEPOIS de game.js - usa variaveis globais: keys, gameStarted, gameOver,
 * p1, p2, useTeleport, useDragonRush, useBarrier, useKamehameha
 */

setTimeout(function() {

    // ========== 1. DETECCAO DE DISPOSITIVO ==========
    var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || ('ontouchstart' in window && window.innerWidth < 1024);

    // Container principal dos controles mobile
    var mobileOverlay = document.createElement('div');
    mobileOverlay.id = 'mobile-controls-overlay';
    mobileOverlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;display:none;user-select:none;-webkit-user-select:none;touch-action:none;';
    document.body.appendChild(mobileOverlay);

    // ========== 9. ESCONDER CONTROLES QUANDO NAO E MOBILE ==========
    if (!isMobile) {
        mobileOverlay.style.display = 'none';
    } else {
        mobileOverlay.style.display = 'block';
    }

    // ========== VARIAVEIS DE CONTROLE ==========
    var joystickTouchId = null;
    var joystickActive = false;
    var actionTouches = {};
    var specialCooldowns = { kame: 0, tele: 0, rush: 0, barr: 0 };

    // ========== 2. JOYSTICK VIRTUAL ==========
    var joystickContainer = document.createElement('div');
    joystickContainer.id = 'mobile-joystick';
    joystickContainer.style.cssText = 'position:fixed;bottom:40px;left:30px;width:120px;height:120px;pointer-events:auto;touch-action:none;';

    var joystickBase = document.createElement('div');
    joystickBase.style.cssText = 'position:absolute;width:120px;height:120px;border-radius:50%;background:rgba(0,0,0,0.35);border:3px solid rgba(255,215,0,0.7);box-shadow:0 0 15px rgba(255,215,0,0.3);';

    var joystickKnob = document.createElement('div');
    joystickKnob.style.cssText = 'position:absolute;width:50px;height:50px;border-radius:50%;background:rgba(255,215,0,0.45);border:2px solid rgba(255,215,0,0.8);top:35px;left:35px;transition:none;box-shadow:0 0 10px rgba(255,215,0,0.4);';

    var joystickArrow = document.createElement('div');
    joystickArrow.style.cssText = 'position:absolute;width:100%;height:100%;top:0;left:0;pointer-events:none;display:flex;align-items:center;justify-content:center;font-size:20px;color:rgba(255,215,0,0.8);text-shadow:0 0 8px rgba(255,215,0,0.6);opacity:0;transition:opacity 0.1s;';
    joystickArrow.textContent = '';

    joystickBase.appendChild(joystickKnob);
    joystickBase.appendChild(joystickArrow);
    joystickContainer.appendChild(joystickBase);
    mobileOverlay.appendChild(joystickContainer);

    var joystickCenterX = 60;
    var joystickCenterY = 60;
    var joystickMaxDist = 45;
    var deadZone = 0.15;

    function resetJoystick() {
        joystickKnob.style.top = '35px';
        joystickKnob.style.left = '35px';
        joystickKnob.style.boxShadow = '0 0 10px rgba(255,215,0,0.4)';
        joystickArrow.style.opacity = '0';
        keys.w = false;
        keys.a = false;
        keys.s = false;
        keys.d = false;
        joystickActive = false;
        joystickTouchId = null;
    }

    function updateJoystick(touchX, touchY) {
        var rect = joystickContainer.getBoundingClientRect();
        var dx = touchX - (rect.left + joystickCenterX);
        var dy = touchY - (rect.top + joystickCenterY);
        var dist = Math.sqrt(dx * dx + dy * dy);
        var normDist = Math.min(dist / joystickMaxDist, 1);
        var angle = Math.atan2(dy, dx);

        // Aplicar zona morta
        if (normDist < deadZone) {
            resetJoystickVisual();
            keys.w = false;
            keys.a = false;
            keys.s = false;
            keys.d = false;
            return;
        }

        // Limitar posicao do knob
        var clampDist = Math.min(dist, joystickMaxDist);
        var knobX = 35 + (Math.cos(angle) * clampDist);
        var knobY = 35 + (Math.sin(angle) * clampDist);
        joystickKnob.style.left = knobX + 'px';
        joystickKnob.style.top = knobY + 'px';
        joystickKnob.style.boxShadow = '0 0 20px rgba(255,215,0,0.8)';

        // Mapear angulo para direcoes
        var deg = angle * (180 / Math.PI);
        keys.a = false;
        keys.d = false;
        keys.w = false;
        keys.s = false;

        // Horizontal
        if (deg > -135 && deg < -45) { keys.w = true; }
        if (deg > 45 && deg < 135) { keys.s = true; }
        if (deg >= -45 && deg <= 45) { keys.d = true; }
        if (deg >= 135 || deg <= -135) { keys.a = true; }

        // Mostrar seta direcional
        var arrows = { w: '\u2191', s: '\u2193', a: '\u2190', d: '\u2192' };
        var arrowText = '';
        if (keys.w) arrowText += arrows.w;
        if (keys.s) arrowText += arrows.s;
        if (keys.a) arrowText += arrows.a;
        if (keys.d) arrowText += arrows.d;
        joystickArrow.textContent = arrowText;
        joystickArrow.style.opacity = '1';
    }

    function resetJoystickVisual() {
        joystickKnob.style.top = '35px';
        joystickKnob.style.left = '35px';
        joystickKnob.style.boxShadow = '0 0 10px rgba(255,215,0,0.4)';
        joystickArrow.style.opacity = '0';
    }

    joystickContainer.addEventListener('touchstart', function(e) {
        e.preventDefault();
        for (var i = 0; i < e.changedTouches.length; i++) {
            if (joystickTouchId === null) {
                joystickTouchId = e.changedTouches[i].identifier;
                joystickActive = true;
                updateJoystick(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
            }
        }
    }, { passive: false });

    joystickContainer.addEventListener('touchmove', function(e) {
        e.preventDefault();
        for (var i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === joystickTouchId) {
                updateJoystick(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
            }
        }
    }, { passive: false });

    joystickContainer.addEventListener('touchend', function(e) {
        for (var i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === joystickTouchId) {
                resetJoystick();
            }
        }
    });

    joystickContainer.addEventListener('touchcancel', function(e) {
        for (var i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === joystickTouchId) {
                resetJoystick();
            }
        }
    });

    // ========== 3. BOTOES DE ACAO (diamante) ==========
    var actionContainer = document.createElement('div');
    actionContainer.id = 'mobile-actions';
    actionContainer.style.cssText = 'position:fixed;bottom:40px;right:30px;width:160px;height:160px;pointer-events:auto;touch-action:none;';

    var actionButtons = [
        { id: 'btn-jump', label: 'A', color: '#4488ff', x: 52, y: 105, action: 'jump', desc: 'PULAR' },
        { id: 'btn-ki', label: 'B', color: '#ffcc00', x: 105, y: 52, action: 'ki', desc: 'KI' },
        { id: 'btn-punch', label: 'X', color: '#ff4444', x: 0, y: 52, action: 'punch', desc: 'SOCO' },
        { id: 'btn-block', label: 'Y', color: '#44cc44', x: 52, y: 0, action: 'block', desc: 'BLOQUEAR' }
    ];

    actionButtons.forEach(function(btnDef) {
        var btn = document.createElement('div');
        btn.id = btnDef.id;
        btn.dataset.action = btnDef.action;
        btn.style.cssText = 'position:absolute;width:55px;height:55px;border-radius:50%;' +
            'background:rgba(' + hexToRgb(btnDef.color) + ',0.3);' +
            'border:2px solid ' + btnDef.color + ';' +
            'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
            'color:white;font-size:14px;font-weight:bold;text-shadow:0 0 5px rgba(0,0,0,0.8);' +
            'left:' + btnDef.x + 'px;top:' + btnDef.y + 'px;' +
            'pointer-events:auto;touch-action:none;user-select:none;' +
            'box-shadow:0 0 8px rgba(' + hexToRgb(btnDef.color) + ',0.4);' +
            'transition:background 0.1s,box-shadow 0.1s;';

        var labelSpan = document.createElement('span');
        labelSpan.style.cssText = 'font-size:16px;line-height:1;';
        labelSpan.textContent = btnDef.label;

        var descSpan = document.createElement('span');
        descSpan.style.cssText = 'font-size:8px;line-height:1;margin-top:2px;opacity:0.7;';
        descSpan.textContent = btnDef.desc;

        btn.appendChild(labelSpan);
        btn.appendChild(descSpan);
        actionContainer.appendChild(btn);

        // Touch events para cada botao de acao
        btn.addEventListener('touchstart', function(e) {
            e.preventDefault();
            btn.style.background = 'rgba(' + hexToRgb(btnDef.color) + ',0.7)';
            btn.style.boxShadow = '0 0 20px rgba(' + hexToRgb(btnDef.color) + ',0.8)';
            handleActionPress(btnDef.action, true);
            vibrateLight();
        }, { passive: false });

        btn.addEventListener('touchend', function(e) {
            e.preventDefault();
            btn.style.background = 'rgba(' + hexToRgb(btnDef.color) + ',0.3)';
            btn.style.boxShadow = '0 0 8px rgba(' + hexToRgb(btnDef.color) + ',0.4)';
            handleActionPress(btnDef.action, false);
        }, { passive: false });

        btn.addEventListener('touchcancel', function(e) {
            btn.style.background = 'rgba(' + hexToRgb(btnDef.color) + ',0.3)';
            btn.style.boxShadow = '0 0 8px rgba(' + hexToRgb(btnDef.color) + ',0.4)';
            handleActionPress(btnDef.action, false);
        });
    });

    mobileOverlay.appendChild(actionContainer);

    function handleActionPress(action, pressed) {
        switch (action) {
            case 'jump':
                keys.space = pressed;
                break;
            case 'ki':
                // Simular right click (ki blast)
                if (pressed) {
                    var evt = new MouseEvent('mousedown', { button: 2, bubbles: true });
                    document.dispatchEvent(evt);
                } else {
                    var evt2 = new MouseEvent('mouseup', { button: 2, bubbles: true });
                    document.dispatchEvent(evt2);
                }
                break;
            case 'punch':
                // Simular left click (soco)
                if (pressed) {
                    var evt3 = new MouseEvent('mousedown', { button: 0, bubbles: true });
                    document.dispatchEvent(evt3);
                } else {
                    var evt4 = new MouseEvent('mouseup', { button: 0, bubbles: true });
                    document.dispatchEvent(evt4);
                }
                break;
            case 'block':
                keys.shift = pressed;
                break;
        }
    }

    // ========== 4. BOTOES DE ESPECIAIS ==========
    var specialContainer = document.createElement('div');
    specialContainer.id = 'mobile-specials';
    specialContainer.style.cssText = 'position:fixed;top:80px;right:10px;display:flex;flex-direction:column;gap:8px;pointer-events:auto;touch-action:none;';

    var specialButtons = [
        { id: 'sp-kame', label: 'KAME', color: '#4488ff', key: 'kame' },
        { id: 'sp-tele', label: 'TELE', color: '#aa44ff', key: 'tele' },
        { id: 'sp-rush', label: 'RUSH', color: '#ff8800', key: 'rush' },
        { id: 'sp-barr', label: 'BARR', color: '#44cc44', key: 'barr' }
    ];

    specialButtons.forEach(function(spDef) {
        var spBtn = document.createElement('div');
        spBtn.id = spDef.id;
        spBtn.dataset.special = spDef.key;
        spBtn.style.cssText = 'position:relative;width:50px;height:40px;border-radius:8px;' +
            'background:rgba(' + hexToRgb(spDef.color) + ',0.3);' +
            'border:2px solid ' + spDef.color + ';' +
            'display:flex;align-items:center;justify-content:center;' +
            'color:white;font-size:10px;font-weight:bold;text-shadow:0 0 5px rgba(0,0,0,0.8);' +
            'pointer-events:auto;touch-action:none;user-select:none;overflow:hidden;' +
            'box-shadow:0 0 6px rgba(' + hexToRgb(spDef.color) + ',0.3);';

        var spLabel = document.createElement('span');
        spLabel.style.cssText = 'position:relative;z-index:2;';
        spLabel.textContent = spDef.label;

        // Overlay de cooldown
        var cooldownOverlay = document.createElement('div');
        cooldownOverlay.className = 'cooldown-overlay';
        cooldownOverlay.dataset.key = spDef.key;
        cooldownOverlay.style.cssText = 'position:absolute;bottom:0;left:0;width:100%;height:0%;' +
            'background:rgba(0,0,0,0.6);pointer-events:none;z-index:1;transition:height 0.1s linear;';

        spBtn.appendChild(cooldownOverlay);
        spBtn.appendChild(spLabel);
        specialContainer.appendChild(spBtn);

        spBtn.addEventListener('touchstart', function(e) {
            e.preventDefault();
            spBtn.style.background = 'rgba(' + hexToRgb(spDef.color) + ',0.7)';
            spBtn.style.boxShadow = '0 0 15px rgba(' + hexToRgb(spDef.color) + ',0.8)';
            handleSpecialPress(spDef.key);
            vibrateStrong();
        }, { passive: false });

        spBtn.addEventListener('touchend', function(e) {
            e.preventDefault();
            spBtn.style.background = 'rgba(' + hexToRgb(spDef.color) + ',0.3)';
            spBtn.style.boxShadow = '0 0 6px rgba(' + hexToRgb(spDef.color) + ',0.3)';
        }, { passive: false });

        spBtn.addEventListener('touchcancel', function(e) {
            spBtn.style.background = 'rgba(' + hexToRgb(spDef.color) + ',0.3)';
            spBtn.style.boxShadow = '0 0 6px rgba(' + hexToRgb(spDef.color) + ',0.3)';
        });
    });

    mobileOverlay.appendChild(specialContainer);

    function handleSpecialPress(key) {
        if (specialCooldowns[key] > 0) return;
        try {
            switch (key) {
                case 'kame':
                    if (typeof useKamehameha === 'function') useKamehameha();
                    break;
                case 'tele':
                    if (typeof useTeleport === 'function') useTeleport();
                    break;
                case 'rush':
                    if (typeof useDragonRush === 'function') useDragonRush();
                    break;
                case 'barr':
                    if (typeof useBarrier === 'function') useBarrier();
                    break;
            }
        } catch (e) {
            console.warn('[MobileControls] Erro ao usar especial ' + key + ':', e);
        }
        // Cooldown visual (3 segundos)
        startCooldown(key, 3000);
    }

    function startCooldown(key, duration) {
        specialCooldowns[key] = duration;
        var overlay = document.querySelector('.cooldown-overlay[data-key="' + key + '"]');
        if (!overlay) return;
        overlay.style.height = '100%';
        var startTime = Date.now();
        var interval = setInterval(function() {
            var elapsed = Date.now() - startTime;
            var remaining = Math.max(0, duration - elapsed);
            specialCooldowns[key] = remaining;
            var pct = (remaining / duration) * 100;
            overlay.style.height = pct + '%';
            if (remaining <= 0) {
                clearInterval(interval);
                overlay.style.height = '0%';
            }
        }, 50);
    }

    // ========== 5. BOTAO DE CARGA DE KI ==========
    var kiChargeBtn = document.createElement('div');
    kiChargeBtn.id = 'mobile-ki-charge';
    kiChargeBtn.style.cssText = 'position:fixed;bottom:50px;left:50%;transform:translateX(-50%);' +
        'width:65px;height:65px;border-radius:50%;' +
        'background:rgba(255,165,0,0.3);border:3px solid rgba(255,165,0,0.7);' +
        'display:flex;align-items:center;justify-content:center;' +
        'color:white;font-size:10px;font-weight:bold;text-shadow:0 0 5px rgba(0,0,0,0.8);' +
        'pointer-events:auto;touch-action:none;user-select:none;' +
        'box-shadow:0 0 10px rgba(255,165,0,0.3);transition:background 0.1s,box-shadow 0.1s;';
    kiChargeBtn.textContent = 'KI';

    var kiChargeGlow = document.createElement('div');
    kiChargeGlow.style.cssText = 'position:absolute;width:100%;height:100%;border-radius:50%;' +
        'background:transparent;pointer-events:none;transition:box-shadow 0.2s;';
    kiChargeBtn.appendChild(kiChargeGlow);

    var kiLabel = document.createElement('span');
    kiLabel.style.cssText = 'position:relative;z-index:2;font-size:12px;';
    kiLabel.textContent = 'CARGA';
    kiChargeBtn.textContent = '';
    kiChargeBtn.appendChild(kiChargeGlow);
    kiChargeBtn.appendChild(kiLabel);

    mobileOverlay.appendChild(kiChargeBtn);

    var kiCharging = false;

    kiChargeBtn.addEventListener('touchstart', function(e) {
        e.preventDefault();
        kiCharging = true;
        keys.r = true;
        kiChargeBtn.style.background = 'rgba(255,165,0,0.7)';
        kiChargeBtn.style.boxShadow = '0 0 25px rgba(255,165,0,0.8)';
        kiChargeGlow.style.boxShadow = '0 0 30px 10px rgba(255,215,0,0.5)';
    }, { passive: false });

    kiChargeBtn.addEventListener('touchend', function(e) {
        e.preventDefault();
        kiCharging = false;
        keys.r = false;
        kiChargeBtn.style.background = 'rgba(255,165,0,0.3)';
        kiChargeBtn.style.boxShadow = '0 0 10px rgba(255,165,0,0.3)';
        kiChargeGlow.style.boxShadow = 'none';
    }, { passive: false });

    kiChargeBtn.addEventListener('touchcancel', function(e) {
        kiCharging = false;
        keys.r = false;
        kiChargeBtn.style.background = 'rgba(255,165,0,0.3)';
        kiChargeBtn.style.boxShadow = '0 0 10px rgba(255,165,0,0.3)';
        kiChargeGlow.style.boxShadow = 'none';
    });

    // ========== 6. GAMEPAD API ==========
    var gamepadConnected = false;

    window.addEventListener('gamepadconnected', function(e) {
        console.log('[MobileControls] Gamepad conectado: ' + e.gamepad.id);
        gamepadConnected = true;
    });

    window.addEventListener('gamepaddisconnected', function(e) {
        console.log('[MobileControls] Gamepad desconectado');
        gamepadConnected = false;
    });

    function pollGamepad() {
        var gp = navigator.getGamepads ? navigator.getGamepads()[0] : null;
        if (!gp) return;

        // Analogico esquerdo
        keys.a = gp.axes[0] < -0.3;
        keys.d = gp.axes[0] > 0.3;
        keys.w = gp.axes[1] < -0.3;
        keys.s = gp.axes[1] > 0.3;

        // D-pad (botoes 12-15)
        if (gp.buttons[12]) keys.w = keys.w || gp.buttons[12].pressed;
        if (gp.buttons[13]) keys.s = keys.s || gp.buttons[13].pressed;
        if (gp.buttons[14]) keys.a = keys.a || gp.buttons[14].pressed;
        if (gp.buttons[15]) keys.d = keys.d || gp.buttons[15].pressed;

        // Botoes (layout Xbox)
        if (gp.buttons[0]) keys.space = gp.buttons[0].pressed;   // A = pular
        if (gp.buttons[2] && gp.buttons[2].pressed) {             // X = soco
            var evt = new MouseEvent('mousedown', { button: 0, bubbles: true });
            document.dispatchEvent(evt);
        }
        if (gp.buttons[1] && gp.buttons[1].pressed) {             // B = ki blast
            var evt2 = new MouseEvent('mousedown', { button: 2, bubbles: true });
            document.dispatchEvent(evt2);
        }
        if (gp.buttons[3]) keys.shift = gp.buttons[3].pressed;   // Y = bloquear
        if (gp.buttons[5]) keys.r = gp.buttons[5].pressed;       // RB = carregar ki

        // LB = kamehameha
        if (gp.buttons[4] && gp.buttons[4].pressed) {
            handleSpecialPress('kame');
        }
        // LT = teleporte
        if (gp.buttons[6] && gp.buttons[6].pressed) {
            handleSpecialPress('tele');
        }
        // RT = dragon rush
        if (gp.buttons[7] && gp.buttons[7].pressed) {
            handleSpecialPress('rush');
        }
        // Select/Back = barrier
        if (gp.buttons[8] && gp.buttons[8].pressed) {
            handleSpecialPress('barr');
        }
        // Start = pause (despacha tecla Escape)
        if (gp.buttons[9] && gp.buttons[9].pressed) {
            var escEvt = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true });
            document.dispatchEvent(escEvt);
        }
    }

    // Monkey-patch no requestAnimationFrame para injetar pollGamepad
    var _origRAF = window.requestAnimationFrame;
    var gamepadPolling = false;

    function startGamepadPolling() {
        if (gamepadPolling) return;
        gamepadPolling = true;
        function gamepadLoop() {
            pollGamepad();
            _origRAF.call(window, gamepadLoop);
        }
        _origRAF.call(window, gamepadLoop);
    }
    startGamepadPolling();

    // ========== 7. VIBRATION API ==========
    function vibrateLight() {
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }

    function vibrateStrong() {
        if (navigator.vibrate) {
            navigator.vibrate([100, 30, 200]);
        }
    }

    function vibrateKO() {
        if (navigator.vibrate) {
            navigator.vibrate([200, 50, 200, 50, 400]);
        }
    }

    // Expor vibracoes globalmente para game.js usar se quiser
    window.mobileVibrate = {
        light: vibrateLight,
        strong: vibrateStrong,
        ko: vibrateKO
    };

    // Monitorar KO para vibrar
    var _lastGameOver = false;
    setInterval(function() {
        if (typeof gameOver !== 'undefined' && gameOver && !_lastGameOver) {
            vibrateKO();
        }
        _lastGameOver = (typeof gameOver !== 'undefined') ? gameOver : false;
    }, 200);

    // ========== 8. FULLSCREEN + ORIENTATION ==========
    var fullscreenBtn = document.createElement('div');
    fullscreenBtn.id = 'mobile-fullscreen-btn';
    fullscreenBtn.style.cssText = 'position:fixed;top:10px;left:10px;width:36px;height:36px;' +
        'border-radius:6px;background:rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.3);' +
        'display:flex;align-items:center;justify-content:center;' +
        'color:white;font-size:18px;pointer-events:auto;touch-action:none;user-select:none;' +
        'z-index:10000;cursor:pointer;';
    fullscreenBtn.innerHTML = '&#x26F6;';
    mobileOverlay.appendChild(fullscreenBtn);

    function requestFullscreen() {
        var elem = document.documentElement;
        if (elem.requestFullscreen) {
            elem.requestFullscreen().catch(function() {});
        } else if (elem.webkitRequestFullscreen) {
            elem.webkitRequestFullscreen();
        } else if (elem.mozRequestFullScreen) {
            elem.mozRequestFullScreen();
        } else if (elem.msRequestFullscreen) {
            elem.msRequestFullscreen();
        }
    }

    function lockLandscape() {
        if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(function() {});
        }
    }

    fullscreenBtn.addEventListener('touchstart', function(e) {
        e.preventDefault();
        requestFullscreen();
        lockLandscape();
    }, { passive: false });

    fullscreenBtn.addEventListener('click', function() {
        requestFullscreen();
        lockLandscape();
    });

    // Auto fullscreen quando jogo comeca em mobile
    var _lastGameStarted = false;
    setInterval(function() {
        if (typeof gameStarted !== 'undefined' && gameStarted && !_lastGameStarted && isMobile) {
            requestFullscreen();
            lockLandscape();
        }
        _lastGameStarted = (typeof gameStarted !== 'undefined') ? gameStarted : false;
    }, 500);

    // ========== 10. ADAPTACAO DE UI PARA MOBILE ==========
    if (isMobile) {
        var mobileStyle = document.createElement('style');
        mobileStyle.textContent = '' +
            '/* Adaptar HUD para mobile */' +
            '.hud, #hud, [class*="hud"] { transform: scale(0.75); transform-origin: top center; }' +
            '.radar-chart, #radar-chart, [class*="radar"], canvas.radar { display: none !important; }' +
            '.player-name, .char-name, [class*="name"] { font-size: 10px !important; }' +
            '#mobile-controls-overlay { display: block !important; }' +
            '/* Prevenir scroll/zoom no mobile */' +
            'body { overflow: hidden; position: fixed; width: 100%; height: 100%; touch-action: none; }' +
            'html { overflow: hidden; touch-action: none; }';
        document.head.appendChild(mobileStyle);
    }

    // ========== UTILIDADES ==========
    function hexToRgb(hex) {
        hex = hex.replace('#', '');
        var r = parseInt(hex.substring(0, 2), 16);
        var g = parseInt(hex.substring(2, 4), 16);
        var b = parseInt(hex.substring(4, 6), 16);
        return r + ',' + g + ',' + b;
    }

    // Prevenir context menu e zoom no mobile
    if (isMobile) {
        document.addEventListener('contextmenu', function(e) { e.preventDefault(); });
        document.addEventListener('gesturestart', function(e) { e.preventDefault(); });
        document.addEventListener('gesturechange', function(e) { e.preventDefault(); });
        document.addEventListener('gestureend', function(e) { e.preventDefault(); });

        // Prevenir double-tap zoom
        var lastTouchEnd = 0;
        document.addEventListener('touchend', function(e) {
            var now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, { passive: false });
    }

    console.log('[MobileControls] Plugin carregado. isMobile=' + isMobile);

}, 600);
