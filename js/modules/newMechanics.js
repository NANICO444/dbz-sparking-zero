// New Mechanics - Aerial Combat, Emergency Burst, Ki Clash, Dramatic Finish

// ============================================================
// NEW MECHANICS - Dramatic Finish, Ki Clash, Aerial Combat,
// Emergency Burst, Combo Breaker, Enhanced AI
// ============================================================
(function(){
'use strict';

// === GLOBAL STATE FOR NEW MECHANICS ===
window.isAirborne1 = false; window.isAirborne2 = false;
window.jumpVelocity1 = 0; window.jumpVelocity2 = 0;
window.airCombo1 = 0; window.airCombo2 = 0;
window.burstCooldown1 = 0; window.burstCooldown2 = 0;
window.clashActive = false; window.clashTimer = 0;
window.clashPower1 = 0; window.clashPower2 = 0;
window.lastAttackType1 = ''; window.lastAttackType2 = '';
window.dramaticFinishPlaying = false;
window.wallBounceCount1 = 0; window.wallBounceCount2 = 0;

// ============ 1. AERIAL COMBAT SYSTEM ============
var GRAVITY = 0.015;
var JUMP_FORCE = 0.45;
var DOUBLE_JUMP_FORCE = 0.35;
var MAX_AIR_JUMPS = 1;
var airJumps1 = 0, airJumps2 = 0;

function doJump(isP1) {
    if(typeof gameOver!=='undefined'&&gameOver)return;
    if(typeof gamePaused!=='undefined'&&gamePaused)return;
    var airborne = isP1 ? isAirborne1 : isAirborne2;
    var jumps = isP1 ? airJumps1 : airJumps2;

    if(!airborne) {
        // Ground jump
        if(isP1) { jumpVelocity1 = JUMP_FORCE; isAirborne1 = true; airJumps1 = 0; }
        else { jumpVelocity2 = JUMP_FORCE; isAirborne2 = true; airJumps2 = 0; }
        if(typeof sfx==='function') sfx('charge');
        // Jump dust VFX
        var target = isP1 ? p1 : p2;
        if(target && typeof scene !== 'undefined') {
            for(var i=0;i<6;i++){
                (function(){
                    var geo=new THREE.SphereGeometry(0.1,4,4);
                    var mat=new THREE.MeshBasicMaterial({color:0xccccaa,transparent:true,opacity:0.6});
                    var dust=new THREE.Mesh(geo,mat);
                    dust.position.copy(target.position);
                    dust.position.x+=(Math.random()-0.5)*1.5;
                    dust.position.z+=(Math.random()-0.5)*1.5;
                    scene.add(dust);
                    var vx=(Math.random()-0.5)*0.05,vz=(Math.random()-0.5)*0.05;
                    var f=0,ti=setInterval(function(){f++;dust.position.x+=vx;dust.position.z+=vz;dust.position.y+=0.01;dust.material.opacity-=0.05;if(f>=12){clearInterval(ti);scene.remove(dust);}},20);
                })();
            }
        }
    } else if(jumps < MAX_AIR_JUMPS) {
        // Double jump
        if(isP1) { jumpVelocity1 = DOUBLE_JUMP_FORCE; airJumps1++; }
        else { jumpVelocity2 = DOUBLE_JUMP_FORCE; airJumps2++; }
        if(typeof sfx==='function') sfx('teleport');
    }
}

function doAirDash(isP1) {
    if(typeof gameOver!=='undefined'&&gameOver)return;
    var airborne = isP1 ? isAirborne1 : isAirborne2;
    if(!airborne) return;
    var gs = isP1 ? guardStamina1 : guardStamina2;
    if(gs < 80) return;
    if(isP1) guardStamina1 -= 80; else guardStamina2 -= 80;

    var attacker = isP1 ? p1 : p2;
    var defender = isP1 ? p2 : p1;
    if(!attacker || !defender) return;

    var dir = new THREE.Vector3().subVectors(defender.position, attacker.position).normalize();
    attacker.position.add(dir.multiplyScalar(Math.min(8, attacker.position.distanceTo(defender.position)-1.5)));
    if(typeof sfx==='function') sfx('charge');

    // Afterimage
    if(typeof VFX!=='undefined'&&VFX.afterimage) VFX.afterimage(attacker, 3, isP1?0x00aaff:0xff4400);
}

function doSlamDown(isP1) {
    if(typeof gameOver!=='undefined'&&gameOver)return;
    var airborne = isP1 ? isAirborne1 : isAirborne2;
    if(!airborne) return;
    // Rapid descent
    if(isP1) jumpVelocity1 = -0.8; else jumpVelocity2 = -0.8;
}

function tickAerialPhysics() {
    if(typeof GY==='undefined') return;
    // Player 1
    if(isAirborne1 && p1) {
        p1.position.y += jumpVelocity1;
        jumpVelocity1 -= GRAVITY;
        if(p1.position.y <= GY) {
            p1.position.y = GY;
            isAirborne1 = false;
            jumpVelocity1 = 0;
            airJumps1 = 0;
            airCombo1 = 0;
            // Landing impact
            if(jumpVelocity1 < -0.5 && typeof scene!=='undefined') {
                if(typeof VFX!=='undefined'&&VFX.shockwave) VFX.shockwave(p1.position, 0xccaa44, 2);
                if(typeof VFX!=='undefined'&&VFX.groundCrack) VFX.groundCrack(p1.position);
            }
        }
    }
    // Player 2
    if(isAirborne2 && p2) {
        p2.position.y += jumpVelocity2;
        jumpVelocity2 -= GRAVITY;
        if(p2.position.y <= GY) {
            p2.position.y = GY;
            isAirborne2 = false;
            jumpVelocity2 = 0;
            airJumps2 = 0;
            airCombo2 = 0;
        }
    }
}

// ============ 2. EMERGENCY BURST (Combo Breaker) ============
var BURST_KI_COST = 2;
var BURST_COOLDOWN = 600; // ~10 seconds at 60fps

function doEmergencyBurst(isP1) {
    if(typeof gameOver!=='undefined'&&gameOver)return;
    if(typeof gamePaused!=='undefined'&&gamePaused)return;

    var st = isP1 ? st1 : st2;
    var cd = isP1 ? burstCooldown1 : burstCooldown2;
    if(cd > 0) return;
    if(st !== 'hit' && st !== 'knockback') return;

    var kiNeeded = BURST_KI_COST;
    var ki = isP1 ? ki1 : ki2;
    if(ki < kiNeeded) return;

    // Execute burst
    if(isP1) {
        ki1 -= kiNeeded;
        st1 = 'idle'; at1 = 0;
        burstCooldown1 = BURST_COOLDOWN;
    } else {
        ki2 -= kiNeeded;
        st2 = 'idle'; at2 = 0;
        burstCooldown2 = BURST_COOLDOWN;
    }

    var target = isP1 ? p1 : p2;
    var enemy = isP1 ? p2 : p1;

    // Knockback the enemy
    if(target && enemy) {
        var push = new THREE.Vector3().subVectors(enemy.position, target.position).normalize().multiplyScalar(8);
        enemy.position.add(push);
        if(isP1) { st2 = 'knockback'; at2 = 0; }
        else { st1 = 'knockback'; at1 = 0; }
    }

    // VFX - massive burst
    var color = isP1 ? 'rgba(0,150,255,0.5)' : 'rgba(255,100,0,0.5)';
    _burstVFX(target, isP1);

    if(typeof sfx==='function') sfx('supercharge');
    if(typeof playVoiceClip==='function') playVoiceClip('counter');
}

function _burstVFX(target, isP1) {
    // Screen flash
    var fl = document.createElement('div');
    var col = isP1 ? 'rgba(0,150,255,0.4)' : 'rgba(255,100,0,0.4)';
    fl.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:97;pointer-events:none;background:radial-gradient(circle,'+col+',transparent 60%);transition:opacity 0.5s';
    document.body.appendChild(fl);
    setTimeout(function(){fl.style.opacity='0';},100);
    setTimeout(function(){fl.remove();},600);

    // Shockwave sphere
    if(target && typeof scene!=='undefined') {
        var geo = new THREE.SphereGeometry(0.5, 16, 16);
        var mat = new THREE.MeshBasicMaterial({color: isP1 ? 0x0088ff : 0xff4400, transparent:true, opacity:0.8, side:THREE.DoubleSide});
        var sphere = new THREE.Mesh(geo, mat);
        sphere.position.copy(target.position);
        sphere.position.y += 1.5;
        scene.add(sphere);
        var f=0, ti=setInterval(function(){
            f++;
            var s = 1 + f * 0.8;
            sphere.scale.set(s,s,s);
            sphere.material.opacity = 0.8 - f * 0.08;
            if(f >= 10){clearInterval(ti);scene.remove(sphere);}
        }, 20);
    }

    // Text
    var txt = document.createElement('div');
    txt.style.cssText = 'position:fixed;top:40%;left:50%;transform:translate(-50%,-50%);font-family:"Arial Black",sans-serif;font-size:2.5em;font-weight:900;color:'+(isP1?'#00aaff':'#ff6600')+';text-shadow:0 0 20px '+(isP1?'#0066ff':'#ff3300')+',0 0 40px '+(isP1?'#0066ff':'#ff3300')+';z-index:200;pointer-events:none;letter-spacing:6px;animation:szSpark 0.8s forwards';
    txt.textContent = 'BURST!';
    document.body.appendChild(txt);
    setTimeout(function(){txt.remove();},1000);

    // Screen shake
    var sk=0,ski=setInterval(function(){sk++;document.body.style.transform='translate('+(Math.random()*16-8)+'px,'+(Math.random()*16-8)+'px)';if(sk>=15){clearInterval(ski);document.body.style.transform='';}},30);
}

// ============ 3. KI CLASH SYSTEM ============
var CLASH_DURATION = 300; // ~5 seconds

function startKiClash() {
    if(clashActive) return;
    clashActive = true;
    clashTimer = CLASH_DURATION;
    clashPower1 = 50;
    clashPower2 = 50;

    if(typeof gamePaused!=='undefined') gamePaused = true;

    // Show clash UI
    var clashUI = document.createElement('div');
    clashUI.id = 'kiClashUI';
    clashUI.style.cssText = 'position:fixed;top:45%;left:50%;transform:translate(-50%,-50%);z-index:300;pointer-events:none;text-align:center';
    clashUI.innerHTML = '<div style="font-family:Arial Black;font-size:2em;color:#ffd700;text-shadow:0 0 20px #ff6600;letter-spacing:5px;margin-bottom:10px">KI CLASH!</div>' +
        '<div style="width:300px;height:20px;background:#111;border:2px solid #ffd700;border-radius:10px;overflow:hidden;position:relative">' +
        '<div id="clashBar1" style="position:absolute;left:0;top:0;width:50%;height:100%;background:linear-gradient(90deg,#0088ff,#00ccff);transition:width 0.1s"></div>' +
        '<div id="clashBar2" style="position:absolute;right:0;top:0;width:50%;height:100%;background:linear-gradient(90deg,#ff4400,#ff8800);transition:width 0.1s"></div>' +
        '<div style="position:absolute;left:50%;top:0;width:3px;height:100%;background:#fff;transform:translateX(-50%);z-index:1"></div>' +
        '</div>' +
        '<div style="font-family:Arial;font-size:0.8em;color:#aaa;margin-top:5px">P1: Aperte rapido! | P2: IA</div>';
    document.body.appendChild(clashUI);

    // Clash VFX
    if(p1 && p2 && typeof scene!=='undefined') {
        var mid = new THREE.Vector3().addVectors(p1.position, p2.position).multiplyScalar(0.5);
        mid.y += 2;
        var geo = new THREE.SphereGeometry(0.3, 12, 12);
        var mat = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.9});
        var clashSphere = new THREE.Mesh(geo, mat);
        clashSphere.position.copy(mid);
        scene.add(clashSphere);
        window._clashSphere = clashSphere;

        // Energy streams
        var _clashInterval = setInterval(function(){
            if(!clashActive){clearInterval(_clashInterval);return;}
            var s = 1 + Math.sin(Date.now()*0.01)*0.3;
            clashSphere.scale.set(s,s,s);
            clashSphere.material.color.setHex(Math.random()>0.5 ? 0x00aaff : 0xff6600);
            // Particles
            for(var i=0;i<3;i++){
                var pGeo=new THREE.SphereGeometry(0.05,4,4);
                var pMat=new THREE.MeshBasicMaterial({color:Math.random()>0.5?0x00ccff:0xff8800,transparent:true,opacity:0.8});
                var particle=new THREE.Mesh(pGeo,pMat);
                particle.position.copy(mid);
                particle.position.x+=(Math.random()-0.5)*2;
                particle.position.y+=(Math.random()-0.5)*2;
                particle.position.z+=(Math.random()-0.5)*2;
                scene.add(particle);
                var ff=0,tti=setInterval((function(pp){return function(){ff++;pp.material.opacity-=0.06;if(ff>=12){clearInterval(tti);scene.remove(pp);}}})(particle),20);
            }
        }, 50);
    }

    // Continuous shake
    var shakeI = setInterval(function(){
        if(!clashActive){clearInterval(shakeI);document.body.style.transform='';return;}
        document.body.style.transform='translate('+(Math.random()*6-3)+'px,'+(Math.random()*6-3)+'px)';
    }, 40);
}

