// CPU AI System
    // ======== CPU AI V24 — BALANCED ========
    const dir=new THREE.Vector3().subVectors(p1.position,p2.position).normalize();
    const d=p2.position.distanceTo(p1.position);
    const perp=new THREE.Vector3(-dir.z,0,dir.x);
    let mv=false;
    const a2=Math.atan2(p1.position.x-p2.position.x,p1.position.z-p2.position.z);
    if(p2.userData.procedural){p2.rotation.y=a2;}else{p2.rotation.z=a2+Math.PI;}

    // React to player attacks — dodge sometimes (25%)
    const playerAttacking=st1.includes('Punch')||st1.includes('Kick');
    if(playerAttacking && d<4 && Math.random()<.008){
        const dd=Math.random();
        if(dd<.5){p2.position.x+=perp.x*sp*2*(Math.random()<.5?1:-1);p2.position.z+=perp.z*sp*2*(Math.random()<.5?1:-1);st2='walk';mv=true;}
        else if(Math.abs(p2.position.y-GY)<.3){v2.y=jp;st2='jump';}
    }

    // Main decision loop — every 30-50 frames
    cpuTT++;cpuAT--;
    if(cpuTT>80+Math.floor(Math.random()*60)){
        cpuTT=0;
        const r=Math.random();

        if(d<4){
            // Close: attack, retreat, or circle
            if(r<.25){cpuAct='attack';cpuAT=15;}
            else if(r<.40){cpuAct='retreat';cpuAT=20;}
            else if(r<.60){cpuAct='circle';cpuAT=25;}
            else if(r<.80){cpuAct='idle';cpuAT=40;}
            else{cpuAct='jump';cpuAT=15;}
        }
        else if(d<10){
            // Mid: approach, circle, ki, or attack
            if(r<.35){cpuAct='approach';cpuAT=35;}
            else if(r<.55){cpuAct='circle';cpuAT=30;}
            else if(r<.75){cpuAct='ki';cpuAT=25;}
            else{cpuAct='approach';cpuAT=40;}
        }
        else{
            // Far: approach or ki
            if(r<.65){cpuAct='approach';cpuAT=40;}
            else{cpuAct='ki';cpuAT=30;}
        }
    }

    // Execute actions
    if(cpuAct==='approach'&&cpuAT>0){
        p2.position.x+=dir.x*sp;p2.position.z+=dir.z*sp;st2='run';mv=true;
    }
    else if(cpuAct==='retreat'&&cpuAT>0){
        p2.position.x-=dir.x*sp*.8;p2.position.z-=dir.z*sp*.8;st2='walk';mv=true;
    }
    else if(cpuAct==='circle'&&cpuAT>0){
        const cdir=Math.sin(Date.now()*.001)>0?1:-1;
        p2.position.x+=perp.x*sp*.8*cdir;p2.position.z+=perp.z*sp*.8*cdir;
        if(d>6){p2.position.x+=dir.x*sp*.3;p2.position.z+=dir.z*sp*.3;}
        st2='walk';mv=true;
    }
    else if(cpuAct==='attack'&&cpuAT>0&&cd2===0){
        // Pick a random attack
        const atks=['lightPunch','heavyPunch','lightKick','heavyKick'];
        const atk=atks[Math.floor(Math.random()*4)];
        st2=atk;at2=0;cd2=55;
        doHit(p2,p1,false,atk,atk.includes('heavy'));
        sfx(atk.includes('Punch')?(atk==='lightPunch'?'lpunch':'hpunch'):(atk==='lightKick'?'lkick':'hkick'));
        // Step forward
        if(d>2.5){p2.position.x+=dir.x*sp*.5;p2.position.z+=dir.z*sp*.5;}
    }
    else if(cpuAct==='ki'&&cd2===0&&ki2>=20){
        ki2-=20;document.getElementById('ki2').style.width=(ki2/(stats2?stats2.kiMax:200000)*100)+'%';
        st2='ki';at2=0;cd2=40;createBlast(p2,false);sfx('ki');
    }
    else if(cpuAct==='jump'&&Math.abs(p2.position.y-GY)<.3){v2.y=jp;st2='jump';}

    // Charge ki when far and low
    if(d>12 && ki2<25 && Math.random()<.02){
        ki2=Math.min(stats2?stats2.kiMax:200000,ki2+.6);
        document.getElementById('ki2').style.width=(ki2/(stats2?stats2.kiMax:200000)*100)+'%';
        st2='chargeKi';
    }

    // Occasional random jump
    if(Math.random()<.005&&Math.abs(p2.position.y-GY)<.3){v2.y=jp;st2='jump';}

    if(cd2===0&&!mv)st2='idle';
    v2.y+=gr;p2.position.y+=v2.y;
    if(p2.position.y<GY){p2.position.y=GY;v2.y=0}
    if(selectedMap==='space'&&!gameOver){const _rx3=p2.position.x,_rz3=p2.position.z;const _rr3=topArenaRadius-7;if(_rx3*_rx3+_rz3*_rz3>_rr3*_rr3){hp2=0;document.getElementById('hp2').style.width='0%';checkKO();}}
    if(selectedMap!=='space'){p2.position.x=Math.max(-700,Math.min(700,p2.position.x));p2.position.z=Math.max(-700,Math.min(700,p2.position.z));}
}

