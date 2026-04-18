// ======== IMPROVED AI SYSTEM — MONKEY PATCH ========
// Plugin que sobrescreve updateCPU() do game.js
// Carrega depois de game.js via setTimeout

var aiDifficulty = 'normal'; // easy, normal, hard, insane

// Configuracoes por dificuldade
var AI_CONFIGS = {
    easy: {
        reactionTime: 100,
        blockChance: 0.10,
        comboChance: 0.05,
        specialUseChance: 0.02,
        dodgeChance: 0.05,
        decisionMin: 100,
        decisionRange: 60
    },
    normal: {
        reactionTime: 60,
        blockChance: 0.30,
        comboChance: 0.20,
        specialUseChance: 0.08,
        dodgeChance: 0.15,
        decisionMin: 70,
        decisionRange: 50
    },
    hard: {
        reactionTime: 30,
        blockChance: 0.55,
        comboChance: 0.50,
        specialUseChance: 0.15,
        dodgeChance: 0.30,
        decisionMin: 40,
        decisionRange: 30
    },
    insane: {
        reactionTime: 15,
        blockChance: 0.80,
        comboChance: 0.80,
        specialUseChance: 0.25,
        dodgeChance: 0.50,
        decisionMin: 15,
        decisionRange: 15
    }
};

// Estado interno da IA melhorada
var aiState = {
    blocking: false,
    blockTimer: 0,
    comboStep: -1,
    comboTimer: 0,
    comboTarget: null,
    lowHpStrategy: null, // 'aggressive' ou 'defensive'
    lastP1State: 'idle',
    adaptiveMode: 'balanced', // balanced, aggressive, defensive, finishing
    kiChargeDesire: 0,
    lastDecisionFrame: 0,
    dodgeCooldown: 0,
    specialCooldown: 0
};

// Combo sequence: light > light > heavy > ki blast
var COMBO_SEQUENCE = [
    { attack: 'lightPunch', cd: 15, delay: 12 },
    { attack: 'lightKick', cd: 15, delay: 12 },
    { attack: 'heavyPunch', cd: 25, delay: 15 },
    { attack: 'ki', cd: 40, delay: 0 }
];

function getAIConfig() {
    return AI_CONFIGS[aiDifficulty] || AI_CONFIGS['normal'];
}

function aiRoll(chance) {
    return Math.random() < chance;
}

// Detecta projeteis vindo na direcao do CPU
function detectIncomingBlasts() {
    if (typeof blasts === 'undefined' || !blasts || !blasts.length) return [];
    var incoming = [];
    for (var i = 0; i < blasts.length; i++) {
        var b = blasts[i];
        if (!b || !b.mesh) continue;
        // So projeteis do jogador (isP1 = true)
        if (!b.isP1) continue;
        var bx = b.mesh.position.x;
        var bz = b.mesh.position.z;
        var dx = p2.position.x - bx;
        var dz = p2.position.z - bz;
        var dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 12) {
            // Checa se esta vindo na direcao do CPU
            var vx = b.vel ? b.vel.x : 0;
            var vz = b.vel ? b.vel.z : 0;
            var dot = dx * vx + dz * vz;
            if (dot > 0) {
                incoming.push({ blast: b, dist: dist });
            }
        }
    }
    return incoming;
}

// Atualiza modo adaptativo baseado em HP
function updateAdaptiveMode() {
    var myHpPct = hp2 / (stats2 ? stats2.hp : 100);
    var oppHpPct = hp1 / (stats1 ? stats1.hp : 100);

    // Se nao decidiu estrategia de HP baixo ainda
    if (myHpPct < 0.30 && aiState.lowHpStrategy === null) {
        aiState.lowHpStrategy = Math.random() < 0.5 ? 'aggressive' : 'defensive';
    }
    if (myHpPct >= 0.30) {
        aiState.lowHpStrategy = null;
    }

    // Decidir modo
    if (oppHpPct < 0.20) {
        aiState.adaptiveMode = 'finishing';
    } else if (myHpPct < 0.30) {
        aiState.adaptiveMode = aiState.lowHpStrategy || 'aggressive';
    } else if (myHpPct > oppHpPct + 0.25) {
        aiState.adaptiveMode = 'defensive';
    } else if (myHpPct < oppHpPct - 0.20) {
        aiState.adaptiveMode = 'aggressive';
        aiState.kiChargeDesire = 0.06;
    } else {
        aiState.adaptiveMode = 'balanced';
        aiState.kiChargeDesire = 0.02;
    }
}