function tickKiClash() {
    if(!clashActive) return;
    clashTimer--;

    // AI mashes for P2
    if(Math.random() < 0.3) clashPower2 = Math.min(100, clashPower2 + 1.5);
    // Decay both towards center
    clashPower1 = Math.max(0, clashPower1 - 0.1);
    clashPower2 = Math.max(0, clashPower2 - 0.1);

    // Update bars
    var total = clashPower1 + clashPower2;
    if(total > 0) {
        var pct1 = (clashPower1 / total) * 100;
        var b1 = document.getElementById('clashBar1');
        var b2 = document.getElementById('clashBar2');
        if(b1) b1.style.width = pct1 + '%';
        if(b2) b2.style.width = (100-pct1) + '%';
    }

    // Move clash sphere
    if(window._clashSphere && p1 && p2) {
        var t = total > 0 ? clashPower2 / total : 0.5;
        window._clashSphere.position.lerpVectors(p1.position, p2.position, t);
        window._clashSphere.position.y += 2;
    }

    if(clashTimer <= 0 || clashPower1 >= 90 || clashPower2 >= 90) {
        endKiClash(clashPower1 >= clashPower2);
    }
}

function endKiClash(p1Wins) {
    clashActive = false;
    if(typeof gamePaused!=='undefined') gamePaused = false;

    // Remove UI
    var ui = document.getElementById('kiClashUI');
    if(ui) ui.remove();

    // Remove sphere
    if(window._clashSphere && typeof scene!=='undefined') {
        scene.remove(window._clashSphere);
        window._clashSphere = null;
    }

    // Winner gets a big hit on loser
    var winner = p1Wins ? p1 : p2;
    var loser = p1Wins ? p2 : p1;
    if(winner && loser) {
        var dmg = 3000;
        if(p1Wins) { hp2 = Math.max(0, hp2 - dmg); st2='knockback'; at2=0; }
        else { hp1 = Math.max(0, hp1 - dmg); st1='knockback'; at1=0; }

        var push = new THREE.Vector3().subVectors(loser.position, winner.position).normalize().multiplyScalar(15);
        loser.position.add(push);
    }

    // Explosion VFX
    var fl = document.createElement('div');
    fl.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:97;pointer-events:none;background:rgba(255,255,255,0.6);transition:opacity 0.5s';
    document.body.appendChild(fl);
    setTimeout(function(){fl.style.opacity='0';},100);
    setTimeout(function(){fl.remove();},600);

    var sk=0,ski=setInterval(function(){sk++;document.body.style.transform='translate('+(Math.random()*20-10)+'px,'+(Math.random()*20-10)+'px)';if(sk>=20){clearInterval(ski);document.body.style.transform='';}},25);

    if(typeof sfx==='function') sfx('chargeRelease');

    // Winner text
    var txt = document.createElement('div');
    txt.style.cssText = 'position:fixed;top:35%;left:50%;transform:translate(-50%,-50%);font-family:"Arial Black",sans-serif;font-size:2em;font-weight:900;color:#ffd700;text-shadow:0 0 20px #ff6600;z-index:200;pointer-events:none;letter-spacing:4px';
    txt.textContent = (p1Wins ? 'P1' : 'P2') + ' VENCEU O CLASH!';
    document.body.appendChild(txt);
    setTimeout(function(){txt.remove();},2000);

    if(typeof checkKO==='function') checkKO();
}