function doHit(atk,def,isP1,type,charged){
    const d=atk.position.distanceTo(def.position);
    if(d>6)return; // hitbox maior
    let dmg=0,kb=0;
    switch(type){
        case 'lightPunch':dmg=156;kb=.3;break;
        case 'heavyPunch':dmg=416;kb=.7;break;
        case 'lightKick':dmg=260;kb=.4;break;
        case 'heavyKick':dmg=520;kb=.8;break;
    }
    if(charged){dmg*=1.5;kb*=1.3}
    // Aplicar multiplicador de dano do personagem
    const atkStats=isP1?stats1:stats2;
    if(atkStats)dmg*=atkStats.dmgMul;
    sfx('hit');
    if(isP1){
        hp2=Math.max(0,hp2-dmg);document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';st2='hit';at2=0;
        const n=Date.now();if(n-lh1<1500){combo1++;if(combo1>1){showC(combo1,true);sfx('combo')}}else combo1=1;lh1=n;
    }else{
        if(barrier1){dmg*=.3;} // barreira reduz dano fisico
        hp1=Math.max(0,hp1-dmg);document.getElementById('hp1').style.width=(hp1/(stats1?stats1.hp:100)*100)+'%';st1='hit';at1=0;
        const n=Date.now();if(n-lh2<1500){combo2++;if(combo2>1){showC(combo2,false);sfx('combo')}}else combo2=1;lh2=n;
    }
    var kbMul=1;
    if(selectedMap==='space')kbMul=16; // knockback muito maior no Torneio do Poder
    const push=new THREE.Vector3().subVectors(def.position,atk.position).normalize().multiplyScalar(kb*kbMul);
    def.position.add(push);checkKO();
}

function checkKO(){
    if(hp1<=0&&!gameOver){gameOver=true;bgmOn=false;clearTimeout(bgmId);
        document.getElementById('ko').style.display='block';document.getElementById('ko').textContent=sP2+' WINS!';sfx('ko');showRestartUI();}
    else if(hp2<=0&&!gameOver){if(typeof sbActive!=='undefined'&&sbActive&&sbChasing){sbDie();}else{gameOver=true;bgmOn=false;clearTimeout(bgmId);document.getElementById('ko').style.display='block';document.getElementById('ko').textContent=sP1+' WINS!';sfx('ko');showRestartUI();}}
}
function showRestartUI(){
    setTimeout(()=>{
        let rb=document.getElementById('restartBtn');
        if(!rb){rb=document.createElement('button');rb.id='restartBtn';rb.textContent='REMATCH';
            rb.style.cssText='position:fixed;top:65%;left:50%;transform:translateX(-50%);z-index:400;font-size:1.5em;font-weight:bold;padding:15px 40px;background:linear-gradient(135deg,#ff6b00,#f00);color:#fff;border:3px solid #ffd700;border-radius:12px;cursor:pointer;font-family:Arial Black,sans-serif;animation:pulse 2s infinite';
            rb.onclick=restartMatch;document.body.appendChild(rb);}
        rb.style.display='block';
        let mb=document.getElementById('menuBtn');
        if(!mb){mb=document.createElement('button');mb.id='menuBtn';mb.textContent='MENU';
            mb.style.cssText='position:fixed;top:75%;left:50%;transform:translateX(-50%);z-index:400;font-size:1.1em;font-weight:bold;padding:10px 30px;background:rgba(0,0,0,.7);color:#fff;border:2px solid #555;border-radius:8px;cursor:pointer;font-family:Arial Black,sans-serif';
            mb.onclick=backToMenu;document.body.appendChild(mb);}
        mb.style.display='block';
    },1500);
}

