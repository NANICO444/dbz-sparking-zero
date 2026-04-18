// ============================================================
//  BEAM VFX PLUGIN - Kamehameha Beams, Auras, Explosions
//  Loads AFTER game.js - uses global THREE, scene, camera, etc.
// ============================================================

(function(){
'use strict';

// Wait for game.js to load
setTimeout(function(){

if(typeof THREE === 'undefined' || typeof scene === 'undefined'){
    console.warn('[BeamVFX] THREE or scene not ready, retrying...');
    setTimeout(arguments.callee, 500);
    return;
}

console.log('[BeamVFX] Initializing beam & aura VFX system...');

// ============================================================
//  PARTICLE POOL (pre-allocate 200 spheres)
// ============================================================
var POOL_SIZE = 200;
var _particlePool = [];
var _particlePoolUsed = [];
var _poolGeo = new THREE.SphereGeometry(0.06, 4, 4);

function _initPool(){
    for(var i = 0; i < POOL_SIZE; i++){
        var mat = new THREE.MeshBasicMaterial({color:0x44aaff, transparent:true, opacity:0, depthWrite:false});
        var mesh = new THREE.Mesh(_poolGeo, mat);
        mesh.visible = false;
        mesh.userData._poolIndex = i;
        mesh.userData._inUse = false;
        scene.add(mesh);
        _particlePool.push(mesh);
    }
}

function _getParticle(color, size, opacity){
    for(var i = 0; i < POOL_SIZE; i++){
        var p = _particlePool[i];
        if(!p.userData._inUse){
            p.userData._inUse = true;
            p.visible = true;
            p.material.color.setHex(color || 0x44aaff);
            p.material.opacity = opacity !== undefined ? opacity : 0.8;
            var s = size || 1;
            p.scale.set(s, s, s);
            return p;
        }
    }
    return null; // pool exhausted
}

function _returnParticle(p){
    if(!p || !p.userData) return;
    p.userData._inUse = false;
    p.visible = false;
    p.position.set(0, -100, 0);
}

_initPool();

// ============================================================
//  UTILITY: dispose helper
// ============================================================
function _dispose(obj){
    if(!obj) return;
    if(obj.geometry && obj.geometry !== _poolGeo){
        obj.geometry.dispose();
    }
    if(obj.material){
        if(Array.isArray(obj.material)){
            obj.material.forEach(function(m){ m.dispose(); });
        } else {
            obj.material.dispose();
        }
    }
}

function _removeFromScene(obj){
    if(!obj) return;
    scene.remove(obj);
    _dispose(obj);
}

// ============================================================
//  CHARACTER COLOR MAP
// ============================================================
function _getCharColor(charName){
    if(!charName) return 0x44aaff;
    var n = charName.toLowerCase();
    if(n.indexOf('goku') !== -1){
        if(n.indexOf('black') !== -1 || n.indexOf('rose') !== -1) return 0xff44aa;
        if(n.indexOf('ultra instinct') !== -1) return 0xccccff;
        if(n.indexOf('blue') !== -1) return 0x00ccff;
        return 0x44aaff;
    }
    if(n.indexOf('vegeta') !== -1){
        if(n.indexOf('blue') !== -1) return 0x0088ff;
        if(n.indexOf('ultra ego') !== -1) return 0x8800cc;
        return 0xffcc00;
    }
    if(n.indexOf('frieza') !== -1 || n.indexOf('cooler') !== -1){
        if(n.indexOf('golden') !== -1) return 0xffdd00;
        return 0xaa00ff;
    }
    if(n.indexOf('broly') !== -1) return 0x44ff44;
    if(n.indexOf('cell') !== -1) return 0x88ff00;
    if(n.indexOf('buu') !== -1 || n.indexOf('boo') !== -1) return 0xff44cc;
    if(n.indexOf('beerus') !== -1) return 0xcc44ff;
    if(n.indexOf('hit') !== -1) return 0xcc00ff;
    if(n.indexOf('gogeta') !== -1 || n.indexOf('vegito') !== -1 || n.indexOf('gotenks') !== -1) return 0xffaa00;
    if(n.indexOf('gohan') !== -1) return 0xffff44;
    if(n.indexOf('trunks') !== -1) return 0x4488ff;
    if(n.indexOf('piccolo') !== -1) return 0x44ff88;
    if(n.indexOf('krillin') !== -1 || n.indexOf('kuririn') !== -1) return 0xffaa44;
    return 0x44aaff;
}

// ============================================================
//  1. KAMEHAMEHA BEAM VISUAL
// ============================================================
var _activeBeams = {};

function _createKameBeam(playerIndex){
    var id = 'beam' + playerIndex;
    if(_activeBeams[id]) _destroyKameBeam(playerIndex);

    var attacker = playerIndex === 1 ? p1 : p2;
    var defender = playerIndex === 1 ? p2 : p1;
    if(!attacker || !defender) return;

    var charName = playerIndex === 1 ? (typeof selectedChar1 !== 'undefined' ? selectedChar1 : '') :
                                       (typeof selectedChar2 !== 'undefined' ? selectedChar2 : '');
    var beamColor = _getCharColor(charName);

    // Outer glow cylinder
    var outerGeo = new THREE.CylinderGeometry(0.6, 0.6, 1, 12, 1, true);
    var outerMat = new THREE.MeshBasicMaterial({
        color: beamColor, transparent: true, opacity: 0.3,
        side: THREE.DoubleSide, depthWrite: false
    });
    var outerCyl = new THREE.Mesh(outerGeo, outerMat);

    // Inner glow cylinder (white core)
    var innerGeo = new THREE.CylinderGeometry(0.25, 0.25, 1, 10, 1, true);
    var innerMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.8,
        depthWrite: false
    });
    var innerCyl = new THREE.Mesh(innerGeo, innerMat);

    // Impact sphere
    var impactGeo = new THREE.SphereGeometry(0.8, 10, 10);
    var impactMat = new THREE.MeshBasicMaterial({
        color: beamColor, transparent: true, opacity: 0.6, depthWrite: false
    });
    var impactSphere = new THREE.Mesh(impactGeo, impactMat);

    // Origin sphere (charge point)
    var originGeo = new THREE.SphereGeometry(0.5, 8, 8);
    var originMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false
    });
    var originSphere = new THREE.Mesh(originGeo, originMat);

    scene.add(outerCyl);
    scene.add(innerCyl);
    scene.add(impactSphere);
    scene.add(originSphere);

    // Beam particles along path
    var beamParticles = [];
    for(var i = 0; i < 20; i++){
        var bp = _getParticle(beamColor, 0.5 + Math.random() * 0.8, 0.5);
        if(bp){
            bp.userData._beamT = i / 20;
            bp.userData._beamSpeed = 0.01 + Math.random() * 0.02;
            bp.userData._beamOffset = (Math.random() - 0.5) * 0.6;
            beamParticles.push(bp);
        }
    }

    // PointLight at impact
    var impactLight = new THREE.PointLight(beamColor, 2, 15);
    scene.add(impactLight);

    _activeBeams[id] = {
        outerCyl: outerCyl,
        innerCyl: innerCyl,
        impactSphere: impactSphere,
        originSphere: originSphere,
        impactLight: impactLight,
        particles: beamParticles,
        playerIndex: playerIndex,
        beamColor: beamColor,
        frame: 0
    };
}