// ============ 4. DRAMATIC FINISH SYSTEM ============
var DRAMATIC_PAIRS = [
    {atk:'Goku',def:'Frieza',text:'KAMEHAMEHA!!!',color:'#00aaff',bg:'rgba(0,100,255,0.3)'},
    {atk:'Vegeta',def:'Goku',text:'FINAL FLASH!!',color:'#ffd700',bg:'rgba(255,200,0,0.3)'},
    {atk:'Gohan',def:'Cell',text:'FATHER-SON KAMEHAMEHA!!',color:'#ffd700',bg:'rgba(255,255,0,0.3)'},
    {atk:'Broly',def:'*',text:'WRAAAGH!!!',color:'#00ff00',bg:'rgba(0,255,0,0.2)'},
    {atk:'Frieza',def:'*',text:'THIS IS THE END!',color:'#aa00ff',bg:'rgba(150,0,255,0.3)'},
    {atk:'*',def:'*',text:'DRAMATIC FINISH!',color:'#ffd700',bg:'rgba(255,200,0,0.3)'}
];

function checkDramaticFinish(isP1, attackType) {
    if(dramaticFinishPlaying) return false;
    var hp = isP1 ? hp2 : hp1;
    if(hp > 0) return false;

    // Only on special/ultimate moves or heavy charged hits
    var isDramatic = (attackType === 'beam' || attackType === 'ultimate' ||
                      attackType === 'heavyPunch' || attackType === 'heavyKick');
    if(!isDramatic) return false;

    // 40% chance on qualifying hits
    if(Math.random() > 0.4) return false;

    playDramaticFinish(isP1);
    return true;
}