// --- RING OUT (TORNEIO DO PODER) ---
function checarQuedaDaArena(){
    if(selectedMap!=='space'||typeof topArenaRadius==='undefined')return;
    if(!p1||!p2||gameOver)return;
    if(p1.position.y<-30){hp1=0;document.getElementById('hp1').style.width='0%';checkKO();}
    if(p2.position.y<-30){hp2=0;document.getElementById('hp2').style.width='0%';checkKO();}
}

function restartMatch(){
    document.getElementById('ko').style.display='none';
    const rb=document.getElementById('restartBtn');if(rb)rb.style.display='none';
    const mb=document.getElementById('menuBtn');if(mb)mb.style.display='none';
    hp1=stats1.hp;hp2=stats2.hp;ki1=stats1.kiMax;ki2=stats2.kiMax;
    document.getElementById('hp1').style.width='100%';document.getElementById('hp2').style.width='100%';
    document.getElementById('ki1').style.width='100%';document.getElementById('ki2').style.width='100%';
    gameOver=false;combo1=0;combo2=0;cd1=0;cd2=0;st1='idle';st2='idle';
    barrier1=false;barrierTimer=0;if(barrierMesh){scene.remove(barrierMesh);barrierMesh=null;}
    for(let k=1;k<=4;k++)spCd[k]=0;
    blasts.forEach(b=>scene.remove(b.mesh));blasts=[];
    if(p1)p1.position.set(-8,GY,0);if(p2)p2.position.set(8,GY,0);
    v1={x:0,y:0,z:0};v2={x:0,y:0,z:0};startBGM();
}
function backToMenu(){
    document.getElementById('ko').style.display='none';
    const rb=document.getElementById('restartBtn');if(rb)rb.style.display='none';
    const mb=document.getElementById('menuBtn');if(mb)mb.style.display='none';
    document.getElementById('game').style.display='none';
    document.getElementById('hud').style.display='none';
    document.getElementById('ctrlHelp').style.display='none';
    document.getElementById('specialBar').style.display='none';
    gameOver=false;sP1=null;sP2=null;
    document.querySelectorAll('.sp1,.sp2').forEach(e=>{e.classList.remove('sp1');e.classList.remove('sp2')});
    document.getElementById('sb').style.display='none';
    document.getElementById('mainMenu').style.display='block';
    bgmOn=false;clearTimeout(bgmId);
    playMenuMusic();blasts.forEach(b=>scene.remove(b.mesh));blasts=[];
}

function showC(h,isP1){
    const c=document.getElementById('ct');c.textContent=h+' HIT COMBO!';c.style.display='block';
    c.style.left=isP1?'15%':'55%';c.style.top='40%';c.style.color=isP1?'#ff4444':'#4488ff';
    setTimeout(()=>c.style.display='none',600);
}

function checkCol(){
    const d=p1.position.distanceTo(p2.position);
    if(d<1.5){const push=new THREE.Vector3().subVectors(p2.position,p1.position).normalize().multiplyScalar(.08);
    p1.position.sub(push);p2.position.add(push)}
}

function updateCam(){
    if(introPlaying)return; // intro controla a câmera
    // Câmera estilo Sparking Zero: atrás do ombro do P1, olhando para o P2
    const dirToP2=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
    const dist=p1.position.distanceTo(p2.position);

    // Posição: atrás e acima do P1, levemente à direita (ombro)
    const camDist=Math.max(5,Math.min(10,dist*.4));
    const targetX=p1.position.x-dirToP2.x*camDist+dirToP2.z*1.5; // offset lateral
    const targetZ=p1.position.z-dirToP2.z*camDist-dirToP2.x*1.5;
    const targetY=p1.position.y+3.5;

    // Suavizar movimento
    camera.position.x+=(targetX-camera.position.x)*.08;
    camera.position.z+=(targetZ-camera.position.z)*.08;
    camera.position.y+=(targetY-camera.position.y)*.08;

    // Olhar para o ponto médio entre P1 e P2, mais perto do P2
    const lookX=p1.position.x+dirToP2.x*dist*.6;
    const lookZ=p1.position.z+dirToP2.z*dist*.6;
    camera.lookAt(lookX,2,lookZ);
}