function _updateKameBeam(id){
    var beam = _activeBeams[id];
    if(!beam) return;

    var attacker = beam.playerIndex === 1 ? p1 : p2;
    var defender = beam.playerIndex === 1 ? p2 : p1;
    if(!attacker || !defender) return;

    beam.frame++;
    var t = beam.frame * 0.05;

    // Positions
    var startPos = attacker.position.clone();
    startPos.y += 2;
    var endPos = defender.position.clone();
    endPos.y += 1.5;

    var dir = new THREE.Vector3().subVectors(endPos, startPos);
    var dist = dir.length();
    var midPos = startPos.clone().add(dir.clone().multiplyScalar(0.5));

    // Pulse effect
    var pulse = 1 + Math.sin(t * 8) * 0.15;
    var outerPulse = 1 + Math.sin(t * 6) * 0.2;

    // Orient cylinders along beam direction
    var up = new THREE.Vector3(0, 1, 0);
    var quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());

    // Outer cylinder
    beam.outerCyl.position.copy(midPos);
    beam.outerCyl.quaternion.copy(quat);
    beam.outerCyl.scale.set(0.6 * outerPulse, dist, 0.6 * outerPulse);
    beam.outerCyl.material.opacity = 0.25 + Math.sin(t * 10) * 0.1;

    // Inner cylinder
    beam.innerCyl.position.copy(midPos);
    beam.innerCyl.quaternion.copy(quat);
    beam.innerCyl.scale.set(0.25 * pulse, dist, 0.25 * pulse);
    beam.innerCyl.material.opacity = 0.7 + Math.sin(t * 12) * 0.15;

    // Impact sphere
    beam.impactSphere.position.copy(endPos);
    var impScale = 0.8 + Math.sin(t * 15) * 0.3;
    beam.impactSphere.scale.set(impScale, impScale, impScale);
    beam.impactSphere.material.opacity = 0.5 + Math.sin(t * 10) * 0.2;

    // Origin sphere
    beam.originSphere.position.copy(startPos);
    var oriScale = 0.4 + Math.sin(t * 12) * 0.15;
    beam.originSphere.scale.set(oriScale, oriScale, oriScale);

    // Impact light
    beam.impactLight.position.copy(endPos);
    beam.impactLight.intensity = 1.5 + Math.sin(t * 8) * 0.8;

    // Beam particles
    for(var i = 0; i < beam.particles.length; i++){
        var bp = beam.particles[i];
        bp.userData._beamT += bp.userData._beamSpeed;
        if(bp.userData._beamT > 1) bp.userData._beamT -= 1;

        var pt = bp.userData._beamT;
        var pos = startPos.clone().lerp(endPos, pt);
        var offset = bp.userData._beamOffset;
        // Spiral around beam
        var angle = pt * Math.PI * 4 + t * 3 + i;
        pos.x += Math.cos(angle) * offset;
        pos.z += Math.sin(angle) * offset;

        bp.position.copy(pos);
        bp.material.opacity = 0.4 + Math.sin(t * 5 + i) * 0.2;
    }
}

function _destroyKameBeam(playerIndex){
    var id = 'beam' + playerIndex;
    var beam = _activeBeams[id];
    if(!beam) return;

    _removeFromScene(beam.outerCyl);
    _removeFromScene(beam.innerCyl);
    _removeFromScene(beam.impactSphere);
    _removeFromScene(beam.originSphere);
    scene.remove(beam.impactLight);
    if(beam.impactLight) beam.impactLight.dispose();

    for(var i = 0; i < beam.particles.length; i++){
        _returnParticle(beam.particles[i]);
    }

    delete _activeBeams[id];
}