function playDramaticFinish(isP1) {
    dramaticFinishPlaying = true;
    if(typeof gamePaused!=='undefined') gamePaused = true;

    // Find matching pair
    var pair = DRAMATIC_PAIRS[DRAMATIC_PAIRS.length-1]; // default

    // Slow motion effect
    var overlay = document.createElement('div');
    overlay.id = 'dramaticOverlay';
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:500;pointer-events:none;background:rgba(0,0,0,0);transition:background 0.5s';
    document.body.appendChild(overlay);

    // Fade to black
    setTimeout(function(){ overlay.style.background = 'rgba(0,0,0,0.7)'; }, 100);

    // Flash lines
    setTimeout(function(){
        var lines = document.createElement('canvas');
        lines.id = 'dramaticLines';
        lines.width = window.innerWidth;
        lines.height = window.innerHeight;
        lines.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:501;pointer-events:none;opacity:0.6';
        document.body.appendChild(lines);
        var ctx = lines.getContext('2d');
        var cx = lines.width/2, cy = lines.height/2;
        for(var i=0;i<60;i++){
            var angle = Math.random()*Math.PI*2;
            var d1 = Math.random()*50+50;
            var d2 = d1 + Math.random()*400+200;
            ctx.strokeStyle = 'rgba(255,220,100,'+(Math.random()*0.5+0.2)+')';
            ctx.lineWidth = Math.random()*3+1;
            ctx.beginPath();
            ctx.moveTo(cx+Math.cos(angle)*d1, cy+Math.sin(angle)*d1);
            ctx.lineTo(cx+Math.cos(angle)*d2, cy+Math.sin(angle)*d2);
            ctx.stroke();
        }
    }, 500);

    // DRAMATIC FINISH text
    setTimeout(function(){
        var txt = document.createElement('div');
        txt.id = 'dramaticText';
        txt.style.cssText = 'position:fixed;top:45%;left:50%;transform:translate(-50%,-50%) scale(0.3);font-family:"Arial Black",sans-serif;font-size:3.5em;font-weight:900;color:'+pair.color+';text-shadow:0 0 30px '+pair.color+',0 0 60px '+pair.color+',4px 4px 0 #000;z-index:502;pointer-events:none;letter-spacing:8px;transition:transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);white-space:nowrap';
        txt.textContent = pair.text;
        document.body.appendChild(txt);
        setTimeout(function(){ txt.style.transform = 'translate(-50%,-50%) scale(1)'; }, 50);

        // Sub text
        var sub = document.createElement('div');
        sub.style.cssText = 'position:fixed;top:55%;left:50%;transform:translate(-50%,-50%);font-family:"Arial Black",sans-serif;font-size:1.2em;color:#fff;text-shadow:0 0 10px #ff6600;z-index:502;pointer-events:none;letter-spacing:4px;opacity:0;transition:opacity 0.5s';
        sub.textContent = (isP1 ? 'JOGADOR 1' : 'JOGADOR 2') + ' VENCE!';
        document.body.appendChild(sub);
        setTimeout(function(){ sub.style.opacity = '1'; }, 300);
    }, 1000);

    // Screen flash
    setTimeout(function(){
        overlay.style.background = 'rgba(255,255,255,0.8)';
        setTimeout(function(){ overlay.style.background = 'rgba(0,0,0,0.5)'; }, 200);
    }, 800);

    // Heavy screen shake
    var sk=0,ski=setInterval(function(){
        sk++;
        document.body.style.transform='translate('+(Math.random()*10-5)+'px,'+(Math.random()*10-5)+'px)';
        if(sk>=30){clearInterval(ski);document.body.style.transform='';}
    },40);

    if(typeof sfx==='function') sfx('supercharge');

    // Cleanup after 4 seconds
    setTimeout(function(){
        dramaticFinishPlaying = false;
        if(typeof gamePaused!=='undefined') gamePaused = false;
        var el;
        el = document.getElementById('dramaticOverlay'); if(el) el.remove();
        el = document.getElementById('dramaticLines'); if(el) el.remove();
        el = document.getElementById('dramaticText'); if(el) el.remove();
        // Remove sub text too
        var subs = document.querySelectorAll('div');
        subs.forEach(function(s){ if(s.textContent && s.textContent.indexOf('VENCE!')>-1 && s.style.zIndex==='502') s.remove(); });
    }, 4000);
}

