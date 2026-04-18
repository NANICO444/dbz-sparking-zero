// Enhanced UI - Transformation Bar, Power Level, Radar Chart


// ============ DBZ ENHANCED UI LOGIC ============

// === TRANSFORMATION BAR ===
var transCharge1 = 0, transCharge2 = 0;
var transActive1 = false, transActive2 = false;
var TRANS_MAX = 100;

function addTransCharge(isP1, amount) {
    if (isP1) {
        transCharge1 = Math.min(TRANS_MAX, transCharge1 + amount);
        updateTransBar(true);
    } else {
        transCharge2 = Math.min(TRANS_MAX, transCharge2 + amount);
        updateTransBar(false);
    }
}

function updateTransBar(isP1) {
    var pct = isP1 ? transCharge1 : transCharge2;
    var fill = document.getElementById(isP1 ? 'transFill1' : 'transFill2');
    var label = document.getElementById(isP1 ? 'transLabel1' : 'transLabel2');
    if (fill) fill.style.width = pct + '%';
    if (label) {
        if (pct >= TRANS_MAX) {
            label.textContent = 'READY!';
            label.style.color = '#fff';
            label.style.textShadow = '0 0 10px #ff0';
            label.style.animation = 'szBarFlash 0.4s ease-in-out infinite alternate';
        } else {
            label.textContent = Math.floor(pct) + '%';
            label.style.color = isP1 ? 'rgba(255,200,0,.6)' : 'rgba(100,200,255,.6)';
            label.style.textShadow = '';
            label.style.animation = '';
        }
    }
}

function useTransformation(isP1) {
    var charge = isP1 ? transCharge1 : transCharge2;
    if (charge < TRANS_MAX || gameOver || gamePaused) return;
    if (isP1) { transCharge1 = 0; transActive1 = true; }
    else { transCharge2 = 0; transActive2 = true; }
    updateTransBar(isP1);

    sfx('supercharge'); playVoiceClip('sparking');
    var color = isP1 ? 'rgba(255,200,0,0.25)' : 'rgba(0,150,255,0.25)';
    var fl = document.createElement('div');
    fl.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:radial-gradient(circle,' + color + ',transparent 60%);transition:opacity 1s';
    document.body.appendChild(fl);
    setTimeout(function(){ fl.style.opacity='0'; }, 300);
    setTimeout(function(){ fl.remove(); }, 1300);

    var txt = document.createElement('div');
    txt.style.cssText = 'position:fixed;top:28%;left:50%;transform:translate(-50%,-50%);font-family:"Arial Black",sans-serif;font-size:2.5em;font-weight:900;color:#fff;text-shadow:0 0 30px ' + (isP1?'#ff0':'#0af') + ';z-index:200;pointer-events:none;letter-spacing:4px';
    txt.textContent = (isP1 ? 'P1' : 'P2') + ' TRANSFORMOU!';
    document.body.appendChild(txt);
    setTimeout(function(){ txt.remove(); }, 1500);

    // Temporary power boost (stronger than sparking)
    if (isP1) { sparkingActive1 = true; sparkingTimer1 = 900; ki1 = Math.min(ki1 + (stats1?stats1.kiMax:200000)*0.3, stats1?stats1.kiMax:200000); }
    else { sparkingActive2 = true; sparkingTimer2 = 900; ki2 = Math.min(ki2 + (stats2?stats2.kiMax:200000)*0.3, stats2?stats2.kiMax:200000); }

    setTimeout(function(){ if(isP1) transActive1=false; else transActive2=false; }, 15000);
}

// === POWER LEVEL GAUGE ===
function updatePowerGauge() {
    var pg = document.getElementById('powerGauge');
    var arc = document.getElementById('pgArc');
    var num = document.getElementById('pgNum');
    if (!pg || !arc || !num) return;

    // Power level based on both players
    var maxHp1 = stats1 ? stats1.hp : 156000;
    var maxHp2 = stats2 ? stats2.hp : 156000;
    var maxKi1 = stats1 ? stats1.kiMax : 200000;
    var hpPct = ((hp1||0) / maxHp1);
    var kiPct = ((ki1||0) / maxKi1);
    var sparkBonus = sparkingActive1 ? 1.3 : 1.0;
    var rawPower = Math.round((hpPct * 0.5 + kiPct * 0.3 + 0.2) * sparkBonus * 9000000);
    var pct = Math.min(1, rawPower / 9000000);

    // Format number
    var display;
    if (rawPower >= 1000000) display = (rawPower/1000000).toFixed(1) + 'M';
    else if (rawPower >= 1000) display = (rawPower/1000).toFixed(0) + 'K';
    else display = rawPower;

    num.textContent = display;
    var circumference = 2 * Math.PI * 38; // ~238.76
    var dash = pct * circumference;
    arc.setAttribute('stroke-dasharray', dash + ' ' + (circumference - dash));
    arc.setAttribute('stroke', sparkingActive1 ? '#ff0' : '#ffd700');
}