// ============================================================
//  2. KI BLAST VISUAL MELHORADO (monkey-patch createBlast)
// ============================================================
var _blastTrails = [];

if(typeof createBlast === 'function' && !createBlast._beamVFXPatched){
    var _origCreateBlast = createBlast;
    createBlast = function(from, isP1){
        _origCreateBlast(from, isP1);

        // Add glow light and trail to the last blast created
        if(typeof blasts !== 'undefined' && blasts.length > 0){
            var lastBlast = blasts[blasts.length - 1];
            if(lastBlast && lastBlast.mesh){
                var charName = isP1 ? (typeof selectedChar1 !== 'undefined' ? selectedChar1 : '') :
                                      (typeof selectedChar2 !== 'undefined' ? selectedChar2 : '');
                var blastColor = _getCharColor(charName);

                // Glow PointLight
                var light = new THREE.PointLight(blastColor, 1.5, 8);
                lastBlast.mesh.add(light);
                lastBlast._beamVFXLight = light;

                // Color based on character
                if(lastBlast.mesh.material){
                    lastBlast.mesh.material.color.setHex(blastColor);
                }
                // Glow child too
                if(lastBlast.mesh.children.length > 0 && lastBlast.mesh.children[0].material){
                    var glowColor = blastColor;
                    lastBlast.mesh.children[0].material.color.setHex(glowColor);
                }

                // Trail setup
                _blastTrails.push({
                    blast: lastBlast,
                    color: blastColor,
                    trailParticles: [],
                    spawnTimer: 0
                });
            }
        }
    };
    createBlast._beamVFXPatched = true;
}

function _updateBlastTrails(){
    for(var i = _blastTrails.length - 1; i >= 0; i--){
        var trail = _blastTrails[i];
        var blast = trail.blast;

        // Check if blast still exists
        if(!blast || !blast.mesh || !blast.mesh.parent){
            // Cleanup trail particles
            for(var j = 0; j < trail.trailParticles.length; j++){
                _returnParticle(trail.trailParticles[j].p);
            }
            _blastTrails.splice(i, 1);
            continue;
        }

        // Spawn trail particle every 2 frames
        trail.spawnTimer++;
        if(trail.spawnTimer % 2 === 0){
            var tp = _getParticle(trail.color, 0.4 + Math.random() * 0.3, 0.6);
            if(tp){
                tp.position.copy(blast.mesh.position);
                tp.position.x += (Math.random() - 0.5) * 0.3;
                tp.position.y += (Math.random() - 0.5) * 0.3;
                tp.position.z += (Math.random() - 0.5) * 0.3;
                trail.trailParticles.push({p: tp, life: 15});
            }
        }

        // Update trail particles
        for(var j = trail.trailParticles.length - 1; j >= 0; j--){
            var tp = trail.trailParticles[j];
            tp.life--;
            tp.p.material.opacity -= 0.04;
            var s = tp.p.scale.x * 0.95;
            tp.p.scale.set(s, s, s);
            if(tp.life <= 0 || tp.p.material.opacity <= 0){
                _returnParticle(tp.p);
                trail.trailParticles.splice(j, 1);
            }
        }

        // Update glow light intensity
        if(blast._beamVFXLight){
            blast._beamVFXLight.intensity = 1 + Math.sin(trail.spawnTimer * 0.3) * 0.5;
        }
    }
}

// ============================================================
//  3. AURAS POR TRANSFORMACAO
// ============================================================
var _auraData = { p1: null, p2: null };

function _getFormFromChar(charName){
    if(!charName) return 'base';
    var n = charName.toLowerCase();
    if(n.indexOf('ultra instinct') !== -1) return 'ultrainstinct';
    if(n.indexOf('ultra ego') !== -1) return 'ultraego';
    if(n.indexOf('rose') !== -1) return 'rose';
    if(n.indexOf('blue') !== -1) return 'ssjblue';
    if(n.indexOf('super saiyan 4') !== -1 || n.indexOf('ssj4') !== -1) return 'ssj3'; // ssj4 uses ssj3-style massive aura
    if(n.indexOf('super saiyan 3') !== -1 || n.indexOf('ssj3') !== -1) return 'ssj3';
    if(n.indexOf('super saiyan 2') !== -1 || n.indexOf('ssj2') !== -1) return 'ssj2';
    if(n.indexOf('super saiyan') !== -1 || n.indexOf('ssj') !== -1) return 'ssj';
    if(n.indexOf('golden') !== -1) return 'ssj'; // golden frieza = gold aura like SSJ
    return 'base';
}

var _auraColors = {
    'base':          {flame: 0xffffff, light: 0xffffff, intensity: 0.3},
    'ssj':           {flame: 0xffdd00, light: 0xffcc00, intensity: 1.0},
    'ssj2':          {flame: 0xffdd00, light: 0xffcc00, intensity: 1.2, lightning: true},
    'ssj3':          {flame: 0xffdd00, light: 0xffcc00, intensity: 1.8, lightning: true, massive: true},
    'ssjblue':       {flame: 0x00ccff, light: 0x0088ff, intensity: 1.2, sparkle: true},
    'rose':          {flame: 0xff44aa, light: 0xff2288, intensity: 1.1},
    'ultrainstinct': {flame: 0xccccee, light: 0xaaaadd, intensity: 1.0, ripple: true},
    'ultraego':      {flame: 0x6600aa, light: 0x5500aa, intensity: 1.2}
};