// ============ 5. WALL BOUNCE COMBO EXTENSION ============
function checkWallBounce(target, isP1) {
    if(!target) return;
    var WALL_LIMIT = 25;
    if(Math.abs(target.position.x) >= WALL_LIMIT || Math.abs(target.position.z) >= WALL_LIMIT) {
        // Bounce back
        if(target.position.x >= WALL_LIMIT) target.position.x = WALL_LIMIT - 2;
        if(target.position.x <= -WALL_LIMIT) target.position.x = -WALL_LIMIT + 2;
        if(target.position.z >= WALL_LIMIT) target.position.z = WALL_LIMIT - 2;
        if(target.position.z <= -WALL_LIMIT) target.position.z = -WALL_LIMIT + 2;

        // Wall splat damage
        var dmg = 300;
        if(isP1) hp1 = Math.max(0, hp1 - dmg);
        else hp2 = Math.max(0, hp2 - dmg);

        // VFX
        if(typeof VFX!=='undefined'&&VFX.shockwave) VFX.shockwave(target.position, 0xffaa00, 4);
        if(typeof VFX!=='undefined'&&VFX.speedLines) VFX.speedLines(5);

        // Bounce velocity
        if(isP1) { jumpVelocity1 = 0.2; isAirborne1 = true; }
        else { jumpVelocity2 = 0.2; isAirborne2 = true; }

        if(typeof sfx==='function') sfx('hit');
        if(typeof checkKO==='function') checkKO();
    }
}