// === RADAR CHART ===
var CX = 55, CY = 55, R = 42;
var AXES = 5;
function radarPt(val, axis, total, r) {
    var angle = (axis / total) * 2 * Math.PI - Math.PI / 2;
    return { x: CX + val * r * Math.cos(angle), y: CY + val * r * Math.sin(angle) };
}
function buildRadarPoints(vals, r) {
    return vals.map(function(v, i){ var p=radarPt(v,i,AXES,r); return p.x+','+p.y; }).join(' ');
}
function drawRadarGrid(prefix) {
    var levels = [1, 0.75, 0.5, 0.25];
    levels.forEach(function(lv) {
        var el = document.getElementById(prefix + '_' + Math.round(lv*100));
        if (el) el.setAttribute('points', buildRadarPoints([lv,lv,lv,lv,lv], R));
    });
    for (var i = 0; i < AXES; i++) {
        var ax = document.getElementById(prefix.replace('rg','ra') + '_' + i);
        var pt = radarPt(1, i, AXES, R);
        if (ax) { ax.setAttribute('x2', pt.x); ax.setAttribute('y2', pt.y); }
    }
}
function updateRadar(isP1) {
    var st = isP1 ? stats1 : stats2;
    var prefix = isP1 ? 'rg1' : 'rg2';
    var dataId = isP1 ? 'rd1' : 'rd2';
    if (!st) return;
    // Normalize stats: STR, SPD, KI, DEF, RES
    var maxDmg = 1.7, maxSpd = 1.6, maxKiR = 2.0, maxHp = 234000;
    var str = Math.min(1, (st.dmgMul||1) / maxDmg);
    var spd = Math.min(1, (st.speed||1) / maxSpd);
    var ki  = Math.min(1, (st.kiRegen||1) / maxKiR);
    var def = Math.min(1, 1 / (st.dmgMul||1) * 0.85 + 0.15); // inverse of dmg
    var res = Math.min(1, (st.hp||156000) / maxHp);
    var vals = [str, spd, ki, def, res];
    drawRadarGrid(prefix);
    var poly = document.getElementById(dataId);
    if (poly) poly.setAttribute('points', buildRadarPoints(vals, R));
}

// === ENHANCED COMBO DISPLAY ===
var comboDisplayTimer = 0;
var origShowC = null;
function patchComboDisplay() {
    if (typeof showC !== 'function' || showC._enhanced) return;
    origShowC = showC;
    showC = function(count, isP1) {
        origShowC(count, isP1);
        // Show enhanced combo
        var cd = document.getElementById('comboDisplay');
        if (!cd) {
            cd = document.createElement('div');
            cd.id = 'comboDisplay';
            cd.style.cssText = 'position:fixed;top:32%;right:12%;z-index:200;pointer-events:none;text-align:center;display:none';
            cd.innerHTML = '<div id="comboHits" style="font-family:\'Arial Black\',sans-serif;font-size:3.5em;font-weight:900;color:#fff;text-shadow:0 0 15px #ff8800,0 0 30px #f40,3px 3px 0 #000"></div><div id="comboWord" style="font-family:\'Arial Black\',sans-serif;font-size:1em;color:#fc0;text-shadow:0 0 10px #f80;letter-spacing:3px;font-weight:900">COMBO</div><div id="comboRating" style="font-family:\'Arial Black\',sans-serif;font-size:0.8em;color:#f60;margin-top:-4px"></div>';
            document.body.appendChild(cd);
        }
        if (count >= 3) {
            cd.style.display = 'block';
            cd.style.animation = 'none'; void cd.offsetWidth; cd.style.animation = '';
            document.getElementById('comboHits').textContent = count;
            var ratings = ['','','','BELO!','LEGAL!','INCRÍVEL!','FANTÁSTICO!','INSANO!','LENDÁRIO!','⭐DIVINO!⭐'];
            document.getElementById('comboRating').textContent = ratings[Math.min(count, ratings.length-1)] || '💥ULTRA!💥';
            comboDisplayTimer = 120;
            // Add to trans charge
            addTransCharge(isP1, Math.min(count * 1.5, 8));
        }
    };
    showC._enhanced = true;
}

// === SHOW UI WHEN GAME STARTS ===
function showGameUI() {
    var els = ['powerGauge','radarP1','radarP2','transBarWrap1','transBarWrap2'];
    els.forEach(function(id){ var el=document.getElementById(id); if(el)el.style.display='block'; });
    updateRadar(true); updateRadar(false);
}
function hideGameUI() {
    var els = ['powerGauge','radarP1','radarP2','transBarWrap1','transBarWrap2'];
    els.forEach(function(id){ var el=document.getElementById(id); if(el)el.style.display='none'; });
}

// === TICK ===
function _tickUIElements() {
    if (typeof gameOver === 'undefined') return;
    if (gameOver) { hideGameUI(); return; }
    // Show UI if game active
    if (typeof hp1 !== 'undefined' && hp1 > 0) {
        var pg = document.getElementById('powerGauge');
        if (pg && pg.style.display === 'none') showGameUI();
    }
    updatePowerGauge();
    // Combo display timer
    var cd = document.getElementById('comboDisplay');
    if (cd && comboDisplayTimer > 0) {
        comboDisplayTimer--;
        if (comboDisplayTimer === 0) cd.style.display = 'none';
    }
    // Trans charge from ki charging (slow passive gain)
    if (typeof chargingKi !== 'undefined' && chargingKi) addTransCharge(true, 0.08);
    // Patch combo on first tick
    patchComboDisplay();
}

// === TRANSFORMATION KEY (Tab) ===
addEventListener('keydown', function(e) {
    if (e.key === 'Tab') { e.preventDefault(); useTransformation(true); }
    if (e.key === 'p') useTransformation(false); // P2 transform key
});

// === HOOK INTO ANIMATE LOOP ===
(function() {
    function patchForUI() {
        if (typeof animate === 'function' && !animate._uiPatched) {
            var old = animate;
            animate = function() { old(); _tickUIElements(); };
            animate._uiPatched = true;
        }
    }
    setTimeout(patchForUI, 1000);
    setTimeout(patchForUI, 4000);
})();

// ============ FIM DBZ ENHANCED UI ============
