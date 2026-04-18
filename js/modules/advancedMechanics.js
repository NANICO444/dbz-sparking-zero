// Advanced Mechanics - Perception, Guard, Vanish, Beam Clash, Dragon Dash
// ============ SPARKING ZERO - MECANICAS AVANCADAS ============

// === SISTEMA DE PERCEPTION (tecla Z) ===
var perceptionWindow1=0,perceptionCooldown1=0;
var PERCEPTION_FRAMES=18,PERCEPTION_COST=800;

function tryPerception(){
    if(perceptionCooldown1>0||ki1<PERCEPTION_COST||gameOver||gamePaused)return;
    if(perceptionWindow1>0){
        ki1-=PERCEPTION_COST;perceptionCooldown1=90;perceptionWindow1=0;
        sfx('teleport');playVoiceClip('vanish');
        var pFlash=document.createElement('div');pFlash.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:white;transition:opacity 0.1s';
        document.body.appendChild(pFlash);setTimeout(function(){pFlash.style.opacity='0';},60);setTimeout(function(){pFlash.remove();},300);
        var gcP=document.getElementById('game');
        if(gcP){gcP.style.transition='filter 0.05s';gcP.style.filter='saturate(0) brightness(2)';setTimeout(function(){gcP.style.filter=getMapFilter();},350);}
        if(p1&&p2){
            var perDir=new THREE.Vector3().subVectors(p1.position,p2.position).normalize();
            p1.position.copy(p2.position).add(perDir.multiplyScalar(-2.5));
            p1.position.y=GY;
            setTimeout(function(){
                if(!gameOver){
                    st1='heavyPunch';at1=0;cd1=30;
                    doHit(p1,p2,true,'heavyPunch',true);
                    combo1++;showC(combo1,true);
                    var pt=document.createElement('div');
                    pt.style.cssText='position:fixed;top:35%;left:50%;transform:translate(-50%,-50%);font-family:"Arial Black",sans-serif;font-size:2.8em;font-weight:900;color:#0ff;text-shadow:0 0 20px #0ff,0 0 40px #00f;z-index:200;pointer-events:none;letter-spacing:3px';
                    pt.textContent='⚡ PERCEPTION!';document.body.appendChild(pt);
                    setTimeout(function(){pt.remove();},1200);
                }
            },100);
        }
    } else {ki1-=200;}
}

// === GUARD / BLOCK (segurar Z) ===
var isBlocking1=false,guardStamina1=100,guardBreak1=false;