// ============ 6. ENHANCED AI - USES NEW MECHANICS ============
function tickEnhancedAI() {
    if(typeof gameOver!=='undefined'&&gameOver) return;
    if(typeof gamePaused!=='undefined'&&gamePaused) return;
    if(!p2 || !p1) return;

    var dist = p1.position.distanceTo(p2.position);
    var hp2pct = stats2 ? hp2/stats2.hp : 1;

    // AI uses Emergency Burst when in hitstun (30% chance per tick)
    if((st2==='hit'||st2==='knockback') && burstCooldown2<=0 && ki2>=BURST_KI_COST && Math.random()<0.02) {
        doEmergencyBurst(false);
    }

    // AI uses Jump to avoid projectiles
    if(!isAirborne2 && typeof lastAttackType1!=='undefined' && lastAttackType1==='beam' && Math.random()<0.03) {
        doJump(false);
    }

    // AI jumps for aerial combos (rare)
    if(!isAirborne2 && dist < 6 && Math.random() < 0.005) {
        doJump(false);
    }

    // AI does slam down when airborne above enemy
    if(isAirborne2 && p2.position.y > GY + 3 && dist < 5 && Math.random() < 0.05) {
        doSlamDown(false);
    }

    // AI wall bounce recovery
    checkWallBounce(p2, false);
}