setTimeout(function() {
    if (typeof updateCPU !== 'function') {
        console.warn('[ImprovedAI] updateCPU nao encontrada, tentando novamente...');
        return;
    }

    // Salva referencia original
    var _originalUpdateCPU = updateCPU;

    window.updateCPU = function() {
        var spBase = stats2 ? stats2.speed : 1;
        var sp = 0.06 * spBase;
        var jp = 0.30 * spBase;
        var gr = -0.015;

        // LOCAL 2P MODE — delega ao original
        if (isLocalMultiplayer && p1 && p2) {
            _originalUpdateCPU();
            return;
        }

        if (!p1 || !p2) return;

        var cfg = getAIConfig();

        // Vetores de direcao
        var dir = new THREE.Vector3().subVectors(p1.position, p2.position).normalize();
        var d = p2.position.distanceTo(p1.position);
        var perp = new THREE.Vector3(-dir.z, 0, dir.x);
        var mv = false;

        // Rotacao — olhar pro jogador
        var a2 = Math.atan2(p1.position.x - p2.position.x, p1.position.z - p2.position.z);
        if (p2.userData.procedural) { p2.rotation.y = a2; } else { p2.rotation.z = a2 + Math.PI; }

        // Atualizar modo adaptativo
        updateAdaptiveMode();

        // Decrementar cooldowns
        if (aiState.dodgeCooldown > 0) aiState.dodgeCooldown--;
        if (aiState.specialCooldown > 0) aiState.specialCooldown--;

        // Info do jogador
        var playerAttacking = st1.includes('Punch') || st1.includes('Kick');
        var playerUsingSpecial = st1 === 'ki' || st1 === 'kamehameha' || st1 === 'chargeKi';
        var myHpPct = hp2 / (stats2 ? stats2.hp : 100);
        var kiMax = stats2 ? stats2.kiMax : 200000;

        // ======== 1. IA DESVIA DE PROJETEIS ========
        var incoming = detectIncomingBlasts();
        if (incoming.length > 0 && aiState.dodgeCooldown <= 0) {
            var closest = incoming[0];
            for (var ib = 1; ib < incoming.length; ib++) {
                if (incoming[ib].dist < closest.dist) closest = incoming[ib];
            }
            if (closest.dist < 8 && aiRoll(cfg.dodgeChance)) {
                // Esquivar lateral ou pular
                if (Math.random() < 0.6) {
                    var dodgeSide = Math.random() < 0.5 ? 1 : -1;
                    p2.position.x += perp.x * sp * 3 * dodgeSide;
                    p2.position.z += perp.z * sp * 3 * dodgeSide;
                    st2 = 'walk';
                    mv = true;
                } else if (Math.abs(p2.position.y - GY) < 0.3) {
                    v2.y = jp;
                    st2 = 'jump';
                }
                aiState.dodgeCooldown = 15;
            }
        }

        // ======== 2. IA QUE BLOQUEIA ========
        if (playerAttacking && d < 5 && !aiState.blocking && aiRoll(cfg.blockChance * 0.05)) {
            aiState.blocking = true;
            aiState.blockTimer = 0;
        }

        if (aiState.blocking) {
            aiState.blockTimer++;
            if (!playerAttacking) {
                // Jogador parou de atacar, espera 10 frames e desfaz block
                if (aiState.blockTimer > 10) {
                    aiState.blocking = false;
                    aiState.blockTimer = 0;
                }
            } else {
                aiState.blockTimer = 0; // Reset enquanto jogador ataca
            }

            // Desfaz block se jogador esta longe
            if (d > 6) {
                aiState.blocking = false;
                aiState.blockTimer = 0;
            }

            if (aiState.blocking) {
                st2 = 'block';
                // Nao toma dano enquanto bloqueia (reduz dano em doHit se existir)
                // Recua levemente
                p2.position.x -= dir.x * sp * 0.2;
                p2.position.z -= dir.z * sp * 0.2;
                mv = true;

                // Pode usar teleporte pra contra-atacar em dificuldades altas
                if (aiState.blockTimer > 20 && ki2 >= 30 && aiState.specialCooldown <= 0 && aiRoll(cfg.specialUseChance * 0.3)) {
                    // Teleporta atras do jogador
                    var behind = new THREE.Vector3().subVectors(p1.position, p2.position).normalize().multiplyScalar(-2.5);
                    p2.position.copy(p1.position).add(behind);
                    p2.position.y = GY;
                    ki2 -= 30;
                    document.getElementById('ki2').style.width = (ki2 / kiMax * 100) + '%';
                    if (typeof sfx === 'function') sfx('teleport');
                    aiState.blocking = false;
                    aiState.blockTimer = 0;
                    aiState.specialCooldown = 60;
                    // Contra-ataque apos teleporte
                    cpuAct = 'attack';
                    cpuAT = 10;
                    cd2 = 0;
                }

                // Pula pro fim da funcao (fisica)
                if (aiState.blocking) {
                    v2.y += gr;
                    p2.position.y += v2.y;
                    if (p2.position.y < GY) { p2.position.y = GY; v2.y = 0; }
                    if (typeof selectedMap !== 'undefined' && selectedMap === 'space' && !gameOver) {
                        var _rx3 = p2.position.x, _rz3 = p2.position.z;
                        var _rr3 = (typeof topArenaRadius !== 'undefined' ? topArenaRadius : 50) - 7;
                        if (_rx3 * _rx3 + _rz3 * _rz3 > _rr3 * _rr3) {
                            hp2 = 0;
                            document.getElementById('hp2').style.width = '0%';
                            if (typeof checkKO === 'function') checkKO();
                        }
                    }
                    if (typeof selectedMap === 'undefined' || selectedMap !== 'space') {
                        p2.position.x = Math.max(-700, Math.min(700, p2.position.x));
                        p2.position.z = Math.max(-700, Math.min(700, p2.position.z));
                    }
                    return;
                }
            }
        }

        // ======== 3. IA USA ESPECIAIS ========
        if (aiState.specialCooldown <= 0) {
            // Teleporte: quando jogador ataca perto e IA tem ki
            if (playerAttacking && d < 4 && ki2 >= 30 && aiRoll(cfg.specialUseChance * 0.02)) {
                var behindTp = new THREE.Vector3().subVectors(p1.position, p2.position).normalize().multiplyScalar(-2.5);
                p2.position.copy(p1.position).add(behindTp);
                p2.position.y = GY;
                ki2 -= 30;
                document.getElementById('ki2').style.width = (ki2 / kiMax * 100) + '%';
                if (typeof sfx === 'function') sfx('teleport');
                aiState.specialCooldown = 90;
                // Ataque apos teleporte
                if (cd2 === 0) {
                    st2 = 'heavyPunch';
                    at2 = 0;
                    cd2 = 25;
                    doHit(p2, p1, false, 'heavyPunch', true);
                    if (typeof sfx === 'function') sfx('hpunch');
                }
                mv = true;
            }

            // Dragon Rush: quando jogador esta stunado/em hit stun
            var p1Stunned = st1 === 'hit' || st1 === 'knockback' || st1 === 'stun';
            if (p1Stunned && d < 6 && ki2 >= 40 && aiRoll(cfg.specialUseChance * 0.015)) {
                // Simula Dragon Rush do CPU
                ki2 -= 40;
                document.getElementById('ki2').style.width = (ki2 / kiMax * 100) + '%';
                if (typeof sfx === 'function') sfx('dragonrush');
                aiState.specialCooldown = 150;
                cd2 = 50;

                var rushAttacks = ['lightPunch', 'lightKick', 'heavyPunch', 'heavyKick'];
                for (var ri = 0; ri < rushAttacks.length; ri++) {
                    (function(idx, atk) {
                        setTimeout(function() {
                            if (!gameOver && p1 && p2) {
                                var rDir = new THREE.Vector3().subVectors(p1.position, p2.position).normalize();
                                p2.position.add(rDir.multiplyScalar(0.5));
                                st2 = atk;
                                at2 = 0;
                                doHit(p2, p1, false, atk, idx >= 2);
                                if (typeof sfx === 'function') sfx(atk.includes('Punch') ? (atk === 'lightPunch' ? 'lpunch' : 'hpunch') : (atk === 'lightKick' ? 'lkick' : 'hkick'));
                            }
                        }, idx * 180);
                    })(ri, rushAttacks[ri]);
                }
                mv = true;
            }

            // Barreira: quando HP < 30% e jogador usa especial
            if (myHpPct < 0.30 && playerUsingSpecial && ki2 >= 50 && aiRoll(cfg.specialUseChance * 0.03)) {
                ki2 -= 50;
                document.getElementById('ki2').style.width = (ki2 / kiMax * 100) + '%';
                if (typeof sfx === 'function') sfx('barrier');
                aiState.specialCooldown = 120;
                // Criar barreira visual pro CPU
                if (typeof scene !== 'undefined') {
                    var bGeo = new THREE.SphereGeometry(2.5, 16, 16);
                    var bMat = new THREE.MeshBasicMaterial({ color: 0x4488ff, transparent: true, opacity: 0.2, side: THREE.DoubleSide });
                    var bMesh = new THREE.Mesh(bGeo, bMat);
                    scene.add(bMesh);
                    // Barreira dura 120 frames (~2s)
                    var bFrames = 0;
                    var bInterval = setInterval(function() {
                        bFrames++;
                        if (p2 && bMesh) {
                            bMesh.position.copy(p2.position);
                        }
                        if (bFrames >= 120 || gameOver) {
                            if (bMesh && typeof scene !== 'undefined') scene.remove(bMesh);
                            clearInterval(bInterval);
                        }
                    }, 16);
                }
                mv = true;
            }
        }

        // ======== 4. IA QUE FAZ COMBOS ========
        if (aiState.comboStep >= 0) {
            aiState.comboTimer--;
            if (aiState.comboTimer <= 0 && aiState.comboStep < COMBO_SEQUENCE.length) {
                var step = COMBO_SEQUENCE[aiState.comboStep];

                if (step.attack === 'ki') {
                    // Ki blast como finalizador de combo
                    if (cd2 === 0 && ki2 >= 20) {
                        ki2 -= 20;
                        document.getElementById('ki2').style.width = (ki2 / kiMax * 100) + '%';
                        st2 = 'ki';
                        at2 = 0;
                        cd2 = 40;
                        if (typeof createBlast === 'function') createBlast(p2, false);
                        if (typeof sfx === 'function') sfx('ki');
                    }
                    aiState.comboStep = -1; // Combo terminou
                } else {
                    if (cd2 === 0 && d < 6) {
                        st2 = step.attack;
                        at2 = 0;
                        cd2 = step.cd;
                        doHit(p2, p1, false, step.attack, step.attack.includes('heavy'));
                        if (typeof sfx === 'function') sfx(step.attack.includes('Punch') ? (step.attack === 'lightPunch' ? 'lpunch' : 'hpunch') : (step.attack === 'lightKick' ? 'lkick' : 'hkick'));

                        // Avanca pra proximo step
                        aiState.comboStep++;
                        if (aiState.comboStep < COMBO_SEQUENCE.length) {
                            aiState.comboTimer = COMBO_SEQUENCE[aiState.comboStep].delay;
                        } else {
                            aiState.comboStep = -1; // Combo terminou
                        }

                        // Avanca na direcao do jogador
                        if (d > 2) {
                            p2.position.x += dir.x * sp * 0.6;
                            p2.position.z += dir.z * sp * 0.6;
                        }
                        mv = true;
                    } else {
                        // Jogador fugiu ou CD ativo, cancela combo
                        if (d >= 6) aiState.comboStep = -1;
                    }
                }
            }

            if (aiState.comboStep >= 0) {
                // Combo ativo, pula decisao normal
                v2.y += gr;
                p2.position.y += v2.y;
                if (p2.position.y < GY) { p2.position.y = GY; v2.y = 0; }
                if (typeof selectedMap !== 'undefined' && selectedMap === 'space' && !gameOver) {
                    var _rxc = p2.position.x, _rzc = p2.position.z;
                    var _rrc = (typeof topArenaRadius !== 'undefined' ? topArenaRadius : 50) - 7;
                    if (_rxc * _rxc + _rzc * _rzc > _rrc * _rrc) {
                        hp2 = 0;
                        document.getElementById('hp2').style.width = '0%';
                        if (typeof checkKO === 'function') checkKO();
                    }
                }
                if (typeof selectedMap === 'undefined' || selectedMap !== 'space') {
                    p2.position.x = Math.max(-700, Math.min(700, p2.position.x));
                    p2.position.z = Math.max(-700, Math.min(700, p2.position.z));
                }
                return;
            }
        }

        // ======== 5. REACAO A ATAQUES — DODGE ========
        if (playerAttacking && d < 4 && aiState.dodgeCooldown <= 0 && aiRoll(cfg.dodgeChance * 0.04)) {
            var dd = Math.random();
            if (dd < 0.5) {
                p2.position.x += perp.x * sp * 2.5 * (Math.random() < 0.5 ? 1 : -1);
                p2.position.z += perp.z * sp * 2.5 * (Math.random() < 0.5 ? 1 : -1);
                st2 = 'walk';
                mv = true;
            } else if (Math.abs(p2.position.y - GY) < 0.3) {
                v2.y = jp;
                st2 = 'jump';
            }
            aiState.dodgeCooldown = 20;
        }

        // ======== 6. CICLO DE DECISAO BASEADO EM DIFICULDADE ========
        cpuTT++;
        cpuAT--;

        var decisionThreshold = cfg.decisionMin + Math.floor(Math.random() * cfg.decisionRange);

        // Modo adaptativo modifica threshold
        if (aiState.adaptiveMode === 'aggressive') {
            decisionThreshold = Math.floor(decisionThreshold * 0.7);
        } else if (aiState.adaptiveMode === 'finishing') {
            decisionThreshold = Math.floor(decisionThreshold * 0.5);
        } else if (aiState.adaptiveMode === 'defensive') {
            decisionThreshold = Math.floor(decisionThreshold * 1.2);
        }

        if (cpuTT > decisionThreshold) {
            cpuTT = 0;
            var r = Math.random();

            // Modificadores por modo adaptativo
            var attackBias = 0;
            var retreatBias = 0;
            var kiBias = 0;

            if (aiState.adaptiveMode === 'aggressive' || aiState.adaptiveMode === 'finishing') {
                attackBias = 0.15;
                retreatBias = -0.10;
            } else if (aiState.adaptiveMode === 'defensive') {
                attackBias = -0.10;
                retreatBias = 0.15;
                kiBias = 0.05;
            }

            if (d < 4) {
                // Perto
                var atkThresh = Math.min(0.90, Math.max(0.10, 0.30 + attackBias));
                var retThresh = atkThresh + Math.min(0.30, Math.max(0.05, 0.15 + retreatBias));
                var circThresh = retThresh + 0.20;
                var idleThresh = circThresh + 0.15;

                if (r < atkThresh) { cpuAct = 'attack'; cpuAT = 15; }
                else if (r < retThresh) { cpuAct = 'retreat'; cpuAT = 20; }
                else if (r < circThresh) { cpuAct = 'circle'; cpuAT = 25; }
                else if (r < idleThresh) { cpuAct = 'idle'; cpuAT = 30; }
                else { cpuAct = 'jump'; cpuAT = 15; }
            }
            else if (d < 10) {
                // Media distancia
                var apThresh = Math.min(0.80, Math.max(0.15, 0.35 + attackBias));
                var ciThresh = apThresh + 0.20;
                var kiThresh = ciThresh + Math.min(0.30, Math.max(0.05, 0.15 + kiBias));

                if (r < apThresh) { cpuAct = 'approach'; cpuAT = 30; }
                else if (r < ciThresh) { cpuAct = 'circle'; cpuAT = 25; }
                else if (r < kiThresh) { cpuAct = 'ki'; cpuAT = 25; }
                else { cpuAct = 'approach'; cpuAT = 35; }
            }
            else {
                // Longe — mais ki blasts
                var apFar = aiState.adaptiveMode === 'aggressive' ? 0.55 : 0.45;
                if (r < apFar) { cpuAct = 'approach'; cpuAT = 40; }
                else { cpuAct = 'ki'; cpuAT = 30; }
            }
        }

        // ======== 7. EXECUTAR ACOES ========
        if (cpuAct === 'approach' && cpuAT > 0) {
            var approachSpeed = sp;
            if (aiState.adaptiveMode === 'finishing') approachSpeed = sp * 1.3;
            p2.position.x += dir.x * approachSpeed;
            p2.position.z += dir.z * approachSpeed;
            st2 = 'run';
            mv = true;
        }
        else if (cpuAct === 'retreat' && cpuAT > 0) {
            p2.position.x -= dir.x * sp * 0.8;
            p2.position.z -= dir.z * sp * 0.8;
            st2 = 'walk';
            mv = true;
        }
        else if (cpuAct === 'circle' && cpuAT > 0) {
            var cdir = Math.sin(Date.now() * 0.001) > 0 ? 1 : -1;
            p2.position.x += perp.x * sp * 0.8 * cdir;
            p2.position.z += perp.z * sp * 0.8 * cdir;
            if (d > 6) {
                p2.position.x += dir.x * sp * 0.3;
                p2.position.z += dir.z * sp * 0.3;
            }
            st2 = 'walk';
            mv = true;
        }
        else if (cpuAct === 'attack' && cpuAT > 0 && cd2 === 0) {
            // Escolhe ataque
            var atks = ['lightPunch', 'heavyPunch', 'lightKick', 'heavyKick'];
            var atkWeights;
            if (aiState.adaptiveMode === 'finishing') {
                atkWeights = [0.15, 0.35, 0.15, 0.35]; // Mais heavy
            } else if (aiState.adaptiveMode === 'defensive') {
                atkWeights = [0.40, 0.10, 0.40, 0.10]; // Mais light (rapido)
            } else {
                atkWeights = [0.25, 0.25, 0.25, 0.25]; // Balanceado
            }

            var atkRoll = Math.random();
            var atkIdx = 0;
            var cumulative = 0;
            for (var wi = 0; wi < atkWeights.length; wi++) {
                cumulative += atkWeights[wi];
                if (atkRoll < cumulative) { atkIdx = wi; break; }
            }
            var atk = atks[atkIdx];

            st2 = atk;
            at2 = 0;
            cd2 = atk.includes('heavy') ? 55 : 15;
            doHit(p2, p1, false, atk, atk.includes('heavy'));
            if (typeof sfx === 'function') sfx(atk.includes('Punch') ? (atk === 'lightPunch' ? 'lpunch' : 'hpunch') : (atk === 'lightKick' ? 'lkick' : 'hkick'));

            // Avanca na direcao do jogador
            if (d > 2.5) {
                p2.position.x += dir.x * sp * 0.5;
                p2.position.z += dir.z * sp * 0.5;
            }

            // Chance de iniciar combo apos acertar
            if (d < 5 && aiRoll(cfg.comboChance)) {
                aiState.comboStep = 0;
                aiState.comboTimer = COMBO_SEQUENCE[0].delay;
            }
        }
        else if (cpuAct === 'ki' && cd2 === 0 && ki2 >= 20) {
            ki2 -= 20;
            document.getElementById('ki2').style.width = (ki2 / kiMax * 100) + '%';
            st2 = 'ki';
            at2 = 0;
            cd2 = 40;
            if (typeof createBlast === 'function') createBlast(p2, false);
            if (typeof sfx === 'function') sfx('ki');
        }
        else if (cpuAct === 'jump' && Math.abs(p2.position.y - GY) < 0.3) {
            v2.y = jp;
            st2 = 'jump';
        }

        // ======== 8. CARREGAR KI ADAPTATIVAMENTE ========
        var chargeChance = aiState.kiChargeDesire || 0.02;
        if (aiState.adaptiveMode === 'defensive' && d > 8) chargeChance = 0.05;
        if (myHpPct < 0.30 && aiState.lowHpStrategy === 'defensive') chargeChance = 0.06;
        // Perdendo: tenta carregar ki mais
        if (hp2 < hp1 * 0.7 && d > 10) chargeChance = 0.08;

        if (d > 10 && ki2 < kiMax * 0.5 && Math.random() < chargeChance) {
            ki2 = Math.min(kiMax, ki2 + 0.8);
            document.getElementById('ki2').style.width = (ki2 / kiMax * 100) + '%';
            st2 = 'chargeKi';
        }

        // Ki blast mais frequente quando longe (modo agressivo/finishing)
        if (d > 8 && d < 15 && cd2 === 0 && ki2 >= 20 && aiState.adaptiveMode !== 'defensive' && Math.random() < 0.015) {
            ki2 -= 20;
            document.getElementById('ki2').style.width = (ki2 / kiMax * 100) + '%';
            st2 = 'ki';
            at2 = 0;
            cd2 = 40;
            if (typeof createBlast === 'function') createBlast(p2, false);
            if (typeof sfx === 'function') sfx('ki');
        }

        // Pulo aleatorio ocasional
        if (Math.random() < 0.004 && Math.abs(p2.position.y - GY) < 0.3) {
            v2.y = jp;
            st2 = 'jump';
        }

        // Estado idle quando parado
        if (cd2 === 0 && !mv) st2 = 'idle';

        // ======== FISICA ========
        v2.y += gr;
        p2.position.y += v2.y;
        if (p2.position.y < GY) { p2.position.y = GY; v2.y = 0; }

        // Limites do mapa
        if (typeof selectedMap !== 'undefined' && selectedMap === 'space' && !gameOver) {
            var _rx3 = p2.position.x, _rz3 = p2.position.z;
            var _rr3 = (typeof topArenaRadius !== 'undefined' ? topArenaRadius : 50) - 7;
            if (_rx3 * _rx3 + _rz3 * _rz3 > _rr3 * _rr3) {
                hp2 = 0;
                document.getElementById('hp2').style.width = '0%';
                if (typeof checkKO === 'function') checkKO();
            }
        }
        if (typeof selectedMap === 'undefined' || selectedMap !== 'space') {
            p2.position.x = Math.max(-700, Math.min(700, p2.position.x));
            p2.position.z = Math.max(-700, Math.min(700, p2.position.z));
        }

        // Salva estado do jogador pra proxima frame
        aiState.lastP1State = st1;
    };

    // Substitui a referencia global
    updateCPU = window.updateCPU;

    console.log('[ImprovedAI] IA melhorada carregada! Dificuldade: ' + aiDifficulty);
    console.log('[ImprovedAI] Use: aiDifficulty = "easy" | "normal" | "hard" | "insane"');

}, 600);

// Funcao para mudar dificuldade em runtime
function setAIDifficulty(level) {
    if (AI_CONFIGS[level]) {
        aiDifficulty = level;
        console.log('[ImprovedAI] Dificuldade alterada para: ' + level);
    } else {
        console.warn('[ImprovedAI] Dificuldade invalida. Use: easy, normal, hard, insane');
    }
}
