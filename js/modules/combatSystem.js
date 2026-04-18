/*
 * combatSystem.js - Plugin de Combate para DBZ Game
 * Carrega DEPOIS de game.js via monkey-patching
 * Adiciona: hitstop, hitstun, block, combo, screen shake, slow-mo KO, timer, knockback
 */

setTimeout(function(){

    // =============================================
    // 1. HITSTOP SYSTEM
    // =============================================
    window.hitstopTimer = 0;
    window.hitstopDuration = 0;

    // =============================================
    // 2. HITSTUN SYSTEM
    // =============================================
    window.stunTimer1 = 0;
    window.stunTimer2 = 0;

    // =============================================
    // 3. BLOCK SYSTEM
    // =============================================
    window.blocking1 = false;
    window.blocking2 = false;
    window.guardBreak1 = 0; // frames de vulnerabilidade apos guard break
    window.guardBreak2 = 0;
    window.blockReduction = 0.3; // dano recebido = 30% (reducao de 70%)

    // =============================================
    // 4. COMBO SYSTEM
    // =============================================
    window.comboSequence1 = []; // historico de golpes P1
    window.comboSequence2 = []; // historico de golpes P2
    window.comboWindowTimer1 = 0; // ms desde ultimo golpe P1
    window.comboWindowTimer2 = 0; // ms desde ultimo golpe P2
    window.comboWindow = 400; // ms para encadear proximo golpe
    window.comboScaling = [1.0, 1.1, 1.2, 1.5]; // multiplicador por hit
    window.maxComboChain = ['light','light','heavy','special'];
    window.comboDisplay1 = 0; // timer para mostrar combo na tela
    window.comboDisplay2 = 0;
    window.comboHits1 = 0; // hits atuais do combo P1
    window.comboHits2 = 0; // hits atuais do combo P2

    // =============================================
    // 5. SCREEN SHAKE
    // =============================================
    window.shakeIntensity = 0;
    window.shakeDuration = 0;
    window.shakeTimer = 0;
    window.cameraBaseX = 0;
    window.cameraBaseY = 0;
    window.cameraBaseZ = 0;
    window.cameraBaseStored = false;

    window.screenShake = function(intensity, duration) {
        // intensity: 1-15, duration: em frames
        if (intensity > window.shakeIntensity) {
            window.shakeIntensity = intensity;
        }
        if (duration > window.shakeDuration) {
            window.shakeDuration = duration;
        }
        window.shakeTimer = window.shakeDuration;
        if (!window.cameraBaseStored && typeof camera !== 'undefined') {
            window.cameraBaseX = camera.position.x;
            window.cameraBaseY = camera.position.y;
            window.cameraBaseZ = camera.position.z;
            window.cameraBaseStored = true;
        }
    };

    // =============================================
    // 6. SLOW MOTION KO
    // =============================================
    window.slowMoActive = false;
    window.slowMoTimer = 0;
    window.slowMoSpeed = 0.2;
    window.slowMoDuration = 90; // 1.5s a 60fps
    window.koFlashAlpha = 0;
    window.koZoomTarget = 0;
    window.koZoomStart = 0;

    // =============================================
    // 7. BATTLE TIMER
    // =============================================
    window.battleTimer = 99;
    window.battleTimerFrames = 0;
    window.battleTimerActive = false;
    window.battleTimerDiv = null;

    // =============================================
    // 8. KNOCKBACK - Peso por personagem
    // =============================================
    window.characterWeight = {};
    // Pesos padrao (1.0 = normal, >1 = pesado voa menos, <1 = leve voa mais)
    window.defaultWeight = 1.0;

    function getWeight(character) {
        if (!character) return window.defaultWeight;
        var name = character.name || character.userData && character.userData.name || '';
        return window.characterWeight[name] || window.defaultWeight;
    }

    // =============================================
    // CRIAR HUD ELEMENTS
    // =============================================

    // --- Combo Counter P1 ---
    var comboDiv1 = document.createElement('div');
    comboDiv1.id = 'combo-counter-p1';
    comboDiv1.style.cssText = 'position:fixed;left:80px;top:50%;transform:translateY(-50%);' +
        'font-family:"Impact",sans-serif;font-size:48px;color:#FFD700;' +
        'text-shadow:2px 2px 4px #000,-1px -1px 2px #FF4500;' +
        'pointer-events:none;z-index:1000;opacity:0;transition:opacity 0.2s;' +
        'text-align:center;';
    comboDiv1.innerHTML = '';
    document.body.appendChild(comboDiv1);

    // --- Combo Counter P2 ---
    var comboDiv2 = document.createElement('div');
    comboDiv2.id = 'combo-counter-p2';
    comboDiv2.style.cssText = 'position:fixed;right:80px;top:50%;transform:translateY(-50%);' +
        'font-family:"Impact",sans-serif;font-size:48px;color:#00BFFF;' +
        'text-shadow:2px 2px 4px #000,-1px -1px 2px #0040FF;' +
        'pointer-events:none;z-index:1000;opacity:0;transition:opacity 0.2s;' +
        'text-align:center;';
    comboDiv2.innerHTML = '';
    document.body.appendChild(comboDiv2);

    // --- Battle Timer ---
    window.battleTimerDiv = document.createElement('div');
    window.battleTimerDiv.id = 'battle-timer';
    window.battleTimerDiv.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);' +
        'font-family:"Impact",sans-serif;font-size:56px;color:#FFF;' +
        'text-shadow:2px 2px 6px #000,0 0 10px #FF4500;' +
        'pointer-events:none;z-index:1000;text-align:center;min-width:80px;';
    window.battleTimerDiv.innerHTML = '99';
    document.body.appendChild(window.battleTimerDiv);

    // --- KO Flash overlay ---
    var koFlashDiv = document.createElement('div');
    koFlashDiv.id = 'ko-flash';
    koFlashDiv.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;' +
        'background:white;pointer-events:none;z-index:999;opacity:0;';
    document.body.appendChild(koFlashDiv);

    // --- Guard Break indicator ---
    var guardBreakDiv = document.createElement('div');
    guardBreakDiv.id = 'guard-break-indicator';
    guardBreakDiv.style.cssText = 'position:fixed;top:40%;left:50%;transform:translate(-50%,-50%);' +
        'font-family:"Impact",sans-serif;font-size:36px;color:#FF3333;' +
        'text-shadow:2px 2px 4px #000;pointer-events:none;z-index:1000;opacity:0;' +
        'transition:opacity 0.3s;';
    guardBreakDiv.innerHTML = 'GUARD BREAK!';
    document.body.appendChild(guardBreakDiv);

    // =============================================
    // MONKEY-PATCH doHit
    // =============================================
    var _originalDoHit = window.doHit || (typeof doHit !== 'undefined' ? doHit : null);

    window.doHit = function(atk, def, dmg, heavy, kb) {
        if (!atk || !def) {
            if (_originalDoHit) _originalDoHit(atk, def, dmg, heavy, kb);
            return;
        }

        // Determinar tipo de golpe
        var isSpecial = (dmg >= 20); // golpes com dano >= 20 sao special
        var isHeavy = heavy ? true : false;
        var hitType = isSpecial ? 'special' : (isHeavy ? 'heavy' : 'light');

        // Identificar quem atacou (P1 ou P2)
        var attackerIsP1 = (atk === window.p1);
        var defenderIsP1 = (def === window.p1);

        // --- BLOCK CHECK ---
        var isBlocking = defenderIsP1 ? window.blocking1 : window.blocking2;
        var guardBroken = defenderIsP1 ? (window.guardBreak1 > 0) : (window.guardBreak2 > 0);

        if (isBlocking && !guardBroken) {
            // Guard break em ataques pesados ou speciais
            if (isHeavy || isSpecial) {
                if (defenderIsP1) {
                    window.guardBreak1 = 15;
                } else {
                    window.guardBreak2 = 15;
                }
                // Mostrar guard break
                guardBreakDiv.style.opacity = '1';
                setTimeout(function(){ guardBreakDiv.style.opacity = '0'; }, 500);

                // Shake medio para guard break
                window.screenShake(5, 8);
            } else {
                // Bloqueio reduz dano em 70%
                dmg = Math.floor(dmg * window.blockReduction);
                kb = kb * 0.3; // knockback reduzido ao bloquear

                // Shake leve no block
                window.screenShake(2, 3);

                // Chamar doHit original com dano reduzido, sem hitstun
                if (_originalDoHit) _originalDoHit(atk, def, dmg, heavy, kb);
                return; // sem hitstun, sem hitstop completo no block
            }
        }

        // --- COMBO TRACKING ---
        var comboSeq, comboTimer, comboHits, comboScaleIdx;
        if (attackerIsP1) {
            comboSeq = window.comboSequence1;
            comboTimer = window.comboWindowTimer1;
        } else {
            comboSeq = window.comboSequence2;
            comboTimer = window.comboWindowTimer2;
        }

        var now = Date.now();

        // Verificar se esta dentro da janela de combo
        if (comboTimer > 0 && (now - comboTimer) <= window.comboWindow) {
            // Verificar sequencia valida
            var nextIdx = comboSeq.length;
            if (nextIdx < window.maxComboChain.length) {
                var expected = window.maxComboChain[nextIdx];
                if (hitType === expected) {
                    comboSeq.push(hitType);
                } else {
                    // Sequencia quebrada, resetar
                    comboSeq.length = 0;
                    comboSeq.push(hitType);
                }
            } else {
                // Combo completo, resetar
                comboSeq.length = 0;
                comboSeq.push(hitType);
            }
        } else {
            // Fora da janela, novo combo
            comboSeq.length = 0;
            comboSeq.push(hitType);
        }

        // Aplicar combo scaling
        comboScaleIdx = Math.min(comboSeq.length - 1, window.comboScaling.length - 1);
        var scaledDmg = Math.floor(dmg * window.comboScaling[comboScaleIdx]);

        // Atualizar combo counters
        if (attackerIsP1) {
            window.comboWindowTimer1 = now;
            window.comboHits1 = comboSeq.length;
            window.comboDisplay1 = 120; // ~2 segundos a 60fps
            // Atualizar display
            if (window.comboHits1 > 1) {
                comboDiv1.innerHTML = window.comboHits1 + ' HITS!<br><span style="font-size:24px">' +
                    Math.floor(window.comboScaling[comboScaleIdx] * 100) + '% DMG</span>';
                comboDiv1.style.opacity = '1';
                comboDiv1.style.fontSize = (48 + window.comboHits1 * 4) + 'px';
            }
            // Atualizar combo tracking global se existir
            if (typeof window.comboCount1 !== 'undefined') window.comboCount1 = window.comboHits1;
        } else {
            window.comboWindowTimer2 = now;
            window.comboHits2 = comboSeq.length;
            window.comboDisplay2 = 120;
            if (window.comboHits2 > 1) {
                comboDiv2.innerHTML = window.comboHits2 + ' HITS!<br><span style="font-size:24px">' +
                    Math.floor(window.comboScaling[comboScaleIdx] * 100) + '% DMG</span>';
                comboDiv2.style.opacity = '1';
                comboDiv2.style.fontSize = (48 + window.comboHits2 * 4) + 'px';
            }
            if (typeof window.comboCount2 !== 'undefined') window.comboCount2 = window.comboHits2;
        }

        // --- HITSTOP ---
        if (isSpecial) {
            window.hitstopTimer = 10;
        } else if (isHeavy) {
            window.hitstopTimer = 6;
        } else {
            window.hitstopTimer = 3;
        }
        window.hitstopDuration = window.hitstopTimer;

        // --- HITSTUN no defensor ---
        var stunFrames;
        if (isSpecial) {
            stunFrames = 25;
        } else if (isHeavy) {
            stunFrames = 18;
        } else {
            stunFrames = 10;
        }

        if (defenderIsP1) {
            window.stunTimer1 = stunFrames;
        } else {
            window.stunTimer2 = stunFrames;
        }

        // --- IMPROVED KNOCKBACK ---
        var weight = getWeight(def);
        var adjustedKb = kb / weight;

        // Knockback direcional (sempre afasta do atacante)
        if (atk && def && atk.position && def.position) {
            var dirX = def.position.x - atk.position.x;
            var dirSign = dirX >= 0 ? 1 : -1;
            adjustedKb = Math.abs(adjustedKb) * dirSign;
        }

        // --- SCREEN SHAKE ---
        if (isSpecial) {
            window.screenShake(12, 15);
        } else if (isHeavy) {
            window.screenShake(7, 10);
        } else {
            window.screenShake(3, 5);
        }

        // --- CHAMAR ORIGINAL com dano escalado ---
        if (_originalDoHit) {
            _originalDoHit(atk, def, scaledDmg, heavy, adjustedKb);
        }

        // --- SLOW MOTION KO CHECK ---
        var defHp = defenderIsP1 ? window.hp1 : window.hp2;
        if (defHp !== undefined && defHp <= 0 && !window.slowMoActive) {
            window.slowMoActive = true;
            window.slowMoTimer = window.slowMoDuration;
            window.koFlashAlpha = 0.8;
            // Salvar posicao da camera para zoom
            if (typeof camera !== 'undefined') {
                window.koZoomStart = camera.position.z;
                // Zoom em direcao ao personagem derrotado
                var targetPos = def.position ? def.position.z : 0;
                window.koZoomTarget = window.koZoomStart - (window.koZoomStart - targetPos) * 0.4;
            }
        }
    };

    // =============================================
    // MONKEY-PATCH animate()
    // =============================================
    var _originalAnimate = window.animate || (typeof animate !== 'undefined' ? animate : null);

    window.animate = function() {
        // --- Verificar se jogo esta ativo ---
        var started = (typeof window.gameStarted !== 'undefined') ? window.gameStarted : true;
        var over = (typeof window.gameOver !== 'undefined') ? window.gameOver : false;

        // --- HITSTOP: pausar logica se ativo ---
        if (window.hitstopTimer > 0) {
            window.hitstopTimer--;
            // Renderizar mas nao atualizar logica
            if (typeof renderer !== 'undefined' && typeof scene !== 'undefined' && typeof camera !== 'undefined') {
                // Aplicar screen shake mesmo durante hitstop
                updateScreenShake();
                renderer.render(scene, camera);
            }
            requestAnimationFrame(window.animate);
            return;
        }

        // --- SLOW MOTION ---
        if (window.slowMoActive) {
            window.slowMoTimer--;

            // Flash branco
            if (window.koFlashAlpha > 0) {
                window.koFlashAlpha -= 0.02;
                koFlashDiv.style.opacity = Math.max(0, window.koFlashAlpha).toString();
            }

            // Zoom dramatico
            if (typeof camera !== 'undefined' && window.koZoomTarget) {
                var zoomProgress = 1 - (window.slowMoTimer / window.slowMoDuration);
                camera.position.z = window.koZoomStart + (window.koZoomTarget - window.koZoomStart) * zoomProgress;
            }

            if (window.slowMoTimer <= 0) {
                window.slowMoActive = false;
                koFlashDiv.style.opacity = '0';
                // Restaurar camera
                if (typeof camera !== 'undefined' && window.cameraBaseStored) {
                    camera.position.z = window.cameraBaseZ;
                }
            }

            // Em slow motion, pular frames para desacelerar
            if (typeof window.n !== 'undefined') {
                // Executar logica apenas a cada 5 frames (0.2x speed)
                if (window.n % 5 !== 0) {
                    if (typeof renderer !== 'undefined' && typeof scene !== 'undefined' && typeof camera !== 'undefined') {
                        updateScreenShake();
                        renderer.render(scene, camera);
                    }
                    window.n++;
                    requestAnimationFrame(window.animate);
                    return;
                }
            }
        }

        // --- BLOCK INPUT ---
        if (typeof keys !== 'undefined') {
            // P1: Shift para bloquear
            window.blocking1 = !!(keys['ShiftLeft'] || keys['ShiftRight'] || keys['Shift']);
            // P2: L para bloquear
            window.blocking2 = !!(keys['KeyL'] || keys['l'] || keys['L']);
        }

        // --- Guard Break Timers ---
        if (window.guardBreak1 > 0) {
            window.guardBreak1--;
            window.blocking1 = false; // nao pode bloquear durante guard break
        }
        if (window.guardBreak2 > 0) {
            window.guardBreak2--;
            window.blocking2 = false;
        }

        // --- HITSTUN: impedir acao ---
        if (window.stunTimer1 > 0) {
            window.stunTimer1--;
            // Forcar estado de 'hit' enquanto stunado
            if (typeof window.st1 !== 'undefined' && window.st1 !== 'down') {
                window.st1 = 'hit';
            }
        }
        if (window.stunTimer2 > 0) {
            window.stunTimer2--;
            if (typeof window.st2 !== 'undefined' && window.st2 !== 'down') {
                window.st2 = 'hit';
            }
        }

        // --- BLOCK VISUAL ---
        updateBlockVisual(window.p1, window.blocking1);
        updateBlockVisual(window.p2, window.blocking2);

        // --- Combo Display Fade ---
        if (window.comboDisplay1 > 0) {
            window.comboDisplay1--;
            if (window.comboDisplay1 <= 0) {
                comboDiv1.style.opacity = '0';
                window.comboHits1 = 0;
                window.comboSequence1.length = 0;
            }
        }
        if (window.comboDisplay2 > 0) {
            window.comboDisplay2--;
            if (window.comboDisplay2 <= 0) {
                comboDiv2.style.opacity = '0';
                window.comboHits2 = 0;
                window.comboSequence2.length = 0;
            }
        }

        // --- BATTLE TIMER ---
        if (started && !over && !window.slowMoActive) {
            window.battleTimerActive = true;
        } else {
            window.battleTimerActive = false;
        }

        if (window.battleTimerActive) {
            window.battleTimerFrames++;
            // A cada 60 frames (~1 segundo) diminui 1 do timer
            if (window.battleTimerFrames >= 60) {
                window.battleTimerFrames = 0;
                window.battleTimer--;
                if (window.battleTimer < 0) window.battleTimer = 0;

                // Atualizar display
                window.battleTimerDiv.innerHTML = window.battleTimer.toString();

                // Cor de urgencia nos ultimos 10 segundos
                if (window.battleTimer <= 10) {
                    window.battleTimerDiv.style.color = '#FF3333';
                    window.battleTimerDiv.style.textShadow = '2px 2px 6px #000,0 0 15px #FF0000';
                } else {
                    window.battleTimerDiv.style.color = '#FFF';
                    window.battleTimerDiv.style.textShadow = '2px 2px 6px #000,0 0 10px #FF4500';
                }

                // Tempo acabou!
                if (window.battleTimer <= 0) {
                    handleTimeUp();
                }
            }
        }

        // --- CHAMAR ANIMATE ORIGINAL ---
        if (_originalAnimate) {
            _originalAnimate();
        }

        // --- SCREEN SHAKE (depois do render original) ---
        updateScreenShake();
    };

    // =============================================
    // FUNCOES AUXILIARES
    // =============================================

    function updateScreenShake() {
        if (typeof camera === 'undefined') return;

        if (window.shakeTimer > 0) {
            window.shakeTimer--;
            var progress = window.shakeTimer / window.shakeDuration;
            var currentIntensity = window.shakeIntensity * progress;

            var offsetX = (Math.random() - 0.5) * 2 * currentIntensity * 0.05;
            var offsetY = (Math.random() - 0.5) * 2 * currentIntensity * 0.05;

            if (window.cameraBaseStored) {
                camera.position.x = window.cameraBaseX + offsetX;
                camera.position.y = window.cameraBaseY + offsetY;
            }

            if (window.shakeTimer <= 0) {
                // Restaurar camera
                if (window.cameraBaseStored) {
                    camera.position.x = window.cameraBaseX;
                    camera.position.y = window.cameraBaseY;
                    window.cameraBaseStored = false;
                }
                window.shakeIntensity = 0;
                window.shakeDuration = 0;
            }
        }
    }

    function updateBlockVisual(player, isBlocking) {
        if (!player) return;
        // Escalar Y para simular bracos levantados (visual simples)
        if (isBlocking) {
            if (player.scale) {
                player.scale.y = 1.15; // Levemente esticado para cima
                player.scale.x = 1.1; // Levemente mais largo
            }
            // Cor azulada no bloqueio
            if (player.material && player.material.emissive) {
                player.material.emissive.setHex(0x003366);
            } else if (player.children && player.children.length > 0) {
                for (var i = 0; i < player.children.length; i++) {
                    if (player.children[i].material && player.children[i].material.emissive) {
                        player.children[i].material.emissive.setHex(0x003366);
                    }
                }
            }
        } else {
            if (player.scale) {
                player.scale.y = 1;
                player.scale.x = 1;
            }
            // Remover emissive do bloqueio
            if (player.material && player.material.emissive) {
                player.material.emissive.setHex(0x000000);
            } else if (player.children && player.children.length > 0) {
                for (var i = 0; i < player.children.length; i++) {
                    if (player.children[i].material && player.children[i].material.emissive) {
                        player.children[i].material.emissive.setHex(0x000000);
                    }
                }
            }
        }
    }

    function handleTimeUp() {
        if (typeof window.gameOver !== 'undefined' && window.gameOver) return;

        var h1 = (typeof window.hp1 !== 'undefined') ? window.hp1 : 0;
        var h2 = (typeof window.hp2 !== 'undefined') ? window.hp2 : 0;

        window.gameOver = true;

        // Determinar vencedor por HP%
        var winner = '';
        if (h1 > h2) {
            winner = 'P1 WINS!';
        } else if (h2 > h1) {
            winner = 'P2 WINS!';
        } else {
            winner = 'DRAW!';
        }

        // Mostrar resultado
        var resultDiv = document.createElement('div');
        resultDiv.id = 'time-up-result';
        resultDiv.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;' +
            'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
            'background:rgba(0,0,0,0.7);z-index:1001;';
        resultDiv.innerHTML = '<div style="font-family:Impact,sans-serif;font-size:72px;color:#FF4500;' +
            'text-shadow:3px 3px 6px #000;">TIME UP!</div>' +
            '<div style="font-family:Impact,sans-serif;font-size:56px;color:#FFD700;' +
            'text-shadow:2px 2px 4px #000;margin-top:20px;">' + winner + '</div>' +
            '<div style="font-family:Arial,sans-serif;font-size:20px;color:#FFF;' +
            'margin-top:15px;">P1: ' + h1 + ' HP | P2: ' + h2 + ' HP</div>';
        document.body.appendChild(resultDiv);

        // Ativar slow motion final
        window.slowMoActive = true;
        window.slowMoTimer = 60;
    }

    // =============================================
    // REGISTRAR TECLAS DE BLOQUEIO
    // =============================================
    // Garantir que Shift e L sao capturados no keys object
    var _existingKeyDown = window.onkeydown;
    var _existingKeyUp = window.onkeyup;

    document.addEventListener('keydown', function(e) {
        if (typeof keys !== 'undefined') {
            keys[e.code] = true;
            keys[e.key] = true;
        }
    });

    document.addEventListener('keyup', function(e) {
        if (typeof keys !== 'undefined') {
            keys[e.code] = false;
            keys[e.key] = false;
        }
    });

    // =============================================
    // SALVAR POSICAO BASE DA CAMERA
    // =============================================
    // Tentar capturar posicao base da camera apos o jogo iniciar
    var cameraCheckInterval = setInterval(function() {
        if (typeof camera !== 'undefined' && camera.position && !window.cameraBaseStored) {
            window.cameraBaseX = camera.position.x;
            window.cameraBaseY = camera.position.y;
            window.cameraBaseZ = camera.position.z;
            window.cameraBaseStored = true;
            clearInterval(cameraCheckInterval);
        }
    }, 200);

    // Limpar apos 10 segundos se nao encontrar
    setTimeout(function() { clearInterval(cameraCheckInterval); }, 10000);

    // =============================================
    // FUNCAO PARA RESETAR COMBATE (nova rodada)
    // =============================================
    window.resetCombatSystem = function() {
        window.hitstopTimer = 0;
        window.hitstopDuration = 0;
        window.stunTimer1 = 0;
        window.stunTimer2 = 0;
        window.blocking1 = false;
        window.blocking2 = false;
        window.guardBreak1 = 0;
        window.guardBreak2 = 0;
        window.comboSequence1 = [];
        window.comboSequence2 = [];
        window.comboWindowTimer1 = 0;
        window.comboWindowTimer2 = 0;
        window.comboDisplay1 = 0;
        window.comboDisplay2 = 0;
        window.comboHits1 = 0;
        window.comboHits2 = 0;
        window.shakeIntensity = 0;
        window.shakeDuration = 0;
        window.shakeTimer = 0;
        window.slowMoActive = false;
        window.slowMoTimer = 0;
        window.koFlashAlpha = 0;
        window.battleTimer = 99;
        window.battleTimerFrames = 0;
        window.battleTimerActive = false;

        if (window.battleTimerDiv) {
            window.battleTimerDiv.innerHTML = '99';
            window.battleTimerDiv.style.color = '#FFF';
        }

        comboDiv1.style.opacity = '0';
        comboDiv2.style.opacity = '0';
        koFlashDiv.style.opacity = '0';

        // Remover tela de resultado se existir
        var result = document.getElementById('time-up-result');
        if (result) result.remove();

        // Restaurar camera
        if (window.cameraBaseStored && typeof camera !== 'undefined') {
            camera.position.x = window.cameraBaseX;
            camera.position.y = window.cameraBaseY;
            camera.position.z = window.cameraBaseZ;
        }
    };

    // =============================================
    // DEFINIR PESOS DE PERSONAGENS CONHECIDOS
    // =============================================
    // Pesados (voam menos)
    window.characterWeight['Broly'] = 1.5;
    window.characterWeight['Nappa'] = 1.4;
    window.characterWeight['Android16'] = 1.5;
    window.characterWeight['Jiren'] = 1.3;
    window.characterWeight['Toppo'] = 1.4;
    window.characterWeight['Bojack'] = 1.3;
    window.characterWeight['DKidBuu'] = 1.2;
    window.characterWeight['Cell'] = 1.1;
    window.characterWeight['Buu'] = 1.3;
    window.characterWeight['Cooler'] = 1.2;
    window.characterWeight['Janemba'] = 1.2;

    // Leves (voam mais)
    window.characterWeight['Krillin'] = 0.7;
    window.characterWeight['Chiaotzu'] = 0.6;
    window.characterWeight['Kid Gohan'] = 0.75;
    window.characterWeight['Videl'] = 0.8;
    window.characterWeight['Chi-Chi'] = 0.8;
    window.characterWeight['Guldo'] = 0.7;
    window.characterWeight['Supreme Kai'] = 0.85;

    // Medios (padrao 1.0)
    window.characterWeight['Goku'] = 1.0;
    window.characterWeight['Vegeta'] = 1.0;
    window.characterWeight['Gohan'] = 0.95;
    window.characterWeight['Trunks'] = 0.95;
    window.characterWeight['Piccolo'] = 1.05;
    window.characterWeight['Frieza'] = 0.9;
    window.characterWeight['Hit'] = 1.0;
    window.characterWeight['Goku Black'] = 1.0;

    console.log('[CombatSystem] Plugin carregado com sucesso!');
    console.log('[CombatSystem] Hitstop, Hitstun, Block (Shift/L), Combo, Shake, SlowMo KO, Timer 99s, Knockback ativo.');

}, 500);