// ============ 7. KEYBOARD BINDINGS ============
setTimeout(function(){
    document.addEventListener('keydown', function(e){
        if(typeof gameOver!=='undefined'&&gameOver) return;
        if(typeof gamePaused!=='undefined'&&gamePaused&&!clashActive) return;
        var k = e.key.toLowerCase();

        // Space = Jump
        if(k === ' ' || e.code === 'Space') {
            e.preventDefault();
            doJump(true);
        }

        // G = Emergency Burst
        if(k === 'g') {
            e.preventDefault();
            doEmergencyBurst(true);
        }

        // F = Air Dash (while airborne)
        if(k === 'f' && isAirborne1) {
            e.preventDefault();
            doAirDash(true);
        }

        // S + Down = Slam Down (while airborne)
        if(k === 's' && isAirborne1) {
            e.preventDefault();
            doSlamDown(true);
        }

        // Clash mashing (while clash active)
        if(clashActive && (k === 'a' || k === 'd' || k === 'w' || k === ' ')) {
            clashPower1 = Math.min(100, clashPower1 + 2.5);
        }
    });
}, 400);

// ============ 8. PATCH KO CHECK FOR DRAMATIC FINISH ============
setTimeout(function(){
    if(typeof checkKO!=='function') return;
    if(checkKO._dramaticPatched) return;
    var _origKO = checkKO;
    window.checkKO = function(){
        // Check if dramatic finish should play
        if(hp2 <= 0 && !dramaticFinishPlaying) {
            if(checkDramaticFinish(true, lastAttackType1)) return;
        }
        if(hp1 <= 0 && !dramaticFinishPlaying) {
            if(checkDramaticFinish(false, lastAttackType2)) return;
        }
        _origKO();
    };
    checkKO._dramaticPatched = true;
}, 4000);

// ============ 9. PATCH ANIMATE FOR PHYSICS TICK ============
setTimeout(function(){
    function patch(){
        if(typeof animate==='function' && !animate._newMechPatched) {
            var old = animate;
            animate = function(){
                old();
                tickAerialPhysics();
                tickKiClash();
                tickEnhancedAI();
                if(burstCooldown1>0) burstCooldown1--;
                if(burstCooldown2>0) burstCooldown2--;
                checkWallBounce(p1, true);
            };
            animate._newMechPatched = true;
        }
    }
    setTimeout(patch, 1500);
    setTimeout(patch, 5000);
}, 0);

