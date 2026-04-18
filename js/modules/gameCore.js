// Game Core - Init, Selection, Setup
// ======== GAME ========
let sP1=null,sP2=null,scene,camera,renderer,p1,p2;
let v1={x:0,y:0,z:0},v2={x:0,y:0,z:0};
let hp1=100,hp2=100,ki1=100,ki2=100;
const keys={};
let st1='idle',st2='idle',at1=0,at2=0;
let combo1=0,combo2=0,lh1=0,lh2=0;
let cd1=0,cd2=0;
let cpuTT=0,cpuAct='idle',cpuAT=0;
let gameOver=false;

// Mouse
let mouseDown=false,mouseDownTime=0,chargeAmount=0;
let mouseBtn=-1;
let leftDown=false,rightDown=false,rightDownTime=0,rightChargeAmt=0;
let bothBtns=false,auraSnd=0;

// Dash
let dashCd1=0,dashDir1=null,isDashing1=false,dashTimer1=0;
let lastKeyTime={},lastKeyDir=null;

// Especiais
let spCd={1:0,2:0,3:0,4:0};
let barrier1=false,barrierTimer=0,barrierMesh=null;
let tpCd=0;

// Kamehameha beam
let beams=[];

// Ki blasts
let blasts=[];

const GY=1.05,SC=.05;

const cg=document.getElementById('cg');
function filterChars(q){
    q=q.toLowerCase().trim();
    document.querySelectorAll('#cg .cc').forEach(function(card){
        var name=card.querySelector('.cn').textContent.toLowerCase();
        card.style.display=(q===''||name.includes(q))?'':'none';
    });
}

Object.keys(CH).sort().forEach(n=>{
    const c=document.createElement('div');c.className='cc';
    c.innerHTML=`<div class="cn">${n}</div>`;
    c.onclick=()=>sel(n,c);cg.appendChild(c);
});

function sel(n,c){
    if(!sP1){document.querySelectorAll('.sp1').forEach(e=>e.classList.remove('sp1'));c.classList.add('sp1');sP1=n}
    else if(!sP2&&n!==sP1){document.querySelectorAll('.sp2').forEach(e=>e.classList.remove('sp2'));c.classList.add('sp2');sP2=n}
    else if(sP1===n){c.classList.remove('sp1');sP1=null}
    else if(sP2===n){c.classList.remove('sp2');sP2=null}
    document.getElementById('sb').style.display=(sP1&&sP2)?'block':'none';
}

document.getElementById('sb').onclick=()=>{
    document.getElementById('menu').style.display='none';
    document.getElementById('game').style.display='block';
    document.getElementById('hud').style.display='flex';
    document.getElementById('ctrlHelp').style.display='block';
    // Aplicar stats
    stats1=CHAR_STATS[sP1];stats2=CHAR_STATS[sP2];
    hp1=stats1.hp;hp2=stats2.hp;ki1=stats1.kiMax;ki2=stats2.kiMax;
    document.getElementById('hp1').style.width='100%';document.getElementById('hp2').style.width='100%';
    document.getElementById('ki1').style.width='100%';document.getElementById('ki2').style.width='100%';
    document.getElementById('n1').textContent=sP1;
    document.getElementById('n2').textContent=sP2+' (CPU)';
    // Atualizar nomes dos especiais
    document.getElementById('sp1').textContent='1: '+stats1.sp1Name+' ('+stats1.sp1Cost+'Ki)';
    document.getElementById('sp2').textContent='2: '+(stats1.sp2Name||'Teleporte')+' ('+(stats1.sp2Cost||30)+'Ki)';
    document.getElementById('sp3').textContent='3: '+(stats1.sp3Name||'Rush')+' ('+(stats1.sp3Cost||40)+'Ki)';
    document.getElementById('sp4').textContent='4: '+(stats1.sp4Name||'Barreira')+' ('+(stats1.sp4Cost||25)+'Ki)';
    // Bokurano continues during battle
    actx.resume();
    try{
        const tc=document.createElement('canvas');
        const gl=tc.getContext('webgl')||tc.getContext('experimental-webgl');
        if(!gl){alert('Seu navegador nao suporta WebGL! Use Google Chrome.');return;}
    }catch(e){alert('Erro WebGL: '+e.message);return;}
    try{init3D();}catch(e){
        console.error('init3D error:',e);
        const ed=document.createElement('div');
        ed.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);color:#f00;font-size:1.5em;z-index:9999;background:#000;padding:20px;border:2px solid #f00;border-radius:10px;max-width:80%;text-align:center';
        ed.textContent='ERRO 3D: '+e.message;document.body.appendChild(ed);return;
    }
    document.getElementById('specialBar').style.display='block';
    // Intro vai rodar dentro do init3D após carregar os personagens
};

function init3D(){
    scene=new THREE.Scene();
    scene.background=new THREE.Color(0x87ceeb);
    scene.fog=new THREE.Fog(0x87ceeb,100,400);
    camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,1000);
    camera.position.set(0,5,18);
    renderer=new THREE.WebGLRenderer({canvas:document.getElementById('game'),antialias:true,powerPreference:'high-performance'});
    renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.outputEncoding=THREE.sRGBEncoding;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    // AUTO-APLICAR UNREAL se configurado
    setTimeout(function(){try{var s=JSON.parse(localStorage.getItem('dbfz_settings')||'{}');if(s.graphics&&s.graphics.quality==='unreal'&&window.enhanceGraphics){console.log('[INIT3D] Ativando UNREAL!');window.enhanceGraphics();}}catch(e){}},500);
    scene.add(new THREE.AmbientLight(0xffffff,.6));
    const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(10,20,10);dl.castShadow=true;scene.add(dl);

// init3D continues in arenas.js
}