// === VANISH BATTLE ===
var vanishBattle=false,vanishBattleTurn=1,vanishBattleTimer=0,vanishBattleCount=0,vanishBattleDiv=null;
function startVanishBattle(){
    if(vanishBattle)return;
    vanishBattle=true;vanishBattleCount=0;vanishBattleTurn=(Math.random()<0.5?1:2);vanishBattleTimer=90;
    vanishBattleDiv=document.createElement('div');
    vanishBattleDiv.style.cssText='position:fixed;top:40%;left:50%;transform:translate(-50%,-50%);z-index:300;text-align:center;pointer-events:none';
    vanishBattleDiv.innerHTML='<div style="font-family:Arial Black,sans-serif;font-size:2em;color:#0ff;text-shadow:0 0 20px #0ff;letter-spacing:3px;font-weight:900">VANISH BATTLE!</div><div id="vbPrompt" style="font-size:1.3em;color:#fff;margin-top:10px"></div>';
    document.body.appendChild(vanishBattleDiv);
    updateVanishBattleUI();
}
function updateVanishBattleUI(){
    var pr=document.getElementById('vbPrompt');
    if(pr)pr.textContent=vanishBattleTurn===1?'P1: Pressione V!':'P2: Pressione V!';
}
function vanishBattlePress(isP1){
    if(!vanishBattle)return;
    var correct=isP1?(vanishBattleTurn===1):(vanishBattleTurn===2);
    if(correct){
        sfx('teleport');vanishBattleCount++;vanishBattleTimer=90;
        vanishBattleTurn=(vanishBattleTurn===1?2:1);
        if(p1&&p2){var dx=(Math.random()-0.5)*10,dz=(Math.random()-0.5)*10;p1.position.x=p2.position.x+dx;p1.position.y=GY;p1.position.z=p2.position.z+dz;}
        updateVanishBattleUI();
        if(vanishBattleCount>=6)endVanishBattle(isP1,true);
    } else {endVanishBattle(isP1,false);}
}
function endVanishBattle(isP1,lastPresser){
    if(!vanishBattle)return;
    vanishBattle=false;
    if(vanishBattleDiv){vanishBattleDiv.remove();vanishBattleDiv=null;}
    var win=lastPresser?isP1:!isP1;
    sfx('chargeRelease');
    if(win&&p1&&p2){doHit(p1,p2,true,'heavyPunch',true);var d=2500*(stats1?stats1.dmgMul:1);hp2-=d;if(hp2<0)hp2=0;document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';combo1+=2;showC(combo1,true);}
    else if(!win&&p2&&p1){doHit(p2,p1,false,'heavyPunch',true);var d2=2500*(stats2?stats2.dmgMul:1);hp1-=d2;if(hp1<0)hp1=0;document.getElementById('hp1').style.width=(hp1/(stats1?stats1.hp:100)*100)+'%';combo2+=2;showC(combo2,false);}
    var f=document.createElement('div');f.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:rgba(0,255,255,0.25);transition:opacity 0.3s';
    document.body.appendChild(f);setTimeout(function(){f.style.opacity='0';},100);setTimeout(function(){f.remove();},400);
}

// === BEAM CLASH ===
var beamClash=false,bcP1Score=50,bcP2Score=50,bcTimer=0,bcDiv=null;
function startBeamClash(){
    if(beamClash)return;
    beamClash=true;bcP1Score=50;bcP2Score=50;bcTimer=300;
    bcDiv=document.createElement('div');
    bcDiv.style.cssText='position:fixed;top:18%;left:50%;transform:translateX(-50%);z-index:300;text-align:center;pointer-events:none;width:80vw';
    bcDiv.innerHTML='<div style="font-family:Arial Black,sans-serif;font-size:2.2em;color:#ff0;text-shadow:0 0 20px #ff0;font-weight:900">⚡ BEAM CLASH! ⚡</div><div style="color:#adf;font-size:0.95em;margin:4px 0">P1: C  |  P2: ,</div><div id="bcBar" style="width:100%;height:28px;background:#222;border-radius:14px;margin-top:6px;border:2px solid #ff0;overflow:hidden"><div id="bcFill" style="width:50%;height:100%;background:linear-gradient(90deg,#4af,#ff0)"></div></div>';
    document.body.appendChild(bcDiv);
}
function beamClashPress(isP1){
    if(!beamClash)return;
    if(isP1)bcP1Score=Math.min(100,bcP1Score+9);
    else bcP2Score=Math.min(100,bcP2Score+9);
}
function updateBeamClash(){
    if(!beamClash)return;
    bcP1Score=Math.max(0,bcP1Score-0.2);bcP2Score=Math.max(0,bcP2Score-0.2);bcTimer--;
    var tot=bcP1Score+bcP2Score,pct=(tot>0?bcP1Score/tot*100:50);
    var bar=document.getElementById('bcFill');if(bar)bar.style.width=pct+'%';
    if(bcTimer<=0||Math.abs(bcP1Score-bcP2Score)>45){
        var w=bcP1Score>bcP2Score;
        if(bcDiv){bcDiv.remove();bcDiv=null;}beamClash=false;
        sfx('chargeRelease');
        var bcd=4500;
        if(w&&p1&&p2){hp2-=bcd*(stats1?stats1.dmgMul:1);if(hp2<0)hp2=0;document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';combo1+=3;showC(combo1,true);}
        else if(!w&&p2&&p1){hp1-=bcd*(stats2?stats2.dmgMul:1);if(hp1<0)hp1=0;document.getElementById('hp1').style.width=(hp1/(stats1?stats1.hp:100)*100)+'%';combo2+=3;showC(combo2,false);}
        var f=document.createElement('div');f.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:rgba(255,255,0,0.35);transition:opacity 0.4s';
        document.body.appendChild(f);setTimeout(function(){f.style.opacity='0';},120);setTimeout(function(){f.remove();},550);
    }
}

// === DRAGON DASH (duplo W) ===
var ddLastW=0;
function tryDragonDash(){
    var now=Date.now();
    if(now-ddLastW<280&&ki1>=600&&!gameOver&&!gamePaused&&p1&&p2){
        ki1-=600;sfx('charge');playVoiceClip('superdash');
        var dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
        p1.position.add(dir.multiplyScalar(7));p1.position.y=GY;
        if(p1.position.distanceTo(p2.position)<3.5){doHit(p1,p2,true,'lightPunch',false);sfx('lpunch');combo1++;}
        var dd=document.createElement('div');dd.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:radial-gradient(circle at 50% 50%,rgba(100,200,255,0.12),transparent 65%);transition:opacity 0.3s';
        document.body.appendChild(dd);setTimeout(function(){dd.style.opacity='0';},180);setTimeout(function(){dd.remove();},480);
        ddLastW=0;
    } else {ddLastW=now;}
}

// === HIT SPARKS (efeito visual) ===
function spawnHitSparks(pos,heavy){
    if(!scene||!pos)return;
    var cnt=heavy?14:7,col=heavy?0xffaa00:0xffffff;
    for(var i=0;i<cnt;i++){
        var sg=new THREE.SphereGeometry(0.06,4,4);
        var sm=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.95});
        var sp=new THREE.Mesh(sg,sm);
        sp.position.copy(pos);sp.position.y+=1.5+Math.random();
        var vl={x:(Math.random()-0.5)*0.7,y:Math.random()*0.5+0.1,z:(Math.random()-0.5)*0.7};
        scene.add(sp);
        var fr=0,ti=setInterval(function(){
            fr++;sp.position.x+=vl.x;sp.position.y+=vl.y;sp.position.z+=vl.z;
            vl.y-=0.045;sp.material.opacity-=0.08;
            if(fr>=13||sp.material.opacity<=0){clearInterval(ti);scene.remove(sp);}
        },16);
    }
}