// ============ 10. BEAM CLASH TRIGGER ============
// When both players fire beams simultaneously
setTimeout(function(){
    if(typeof fireSpecial!=='function') return;
    if(fireSpecial._clashPatched) return;
    var _origFire = fireSpecial;
    window.fireSpecial = function(isP1){
        if(isP1) lastAttackType1 = 'beam';
        else lastAttackType2 = 'beam';

        // Check if both players are firing
        if(lastAttackType1==='beam' && lastAttackType2==='beam' && !clashActive) {
            lastAttackType1 = ''; lastAttackType2 = '';
            startKiClash();
            return;
        }

        _origFire(isP1);

        // Reset after a short window
        setTimeout(function(){
            if(isP1) lastAttackType1 = '';
            else lastAttackType2 = '';
        }, 500);
    };
    fireSpecial._clashPatched = true;
}, 4500);

// ============ HUD - BURST INDICATOR ============
setTimeout(function(){
    // Burst ready indicator
    var bi = document.createElement('div');
    bi.id = 'szBurstInd';
    bi.style.cssText = 'position:fixed;bottom:115px;left:10px;font-size:8px;color:#00aaff;font-family:Arial Black;z-index:200;opacity:0.5;transition:all 0.3s';
    bi.textContent = 'BURST';
    document.body.appendChild(bi);

    // Air state indicator
    var ai = document.createElement('div');
    ai.id = 'szAirInd';
    ai.style.cssText = 'position:fixed;bottom:130px;left:10px;font-size:8px;color:#aaa;font-family:Arial Black;z-index:200;opacity:0;transition:opacity 0.2s';
    ai.textContent = 'AIR';
    document.body.appendChild(ai);

    // Update HUD
    setInterval(function(){
        var burst = document.getElementById('szBurstInd');
        if(burst) {
            if(burstCooldown1 > 0) {
                burst.style.opacity = '0.2';
                burst.style.color = '#666';
                burst.textContent = 'BURST (' + Math.ceil(burstCooldown1/60) + 's)';
            } else if(ki1 >= BURST_KI_COST && (st1==='hit'||st1==='knockback')) {
                burst.style.opacity = '1';
                burst.style.color = '#00ffaa';
                burst.textContent = 'BURST READY!';
                burst.style.textShadow = '0 0 8px #00ffaa';
            } else {
                burst.style.opacity = '0.5';
                burst.style.color = '#00aaff';
                burst.textContent = 'BURST';
                burst.style.textShadow = '';
            }
        }

        var airInd = document.getElementById('szAirInd');
        if(airInd) {
            airInd.style.opacity = isAirborne1 ? '1' : '0';
            airInd.style.color = isAirborne1 ? '#00ccff' : '#aaa';
        }
    }, 50);
}, 600);

// ============ CONTROLS HELP ============
setTimeout(function(){
    var help = document.createElement('div');
    help.id = 'newMechHelp';
    help.style.cssText = 'position:fixed;bottom:5px;left:50%;transform:translateX(-50%);font-size:7px;color:rgba(255,255,255,0.4);font-family:Arial;z-index:200;pointer-events:none;text-align:center;white-space:nowrap';
    help.textContent = 'SPACE=Pular | F=Dash Aereo | S(ar)=Slam | G=Burst | T=Transform | Y=MaxPower | U=DragonDash | Z=JustGuard | C=ZCounter | B=Revenge | N=Percepao | H=StepIn | J=Sway | Shift+V=ZVanish';
    document.body.appendChild(help);
}, 800);

console.log('[NEW] Aerial Combat, Emergency Burst, Ki Clash, Dramatic Finish - Loaded!');
console.log('[NEW] Keys: SPACE=Jump F=AirDash S(air)=SlamDown G=Burst');
})();