function _createAura(playerId, form){
    _destroyAura(playerId);

    var config = _auraColors[form] || _auraColors['base'];
    if(form === 'base' && config.intensity < 0.5) return; // no aura for base form

    var target = playerId === 'p1' ? p1 : p2;
    if(!target) return;

    var aura = {
        form: form,
        config: config,
        particles: [],
        light: null,
        lightnings: [],
        frame: 0
    };

    // Flame particles (Points system)
    var particleCount = config.massive ? 120 : 60;
    var positions = new Float32Array(particleCount * 3);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var mat = new THREE.PointsMaterial({
        color: config.flame,
        size: config.massive ? 0.25 : 0.18,
        transparent: true,
        opacity: 0.7 * config.intensity,
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    var points = new THREE.Points(geo, mat);
    scene.add(points);
    aura.flamePts = points;
    aura.flameCount = particleCount;

    // PointLight
    var light = new THREE.PointLight(config.light, config.intensity * 2, config.massive ? 20 : 12);
    target.add(light);
    light.position.set(0, 2, 0);
    aura.light = light;

    // Lightning bolts for SSJ2+
    if(config.lightning){
        aura.lightnings = [];
        aura.lightningFrame = 0;
    }

    // Sparkle particles for SSJ Blue
    if(config.sparkle){
        aura.sparkles = [];
    }

    _auraData[playerId] = aura;
}

function _destroyAura(playerId){
    var aura = _auraData[playerId];
    if(!aura) return;

    if(aura.flamePts){
        _removeFromScene(aura.flamePts);
    }
    if(aura.light){
        var target = playerId === 'p1' ? p1 : p2;
        if(target) target.remove(aura.light);
        aura.light.dispose();
    }
    // Remove lightnings
    if(aura.lightnings){
        for(var i = 0; i < aura.lightnings.length; i++){
            _removeFromScene(aura.lightnings[i]);
        }
    }
    // Remove sparkles
    if(aura.sparkles){
        for(var i = 0; i < aura.sparkles.length; i++){
            _returnParticle(aura.sparkles[i]);
        }
    }

    _auraData[playerId] = null;
}

function createLightning(origin, radius){
    var points = [];
    var pos = origin.clone();
    for(var i = 0; i < 8; i++){
        pos = pos.clone().add(new THREE.Vector3(
            (Math.random() - 0.5) * radius,
            (Math.random() - 0.5) * radius,
            (Math.random() - 0.5) * radius
        ));
        points.push(pos.clone());
    }
    var geo = new THREE.BufferGeometry().setFromPoints(points);
    var mat = new THREE.LineBasicMaterial({color: 0x4444ff, linewidth: 2, transparent: true, opacity: 0.8});
    return new THREE.Line(geo, mat);
}

function _updateAuraSystem(){
    var players = {p1: p1, p2: p2};

    for(var playerId in _auraData){
        var aura = _auraData[playerId];
        if(!aura) continue;

        var target = players[playerId];
        if(!target) continue;

        aura.frame++;
        var t = aura.frame * 0.03;
        var config = aura.config;

        // Update flame particles
        if(aura.flamePts){
            var pos = aura.flamePts.geometry.attributes.position;
            var N = aura.flameCount;
            var radius = config.massive ? 1.5 : 0.9;
            var height = config.massive ? 5 : 3.5;

            for(var i = 0; i < N; i++){
                var angle = (i / N) * Math.PI * 2 + t * (1.5 + i * 0.01);
                var r = radius + Math.sin(t * 3 + i * 0.4) * 0.4;
                var vy = ((i / N) * height) + Math.sin(t * 2 + i * 0.3) * 0.5;

                // Massive: particles go in all directions
                if(config.massive){
                    r += Math.sin(t * 5 + i * 0.7) * 0.6;
                    var extraX = Math.sin(t * 4 + i) * 0.4;
                    var extraZ = Math.cos(t * 3.5 + i * 1.3) * 0.4;
                    pos.setXYZ(i,
                        target.position.x + r * Math.cos(angle) + extraX,
                        target.position.y + 1 + (vy % height),
                        target.position.z + r * Math.sin(angle) + extraZ
                    );
                } else {
                    pos.setXYZ(i,
                        target.position.x + r * Math.cos(angle),
                        target.position.y + 1 + (vy % height),
                        target.position.z + r * Math.sin(angle)
                    );
                }
            }
            pos.needsUpdate = true;

            // Pulse opacity
            aura.flamePts.material.opacity = (0.5 + Math.sin(t * 6) * 0.2) * config.intensity;
        }

        // Pulse light
        if(aura.light){
            aura.light.intensity = config.intensity * (1.5 + Math.sin(t * 8) * 0.5);
        }

        // Lightning (SSJ2+): update every 3 frames
        if(config.lightning){
            aura.lightningFrame = (aura.lightningFrame || 0) + 1;
            if(aura.lightningFrame % 3 === 0){
                // Remove old lightnings
                for(var i = 0; i < aura.lightnings.length; i++){
                    _removeFromScene(aura.lightnings[i]);
                }
                aura.lightnings = [];

                // Create new lightnings
                var boltCount = config.massive ? 5 : 3;
                var boltRadius = config.massive ? 2.5 : 1.5;
                for(var i = 0; i < boltCount; i++){
                    var origin = target.position.clone();
                    origin.y += 1 + Math.random() * 2;
                    var bolt = createLightning(origin, boltRadius);
                    scene.add(bolt);
                    aura.lightnings.push(bolt);
                }
            }
        }

        // Sparkles (SSJ Blue)
        if(config.sparkle && aura.frame % 4 === 0){
            if(!aura.sparkles) aura.sparkles = [];
            // Clean old sparkles
            for(var i = aura.sparkles.length - 1; i >= 0; i--){
                var sp = aura.sparkles[i];
                if(!sp.userData._inUse){
                    aura.sparkles.splice(i, 1);
                    continue;
                }
                sp.userData._sparkLife = (sp.userData._sparkLife || 0) - 1;
                if(sp.userData._sparkLife <= 0){
                    _returnParticle(sp);
                    aura.sparkles.splice(i, 1);
                }
            }
            // Spawn new sparkle
            if(aura.sparkles.length < 15){
                var sp = _getParticle(0xccffff, 0.3 + Math.random() * 0.3, 0.9);
                if(sp){
                    sp.position.set(
                        target.position.x + (Math.random() - 0.5) * 2,
                        target.position.y + 1 + Math.random() * 3,
                        target.position.z + (Math.random() - 0.5) * 2
                    );
                    sp.userData._sparkLife = 12;
                    aura.sparkles.push(sp);
                }
            }
        }

        // Ripple effect (Ultra Instinct)
        if(config.ripple && aura.frame % 20 === 0){
            var ripGeo = new THREE.RingGeometry(0.3, 0.5, 24);
            var ripMat = new THREE.MeshBasicMaterial({
                color: 0xccccee, transparent: true, opacity: 0.5,
                side: THREE.DoubleSide, depthWrite: false
            });
            var ripple = new THREE.Mesh(ripGeo, ripMat);
            ripple.position.copy(target.position);
            ripple.position.y += 2;
            ripple.rotation.x = -Math.PI / 2;
            scene.add(ripple);

            var rf = 0;
            var ri = setInterval(function(){
                rf++;
                var s = 1 + rf * 0.5;
                ripple.scale.set(s, s, s);
                ripple.material.opacity -= 0.04;
                if(rf >= 12){
                    clearInterval(ri);
                    _removeFromScene(ripple);
                }
            }, 30);
        }
    }
}

// Track aura state per player
var _lastAuraForm = {p1: '', p2: ''};

function _checkAuras(){
    var charNames = {
        p1: typeof selectedChar1 !== 'undefined' ? selectedChar1 : '',
        p2: typeof selectedChar2 !== 'undefined' ? selectedChar2 : ''
    };

    for(var playerId in charNames){
        var charName = charNames[playerId];
        var form = _getFormFromChar(charName);

        // Check if player is in a powered state (ki charging, sparking, or in combat)
        var isActive = false;
        if(playerId === 'p1'){
            isActive = (typeof st1 !== 'undefined' && (st1 === 'chargeKi' || st1 === 'ki' || st1 === 'kamehameha'))
                    || (typeof sparkingActive1 !== 'undefined' && sparkingActive1)
                    || (typeof kameActive1 !== 'undefined' && kameActive1);
        } else {
            isActive = (typeof st2 !== 'undefined' && (st2 === 'chargeKi' || st2 === 'ki' || st2 === 'kamehameha'))
                    || (typeof sparkingActive2 !== 'undefined' && sparkingActive2)
                    || (typeof kameActive2 !== 'undefined' && kameActive2);
        }

        // Always show aura for SSJ+ forms, or when active
        var shouldShow = (form !== 'base') || isActive;

        if(shouldShow && _lastAuraForm[playerId] !== form){
            _createAura(playerId, form);
            _lastAuraForm[playerId] = form;
        } else if(!shouldShow && _lastAuraForm[playerId] !== ''){
            _destroyAura(playerId);
            _lastAuraForm[playerId] = '';
        }
    }
}

// ============================================================
//  4. EXPLOSAO MELHORADA
// ============================================================
function _superExplosion(pos, color, size){
    if(!scene || !pos) return;
    color = color || 0xffaa00;
    size = size || 1;

    // Expanding energy sphere
    var sphGeo = new THREE.SphereGeometry(0.5 * size, 12, 12);
    var sphMat = new THREE.MeshBasicMaterial({
        color: color, transparent: true, opacity: 0.9,
        side: THREE.DoubleSide, depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    var sphere = new THREE.Mesh(sphGeo, sphMat);
    sphere.position.copy(pos);
    sphere.position.y += 1.5;
    scene.add(sphere);

    // Flash PointLight
    var flashLight = new THREE.PointLight(color, 5, 30);
    flashLight.position.copy(pos);
    flashLight.position.y += 2;
    scene.add(flashLight);

    // Ground shockwave ring
    var ringGeo = new THREE.RingGeometry(0.2, 0.6 * size, 32);
    var ringMat = new THREE.MeshBasicMaterial({
        color: color, transparent: true, opacity: 0.8,
        side: THREE.DoubleSide, depthWrite: false
    });
    var ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(pos.x, 0.1, pos.z);
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);

    // Debris cubes with gravity
    var debris = [];
    var debrisCount = 12;
    for(var i = 0; i < debrisCount; i++){
        var dGeo = new THREE.BoxGeometry(0.15, 0.15, 0.15);
        var dMat = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? 0x886644 : 0x554433,
            transparent: true, opacity: 0.9
        });
        var dMesh = new THREE.Mesh(dGeo, dMat);
        dMesh.position.copy(pos);
        dMesh.position.y += 0.5;
        scene.add(dMesh);
        debris.push({
            mesh: dMesh,
            vx: (Math.random() - 0.5) * 0.5,
            vy: 0.2 + Math.random() * 0.4,
            vz: (Math.random() - 0.5) * 0.5,
            rotSpeed: (Math.random() - 0.5) * 0.3
        });
    }

    // Screen flash (CSS)
    var flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:97;pointer-events:none;background:rgba(255,255,255,0.5);transition:opacity 0.2s;';
    document.body.appendChild(flash);
    setTimeout(function(){ flash.style.opacity = '0'; }, 60);
    setTimeout(function(){ flash.remove(); }, 300);

    // Animate
    var ef = 0;
    var explInterval = setInterval(function(){
        ef++;

        // Expand sphere
        var s = 1 + ef * 0.8 * size;
        sphere.scale.set(s, s, s);
        sphere.material.opacity -= 0.06;

        // Expand ring
        var rs = 1 + ef * 0.6;
        ring.scale.set(rs, rs, rs);
        ring.material.opacity -= 0.05;

        // Decay light
        flashLight.intensity = Math.max(0, 5 - ef * 0.4);

        // Update debris
        for(var i = debris.length - 1; i >= 0; i--){
            var d = debris[i];
            d.mesh.position.x += d.vx;
            d.mesh.position.y += d.vy;
            d.mesh.position.z += d.vz;
            d.vy -= 0.025; // gravity
            d.mesh.rotation.x += d.rotSpeed;
            d.mesh.rotation.z += d.rotSpeed * 0.7;
            d.mesh.material.opacity -= 0.035;

            if(d.mesh.material.opacity <= 0 || d.mesh.position.y < -2){
                _removeFromScene(d.mesh);
                debris.splice(i, 1);
            }
        }

        if(ef >= 16){
            clearInterval(explInterval);
            _removeFromScene(sphere);
            _removeFromScene(ring);
            scene.remove(flashLight);
            flashLight.dispose();
            for(var i = 0; i < debris.length; i++){
                _removeFromScene(debris[i].mesh);
            }
            debris = [];
        }
    }, 25);
}

// ============================================================
//  5. GROUND CRACK / CRATER
// ============================================================
function _groundCrater(pos, size){
    if(!scene || !pos) return;
    size = size || 3;

    // Crack lines (LineSegments)
    var crackPoints = [];
    var crackCount = 12;
    for(var i = 0; i < crackCount; i++){
        var angle = (i / crackCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        var len = size * (0.5 + Math.random() * 0.5);
        var startPt = new THREE.Vector3(pos.x, 0.08, pos.z);
        var endPt = new THREE.Vector3(
            pos.x + Math.cos(angle) * len,
            0.08 + (Math.random() - 0.5) * 0.1,
            pos.z + Math.sin(angle) * len
        );
        crackPoints.push(startPt, endPt);

        // Sub-branches
        if(Math.random() > 0.4){
            var branchAngle = angle + (Math.random() - 0.5) * 0.8;
            var branchLen = len * (0.3 + Math.random() * 0.3);
            var midPt = startPt.clone().lerp(endPt, 0.4 + Math.random() * 0.3);
            var branchEnd = new THREE.Vector3(
                midPt.x + Math.cos(branchAngle) * branchLen,
                0.08 + (Math.random() - 0.5) * 0.05,
                midPt.z + Math.sin(branchAngle) * branchLen
            );
            crackPoints.push(midPt.clone(), branchEnd);
        }
    }

    var crackGeo = new THREE.BufferGeometry().setFromPoints(crackPoints);
    var crackMat = new THREE.LineBasicMaterial({
        color: 0x333333, transparent: true, opacity: 0.8, linewidth: 2
    });
    var crackLines = new THREE.LineSegments(crackGeo, crackMat);
    scene.add(crackLines);

    // Earth/rock particles going up
    var rockParticles = [];
    var rockCount = 15;
    for(var i = 0; i < rockCount; i++){
        var rp = _getParticle(
            Math.random() > 0.5 ? 0x886644 : 0x665533,
            0.8 + Math.random() * 1.2,
            0.8
        );
        if(rp){
            var a = Math.random() * Math.PI * 2;
            var r = Math.random() * size * 0.5;
            rp.position.set(
                pos.x + Math.cos(a) * r,
                0.1,
                pos.z + Math.sin(a) * r
            );
            rp.userData._craterVy = 0.1 + Math.random() * 0.25;
            rp.userData._craterVx = (Math.random() - 0.5) * 0.15;
            rp.userData._craterVz = (Math.random() - 0.5) * 0.15;
            rp.userData._craterLife = 20;
            rockParticles.push(rp);
        }
    }

    // Dust cloud (Points)
    var dustCount = 40;
    var dustPositions = new Float32Array(dustCount * 3);
    for(var i = 0; i < dustCount; i++){
        var da = Math.random() * Math.PI * 2;
        var dr = Math.random() * size * 0.6;
        dustPositions[i * 3] = pos.x + Math.cos(da) * dr;
        dustPositions[i * 3 + 1] = 0.2 + Math.random() * 0.5;
        dustPositions[i * 3 + 2] = pos.z + Math.sin(da) * dr;
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    var dustMat = new THREE.PointsMaterial({
        color: 0x998866, size: 0.3, transparent: true, opacity: 0.6,
        depthWrite: false
    });
    var dustCloud = new THREE.Points(dustGeo, dustMat);
    scene.add(dustCloud);

    // Animate
    var cf = 0;
    var craterInterval = setInterval(function(){
        cf++;

        // Rock particles
        for(var i = rockParticles.length - 1; i >= 0; i--){
            var rp = rockParticles[i];
            rp.position.x += rp.userData._craterVx;
            rp.position.y += rp.userData._craterVy;
            rp.position.z += rp.userData._craterVz;
            rp.userData._craterVy -= 0.015; // gravity
            rp.userData._craterLife--;
            rp.material.opacity -= 0.03;

            if(rp.userData._craterLife <= 0){
                _returnParticle(rp);
                rockParticles.splice(i, 1);
            }
        }

        // Dust expands and fades
        var dpos = dustCloud.geometry.attributes.position;
        for(var i = 0; i < dustCount; i++){
            var dx = dpos.getX(i) - pos.x;
            var dz = dpos.getZ(i) - pos.z;
            dpos.setX(i, dpos.getX(i) + dx * 0.03);
            dpos.setY(i, dpos.getY(i) + 0.02);
            dpos.setZ(i, dpos.getZ(i) + dz * 0.03);
        }
        dpos.needsUpdate = true;
        dustCloud.material.opacity -= 0.03;

        // Crack fades
        crackLines.material.opacity -= 0.02;

        if(cf >= 30){
            clearInterval(craterInterval);
            _removeFromScene(crackLines);
            _removeFromScene(dustCloud);
            for(var i = 0; i < rockParticles.length; i++){
                _returnParticle(rockParticles[i]);
            }
            rockParticles = [];
        }
    }, 30);
}

// ============================================================
//  6. TRANSFORMATION SEQUENCE
// ============================================================
function activateTransformVFX(player, form){
    if(!player || !scene) return;

    var config = _auraColors[form] || _auraColors['ssj'];
    var color = config.flame;
    var colorCSS = _hexToRGB(color);

    // 1. Screen flash (0.3s)
    var flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:99;pointer-events:none;background:rgb(' + colorCSS + ');opacity:1;transition:opacity 0.3s;';
    document.body.appendChild(flash);
    setTimeout(function(){ flash.style.opacity = '0'; }, 50);
    setTimeout(function(){ flash.remove(); }, 350);

    // 2. Expanding energy sphere from player
    var burstGeo = new THREE.SphereGeometry(1, 16, 16);
    var burstMat = new THREE.MeshBasicMaterial({
        color: color, transparent: true, opacity: 0.8,
        side: THREE.DoubleSide, depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    var burst = new THREE.Mesh(burstGeo, burstMat);
    burst.position.copy(player.position);
    burst.position.y += 2;
    scene.add(burst);

    var bf = 0;
    var burstInterval = setInterval(function(){
        bf++;
        var s = 1 + bf * 1.2;
        burst.scale.set(s, s, s);
        burst.material.opacity -= 0.06;
        if(bf >= 14){
            clearInterval(burstInterval);
            _removeFromScene(burst);
        }
    }, 25);

    // 3. Ground cracks
    _groundCrater(player.position, 5);

    // 4. Camera zoom in + out
    if(typeof camera !== 'undefined' && camera){
        var origPos = camera.position.clone();
        var zoomDir = new THREE.Vector3().subVectors(player.position, camera.position).normalize();

        // Zoom in
        var zf = 0;
        var zoomInInterval = setInterval(function(){
            zf++;
            camera.position.add(zoomDir.clone().multiplyScalar(0.5));
            if(zf >= 8){
                clearInterval(zoomInInterval);
                // Zoom back out
                var zof = 0;
                var zoomOutInterval = setInterval(function(){
                    zof++;
                    camera.position.sub(zoomDir.clone().multiplyScalar(0.5));
                    if(zof >= 8) clearInterval(zoomOutInterval);
                }, 35);
            }
        }, 30);
    }

    // 5. Converging energy particles
    var convParticles = [];
    for(var i = 0; i < 20; i++){
        var cp = _getParticle(color, 0.5 + Math.random() * 0.5, 0.8);
        if(cp){
            var a = Math.random() * Math.PI * 2;
            var dist = 5 + Math.random() * 5;
            cp.position.set(
                player.position.x + Math.cos(a) * dist,
                player.position.y + 1 + Math.random() * 4,
                player.position.z + Math.sin(a) * dist
            );
            cp.userData._targetX = player.position.x;
            cp.userData._targetY = player.position.y + 2;
            cp.userData._targetZ = player.position.z;
            convParticles.push(cp);
        }
    }

    var cpf = 0;
    var convInterval = setInterval(function(){
        cpf++;
        for(var i = convParticles.length - 1; i >= 0; i--){
            var cp = convParticles[i];
            var dx = cp.userData._targetX - cp.position.x;
            var dy = cp.userData._targetY - cp.position.y;
            var dz = cp.userData._targetZ - cp.position.z;
            cp.position.x += dx * 0.12;
            cp.position.y += dy * 0.12;
            cp.position.z += dz * 0.12;

            var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if(d < 0.3 || cpf >= 25){
                _returnParticle(cp);
                convParticles.splice(i, 1);
            }
        }
        if(cpf >= 25){
            clearInterval(convInterval);
            for(var i = 0; i < convParticles.length; i++){
                _returnParticle(convParticles[i]);
            }
            convParticles = [];
        }
    }, 30);

    // 6. Try to change hair color
    _changeHairColor(player, form);

    // 7. Screen shake
    var sk = 0;
    var shakeInterval = setInterval(function(){
        sk++;
        document.body.style.transform = 'translate(' + (Math.random() * 10 - 5) + 'px,' + (Math.random() * 10 - 5) + 'px)';
        if(sk >= 15){
            clearInterval(shakeInterval);
            document.body.style.transform = '';
        }
    }, 35);

    // Create new aura for transformed form
    var playerId = (player === p1) ? 'p1' : 'p2';
    setTimeout(function(){
        _createAura(playerId, form);
        _lastAuraForm[playerId] = form;
    }, 400);
}

function _changeHairColor(player, form){
    if(!player || !player.children) return;

    var hairColor = null;
    switch(form){
        case 'ssj': case 'ssj2': case 'ssj3': hairColor = 0xffdd00; break;
        case 'ssjblue': hairColor = 0x00ccff; break;
        case 'rose': hairColor = 0xff44aa; break;
        case 'ultrainstinct': hairColor = 0xccccee; break;
        case 'ultraego': hairColor = 0x6600aa; break;
        default: return;
    }

    // Try to find hair parts (look for parts named 'hair' or positioned on top)
    player.traverse(function(child){
        if(!child.material) return;
        if(child.name && child.name.toLowerCase().indexOf('hair') !== -1){
            child.material.color.setHex(hairColor);
        }
        // If mesh is positioned high (likely hair)
        if(child.position && child.position.y > 2.5 && child.geometry){
            child.material.color.setHex(hairColor);
        }
    });
}

function _hexToRGB(hex){
    var r = (hex >> 16) & 255;
    var g = (hex >> 8) & 255;
    var b = hex & 255;
    return r + ',' + g + ',' + b;
}

// ============================================================
//  MAIN TICK - hook into animate loop
// ============================================================
var _prevKame1 = false;
var _prevKame2 = false;

function _beamVFXTick(){
    if(typeof scene === 'undefined' || !scene) return;

    // Kamehameha beam management
    var k1 = typeof kameActive1 !== 'undefined' ? kameActive1 : false;
    var k2 = typeof kameActive2 !== 'undefined' ? kameActive2 : false;

    if(k1 && !_prevKame1) _createKameBeam(1);
    if(!k1 && _prevKame1) _destroyKameBeam(1);
    if(k2 && !_prevKame2) _createKameBeam(2);
    if(!k2 && _prevKame2) _destroyKameBeam(2);

    _prevKame1 = k1;
    _prevKame2 = k2;

    // Update active beams
    for(var id in _activeBeams){
        _updateKameBeam(id);
    }

    // Update blast trails
    _updateBlastTrails();

    // Update auras
    _checkAuras();
    _updateAuraSystem();
}

// Hook into animate loop
function _patchAnimate(){
    if(typeof animate === 'function' && !animate._beamVFXPatched){
        var _oldAnimate = animate;
        animate = function(){
            _oldAnimate();
            _beamVFXTick();
        };
        animate._beamVFXPatched = true;
        console.log('[BeamVFX] Hooked into animate loop.');
    }
}

// Try patching at multiple times to ensure game.js is ready
setTimeout(_patchAnimate, 1500);
setTimeout(_patchAnimate, 3000);
setTimeout(_patchAnimate, 5000);

// ============================================================
//  PATCH doHit FOR ENHANCED EXPLOSIONS
// ============================================================
setTimeout(function(){
    if(typeof doHit === 'function' && !doHit._beamVFXPatched){
        var _origDoHit = doHit;
        doHit = function(attacker, defender, isP1Atk, type, heavy){
            _origDoHit(attacker, defender, isP1Atk, type, heavy);

            if(!defender) return;
            var pos = defender.position;

            // Super explosion on special attacks
            if(type === 'kamehameha' || type === 'special' || type === 'ultimate'){
                var charName = isP1Atk ? (typeof selectedChar1 !== 'undefined' ? selectedChar1 : '') :
                                         (typeof selectedChar2 !== 'undefined' ? selectedChar2 : '');
                _superExplosion(pos, _getCharColor(charName), 1.5);
            }

            // Ground crater on heavy hits near ground
            if(heavy && defender.position.y < 1.5){
                _groundCrater(pos, 2);
            }
        };
        doHit._beamVFXPatched = true;
    }
}, 2500);

// ============================================================
//  PATCH useTransformation FOR TRANSFORM VFX
// ============================================================
setTimeout(function(){
    if(typeof useTransformation === 'function' && !useTransformation._beamVFXTransPatched){
        var _origTransform = useTransformation;
        useTransformation = function(isP1){
            var player = isP1 ? p1 : p2;
            var charName = isP1 ? (typeof selectedChar1 !== 'undefined' ? selectedChar1 : '') :
                                  (typeof selectedChar2 !== 'undefined' ? selectedChar2 : '');

            // Determine target form (next form)
            var currentForm = _getFormFromChar(charName);
            var nextForm = 'ssj'; // default upgrade
            if(currentForm === 'base') nextForm = 'ssj';
            else if(currentForm === 'ssj') nextForm = 'ssj2';
            else if(currentForm === 'ssj2') nextForm = 'ssj3';
            else if(currentForm === 'ssj3') nextForm = 'ssjblue';
            else nextForm = currentForm;

            activateTransformVFX(player, nextForm);
            _origTransform(isP1);
        };
        useTransformation._beamVFXTransPatched = true;
    }
}, 3000);

// ============================================================
//  PUBLIC API
// ============================================================
window.BeamVFX = {
    createKameBeam: _createKameBeam,
    destroyKameBeam: _destroyKameBeam,
    superExplosion: _superExplosion,
    groundCrater: _groundCrater,
    activateTransformVFX: activateTransformVFX,
    createAura: _createAura,
    destroyAura: _destroyAura,
    getCharColor: _getCharColor,
    createLightning: createLightning
};

console.log('[BeamVFX] System ready. Pool: ' + POOL_SIZE + ' particles.');

}, 700); // end setTimeout wrapper

})();
// ============================================================
//  FIM BEAM VFX PLUGIN
// ============================================================