// === BLOOM CSS ===
(function(){
    var st=document.createElement('style');
    st.textContent='#game canvas{filter:saturate(1.15) contrast(1.04) brightness(1.01);}';
    document.head.appendChild(st);
})();

// === ATUALIZAR MECANICAS NO LOOP ===
(function(){
    var _ov=null;
    function patchAnimate(){
        if(typeof animate==='function'&&!animate._advPatched){
            var old=animate;
            animate=function(){old();_tickAdvanced();};
            animate._advPatched=true;
        }
    }
    setTimeout(patchAnimate,1500);setTimeout(patchAnimate,4000);
    
    // Patch doHit for perception window + sparks + block
    function patchDoHit(){
        if(typeof doHit==='function'&&!doHit._advPatched){
            var _dh=doHit;
            doHit=function(attacker,defender,isP1Atk,type,heavy){
                if(!isP1Atk){perceptionWindow1=PERCEPTION_FRAMES;}
                if(!isP1Atk&&isBlocking1&&!guardBreak1&&guardStamina1>0){
                    guardStamina1-=heavy?30:14;
                    if(guardStamina1<=0){
                        guardBreak1=true;guardStamina1=0;isBlocking1=false;
                        var gb=document.createElement('div');gb.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-family:"Arial Black",sans-serif;font-size:2.5em;color:#f00;font-weight:900;text-shadow:0 0 20px #f00;z-index:300;pointer-events:none';
                        gb.textContent='GUARD BREAK!';document.body.appendChild(gb);setTimeout(function(){gb.remove();},800);
                    }
                    // GUARD: 0 damage while stamina > 0
                    // No HP damage - just guard stamina consumed
                    // HP bar unchanged
                } else {_dh(attacker,defender,isP1Atk,type,heavy);}
                if(heavy){
                    var gc=document.getElementById('game');
                    if(gc){gc.style.transition='filter 0.05s';gc.style.filter='brightness(1.5) saturate(2)';setTimeout(function(){gc.style.filter=getMapFilter();},70);}
                }
                spawnHitSparks(defender?defender.position:null,heavy);
            };
            doHit._advPatched=true;
        }
    }
    setTimeout(patchDoHit,2000);setTimeout(patchDoHit,5000);
})();

function _tickAdvanced(){
    if(gameOver||gamePaused)return;
    if(perceptionWindow1>0)perceptionWindow1--;
    if(perceptionCooldown1>0)perceptionCooldown1--;
    if(!isBlocking1&&guardStamina1<100)guardStamina1=Math.min(100,guardStamina1+0.35);
    if(guardBreak1&&guardStamina1>=50)guardBreak1=false;
    // Update guard bar UI
    var gb1=document.getElementById("guardBar1"),gf1=document.getElementById("guardFill1");
    if(gb1){if(isBlocking1||guardStamina1<100){gb1.style.display="block";}else{gb1.style.display="none";}}
    if(gf1)gf1.style.width=guardStamina1+"%";
    if(gf1)gf1.style.background=guardBreak1?"linear-gradient(90deg,#f00,#800)":guardStamina1<30?"linear-gradient(90deg,#f80,#f40)":"linear-gradient(90deg,#0cf,#07f)";
    if(vanishBattle){vanishBattleTimer--;if(vanishBattleTimer<=0)endVanishBattle(false,false);}
    if(beamClash)updateBeamClash();
}

// === TECLAS DAS MECANICAS AVANCADAS ===
addEventListener('keydown',function(e){
    var k=e.key.toLowerCase();
    if(gameOver)return;
    if(k==='z'){e.preventDefault();if(perceptionWindow1>0)tryPerception();else isBlocking1=true;}
    if(k==='c'&&beamClash){e.preventDefault();beamClashPress(true);}
    if(k===','&&beamClash){e.preventDefault();beamClashPress(false);}
    if(k==='v'&&vanishBattle){e.preventDefault();vanishBattlePress(true);}
    if(k==='w'&&!gamePaused){tryDragonDash();}
});
addEventListener('keyup',function(e){if(e.key.toLowerCase()==='z')isBlocking1=false;});

// ============ FIM MECANICAS AVANCADAS ============




// Spring Bonnie stubs (removed)
var sbMesh=null,sbActive=false,sbChasing=false,sbTimer=0,sbLastPos=null,sbWarnDiv=null;
var sbDarkOverlay=null,sbChaseAudio=null;
function loadSpringBonnie(){}
function sbSchedule(){}
function sbTrigger(){}
function updateSpringBonnie(){}
function sbDie(){}
function sbHide(){}
function sbCreateOverlay(){}
function sbShowDark(){}
function sbHideDark(){}
function sbStartHorrorMusic(){}
function sbStopHorrorMusic(){}

// Ring out: handled directly in updateP1/updateCPU
