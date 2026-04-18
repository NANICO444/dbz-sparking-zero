// Dragon Ball Sparking Zero - Main Game Engine
// Combined from modular source files

// ======== AUDIO ========
const actx=new(window.AudioContext||window.webkitAudioContext)();

function noise(dur,vol,decay){
    const buf=actx.createBuffer(1,actx.sampleRate*dur,actx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*vol*Math.exp(-i/(actx.sampleRate*decay));
    const s=actx.createBufferSource();s.buffer=buf;return s;
}
function osc(type,freq,dur,vol){
    const o=actx.createOscillator(),g=actx.createGain();
    o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,actx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+dur);
    o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+dur);
}

// ======== AUDIO SYSTEM — EMBEDDED MP3 ========
let menuMusicPlaying=false;

// Music system - procedural BGM (replaced external MP3)
let musicaJogo = null;
let musicReady = true; // Always ready since procedural

function playMenuMusic(){
    if(typeof window._playMenuBGM === 'function') window._playMenuBGM();
    menuMusicPlaying=true;
}

function stopMenuMusic(){
    if(typeof window._stopMenuBGM === 'function') window._stopMenuBGM();
    menuMusicPlaying=false;
}

// Start on first user interaction
function startMusic(){
    if(!menuMusicPlaying){
        if(actx && actx.state === 'suspended') actx.resume();
        playMenuMusic();
    }
}
document.addEventListener('click',startMusic,{once:false});
document.addEventListener('keydown',startMusic,{once:false});

// ======== MENU SPARKING ZERO ========
let gameMode='vscpu',isLocalMultiplayer=false;
function toggleMenuMusic(){
    const btn=document.getElementById('muteBtn');
    if(menuMusicPlaying){stopMenuMusic();btn.textContent='🔇 MUSICA: OFF';}
    else{playMenuMusic();btn.textContent='🔊 MUSICA: ON';}
}

function startMode(m){
    if(m==='torneio'){alert('Modo em breve!');return;}
    if(m==='story'){if(typeof startStoryMode==='function'){startStoryMode();return;}else{alert('Modo Historia carregando...');return;}}
    gameMode=m;isLocalMultiplayer=(m==='local');
    document.getElementById('mainMenu').style.display='none';
    document.getElementById('menu').style.display='block';
}
// Buttons already in HTML

// ======== VOICE ATTACK SYSTEM ========
var KAME_AUDIO_B64="/assets/audio/voice_0.mp3";
var voiceCache={};
var voiceReady=false;

// Pre-decode kamehameha audio
function initVoices(){
    if(voiceReady)return;
    voiceReady=true;
    // Decode kamehameha audio buffer
    fetch(KAME_AUDIO_B64).then(r=>r.arrayBuffer()).then(buf=>actx.decodeAudioData(buf)).then(decoded=>{
        voiceCache['kamehameha']=decoded;
    }).catch(()=>{});
}

function playVoiceClip(name){
    if(!actx)return;
    if(!voiceReady)initVoices();
    if(voiceCache[name]){
        var src=actx.createBufferSource();
        src.buffer=voiceCache[name];
        var g=actx.createGain();g.gain.value=0.8;
        src.connect(g);g.connect(actx.destination);
        src.start();
        return;
    }
    // Use Speech Synthesis for other attacks
    if('speechSynthesis' in window){
        var msg=new SpeechSynthesisUtterance();
        msg.lang='ja-JP'; // Japanese voice for anime feel
        msg.rate=1.3;
        msg.pitch=1.1;
        msg.volume=0.9;
        switch(name){
            case 'kamehameha': msg.text='Ka me ha me ha!'; break;
            case 'dragonrush': msg.text='Dragon Rush!'; msg.rate=1.5; break;
            case 'teleport': msg.text='Shunkan Idou!'; msg.rate=1.4; break;
            case 'barrier': msg.text='Barrier!'; msg.rate=1.3; break;
            case 'vanish': msg.text='Kiero!'; msg.rate=1.5; break;
            case 'superdash': msg.text='Haaa!'; msg.rate=1.4; msg.pitch=1.3; break;
            case 'snapback': msg.text='Doryaaa!'; msg.rate=1.3; msg.pitch=0.9; break;
            case 'meteorsmash': msg.text='Kurae!'; msg.rate=1.4; msg.pitch=1.0; break;
            case 'energyburst': msg.text='Haaaaa!'; msg.rate=1.2; msg.pitch=1.2; break;
            case 'spiritbomb': msg.text='Genki Dama!'; msg.rate=1.0; msg.pitch=1.0; break;
            case 'kaioken': msg.text='Kaioken!'; msg.rate=1.4; msg.pitch=1.1; break;
            case 'finalflash': msg.text='Final Flash!'; msg.rate=1.2; msg.pitch=0.9; break;
            case 'sparking': msg.text='Sparking!'; msg.rate=1.3; msg.pitch=1.2; break;
            case 'ultimate': msg.text='Kore de owari da!'; msg.rate=1.3; msg.pitch=1.0; break;
            case 'bigki': msg.text='Haa!'; msg.rate=1.5; msg.pitch=1.3; break;
            default: return;
        }
        // Try to use Japanese voice
        var voices=speechSynthesis.getVoices();
        var jpVoice=voices.find(v=>v.lang.startsWith('ja'));
        if(jpVoice)msg.voice=jpVoice;
        else{
            // Fallback: try any Asian language voice
            var asianVoice=voices.find(v=>v.lang.startsWith('ko')||v.lang.startsWith('zh'));
            if(asianVoice)msg.voice=asianVoice;
        }
        speechSynthesis.cancel(); // cancel any current speech
        speechSynthesis.speak(msg);
    }
}

// Preload voices
if('speechSynthesis' in window){
    speechSynthesis.getVoices();
    speechSynthesis.onvoiceschanged=function(){speechSynthesis.getVoices();};
}

function sfx(type){
    const t=actx.currentTime;
    switch(type){
        case 'lpunch':
            osc('square',180,.08,.25);
            {const n=noise(.04,.5,.01);const g=actx.createGain();g.gain.value=.4;n.connect(g);g.connect(actx.destination);n.start()}
            break;
        case 'bigki':{
            const t2=actx.currentTime;
            osc('sine',120,.6,.3);osc('sine',180,.5,.2);osc('sawtooth',90,.7,.15);
            const n2=noise(.3,.4,.1);const g2=actx.createGain();g2.gain.value=.3;n2.connect(g2);g2.connect(actx.destination);n2.start();
            break;}
        case 'teleport':{
            const t2=actx.currentTime;
            osc('sine',800,.05,.3);osc('sine',1200,.05,.2);osc('sine',400,.1,.15);
            setTimeout(()=>{osc('sine',1500,.05,.25);osc('sine',600,.08,.2)},60);
            break;}
        case 'kamehameha':{
            const t2=actx.currentTime;
            osc('sawtooth',80,1.2,.2);osc('sine',150,.8,.25);osc('square',60,1,.12);
            const n2=noise(.8,.5,.3);const g2=actx.createGain();g2.gain.setValueAtTime(.4,t2);g2.gain.exponentialRampToValueAtTime(.01,t2+1.2);n2.connect(g2);g2.connect(actx.destination);n2.start();
            break;}
        case 'dragonrush':{
            osc('square',200,.05,.3);osc('square',300,.05,.25);osc('square',400,.05,.2);
            setTimeout(()=>{osc('square',250,.04,.3);osc('square',350,.04,.25)},80);
            setTimeout(()=>{osc('square',500,.06,.3);const n2=noise(.08,.6,.02);n2.connect(actx.destination);n2.start()},160);
            break;}
        case 'barrier':{
            osc('sine',500,.3,.2);osc('sine',700,.3,.15);osc('triangle',300,.4,.1);
            break;}
        case 'dash':{
            osc('sine',600,.06,.15);osc('sine',900,.04,.1);
            break;}
        case 'aura':{
            osc('triangle',60,.15,.08);osc('sine',120,.1,.06);
            break;}
        case 'supercharge':{
            const t2=actx.currentTime;
            osc('sawtooth',50,.2,.15);osc('sine',100,.15,.1);
            const n2=noise(.1,.2,.05);const g2=actx.createGain();g2.gain.value=.15;n2.connect(g2);g2.connect(actx.destination);n2.start();
            break;}
        case 'hpunch':
            osc('sawtooth',120,.15,.4);osc('square',80,.2,.3);
            {const n=noise(.08,.7,.02);const g=actx.createGain();g.gain.value=.6;n.connect(g);g.connect(actx.destination);n.start()}
            break;
        case 'lkick':
            osc('triangle',250,.1,.3);osc('sine',150,.08,.2);
            {const n=noise(.05,.4,.015);const g=actx.createGain();g.gain.value=.35;n.connect(g);g.connect(actx.destination);n.start()}
            break;
        case 'hkick':
            osc('sawtooth',80,.25,.5);osc('square',200,.12,.3);osc('sine',50,.3,.4);
            {const n=noise(.12,.8,.03);const g=actx.createGain();g.gain.value=.7;n.connect(g);g.connect(actx.destination);n.start()}
            break;
        case 'charge':
            {const o=actx.createOscillator(),g=actx.createGain();
            o.type='sine';o.frequency.setValueAtTime(200,t);o.frequency.linearRampToValueAtTime(800,t+1);
            g.gain.setValueAtTime(.15,t);g.gain.linearRampToValueAtTime(.3,t+1);
            o.connect(g);g.connect(actx.destination);o.start();o.stop(t+1.2);
            const o2=actx.createOscillator(),g2=actx.createGain();
            o2.type='triangle';o2.frequency.setValueAtTime(100,t);o2.frequency.linearRampToValueAtTime(400,t+1);
            g2.gain.setValueAtTime(.1,t);o2.connect(g2);g2.connect(actx.destination);o2.start();o2.stop(t+1.2)}
            break;
        case 'chargeRelease':
            osc('sawtooth',60,.4,.6);osc('square',300,.15,.4);osc('sine',100,.35,.5);
            {const n=noise(.2,1,.04);const g=actx.createGain();g.gain.value=.8;n.connect(g);g.connect(actx.destination);n.start()}
            break;
        case 'hit':
            {const n=noise(.12,.9,.025);const g=actx.createGain();g.gain.value=.7;n.connect(g);g.connect(actx.destination);n.start()}
            osc('sine',100,.1,.4);
            break;
        case 'ki':
            {const o=actx.createOscillator(),g=actx.createGain();
            o.type='sine';o.frequency.setValueAtTime(500,t);o.frequency.exponentialRampToValueAtTime(1500,t+.1);
            o.frequency.exponentialRampToValueAtTime(300,t+.4);
            g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.5);
            o.connect(g);g.connect(actx.destination);o.start();o.stop(t+.5);
            const o2=actx.createOscillator(),g2=actx.createGain();
            o2.type='triangle';o2.frequency.setValueAtTime(800,t);o2.frequency.exponentialRampToValueAtTime(200,t+.4);
            g2.gain.setValueAtTime(.15,t);g2.gain.exponentialRampToValueAtTime(.001,t+.4);
            o2.connect(g2);g2.connect(actx.destination);o2.start();o2.stop(t+.4)}
            break;
        case 'kiCharge':
            {const o=actx.createOscillator(),g=actx.createGain();
            o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.linearRampToValueAtTime(600,t+2);
            g.gain.setValueAtTime(.1,t);g.gain.linearRampToValueAtTime(.25,t+2);
            o.connect(g);g.connect(actx.destination);o.start();o.stop(t+2.5)}
            break;
        case 'combo':
            [500,700,900].forEach((f,i)=>osc('sine',f,.08,.2));
            break;
        case 'ko':
            [200,300,500,700,900].forEach((f,i)=>{
                setTimeout(()=>osc('square',f,.25,.35),i*120);
            });
            break;
    }
}

// ======== BGM ========
let bgmOn=false,bgmId;
function startBGM(){
    if(bgmOn)return;bgmOn=true;
    const notes=[196,233,262,311,349,392,466,523];
    const bass=[65,73,82,98,110];
    let beat=0;
    function tick(){
        if(!bgmOn)return;
        const t=actx.currentTime;
        // Melody
        const n=notes[(beat+Math.floor(beat/8)*3)%notes.length];
        osc('square',n,.12,.06);
        // Bass every 2
        if(beat%2===0)osc('triangle',bass[Math.floor(beat/2)%bass.length],.18,.1);
        // Kick every 4
        if(beat%4===0){const o=actx.createOscillator(),g=actx.createGain();
            o.type='sine';o.frequency.setValueAtTime(80,t);o.frequency.exponentialRampToValueAtTime(20,t+.1);
            g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);
            o.connect(g);g.connect(actx.destination);o.start();o.stop(t+.12)}
        // Hihat
        {const nn=noise(.02,.08,.004);nn.connect(actx.destination);nn.start()}
        beat++;
        bgmId=setTimeout(tick,170);
    }
    tick();
}

// ======== STATS UNICOS POR PERSONAGEM ========
const CHAR_STATS={};
(function(){
    const base={dmgMul:1,speed:1,kiRegen:1,hp:156000,kiMax:200000,special:'generic',introLine:'Prepare-se!',
        sp1Name:'Ki Wave',sp1Cost:4500,sp1Dmg:260,
        sp2Name:'Teleporte',sp2Cost:2700,
        sp3Name:'Rush',sp3Cost:3600,sp3Dmg:208,
        sp4Name:'Barreira',sp4Cost:2250};

    // Categorias
    const saiyan={dmgMul:1.15,speed:1.1,kiRegen:1.1,special:'saiyan'};
    const ssj={dmgMul:1.25,speed:1.15,kiRegen:1.05,special:'ssj'};
    const ssb={dmgMul:1.4,speed:1.25,kiRegen:1.0,special:'ssjblue'};
    const ssj4={dmgMul:1.45,speed:1.2,kiRegen:1.1,special:'ssj4'};
    const ui={dmgMul:1.3,speed:1.5,kiRegen:1.2,special:'ui',sp2Cost:1350}; // teleporte barato
    const android={dmgMul:1.05,speed:1.0,kiRegen:1.5,special:'android',hp:171600}; // ki infinito quase
    const frieza={dmgMul:1.2,speed:1.1,kiRegen:1.0,special:'frieza',sp1Name:'Death Beam',sp1Cost:3600,sp1Dmg:364};
    const golden={dmgMul:1.5,speed:1.3,kiRegen:0.9,special:'golden',sp1Name:'Golden Death Beam',sp1Cost:4050,sp1Dmg:468};
    const buu={dmgMul:1.1,speed:0.95,kiRegen:1.3,special:'buu',hp:202800}; // tanque
    const god={dmgMul:1.5,speed:1.35,kiRegen:1.0,special:'god'};
    const human={dmgMul:0.9,speed:1.05,kiRegen:1.2,special:'human'};
    const fusion={dmgMul:1.5,speed:1.4,kiRegen:1.1,special:'fusion',hp:140400,kiMax:240000};
    const broly={dmgMul:1.6,speed:0.9,kiRegen:1.3,special:'broly',hp:218400,sp1Name:'Eraser Cannon',sp1Dmg:416};
    const giant={dmgMul:1.3,speed:0.8,kiRegen:1.0,special:'giant',hp:234000}; // Android 16, Broly, etc

    const mapping={
        'Android 16':{...giant,introLine:'Eu vou proteger a vida!',sp1Name:'Hell Flash',sp1Dmg:468,sp3Name:'Rocket Punch'},
        'Android 17':{...android,introLine:'Não me subestime.',sp1Name:'Power Blitz'},
        'Android 17 (Ranger)':{...android,speed:1.1,introLine:'Proteger a natureza é meu dever.'},
        'Android 18':{...android,speed:1.15,introLine:'Isso vai ser rápido.',sp3Name:'Destructo Disc Rush'},
        'Android 18 (Casual)':{...android,speed:1.1,introLine:'Vamos acabar com isso.'},
        'Android 21':{...android,dmgMul:1.3,introLine:'Eu quero absorver seu poder!',sp1Name:'Photon Wave',special:'majin'},
        'Android 21 (Lab Coat)':{...android,dmgMul:1.25,introLine:'Meus dados são conclusivos.'},
        'Bardock (Base Form)':{...saiyan,introLine:'O destino dos Saiyans não acaba aqui!',sp1Name:'Riot Javelin'},
        'Bardock (Super Saiyan)':{...ssj,introLine:'Eu vou mudar o futuro!',sp1Name:'Riot Javelin'},
        'Beerus':{...god,introLine:'Antes de destruir, vou brincar um pouco.',sp1Name:'Sphere of Destruction',sp1Dmg:520,sp2Cost:1800},
        'Broly (Base Form)':{...saiyan,dmgMul:1.4,hp:202800,introLine:'Kakarot...',sp1Name:'Eraser Cannon'},
        'Broly (Dragon Ball Super)':{...broly,introLine:'AAAAAHHHH!!',sp1Name:'Gigantic Meteor',sp1Dmg:520},
        'Broly (Legendary Super Saiyan)':{...broly,dmgMul:1.7,hp:234000,introLine:'Eu sou o lendário Super Saiyajin!',sp1Name:'Omega Blaster',sp1Dmg:624},
        'Bulma':{ dmgMul:0.5,speed:1.3,kiRegen:2.0,special:'human',hp:93600,introLine:'Você não sabe com quem está lidando!',sp1Name:'Capsule Bomb',sp1Cost:1800,sp1Dmg:156},
        'Burter':{speed:1.5,dmgMul:0.9,kiRegen:1.0,special:'ginyu',introLine:'Eu sou o mais rápido do universo!'},
        'Captain Ginyu':{dmgMul:1.1,speed:1.0,kiRegen:1.0,special:'ginyu',introLine:'Força Ginyu, posição!',sp1Name:'Milky Cannon'},
        'Caulifa':{...saiyan,speed:1.2,introLine:'Eu vou te superar!',sp1Name:'Crush Cannon'},
        'Cell (Imperfect)':{dmgMul:1.0,speed:1.1,kiRegen:1.2,special:'bio',hp:156000,introLine:'Preciso absorver mais poder...'},
        'Cell (Perfect)':{dmgMul:1.35,speed:1.15,kiRegen:1.1,special:'bio',hp:187200,introLine:'Eu sou perfeito!',sp1Name:'Solar Kamehameha',sp1Dmg:416},
        'Chiaotzu':{dmgMul:0.6,speed:1.1,kiRegen:1.5,special:'human',hp:93600,introLine:'Eu vou te parar!',sp1Name:'Telekinesis Bomb'},
        'Cooler (Final Form)':{...frieza,dmgMul:1.35,introLine:'Eu sou muito mais forte que Frieza.',sp1Name:'Supernova',sp1Dmg:468},
        'Frieza (Final Form)':{...frieza,introLine:'Vocês não passam de insetos.',sp1Name:'Death Beam'},
        'Frieza (First Form)':{...frieza,dmgMul:1.0,introLine:'Vou acabar com vocês pessoalmente.'},
        'Frieza (Golden Frieza)':{...golden,introLine:'Contemplem... o Golden Frieza!',sp1Name:'Golden Death Beam'},
        'Gogeta (Super Saiyan 4)':{...fusion,...ssj4,introLine:'Eu sou Gogeta! Chegou a hora!',sp1Name:'Big Bang Kamehameha',sp1Dmg:624},
        'Gogeta (Super Saiyan Blue)':{...fusion,...ssb,introLine:'Esse é o poder da fusão!',sp1Name:'Stardust Breaker',sp1Dmg:572},
        'Gohan (Adult)':{...ssj,introLine:'Eu vou proteger todos!',sp1Name:'Kamehameha'},
        'Gohan (Adult) (2)':{...ssj,introLine:'Não me subestime!',sp1Name:'Ultimate Kamehameha',sp1Dmg:364},
        'Gohan (Kid)':{...saiyan,dmgMul:0.9,introLine:'Pai, me dê forças!',sp1Name:'Masenko',sp1Dmg:208},
        'Gohan (Teen, Super Saiyan 2)':{...ssj,dmgMul:1.4,introLine:'Eu vou acabar com você, Cell!',sp1Name:'Father-Son Kamehameha',sp1Dmg:520},
        'Goku (Base Form)':{...saiyan,introLine:'Eu sou Goku!',sp1Name:'Kamehameha'},
        'Goku (Base Form) (2)':{...saiyan,introLine:'Vamos lutar!',sp1Name:'Kamehameha'},
        'Goku (GT)':{...ssj4,introLine:'Hora de ficar sério!',sp1Name:'10x Kamehameha',sp1Dmg:416},
        'Goku (Super Saiyan 1, Torn Gi)':{...ssj,introLine:'Eu não vou perder!',sp1Name:'Angry Kamehameha',sp1Dmg:364},
        'Goku (Super Saiyan 3)':{...ssj,dmgMul:1.4,speed:1.3,introLine:'Este é o Super Saiyajin 3!',sp1Name:'True Kamehameha',sp1Dmg:468},
        'Goku (Super Saiyan 4)':{...ssj4,introLine:'O poder do Super Saiyajin 4!',sp1Name:'10x Kamehameha',sp1Dmg:468},
        'Goku (Super Saiyan Blue)':{...ssb,introLine:'Kaioken x20!',sp1Name:'God Kamehameha',sp1Dmg:520,sp2Cost:1800},
        'Goku (Super Saiyan Blue, Whis Gi)':{...ssb,introLine:'Treinamento com Whis deu resultado!',sp1Name:'God Kamehameha',sp1Dmg:520},
        'Goku (Super Saiyan)':{...ssj,introLine:'Eu sou um Super Saiyajin!',sp1Name:'Super Kamehameha',sp1Dmg:364},
        'Goku (Ultra Instinct)':{...ui,dmgMul:1.6,speed:1.6,introLine:'Esse é o poder do Ultra Instinto.',sp1Name:'Kamehameha Autônomo',sp1Dmg:572,sp2Cost:900},
        'Goku Black':{...saiyan,dmgMul:1.25,introLine:'Eu sou a justiça divina!',sp1Name:'Black Kamehameha',sp1Dmg:364},
        'Goku Black (Super Saiyan Rose)':{dmgMul:1.4,speed:1.3,kiRegen:1.0,special:'divine',introLine:'Reverenciem! Este corpo sublime!',sp1Name:'Holy Light Grenade',sp1Dmg:468},
        'Gotenks (Super Saiyan 3)':{...fusion,speed:1.3,introLine:'Hora do show!',sp1Name:'Super Ghost Kamikaze Attack',sp1Dmg:416},
        'Great Saiyaman':{...ssj,speed:1.1,introLine:'Eu sou... o Grande Saiyaman!',sp1Name:'Justice Punch'},
        'Great Saiyaman (w_ Helmet)':{...ssj,speed:1.1,introLine:'Vilões, tremam!'},
        'Guldo':{dmgMul:0.7,speed:0.8,kiRegen:1.0,special:'ginyu',hp:218400,introLine:'Vou parar o tempo!',sp2Cost:1350},
        'Hercule':{dmgMul:0.4,speed:0.9,kiRegen:0.5,special:'human',hp:78000,introLine:'Eu sou o campeão mundial!',sp1Name:'Present Bomb',sp1Cost:1800,sp1Dmg:104},
        'Hit':{dmgMul:1.35,speed:1.4,kiRegen:0.9,special:'hit',introLine:'Meu Time Skip é absoluto.',sp1Name:'Time Skip Molotov',sp1Dmg:416,sp2Cost:1350,sp2Name:'Time Skip'},
        'Jamemba':{dmgMul:1.3,speed:1.2,kiRegen:1.0,special:'demon',hp:187200,introLine:'...',sp1Name:'Lightning Shower Rain',sp1Dmg:364,sp2Cost:1800},
        'Jeice':{dmgMul:0.9,speed:1.1,kiRegen:1.0,special:'ginyu',introLine:'Crusher Ball incoming!',sp1Name:'Crusher Ball'},
        'Jiren':{...god,dmgMul:1.6,speed:1.0,hp:218400,introLine:'Força é tudo.',sp1Name:'Power Impact',sp1Dmg:572,sp3Name:'Meditation Counter'},
        'Kefla':{...fusion,...ssj,introLine:'Esse poder é incrível!',sp1Name:'Gigantic Burst',sp1Dmg:468},
        'Kid Buu':{...buu,dmgMul:1.3,speed:1.2,introLine:'*risada maligna*',sp1Name:'Planet Burst',sp1Dmg:520},
        'Krillin (2)':{...human,introLine:'Não me subestime!',sp1Name:'Destructo Disc',sp1Dmg:312},
        'Krillin (Police Officer) (2)':{...human,introLine:'Você está preso!',sp1Name:'Destructo Disc'},
        'Majin Buu':{...buu,hp:218400,introLine:'Buu quer doce!',sp1Name:'Innocence Breath',sp1Dmg:260},
        'Master Roshi':{...human,dmgMul:1.2,introLine:'Hora de ficar sério, hehe.',sp1Name:'Original Kamehameha',sp1Dmg:416},
        'Nappa':{dmgMul:1.3,speed:0.85,kiRegen:0.9,special:'saiyan',hp:202800,introLine:'Vegeta, qual o nível de poder?',sp1Name:'Volcano Explosion',sp1Dmg:364},
        'Nappa (2)':{dmgMul:1.3,speed:0.85,kiRegen:0.9,special:'saiyan',hp:202800,introLine:'Hora de destruir tudo!'},
        'Piccolo (2)':{dmgMul:1.1,speed:1.1,kiRegen:1.15,special:'namekian',hp:171600,introLine:'Eu sou um guerreiro Namekuseijin!',sp1Name:'Special Beam Cannon',sp1Dmg:468,sp1Cost:55},
        'Piccolo (Cape) (2)':{dmgMul:1.0,speed:1.0,kiRegen:1.15,special:'namekian',hp:187200,introLine:'Deixa eu tirar a capa primeiro...',sp1Name:'Special Beam Cannon',sp1Dmg:468},
        'Piccolo (Postboy)':{dmgMul:0.8,speed:1.2,kiRegen:1.2,special:'namekian',hp:140400,introLine:'Goku me obrigou a tirar carteira...'},
        'Recoome':{dmgMul:1.2,speed:0.9,kiRegen:0.9,special:'ginyu',hp:187200,introLine:'Recoome Ultra Fighting Bomber!',sp1Name:'Recoome Eraser Gun',sp1Dmg:364},
        'Saibaman':{dmgMul:0.5,speed:1.3,kiRegen:0.8,special:'saiba',hp:46800,introLine:'*salta*',sp1Name:'Acid Spit',sp1Dmg:156,sp3Name:'Self Destruct'},
        'Super Baby 2':{dmgMul:1.4,speed:1.15,kiRegen:1.1,special:'tuffle',hp:187200,introLine:'Este corpo Saiyajin é meu agora!',sp1Name:'Revenge Death Ball',sp1Dmg:520},
        'Tien':{...human,dmgMul:1.1,introLine:'Tri-Beam!',sp1Name:'Neo Tri-Beam',sp1Dmg:416,sp1Cost:60},
        'Tien (2)':{...human,dmgMul:1.1,introLine:'Vou dar tudo de mim!',sp1Name:'Neo Tri-Beam',sp1Dmg:416},
        'Tien (Gi)':{...human,dmgMul:1.05,introLine:'Treinamento é a chave.'},
        'Trunks (Casual)':{...saiyan,speed:1.15,introLine:'Eu vim do futuro para salvar todos!',sp1Name:'Burning Attack'},
        'Trunks (Super Saiyan)':{...ssj,speed:1.2,introLine:'Vou cortar você em pedaços!',sp1Name:'Burning Attack',sp1Dmg:364,sp3Name:'Shining Slash'},
        'Vegeta (Base Form)':{...saiyan,introLine:'Eu sou o príncipe dos Saiyajins!',sp1Name:'Galick Gun',sp1Dmg:312},
        'Vegeta (Majin)':{...ssj,dmgMul:1.35,introLine:'Bulma... Trunks... Kakarot... Adeus.',sp1Name:'Final Explosion',sp1Dmg:36480,sp1Cost:80,hp:140400},
        'Vegeta (Super Saiyan Blue)':{...ssb,introLine:'Eu vou superar você, Kakarot!',sp1Name:'Final Flash',sp1Dmg:520},
        'Vegeta (Super Saiyan Blue, Whis Armor)':{...ssb,introLine:'O treinamento com Whis valeu a pena.',sp1Name:'Final Flash'},
        'Vegeta (Super Saiyan)':{...ssj,introLine:'Sou o Super Vegeta!',sp1Name:'Final Flash',sp1Dmg:416},
        'Vegito (Base Form)':{...fusion,introLine:'Eu sou Vegito!',sp1Name:'Spirit Sword',sp1Dmg:416},
        'Vegito (Super Saiyan Blue)':{...fusion,...ssb,introLine:'Final Kamehameha!',sp1Name:'Final Kamehameha',sp1Dmg:676},
        'Videl (Long Hair)':{...human,speed:1.15,introLine:'Eu sou a filha do campeão!',sp1Name:'Eagle Kick',sp1Dmg:208},
        'Videl (Short Hair)':{...human,speed:1.2,introLine:'Não preciso da ajuda de ninguém!'},
        'Whis':{dmgMul:1.0,speed:2.0,kiRegen:2.0,special:'angel',hp:312000,introLine:'Oh my, isso pode ser divertido.',sp1Name:'Staff Strike',sp1Dmg:312,sp2Cost:900},
        'Yamcha (Casual)':{...human,introLine:'O Lobo do Deserto está de volta!',sp1Name:'Wolf Fang Fist',sp1Dmg:260,sp3Name:'Spirit Ball Rush'},
        'Zamasu':{dmgMul:1.3,speed:1.1,kiRegen:1.2,special:'divine',hp:202800,introLine:'Ningens... vocês são uma praga.',sp1Name:'Holy Wrath',sp1Dmg:416},
        'Vegeta (Ultra Ego)':{dmgMul:1.0,speed:1.5,kiRegen:1.2,special:'ssjblue',introLine:'Este é o Ultra Ego! Sinto cada golpe!',sp1Name:'Galick Gun',sp1Dmg:8000,sp1Cost:1000,sp2Cost:1200}
    };

    Object.keys(CH).forEach(n=>{
        CHAR_STATS[n]={...base,...(mapping[n]||{})};
        if(!mapping[n])CHAR_STATS[n].introLine=n+' entra na batalha!';
    });
})();

// Stats ativos da partida
let stats1=null,stats2=null;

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


    // ======== MAP SELECTION ========
// ======== ARENA SETUP BY MAP ========
function setupArenaByMap(mapName){
    if(mapName==='namek') setupNamek();
    else if(mapName==='desert') setupDesert();
    else if(mapName==='space') setupSpace();
    else if(mapName==='cell') setupCell();
    else if(mapName==='hyperbolic') setupHyperbolic();
    else setupDekuDark(); // default
}

// ======== NAMEK ========
function setupNamek(){
    scene.background=new THREE.Color(0x1a4a2a);
    scene.fog=new THREE.FogExp2(0x1a4a2a,.001);
    // Green sky
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.MeshBasicMaterial({color:0x2a6a3a,side:THREE.BackSide});
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    // Lighting
    scene.add(new THREE.AmbientLight(0x4a8a5a,.6));
    const sun=new THREE.DirectionalLight(0xaaffaa,.7);sun.position.set(20,40,10);sun.castShadow=true;
    sun.shadow.mapSize.width=2048;sun.shadow.mapSize.height=2048;scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x4a8a4a,0x2a4a2a,.4));
    // Ground - blue-green grass
    const gndGeo=new THREE.PlaneGeometry(3000,3000,40,40);
    const gVerts=gndGeo.attributes.position;
    for(let i=0;i<gVerts.count;i++){const x=gVerts.getX(i),y=gVerts.getY(i);const d=Math.sqrt(x*x+y*y);if(d>50)gVerts.setZ(i,Math.sin(x*.03)*Math.cos(y*.03)*3);}
    gndGeo.computeVertexNormals();
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0x2a6a3a,roughness:.8,flatShading:true}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    // Platform
    const plt=new THREE.Mesh(new THREE.CylinderGeometry(35,38,2,64),new THREE.MeshStandardMaterial({color:0x3a7a4a,roughness:.5}));
    plt.position.y=0;plt.receiveShadow=true;scene.add(plt);
    // Namek trees (tall mushroom-like)
    for(let t=0;t<15;t++){const a=Math.random()*Math.PI*2,d=60+Math.random()*100;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.5,1,15+Math.random()*20,6),new THREE.MeshStandardMaterial({color:0x3a5a3a,flatShading:true}));
    trunk.position.set(Math.cos(a)*d,8,Math.sin(a)*d);scene.add(trunk);
    const top=new THREE.Mesh(new THREE.SphereGeometry(5+Math.random()*4,8,6),new THREE.MeshStandardMaterial({color:0x2a8a4a,flatShading:true}));
    top.position.set(Math.cos(a)*d,18+Math.random()*5,Math.sin(a)*d);scene.add(top);}
    // Water puddles
    for(let w=0;w<6;w++){const wa=Math.random()*Math.PI*2,wd=50+Math.random()*80;
    const water=new THREE.Mesh(new THREE.CircleGeometry(8+Math.random()*15,16),new THREE.MeshStandardMaterial({color:0x2a5a7a,roughness:.05,metalness:.8,transparent:true,opacity:.6}));
    water.rotation.x=-Math.PI/2;water.position.set(Math.cos(wa)*wd,.05,Math.sin(wa)*wd);scene.add(water);}
    // 3 suns
    for(let s=0;s<3;s++){const sg=new THREE.Mesh(new THREE.SphereGeometry(15,16,16),new THREE.MeshBasicMaterial({color:0xffff88}));
    sg.position.set(-200+s*200,300+s*50,-500);scene.add(sg);}
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.2) contrast(1.05) brightness(1.05)';
}

// ======== DESERT SAIYAN ========
function setupDesert(){
    scene.background=new THREE.Color(0x4a3520);
    scene.fog=new THREE.FogExp2(0x4a3520,.0008);
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.ShaderMaterial({vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vWP;void main(){float h=normalize(vWP).y;vec3 col=mix(vec3(0.8,0.4,0.1),vec3(0.2,0.1,0.3),smoothstep(0.0,0.6,h));gl_FragColor=vec4(col,1.0);}',side:THREE.BackSide});
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    scene.add(new THREE.AmbientLight(0x8a6a4a,.5));
    const sun=new THREE.DirectionalLight(0xffaa44,.8);sun.position.set(30,30,-20);sun.castShadow=true;sun.shadow.mapSize.width=2048;sun.shadow.mapSize.height=2048;scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x8a6a4a,0x4a3a2a,.3));
    // Sand ground
    const gndGeo=new THREE.PlaneGeometry(3000,3000,60,60);
    const gVerts=gndGeo.attributes.position;
    for(let i=0;i<gVerts.count;i++){const x=gVerts.getX(i),y=gVerts.getY(i);gVerts.setZ(i,Math.sin(x*.02)*Math.cos(y*.02)*4+Math.sin(x*.05)*2);}
    gndGeo.computeVertexNormals();
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0x8a7a5a,roughness:.9,flatShading:true}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    // Platform - stone
    const plt=new THREE.Mesh(new THREE.CylinderGeometry(35,38,2,64),new THREE.MeshStandardMaterial({color:0x6a5a4a,roughness:.7}));
    plt.position.y=0;plt.receiveShadow=true;scene.add(plt);
    // Rock formations
    for(let r=0;r<20;r++){const a=Math.random()*Math.PI*2,d=50+Math.random()*120;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(3+Math.random()*8,1),new THREE.MeshStandardMaterial({color:0x6a5a4a,roughness:.9,flatShading:true}));
    rock.position.set(Math.cos(a)*d,rock.geometry.parameters.radius*.5,Math.sin(a)*d);scene.add(rock);}
    // Big sun
    const sunMesh=new THREE.Mesh(new THREE.SphereGeometry(40,16,16),new THREE.MeshBasicMaterial({color:0xff6600}));
    sunMesh.position.set(-100,200,-400);scene.add(sunMesh);
    // Dust particles
    const dustGeo=new THREE.BufferGeometry();const dc=300;const dp=new Float32Array(dc*3);
    for(let i=0;i<dc;i++){dp[i*3]=Math.random()*200-100;dp[i*3+1]=Math.random()*20;dp[i*3+2]=Math.random()*200-100;}
    dustGeo.setAttribute('position',new THREE.BufferAttribute(dp,3));
    scene.add(new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xaa9a7a,size:.4,transparent:true,opacity:.3})));
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.1) contrast(1.1) brightness(1.05) sepia(0.1)';
}

// ======== TORNEIO DO PODER (SPACE) ========
var topArenaRadius=50; // raio grande como no anime
var topNoFly=true; // sem voar no torneio do poder
function setupSpace(){
    scene.background=new THREE.Color(0x0a0a2a);
    scene.fog=new THREE.FogExp2(0x0a0a2a,.0003);
    // Dark cosmic sky with nebula colors
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.ShaderMaterial({vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vWP;void main(){float h=normalize(vWP).y;vec3 col=mix(vec3(0.05,0.0,0.15),vec3(0.0,0.02,0.1),smoothstep(0.0,0.5,h));col+=vec3(0.15,0.0,0.1)*smoothstep(0.2,0.6,sin(vWP.x*0.005)*cos(vWP.z*0.005));col+=vec3(0.0,0.05,0.2)*smoothstep(0.3,0.7,cos(vWP.x*0.003+vWP.z*0.004));gl_FragColor=vec4(col,1.0);}',side:THREE.BackSide});
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    // Stars
    const starGeo=new THREE.BufferGeometry();const sc2=3000;const sp=new Float32Array(sc2*3);
    for(let i=0;i<sc2;i++){const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI;const r=600+Math.random()*800;sp[i*3]=r*Math.sin(b)*Math.cos(a);sp[i*3+1]=r*Math.cos(b);sp[i*3+2]=r*Math.sin(b)*Math.sin(a);}
    starGeo.setAttribute('position',new THREE.BufferAttribute(sp,3));
    scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:1.2,transparent:true,opacity:.9})));
    // Colored nebula stars
    const nebGeo=new THREE.BufferGeometry();const nc=500;const np2=new Float32Array(nc*3);
    for(let i=0;i<nc;i++){const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI;const r=500+Math.random()*600;np2[i*3]=r*Math.sin(b)*Math.cos(a);np2[i*3+1]=r*Math.cos(b);np2[i*3+2]=r*Math.sin(b)*Math.sin(a);}
    nebGeo.setAttribute('position',new THREE.BufferAttribute(np2,3));
    scene.add(new THREE.Points(nebGeo,new THREE.PointsMaterial({color:0xff44aa,size:2,transparent:true,opacity:.4})));
    // Lighting - dramatic
    scene.add(new THREE.AmbientLight(0x4a4a8a,.6));
    const sun=new THREE.DirectionalLight(0xaaaaff,.7);sun.position.set(0,60,20);sun.castShadow=true;sun.shadow.mapSize.width=4096;sun.shadow.mapSize.height=4096;scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x4a4a8a,0x2a1a4a,.4));
    // Arena grande como no anime - multi-layer
    // Base layer (huge rocky platform)
    const baseGeo=new THREE.CylinderGeometry(topArenaRadius,topArenaRadius+10,8,64);
    const baseMat=new THREE.MeshStandardMaterial({color:0x5a5a6a,roughness:.6,metalness:.2,flatShading:true});
    const base=new THREE.Mesh(baseGeo,baseMat);base.position.y=-4;base.receiveShadow=true;scene.add(base);
    // Top fighting surface
    const topGeo=new THREE.CylinderGeometry(topArenaRadius-5,topArenaRadius,3,64);
    const topMat=new THREE.MeshStandardMaterial({color:0x7a7a8a,roughness:.4,metalness:.3});
    const topPlat=new THREE.Mesh(topGeo,topMat);topPlat.position.y=0;topPlat.receiveShadow=true;scene.add(topPlat);
    // PILAR CENTRAL (aquele do meio do anime!)
    const pillarGeo=new THREE.CylinderGeometry(8,10,25,8);
    const pillarMat=new THREE.MeshStandardMaterial({color:0x6a5a8a,roughness:.3,metalness:.4});
    const centralPillar=new THREE.Mesh(pillarGeo,pillarMat);centralPillar.position.y=12.5;scene.add(centralPillar);
    // Topo do pilar (plataforma)
    const pilTop=new THREE.Mesh(new THREE.CylinderGeometry(12,10,2,8),new THREE.MeshStandardMaterial({color:0x8a7aaa,roughness:.3,metalness:.5}));
    pilTop.position.y=26;scene.add(pilTop);
    // Orb de energia no topo
    const orb=new THREE.Mesh(new THREE.SphereGeometry(3,16,16),new THREE.MeshBasicMaterial({color:0xaa88ff,transparent:true,opacity:.4}));
    orb.position.y=30;scene.add(orb);
    const orbLight=new THREE.PointLight(0x8844ff,2,80);orbLight.position.y=30;scene.add(orbLight);
    // Rochas quebradas na arena
    for(let r=0;r<30;r++){const ra=Math.random()*Math.PI*2,rd=Math.random()*topArenaRadius*0.8;
    const rs=.5+Math.random()*2;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(rs,0),new THREE.MeshStandardMaterial({color:0x5a5a65,roughness:.8,flatShading:true}));
    rock.position.set(Math.cos(ra)*rd,1+rs*.3,Math.sin(ra)*rd);rock.rotation.set(Math.random(),Math.random(),0);scene.add(rock);}
    // Bordas com pilares de luz (como no anime)
    for(let ep=0;ep<12;ep++){const ea=ep/12*Math.PI*2;
    const pil=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,40,6),new THREE.MeshBasicMaterial({color:0x6644cc,transparent:true,opacity:.15}));
    pil.position.set(Math.cos(ea)*(topArenaRadius-3),20,Math.sin(ea)*(topArenaRadius-3));scene.add(pil);
    const pilLight=new THREE.PointLight(0x6644cc,.3,30);pilLight.position.set(Math.cos(ea)*(topArenaRadius-3),5,Math.sin(ea)*(topArenaRadius-3));scene.add(pilLight);}
    // Bancos dos universos (8 bancadas flutuantes ao redor)
    for(let u=0;u<8;u++){const ua=u/8*Math.PI*2;const ud=topArenaRadius+60;
    const bench=new THREE.Mesh(new THREE.BoxGeometry(15,2,5),new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(u/8,0.5,0.3),roughness:.4}));
    bench.position.set(Math.cos(ua)*ud,15,Math.sin(ua)*ud);bench.lookAt(0,15,0);scene.add(bench);}
    // Distant galaxies
    for(let g=0;g<10;g++){const ga=Math.random()*Math.PI*2,gd=400+Math.random()*400;
    const gal=new THREE.Mesh(new THREE.SphereGeometry(15+Math.random()*25,8,8),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(Math.random(),0.7,0.2),transparent:true,opacity:.25}));
    gal.position.set(Math.cos(ga)*gd,Math.random()*200-100,Math.sin(ga)*gd);scene.add(gal);}
    // Floating energy particles
    const enGeo=new THREE.BufferGeometry();const enc=400;const enp=new Float32Array(enc*3);
    for(let i=0;i<enc;i++){const a=Math.random()*Math.PI*2,d=Math.random()*topArenaRadius;enp[i*3]=Math.cos(a)*d;enp[i*3+1]=1+Math.random()*15;enp[i*3+2]=Math.sin(a)*d;}
    enGeo.setAttribute('position',new THREE.BufferAttribute(enp,3));
    const enPts=new THREE.Points(enGeo,new THREE.PointsMaterial({color:0xaa88ff,size:.5,transparent:true,opacity:.4}));
    scene.add(enPts);
    setInterval(function(){const ep=enPts.geometry.attributes.position;for(let i=0;i<ep.count;i++){ep.setY(i,ep.getY(i)+Math.sin(Date.now()*.001+i)*.02);}ep.needsUpdate=true;},30);
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.3) contrast(1.1) brightness(1.0)';
}

// ======== ARENA DO CELL ========
function setupCell(){
    scene.background=new THREE.Color(0x3a5a8a);
    scene.fog=new THREE.FogExp2(0x3a5a8a,.0005);
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.ShaderMaterial({vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vWP;void main(){float h=normalize(vWP).y;vec3 col=mix(vec3(0.2,0.5,0.2),vec3(0.3,0.5,0.9),smoothstep(0.0,0.5,h));gl_FragColor=vec4(col,1.0);}',side:THREE.BackSide});
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    scene.add(new THREE.AmbientLight(0x6a8a6a,.6));
    const sun=new THREE.DirectionalLight(0xffffcc,.8);sun.position.set(20,50,20);sun.castShadow=true;sun.shadow.mapSize.width=2048;sun.shadow.mapSize.height=2048;scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x8aaa8a,0x4a6a4a,.4));
    // Green grass ground
    const gndGeo=new THREE.PlaneGeometry(3000,3000,40,40);
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0x4a8a3a,roughness:.8}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    // Square tile arena (Cell Games style)
    const plt=new THREE.Mesh(new THREE.BoxGeometry(70,2,70),new THREE.MeshStandardMaterial({color:0xccbb88,roughness:.6}));
    plt.position.y=0;plt.receiveShadow=true;scene.add(plt);
    // Tile lines
    for(let i=-5;i<=5;i++){
    const lineH=new THREE.Mesh(new THREE.BoxGeometry(70,.1,.15),new THREE.MeshBasicMaterial({color:0xaa9968}));lineH.position.set(0,1.05,i*7);scene.add(lineH);
    const lineV=new THREE.Mesh(new THREE.BoxGeometry(.15,.1,70),new THREE.MeshBasicMaterial({color:0xaa9968}));lineV.position.set(i*7,1.05,0);scene.add(lineV);}
    // Mountains in background
    for(let m=0;m<10;m++){const ma=Math.random()*Math.PI*2,md=200+Math.random()*200;
    const mt=new THREE.Mesh(new THREE.ConeGeometry(20+Math.random()*30,40+Math.random()*60,5),new THREE.MeshStandardMaterial({color:0x5a7a5a,flatShading:true}));
    mt.position.set(Math.cos(ma)*md,15,Math.sin(ma)*md);scene.add(mt);}
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.3) contrast(1.05) brightness(1.1)';
}

// ======== SALA DO TEMPO (HYPERBOLIC) ========
function setupHyperbolic(){
    scene.background=new THREE.Color(0xffffff);
    scene.fog=new THREE.FogExp2(0xffffff,.003);
    // White void sky
    const skyGeo=new THREE.SphereGeometry(1500,16,16);
    scene.add(new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.BackSide})));
    scene.add(new THREE.AmbientLight(0xffffff,.8));
    const sun=new THREE.DirectionalLight(0xffffff,.5);sun.position.set(0,40,0);sun.castShadow=true;scene.add(sun);
    // White floor with subtle grid
    const gndGeo=new THREE.PlaneGeometry(3000,3000,1,1);
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0xf8f8f8,roughness:.5}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    // Platform (subtle)
    const plt=new THREE.Mesh(new THREE.CylinderGeometry(35,35,1,64),new THREE.MeshStandardMaterial({color:0xeeeeee,roughness:.4}));
    plt.position.y=0;plt.receiveShadow=true;scene.add(plt);
    // Grid lines
    for(let g=-20;g<=20;g++){
    const lh=new THREE.Mesh(new THREE.BoxGeometry(300,.05,.05),new THREE.MeshBasicMaterial({color:0xdddddd}));lh.position.set(0,.01,g*5);scene.add(lh);
    const lv=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,300),new THREE.MeshBasicMaterial({color:0xdddddd}));lv.position.set(g*5,.01,0);scene.add(lv);}
    // Small temple building
    const temple=new THREE.Mesh(new THREE.BoxGeometry(8,5,8),new THREE.MeshStandardMaterial({color:0xe0d8c8,roughness:.7}));
    temple.position.set(-40,2.5,0);scene.add(temple);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(7,3,4),new THREE.MeshStandardMaterial({color:0x8a4a2a,roughness:.8}));
    roof.position.set(-40,6.5,0);roof.rotation.y=Math.PI/4;scene.add(roof);
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.0) contrast(1.0) brightness(1.15)';
}

// ======== DEKU DARK (ORIGINAL) ========
function setupDekuDark(){
// ======== ARENA V25 - DARK RAIN (MHA STYLE) ========
    
    // === DARK GREY SKY ===
    scene.background=new THREE.Color(0x1a1a1f);
    scene.fog=new THREE.FogExp2(0x1a1a1f,.0015);
    
    // Grey overcast sky dome
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.ShaderMaterial({
        uniforms:{topColor:{value:new THREE.Color(0x0a0a0f)},midColor:{value:new THREE.Color(0x2a2a30)},botColor:{value:new THREE.Color(0x3a3a40)},offset:{value:20},exponent:{value:.5}},
        vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader:'uniform vec3 topColor;uniform vec3 midColor;uniform vec3 botColor;uniform float offset;uniform float exponent;varying vec3 vWP;void main(){float h=normalize(vWP+offset).y;float t=max(pow(max(h,0.0),exponent),0.0);vec3 col=mix(botColor,mix(midColor,topColor,smoothstep(0.2,0.8,t)),smoothstep(0.0,0.35,t));float clouds=sin(vWP.x*0.008)*cos(vWP.z*0.006)*0.15+sin(vWP.x*0.02+vWP.z*0.015)*0.08;col+=vec3(clouds*0.12,clouds*0.1,clouds*0.15)*smoothstep(0.1,0.5,t);float lightning=smoothstep(0.85,1.0,sin(vWP.x*0.1)*sin(vWP.z*0.1))*0.03;col+=vec3(0.3,0.3,0.5)*lightning;gl_FragColor=vec4(col,1.0);}',
        side:THREE.BackSide
    });
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    
    // === LIGHTING - DARK OVERCAST ===
    scene.add(new THREE.AmbientLight(0x3a3a40,.4));
    
    const moonLight=new THREE.DirectionalLight(0x8888aa,.5);
    moonLight.position.set(-20,40,10);moonLight.castShadow=true;
    moonLight.shadow.mapSize.width=4096;moonLight.shadow.mapSize.height=4096;moonLight.shadow.bias=-0.0001;
    moonLight.shadow.camera.near=0.5;moonLight.shadow.camera.far=300;
    moonLight.shadow.camera.left=-200;moonLight.shadow.camera.right=200;
    moonLight.shadow.camera.top=200;moonLight.shadow.camera.bottom=-200;
    scene.add(moonLight);
    
    scene.add(new THREE.HemisphereLight(0x2a2a3a,0x1a1a20,.3));
    
    // Occasional lightning flash light (hidden, activated by interval)
    const lightningLight=new THREE.PointLight(0xccccff,0,500);
    lightningLight.position.set(0,100,0);scene.add(lightningLight);
    setInterval(()=>{
        if(Math.random()<.04){
            lightningLight.intensity=5+Math.random()*8;lightningLight.color.setHex(Math.random()<.5?0xccccff:0xaaaaee);
            const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(0.2) contrast(1.15) brightness(1.8)';
            setTimeout(()=>{lightningLight.intensity=0;if(gc)gc.style.filter=getMapFilter();},60+Math.random()*80);
            setTimeout(()=>{if(Math.random()<.6){lightningLight.intensity=3+Math.random()*3;if(gc)gc.style.filter='saturate(0.2) contrast(1.15) brightness(1.3)';setTimeout(()=>{lightningLight.intensity=0;if(gc)gc.style.filter=getMapFilter();},40);}},150+Math.random()*100);
        }
    },80);
    
    // === GROUND - DARK WET ===
    const gndGeo=new THREE.PlaneGeometry(3000,3000,80,80);
    const gVerts=gndGeo.attributes.position;
    for(let i=0;i<gVerts.count;i++){
        const x=gVerts.getX(i),y=gVerts.getY(i);
        const d=Math.sqrt(x*x+y*y);
        if(d>45)gVerts.setZ(i,(Math.sin(x*.05)*Math.cos(y*.05)*2+Math.sin(x*.02+y*.03)*3)*(d-45)/100);
    }
    gndGeo.computeVertexNormals();
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0x252525,roughness:.15,metalness:.35,flatShading:true,envMapIntensity:1.5}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    
    // === TOURNAMENT PLATFORM - DARK STONE ===
    const plt=new THREE.Mesh(new THREE.CylinderGeometry(175,200,3,64),new THREE.MeshStandardMaterial({color:0x383838,roughness:.25,metalness:.3,envMapIntensity:1.2}));
    plt.position.y=-.5;plt.receiveShadow=true;plt.castShadow=true;scene.add(plt);
    
    const pltTop=new THREE.Mesh(new THREE.CylinderGeometry(33,35,1,64),new THREE.MeshStandardMaterial({color:0x4a4a45,roughness:.2,metalness:.35}));
    pltTop.position.y=1;pltTop.receiveShadow=true;scene.add(pltTop);
    
    // Platform steps
    for(let s=0;s<3;s++){
        const step=new THREE.Mesh(new THREE.CylinderGeometry(37+s*2,38+s*2,.5,64),new THREE.MeshStandardMaterial({color:0x333330,roughness:.5}));
        step.position.y=-1-s*.5;step.receiveShadow=true;scene.add(step);
    }
    
    // Platform edge markings
    for(let m=0;m<32;m++){
        const mAng=m/32*Math.PI*2;
        const mark=new THREE.Mesh(new THREE.BoxGeometry(.3,.15,2),new THREE.MeshStandardMaterial({color:0x555550,roughness:.6}));
        mark.position.set(Math.cos(mAng)*33,1.55,Math.sin(mAng)*33);
        mark.rotation.y=mAng;scene.add(mark);
    }
    
    // === DESTROYED BUILDINGS (silhouettes) ===
    for(let b=0;b<20;b++){
        const bAng=Math.random()*Math.PI*2;
        const bDist=80+Math.random()*120;
        const bH=15+Math.random()*40;
        const bW=5+Math.random()*10;
        const bD=5+Math.random()*8;
        const building=new THREE.Mesh(
            new THREE.BoxGeometry(bW,bH,bD),
            new THREE.MeshStandardMaterial({color:0x1a1a1e+Math.floor(Math.random()*0x101015),roughness:.9,flatShading:true})
        );
        building.position.set(Math.cos(bAng)*bDist,bH/2-2,Math.sin(bAng)*bDist);
        building.rotation.y=Math.random()*Math.PI;
        // Some buildings damaged (tilted)
        if(Math.random()<.3)building.rotation.z=(Math.random()-.5)*.15;
        scene.add(building);
        
        // Dark windows
        for(let wi=0;wi<Math.floor(bH/4);wi++){
            for(let wj=0;wj<Math.floor(bW/3);wj++){
                if(Math.random()<.3){
                    const win=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.2),new THREE.MeshBasicMaterial({color:0x222228}));
                    win.position.set(building.position.x+(-bW/2+1.5+wj*3)*Math.cos(bAng),2+wi*4,building.position.z+(-bW/2+1.5+wj*3)*Math.sin(bAng));
                    win.rotation.y=bAng;scene.add(win);
                }
            }
        }
    }
    
    // === RAIN SYSTEM ===
    const rainCount=15000;
    const rainGeo=new THREE.BufferGeometry();
    const rainPositions=new Float32Array(rainCount*3);
    for(let i=0;i<rainCount;i++){
        rainPositions[i*3]=Math.random()*300-150;
        rainPositions[i*3+1]=Math.random()*150;
        rainPositions[i*3+2]=Math.random()*300-150;
    }
    rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
    const rainMat=new THREE.PointsMaterial({color:0x9999bb,size:.18,transparent:true,opacity:.6,sizeAttenuation:true});
    const rain=new THREE.Points(rainGeo,rainMat);
    scene.add(rain);
    window._rain=rain;
    
    // Rain animation
    setInterval(()=>{
        if(!window._rain)return;
        const pp=window._rain.geometry.attributes.position;
        for(let i=0;i<pp.count;i++){
            pp.setY(i,pp.getY(i)-1.5-Math.random()*.5);
            pp.setX(i,pp.getX(i)-.1); // slight wind
            if(pp.getY(i)<0){
                pp.setY(i,120+Math.random()*30);
                pp.setX(i,Math.random()*300-150);
                pp.setZ(i,Math.random()*300-150);
            }
        }
        pp.needsUpdate=true;
    },16);
    
    // === PUDDLES on platform (reflective) ===
    for(let pu=0;pu<8;pu++){
        const pAng=Math.random()*Math.PI*2;
        const pDist=Math.random()*25;
        const puddle=new THREE.Mesh(
            new THREE.CircleGeometry(1+Math.random()*3,16),
            new THREE.MeshStandardMaterial({color:0x2a2a4a,roughness:.02,metalness:.95,transparent:true,opacity:.55})
        );
        puddle.rotation.x=-Math.PI/2;
        puddle.position.set(Math.cos(pAng)*pDist,1.52,Math.sin(pAng)*pDist);
        scene.add(puddle);
    }
    
    // === DEBRIS / BATTLE DAMAGE ===
    for(let di=0;di<20;di++){
        const dAng=Math.random()*Math.PI*2,dDist=Math.random()*30;
        const debris=new THREE.Mesh(
            new THREE.BoxGeometry(.3+Math.random()*.5,.15,.3+Math.random()*.5),
            new THREE.MeshStandardMaterial({color:0x3a3a35,roughness:.8})
        );
        debris.position.set(Math.cos(dAng)*dDist,1.52,Math.sin(dAng)*dDist);
        debris.rotation.y=Math.random()*Math.PI;scene.add(debris);
    }
    
    // === DARK ROCKS ===
    for(let r=0;r<12;r++){
        const rAng=Math.random()*Math.PI*2;
        const rDist=42+Math.random()*60;
        const rSize=1+Math.random()*3;
        const rock=new THREE.Mesh(
            new THREE.DodecahedronGeometry(rSize,0),
            new THREE.MeshStandardMaterial({color:0x2a2a28,roughness:.9,flatShading:true})
        );
        rock.position.set(Math.cos(rAng)*rDist,rSize*.3,Math.sin(rAng)*rDist);
        rock.rotation.set(Math.random(),Math.random(),Math.random());
        scene.add(rock);
    }
    
    // === VOLUMETRIC FOG PARTICLES ===
    const fogGeo=new THREE.BufferGeometry();const fogCount=500;const fogPos=new Float32Array(fogCount*3);
    for(let i=0;i<fogCount;i++){const a=Math.random()*Math.PI*2,d=Math.random()*80;fogPos[i*3]=Math.cos(a)*d;fogPos[i*3+1]=.5+Math.random()*6;fogPos[i*3+2]=Math.sin(a)*d;}
    fogGeo.setAttribute('position',new THREE.BufferAttribute(fogPos,3));
    const fogPts=new THREE.Points(fogGeo,new THREE.PointsMaterial({color:0x4a4a5a,size:3,transparent:true,opacity:.15,sizeAttenuation:true}));
    scene.add(fogPts);window._fogPts=fogPts;
    setInterval(()=>{if(!window._fogPts)return;const fp=window._fogPts.geometry.attributes.position;for(let i=0;i<fp.count;i++){fp.setX(i,fp.getX(i)+Math.sin(Date.now()*.0003+i)*.02);fp.setZ(i,fp.getZ(i)+Math.cos(Date.now()*.0004+i)*.02);fp.setY(i,fp.getY(i)+Math.sin(Date.now()*.001+i*.5)*.01);}fp.needsUpdate=true;},30);
    
    // === DUST MOTES (small bright particles floating) ===
    const dustGeo=new THREE.BufferGeometry();const dustCount=200;const dustPos=new Float32Array(dustCount*3);
    for(let i=0;i<dustCount;i++){const a=Math.random()*Math.PI*2,d=Math.random()*40;dustPos[i*3]=Math.cos(a)*d;dustPos[i*3+1]=2+Math.random()*8;dustPos[i*3+2]=Math.sin(a)*d;}
    dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
    const dustPts=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xaaaacc,size:.25,transparent:true,opacity:.4,sizeAttenuation:true}));
    scene.add(dustPts);window._dustPts=dustPts;
    setInterval(()=>{if(!window._dustPts)return;const dp=window._dustPts.geometry.attributes.position;for(let i=0;i<dp.count;i++){dp.setY(i,dp.getY(i)+Math.sin(Date.now()*.0008+i*2)*.015);dp.setX(i,dp.getX(i)+Math.sin(Date.now()*.0005+i)*.01);}dp.needsUpdate=true;},40);
    
    // === GROUND CRACKS (battle damage lines) ===
    for(let cr=0;cr<10;cr++){const ca=Math.random()*Math.PI*2,cd=Math.random()*25;
    const crackPts=[];const segs=5+Math.floor(Math.random()*5);let cx=Math.cos(ca)*cd,cz=Math.sin(ca)*cd;
    for(let s=0;s<=segs;s++){crackPts.push(new THREE.Vector3(cx,1.53,cz));cx+=Math.cos(ca+Math.random()-.5)*(1+Math.random());cz+=Math.sin(ca+Math.random()-.5)*(1+Math.random());}
    const crackGeo2=new THREE.BufferGeometry().setFromPoints(crackPts);
    const crackLine=new THREE.Line(crackGeo2,new THREE.LineBasicMaterial({color:0x1a1a15,linewidth:1,transparent:true,opacity:.6}));
    scene.add(crackLine);}
    
    // === AMBIENT POINT LIGHTS (colored, subtle) ===
    const ambPt1=new THREE.PointLight(0x4444aa,.15,50);ambPt1.position.set(-15,8,-10);scene.add(ambPt1);
    const ambPt2=new THREE.PointLight(0xaa4444,.12,50);ambPt2.position.set(15,6,10);scene.add(ambPt2);
    const ambPt3=new THREE.PointLight(0x44aa44,.08,40);ambPt3.position.set(0,10,-20);scene.add(ambPt3);
    
    // === DISTANT FIRE GLOW (destruction ambience) ===
    const fireGlow=new THREE.PointLight(0xff4400,.2,200);fireGlow.position.set(-60,10,80);scene.add(fireGlow);
    const fireGlow2=new THREE.PointLight(0xff6600,.15,150);fireGlow2.position.set(70,8,-60);scene.add(fireGlow2);
    setInterval(()=>{fireGlow.intensity=.15+Math.random()*.15;fireGlow2.intensity=.1+Math.random()*.12;},100);
    
    // === ENERGY PILLARS (distant dramatic effect) ===
    for(let ep=0;ep<4;ep++){const eAng=ep/4*Math.PI*2+Math.PI/8;const eDist=120+Math.random()*30;
    const pillarGeo=new THREE.CylinderGeometry(.3,.8,60,6);
    const pillarMat=new THREE.MeshBasicMaterial({color:ep%2===0?0x4444ff:0xff4400,transparent:true,opacity:.04});
    const pillar=new THREE.Mesh(pillarGeo,pillarMat);
    pillar.position.set(Math.cos(eAng)*eDist,30,Math.sin(eAng)*eDist);scene.add(pillar);}
    
    // === DESATURATION FILTER (CSS) - makes characters mostly grey with hint of color ===
    // Apply to the game canvas
    const gameCanvas=document.getElementById('game');
    if(gameCanvas)gameCanvas.style.filter=getMapFilter();
    
    const sun2=new THREE.DirectionalLight(0x6644aa,.4);sun2.position.set(30,50,-30);sun2.castShadow=true;scene.add(sun2);


} // end setupDekuDark

    // Call map setup
    setupArenaByMap(selectedMap);

    const loadingDiv=document.createElement('div');loadingDiv.id='loadingInd';
    loadingDiv.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);color:#ffd700;font-size:2em;font-weight:bold;z-index:600;text-shadow:0 0 20px #f80;font-family:Arial Black,sans-serif;text-align:center';
    loadingDiv.textContent='CARREGANDO...';document.body.appendChild(loadingDiv);
    let loadDots=0;const loadInt=setInterval(()=>{loadDots=(loadDots+1)%4;
        const s1=loaded1?'P1 OK':'P1...';const s2=loaded2?'P2 OK':'P2...';
        loadingDiv.innerHTML='CARREGANDO'+'.'.repeat(loadDots)+'<br><span style="font-size:.5em;color:#fff">'+s1+' | '+s2+'</span>';
    },400);
    const loadTimeout=setTimeout(()=>{
        if(!loaded1||!loaded2){
            loadingDiv.innerHTML='<span style="color:#f00">Timeout!</span><br><span style="font-size:.5em;color:#fff">Clique para continuar sem modelo</span>';
            loadingDiv.style.cursor='pointer';loadingDiv.onclick=()=>{loadingDiv.remove();clearInterval(loadInt);
                if(!p1){const fb=new THREE.Group();fb.position.set(-8,GY,0);fb.add(new THREE.Mesh(new THREE.BoxGeometry(1.5,3,1),new THREE.MeshStandardMaterial({color:0xff4444})));fb.userData.bones=null;fb.userData.charName=sP1;scene.add(fb);p1=fb;loaded1=true;}
                if(!p2){const fb=new THREE.Group();fb.position.set(8,GY,0);fb.add(new THREE.Mesh(new THREE.BoxGeometry(1.5,3,1),new THREE.MeshStandardMaterial({color:0x4488ff})));fb.userData.bones=null;fb.userData.charName=sP2;scene.add(fb);p2=fb;loaded2=true;}
                gameOver=false;startBGM();};
        }
    },20000);
    const origStartIntro=startIntro;
    startIntro=function(){const li=document.getElementById('loadingInd');if(li)li.remove();clearInterval(loadInt);clearTimeout(loadTimeout);origStartIntro();};
    loadChar(sP1,-8,GY,0,true);
    loadChar(sP2,8,GY,0,false);

    addEventListener('keydown',e=>{
        if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
        const k=e.key.toLowerCase();keys[k]=true;
        if(['f','g','h','j','r',' ','1','2','3','4','q'].includes(k))e.preventDefault();
        // Dash com double-tap
        const now=Date.now();const dirs={a:'left',d:'right',w:'up',s:'down'};
        /* dash removido */
        // Especiais
        if(k==='1'&&spCd[1]<=0&&ki1>=(stats1?stats1.sp1Cost:50)&&!gameOver){useKamehameha();}
        if(k==='2'&&spCd[2]<=0&&ki1>=(stats1?stats1.sp2Cost:30)&&!gameOver){useTeleport();}
        if(k==='3'&&spCd[3]<=0&&ki1>=(stats1?stats1.sp3Cost:40)&&!gameOver){useDragonRush();}
        if(k==='4'&&spCd[4]<=0&&ki1>=(stats1?stats1.sp4Cost:2250)&&!gameOver){useBarrier();}
    });
    addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
    addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
    
    // MOUSE CONTROLS
    document.getElementById('game').addEventListener('mousedown',e=>{
        e.preventDefault();
        mouseDown=true;mouseBtn=e.button;mouseDownTime=Date.now();chargeAmount=0;
        if(e.button===0){leftDown=true;}
        if(e.button===2){rightDown=true;rightDownTime=Date.now();rightChargeAmt=0;}
        bothBtns=(leftDown&&rightDown);
        if(e.button===0&&!bothBtns){document.getElementById('charge').style.display='block';sfx('charge');}
        if(bothBtns){document.getElementById('charge').style.display='none';document.getElementById('rightCharge').style.display='none';sfx('kiCharge');}
        if(e.button===2&&!bothBtns){document.getElementById('rightCharge').style.display='block';}
    });
    document.getElementById('game').addEventListener('mouseup',e=>{
        e.preventDefault();
        const wasBoth=bothBtns;
        if(e.button===0){leftDown=false;}
        if(e.button===2){rightDown=false;}
        bothBtns=(leftDown&&rightDown);
        if(wasBoth){mouseDown=false;return;}
        if(!mouseDown)return;
        mouseDown=false;
        const held=(Date.now()-mouseDownTime)/1000;
        document.getElementById('charge').style.display='none';
        document.getElementById('chargeFill').style.width='0%';
        document.getElementById('rightCharge').style.display='none';
        document.getElementById('rightChargeFill').style.width='0%';
        const kiMax1=stats1?stats1.kiMax:100;
        if(e.button===0){
            if(cd1>0||gameOver)return;
            if(held>0.8){
                const atk=Math.random()<.5?'heavyPunch':'heavyKick';
                st1=atk;at1=0;cd1=35;doHit(p1,p2,true,atk,true);sfx('chargeRelease');
            } else {
                const atk=Math.random()<.5?'lightPunch':'lightKick';
                st1=atk;at1=0;cd1=15;doHit(p1,p2,true,atk,false);sfx(atk==='lightPunch'?'lpunch':'lkick');
            }
        }
        if(e.button===2){
            if(cd1>0||gameOver)return;
            const rh=(Date.now()-rightDownTime)/1000;
            if(rh>1.0&&ki1>=3600){ki1-=3600;document.getElementById('ki1').style.width=(ki1/kiMax1*100)+'%';st1='ki';at1=0;cd1=60;createBigBlast(p1,true,Math.min(5,1+rh*1.5));sfx('bigki');playVoiceClip('bigki');}
            else if(ki1>=1800){ki1-=1800;document.getElementById('ki1').style.width=(ki1/kiMax1*100)+'%';st1='ki';at1=0;cd1=40;createBlast(p1,true);sfx('ki');}
        }
    });
    document.getElementById('game').addEventListener('contextmenu',e=>e.preventDefault());
    
    animate();
}

let loaded1=false,loaded2=false,introPlaying=false,introTimer=0;

function loadChar(name,x,y,z,isP1){
    const data=CH[name];
    if(!data){console.error('No data for:',name);return;}
    
    const img=new Image();
    img.crossOrigin='anonymous';
    // Support both file paths and inline base64
    if(data.texture.startsWith('/assets/') || data.texture.startsWith('http')){
        img.src=data.texture;
    } else {
        img.src='data:image/png;base64,'+data.texture;
    }
    
    function buildBody(tex){
        // Build procedural humanoid with bones and texture
        const mat=tex?new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide}):
            new THREE.MeshStandardMaterial({color:isP1?0xff4444:0x4488ff});
        const jMat=tex?new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide,transparent:true,opacity:0.9}):
            new THREE.MeshStandardMaterial({color:isP1?0xcc3333:0x3366cc});
        
        function J(px,py,pz){const g=new THREE.Group();g.position.set(px,py,pz);return g;}
        function addJoint(parent,r){
            const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),jMat);
            m.castShadow=true;parent.add(m);
        }
        function box(w,h,d){
            const g=new THREE.BoxGeometry(w,h,d);
            const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;
            return m;
        }
        function cyl(rT,rB,h,seg){
            const g=new THREE.CylinderGeometry(rT,rB,h,seg||8);
            const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;
            return m;
        }
        
        const bones={};
        
        // Pelvis (root)
        const pelvis=J(0,0,0);bones.pelvis=pelvis;
        const torso=cyl(0.12,0.14,0.35,8);
        torso.position.y=0.1;pelvis.add(torso);
        
        // Chest
        const chest=J(0,0.3,0);bones.chest=chest;pelvis.add(chest);
        const chestMesh=cyl(0.14,0.12,0.3,8);
        chestMesh.position.y=0.1;chest.add(chestMesh);
        
        // Neck + Head
        const neck=J(0,0.25,0);bones.neck=neck;chest.add(neck);
        addJoint(neck,0.04);
        const head=new THREE.Mesh(new THREE.SphereGeometry(0.1,10,8),mat);
        head.position.y=0.12;head.castShadow=true;neck.add(head);
        // Eyes
        const eyeL=new THREE.Mesh(new THREE.SphereGeometry(0.02,6,4),new THREE.MeshBasicMaterial({color:0xffffff}));
        eyeL.position.set(-0.04,0.14,0.08);neck.add(eyeL);
        const pupilL=new THREE.Mesh(new THREE.SphereGeometry(0.01,4,4),new THREE.MeshBasicMaterial({color:0x000000}));
        pupilL.position.set(-0.04,0.14,0.095);neck.add(pupilL);
        const eyeR=new THREE.Mesh(new THREE.SphereGeometry(0.02,6,4),new THREE.MeshBasicMaterial({color:0xffffff}));
        eyeR.position.set(0.04,0.14,0.08);neck.add(eyeR);
        const pupilR=new THREE.Mesh(new THREE.SphereGeometry(0.01,4,4),new THREE.MeshBasicMaterial({color:0x000000}));
        pupilR.position.set(0.04,0.14,0.095);neck.add(pupilR);
        
        // Angry eyebrows (sobrancelhas serias)
        const browMatD=new THREE.MeshBasicMaterial({color:0x111111});
        const browGeoD=new THREE.BoxGeometry(0.04,0.008,0.012);
        const browL=new THREE.Mesh(browGeoD,browMatD);
        browL.position.set(-0.04,0.165,0.085);browL.rotation.z=0.35;neck.add(browL);
        const browR=new THREE.Mesh(browGeoD,browMatD);
        browR.position.set(0.04,0.165,0.085);browR.rotation.z=-0.35;neck.add(browR);
        
        // Serious mouth (boca seria/brava)
        const mouthGeo=new THREE.BoxGeometry(0.04,0.006,0.01);
        const mouthMat=new THREE.MeshBasicMaterial({color:0x331111});
        const mouth=new THREE.Mesh(mouthGeo,mouthMat);
        mouth.position.set(0,0.1,0.09);neck.add(mouth);
        
        // Left shoulder + upper arm
        const shoulderL=J(-0.18,0.2,0);bones.shoulderL=shoulderL;chest.add(shoulderL);
        addJoint(shoulderL,0.04);
        const uArmL=cyl(0.04,0.035,0.2,6);uArmL.position.y=-0.1;shoulderL.add(uArmL);
        
        // Left elbow + forearm
        const elbowL=J(0,-0.2,0);bones.elbowL=elbowL;shoulderL.add(elbowL);
        addJoint(elbowL,0.03);
        const fArmL=cyl(0.035,0.03,0.18,6);fArmL.position.y=-0.09;elbowL.add(fArmL);
        // Hand
        const handL=new THREE.Mesh(new THREE.SphereGeometry(0.035,6,5),mat);
        handL.position.y=-0.2;handL.castShadow=true;elbowL.add(handL);
        
        // Right shoulder + upper arm
        const shoulderR=J(0.18,0.2,0);bones.shoulderR=shoulderR;chest.add(shoulderR);
        addJoint(shoulderR,0.04);
        const uArmR=cyl(0.04,0.035,0.2,6);uArmR.position.y=-0.1;shoulderR.add(uArmR);
        
        // Right elbow + forearm
        const elbowR=J(0,-0.2,0);bones.elbowR=elbowR;shoulderR.add(elbowR);
        addJoint(elbowR,0.03);
        const fArmR=cyl(0.035,0.03,0.18,6);fArmR.position.y=-0.09;elbowR.add(fArmR);
        const handR=new THREE.Mesh(new THREE.SphereGeometry(0.035,6,5),mat);
        handR.position.y=-0.2;handR.castShadow=true;elbowR.add(handR);
        
        // Left hip + thigh
        const hipL=J(-0.07,-0.15,0);bones.hipL=hipL;pelvis.add(hipL);
        addJoint(hipL,0.045);
        const thighL=cyl(0.05,0.04,0.25,6);thighL.position.y=-0.12;hipL.add(thighL);
        
        // Left knee + calf
        const kneeL=J(0,-0.25,0);bones.kneeL=kneeL;hipL.add(kneeL);
        addJoint(kneeL,0.035);
        const calfL=cyl(0.04,0.03,0.22,6);calfL.position.y=-0.11;kneeL.add(calfL);
        // Foot
        const footL=box(0.05,0.025,0.09);footL.position.set(0,-0.24,0.02);kneeL.add(footL);
        
        // Right hip + thigh
        const hipR=J(0.07,-0.15,0);bones.hipR=hipR;pelvis.add(hipR);
        addJoint(hipR,0.045);
        const thighR=cyl(0.05,0.04,0.25,6);thighR.position.y=-0.12;hipR.add(thighR);
        
        // Right knee + calf
        const kneeR=J(0,-0.25,0);bones.kneeR=kneeR;hipR.add(kneeR);
        addJoint(kneeR,0.035);
        const calfR=cyl(0.04,0.03,0.22,6);calfR.position.y=-0.11;kneeR.add(calfR);
        const footR=box(0.05,0.025,0.09);footR.position.set(0,-0.24,0.02);kneeR.add(footR);
        
        // Build container
        const container=new THREE.Group();
        container.position.set(x,y,z);
        // Scale to match game world (characters should be ~3 units tall)
        container.add(pelvis);
        const sc=3.5;pelvis.scale.set(sc,sc,sc);
        pelvis.position.y=1.2; // raise to stand on ground
        
        if(!isP1){
            // P2 faces opposite direction
            container.rotation.y=Math.PI;
        }
        
        container.userData.bones=bones;
        container.userData.charName=name;
        container.userData.procedural=true;
        
        return container;
    }
    
    // Try loading texture, then build body
    img.onload=()=>{
        try{
            const tex=new THREE.Texture(img);tex.needsUpdate=true;
            
            // Try ColladaLoader for the full model
            let url;
            if(data.model && (data.model.startsWith('/assets/') || data.model.startsWith('http'))){
                url=data.model;
            } else if(data.model) {
                const blob=new Blob([data.model],{type:'text/xml'});
                url=URL.createObjectURL(blob);
            } else {
                // No model data - use procedural body directly
                const container=buildBody(tex);
                scene.add(container);
                if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
                if(loaded1&&loaded2&&!introPlaying)startIntro();
                return;
            }
            
            // Set a timeout - if ColladaLoader takes >8s, use procedural body
            let colladaLoaded=false;
            const colladaTimeout=setTimeout(()=>{
                if(!colladaLoaded){
                    console.warn('ColladaLoader timeout for:',name,'- using procedural body');
                    URL.revokeObjectURL(url);
                    const container=buildBody(tex);
                    scene.add(container);
                    if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
                    if(loaded1&&loaded2&&!introPlaying)startIntro();
                }
            },8000);
            
            new THREE.ColladaLoader().load(url,collada=>{
                colladaLoaded=true;clearTimeout(colladaTimeout);
                const mdl=collada.scene;
                mdl.updateMatrixWorld(true);
                let container;
                
                try{
                    let skinMesh=null,skeleton=null;
                    mdl.traverse(o=>{if(o.isSkinnedMesh&&!skinMesh){skinMesh=o;skeleton=o.skeleton;}});
                    
                    const colMat=new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide});
                    const jointMat=new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide,transparent:true,opacity:0.85});
                    
                    if(!skinMesh||!skeleton) throw new Error('No skeleton');
                    const geo=skinMesh.geometry;
                    const srcPos=geo.attributes.position;
                    const srcNrm=geo.attributes.normal;
                    const srcUv=geo.attributes.uv;
                    const srcSkin=geo.attributes.skinIndex;
                    if(!srcPos||!srcSkin) throw new Error('No skin data');
                    
                    const indexed=!!geo.index;
                    const triCount=indexed?(geo.index.count/3):(srcPos.count/3);
                    
                    // Map bones to groups
                    const boneByName={};
                    skeleton.bones.forEach((b,i)=>{boneByName[b.name]=i;});
                    
                    const groupMap={};
                    const grpDef={
                        torso:['G_root','G_base','G_pelvis','G_waist','G_chest','G_neck','G_clavicle_L','G_clavicle_R','G_waist_parts_L','G_waist_parts_R','G_waist_parts_F','G_waist_parts_B','G_back_parts1_','G_back_parts2_','G_shoulder_parts_L','G_shoulder_parts_R','G_tail'],
                        head:['G_head','G_head_scl','G_hair'],
                        uArmL:['G_uparm_L'],lArmL:['G_lowarm_L','G_hand_L'],
                        uArmR:['G_uparm_R'],lArmR:['G_lowarm_R','G_hand_R'],
                        thighL:['G_thigh_L'],calfL:['G_calf_L','G_foot_L'],
                        thighR:['G_thigh_R'],calfR:['G_calf_R','G_foot_R'],
                    };
                    for(const[gn,bns]of Object.entries(grpDef)){
                        bns.forEach(bn=>{const bi=boneByName[bn];if(bi!==undefined)groupMap[bi]=gn;});
                    }
                    
                    // Collect vertices per group
                    const partIdx={};
                    Object.keys(grpDef).forEach(g=>{partIdx[g]=[];});
                    for(let i=0;i<triCount;i++){
                        let v0,v1,v2;
                        if(indexed){v0=geo.index.getX(i*3);v1=geo.index.getX(i*3+1);v2=geo.index.getX(i*3+2);}
                        else{v0=i*3;v1=i*3+1;v2=i*3+2;}
                        const bi=srcSkin.getX(v0);
                        partIdx[groupMap[bi]||'torso'].push(v0,v1,v2);
                    }
                    
                    // Calculate CENTROID of each part from actual vertex positions
                    function centroid(groupName){
                        const verts=partIdx[groupName];
                        if(!verts||verts.length===0)return new THREE.Vector3();
                        let sx=0,sy=0,sz=0,seen=new Set();
                        for(const vi of verts){
                            if(!seen.has(vi)){seen.add(vi);sx+=srcPos.getX(vi);sy+=srcPos.getY(vi);sz+=srcPos.getZ(vi);}
                        }
                        const n=seen.size;
                        return new THREE.Vector3(sx/n,sy/n,sz/n);
                    }
                    
                    // Build mesh offset by its own centroid
                    function makePart(groupName){
                        const verts=partIdx[groupName];
                        if(!verts||verts.length===0)return null;
                        const pivot=centroid(groupName);
                        const vMap={};let ni=0;
                        const pos=[],nrm=[],uvs=[],idx=[];
                        for(const vi of verts){
                            if(!(vi in vMap)){
                                vMap[vi]=ni++;
                                pos.push(srcPos.getX(vi)-pivot.x,srcPos.getY(vi)-pivot.y,srcPos.getZ(vi)-pivot.z);
                                if(srcNrm)nrm.push(srcNrm.getX(vi),srcNrm.getY(vi),srcNrm.getZ(vi));
                                if(srcUv)uvs.push(srcUv.getX(vi),srcUv.getY(vi));
                            }
                            idx.push(vMap[vi]);
                        }
                        if(ni===0)return null;
                        const ng=new THREE.BufferGeometry();
                        ng.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
                        if(nrm.length)ng.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));
                        if(uvs.length)ng.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
                        ng.setIndex(idx);
                        if(!nrm.length)ng.computeVertexNormals();
                        ng.computeBoundingSphere();
                        const m=new THREE.Mesh(ng,colMat);m.castShadow=true;m.receiveShadow=true;
                        return {mesh:m,pivot:pivot};
                    }
                    
                    function addJoint(parent,r){
                        const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),jointMat);
                        m.castShadow=true;parent.add(m);
                    }
                    function J(px,py,pz){const g=new THREE.Group();g.position.set(px,py,pz);return g;}
                    
                    // Get centroids
                    const cTorso=centroid('torso'),cHead=centroid('head');
                    const cUAL=centroid('uArmL'),cLAL=centroid('lArmL');
                    const cUAR=centroid('uArmR'),cLAR=centroid('lArmR');
                    const cThL=centroid('thighL'),cClL=centroid('calfL');
                    const cThR=centroid('thighR'),cClR=centroid('calfR');
                    
                    const bones={};
                    
                    // Pelvis at torso centroid
                    const pelvis=J(cTorso.x,cTorso.y,cTorso.z);bones.pelvis=pelvis;
                    const tPart=makePart('torso');
                    if(tPart)pelvis.add(tPart.mesh);
                    
                    // Chest: halfway between torso and head
                    const chestOff=new THREE.Vector3().lerpVectors(cTorso,cHead,0.4).sub(cTorso);
                    const chest=J(chestOff.x,chestOff.y,chestOff.z);bones.chest=chest;pelvis.add(chest);
                    
                    // Neck at head centroid relative to chest world pos
                    const chestWorld=cTorso.clone().add(chestOff);
                    const neckOff=cHead.clone().sub(chestWorld);
                    const neck=J(neckOff.x,neckOff.y,neckOff.z);bones.neck=neck;chest.add(neck);
                    addJoint(neck,0.02);
                    const hPart=makePart('head');
                    if(hPart)neck.add(hPart.mesh);
                    
                    // Left shoulder at upper arm centroid relative to chest
                    const shLOff=cUAL.clone().sub(chestWorld);
                    const shoulderL=J(shLOff.x,shLOff.y,shLOff.z);bones.shoulderL=shoulderL;chest.add(shoulderL);
                    addJoint(shoulderL,0.025);
                    const ualPart=makePart('uArmL');
                    if(ualPart)shoulderL.add(ualPart.mesh);
                    
                    // Left elbow at lower arm centroid relative to shoulder world pos
                    const shLWorld=chestWorld.clone().add(shLOff);
                    const elLOff=cLAL.clone().sub(shLWorld);
                    const elbowL=J(elLOff.x,elLOff.y,elLOff.z);bones.elbowL=elbowL;shoulderL.add(elbowL);
                    addJoint(elbowL,0.02);
                    const lalPart=makePart('lArmL');
                    if(lalPart)elbowL.add(lalPart.mesh);
                    
                    // Right shoulder
                    const shROff=cUAR.clone().sub(chestWorld);
                    const shoulderR=J(shROff.x,shROff.y,shROff.z);bones.shoulderR=shoulderR;chest.add(shoulderR);
                    addJoint(shoulderR,0.025);
                    const uarPart=makePart('uArmR');
                    if(uarPart)shoulderR.add(uarPart.mesh);
                    
                    // Right elbow
                    const shRWorld=chestWorld.clone().add(shROff);
                    const elROff=cLAR.clone().sub(shRWorld);
                    const elbowR=J(elROff.x,elROff.y,elROff.z);bones.elbowR=elbowR;shoulderR.add(elbowR);
                    addJoint(elbowR,0.02);
                    const larPart=makePart('lArmR');
                    if(larPart)elbowR.add(larPart.mesh);
                    
                    // Left hip at thigh centroid relative to pelvis
                    const hiLOff=cThL.clone().sub(cTorso);
                    const hipL=J(hiLOff.x,hiLOff.y,hiLOff.z);bones.hipL=hipL;pelvis.add(hipL);
                    addJoint(hipL,0.03);
                    const thLPart=makePart('thighL');
                    if(thLPart)hipL.add(thLPart.mesh);
                    
                    // Left knee
                    const hiLWorld=cTorso.clone().add(hiLOff);
                    const knLOff=cClL.clone().sub(hiLWorld);
                    const kneeL=J(knLOff.x,knLOff.y,knLOff.z);bones.kneeL=kneeL;hipL.add(kneeL);
                    addJoint(kneeL,0.025);
                    const clLPart=makePart('calfL');
                    if(clLPart)kneeL.add(clLPart.mesh);
                    
                    // Right hip
                    const hiROff=cThR.clone().sub(cTorso);
                    const hipR=J(hiROff.x,hiROff.y,hiROff.z);bones.hipR=hipR;pelvis.add(hipR);
                    addJoint(hipR,0.03);
                    const thRPart=makePart('thighR');
                    if(thRPart)hipR.add(thRPart.mesh);
                    
                    // Right knee
                    const hiRWorld=cTorso.clone().add(hiROff);
                    const knROff=cClR.clone().sub(hiRWorld);
                    const kneeR=J(knROff.x,knROff.y,knROff.z);bones.kneeR=kneeR;hipR.add(kneeR);
                    addJoint(kneeR,0.025);
                    const clRPart=makePart('calfR');
                    if(clRPart)kneeR.add(clRPart.mesh);
                    
                    container=new THREE.Group();
                    container.position.set(x,y,z);
                    container.scale.set(SC,SC,SC);
                    container.rotation.x=-Math.PI/2;
                    if(!isP1)container.rotation.z=Math.PI;
                    container.add(pelvis);
                    container.userData.bones=bones;
                    container.userData.charName=name;
                }catch(e){
                    console.warn('Bone split failed:',name,e.message,'- using procedural');
                    container=buildBody(tex);
                }
                
                scene.add(container);
                if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
                URL.revokeObjectURL(url);
                if(loaded1&&loaded2&&!introPlaying)startIntro();
            },undefined,function(err){
                console.warn('ColladaLoader error:',name,'- using procedural body');
                clearTimeout(colladaTimeout);colladaLoaded=true;
                URL.revokeObjectURL(url);
                const container=buildBody(tex);
                scene.add(container);
                if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
                if(loaded1&&loaded2&&!introPlaying)startIntro();
            });
        }catch(e){
            console.error('Load error:',name,e);
            const container=buildBody(null);
            scene.add(container);
            if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
            if(loaded1&&loaded2&&!introPlaying)startIntro();
        }
    };
    
    img.onerror=()=>{
        console.warn('Texture failed:',name,'- using procedural body without texture');
        const container=buildBody(null);
        scene.add(container);
        if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
        if(loaded1&&loaded2&&!introPlaying)startIntro();
    };
}

// ======== INTRO CINEMATICA ESTILO SPARKING ZERO ========
function startIntro(){
    introPlaying=true;introTimer=0;gameOver=true;
    const s1=stats1||{introLine:'...'};
    const s2=stats2||{introLine:'...'};

    // Overlay cinematic
    const overlay=document.createElement('div');
    overlay.id='introOverlay';
    overlay.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:500;pointer-events:none';

    // Barras cinematicas (letterbox)
    const barTop=document.createElement('div');
    barTop.style.cssText='position:absolute;top:0;left:0;width:100%;height:12%;background:#000;transition:height .5s';
    const barBot=document.createElement('div');
    barBot.style.cssText='position:absolute;bottom:0;left:0;width:100%;height:12%;background:#000;transition:height .5s';
    overlay.appendChild(barTop);overlay.appendChild(barBot);

    // Nome do personagem (grande, estilo anime)
    const nameBox=document.createElement('div');
    nameBox.style.cssText='position:absolute;bottom:14%;left:5%;opacity:0;transition:opacity .3s,transform .3s;transform:translateX(-30px)';
    overlay.appendChild(nameBox);

    // Caixa de dialogo
    const dialogBox=document.createElement('div');
    dialogBox.style.cssText='position:absolute;bottom:14%;right:5%;max-width:45%;opacity:0;transition:opacity .4s;background:rgba(0,0,0,.7);border-left:3px solid #ffd700;padding:10px 15px;border-radius:0 8px 8px 0';
    overlay.appendChild(dialogBox);

    // VS text
    const vsText=document.createElement('div');
    vsText.style.cssText='position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(0);font-size:4em;font-weight:bold;color:#fff;text-shadow:0 0 30px #f00,0 0 60px #ff6600;transition:transform .3s;font-family:Arial Black';
    overlay.appendChild(vsText);

    // Speed lines overlay
    const speedLines=document.createElement('div');
    speedLines.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;transition:opacity .3s;background:repeating-linear-gradient(90deg,transparent,transparent 48%,rgba(255,255,255,.03) 49%,transparent 50%);pointer-events:none';
    overlay.appendChild(speedLines);

    document.body.appendChild(overlay);

    // Aura effects para intro
    let introAura1=null,introAura2=null;
    function makeIntroAura(target,color){
        const g=new THREE.SphereGeometry(2.5,16,12);
        const m=new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:.12,side:THREE.DoubleSide});
        const a=new THREE.Mesh(g,m);
        a.position.copy(target.position);a.position.y+=1.5;
        scene.add(a);return a;
    }

    // Ground crack effect
    let groundCrack=null;
    function makeGroundCrack(pos){
        const g=new THREE.RingGeometry(.5,3,8);
        const m=new THREE.MeshBasicMaterial({color:0xffd700,transparent:true,opacity:.4,side:THREE.DoubleSide});
        groundCrack=new THREE.Mesh(g,m);
        groundCrack.rotation.x=-Math.PI/2;groundCrack.position.set(pos.x,.05,pos.z);
        scene.add(groundCrack);
    }

    /* FASES DA INTRO:
       0-30:   Panorâmica da arena (câmera alta, gira)
       30-50:  Zoom rápido no P1 de baixo pra cima (ângulo heroico)
       50-100: Close-up P1 + nome + fala + pose power-up + aura
       100-110: Corte rápido (flash branco)
       110-130: Zoom no P2 de baixo pra cima
       130-180: Close-up P2 + nome + fala + pose + aura
       180-200: Câmera afasta mostrando os dois + "VS"
       200-230: "FIGHT!" com impacto
       230-260: Transição pra gameplay
    */

    const introAnim=()=>{
        introTimer++;
        const T=introTimer;

        // Reset bones cada frame
        if(p1)animB(p1.userData.bones,'idle',T*.016);
        if(p2)animB(p2.userData.bones,'idle',T*.016);

        // FASE 1: Panorâmica da arena
        if(T<=30){
            const ang=T*.03;
            const cx=(p1.position.x+p2.position.x)/2;
            const cz=(p1.position.z+p2.position.z)/2;
            camera.position.set(cx+Math.sin(ang)*25,20,cz+Math.cos(ang)*25);
            camera.lookAt(cx,0,cz);
            speedLines.style.opacity='0.5';
        }

        // FASE 2: Zoom rápido no P1
        else if(T<=50){
            const p=(T-30)/20;
            if(p1){
                // Camera sobe de baixo (ângulo heroico)
                const tx=p1.position.x+1.5;
                const ty=.5+p*2.5; // começa baixo, sobe
                const tz=p1.position.z+4-p*1;
                camera.position.x+=(tx-camera.position.x)*.2;
                camera.position.y+=(ty-camera.position.y)*.2;
                camera.position.z+=(tz-camera.position.z)*.2;
                camera.lookAt(p1.position.x,1.5+p,p1.position.z);
            }
            speedLines.style.opacity=String(.3*(1-p));
        }

        // FASE 3: Close-up P1 + nome + fala + power-up
        else if(T<=100){
            const p=(T-50)/50;
            if(p1){
                // Camera close-up levemente lateral
                camera.position.x+=(p1.position.x+2-camera.position.x)*.06;
                camera.position.y+=(2.5-camera.position.y)*.06;
                camera.position.z+=(p1.position.z+4-camera.position.z)*.06;
                camera.lookAt(p1.position.x,2,p1.position.z);

                // Power-up pose
                animB(p1.userData.bones,'chargeKi',T*.025);

                // Aura
                if(!introAura1)introAura1=makeIntroAura(p1,0xff4400);
                introAura1.position.copy(p1.position);introAura1.position.y+=1.5;
                introAura1.scale.set(1+Math.sin(T*.15)*.3,1.2+Math.sin(T*.2)*.2,1+Math.sin(T*.15)*.3);
                introAura1.material.opacity=.08+p*.12;

                // Ground crack at power up
                if(T===65)makeGroundCrack(p1.position);
            }

            // Mostrar nome (aparece com slide)
            if(T===55){
                nameBox.innerHTML='<div style="font-size:2.2em;font-weight:bold;color:#ff4444;text-shadow:0 0 15px #f00,2px 2px 0 #000;letter-spacing:2px">'+sP1+'</div>';
                nameBox.style.opacity='1';nameBox.style.transform='translateX(0)';
                sfx('supercharge');
            }
            if(T===65){
                dialogBox.innerHTML='<div style="color:#ffd700;font-size:.8em;margin-bottom:3px">'+sP1+'</div><div style="color:#fff;font-size:1.05em;font-style:italic">"'+s1.introLine+'"</div>';
                dialogBox.style.opacity='1';
            }
            speedLines.style.opacity='0';
        }

        // FASE 4: Corte rápido (flash)
        else if(T<=110){
            if(T===101){
                nameBox.style.opacity='0';nameBox.style.transform='translateX(-30px)';
                dialogBox.style.opacity='0';
                // Flash branco
                const flash=document.createElement('div');
                flash.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;background:#fff;opacity:1;transition:opacity .2s';
                overlay.appendChild(flash);
                setTimeout(()=>flash.style.opacity='0',50);
                setTimeout(()=>{if(flash.parentNode)flash.parentNode.removeChild(flash)},300);
                // Limpar aura P1
                if(introAura1){scene.remove(introAura1);introAura1=null}
                if(groundCrack){scene.remove(groundCrack);groundCrack=null}
                sfx('dash');
            }
            // Zoom rápido no P2 de baixo
            if(p2){
                const p=(T-101)/9;
                const tx=p2.position.x-1.5;
                const ty=.5+p*2.5;
                const tz=p2.position.z+4-p*1;
                camera.position.x+=(tx-camera.position.x)*.25;
                camera.position.y+=(ty-camera.position.y)*.25;
                camera.position.z+=(tz-camera.position.z)*.25;
                camera.lookAt(p2.position.x,1.5+p,p2.position.z);
            }
            speedLines.style.opacity=String(.4*(1-(T-101)/9));
        }

        // FASE 5: Close-up P2 + nome + fala + power-up
        else if(T<=180){
            const p=(T-110)/70;
            if(p2){
                camera.position.x+=(p2.position.x-2-camera.position.x)*.06;
                camera.position.y+=(2.5-camera.position.y)*.06;
                camera.position.z+=(p2.position.z+4-camera.position.z)*.06;
                camera.lookAt(p2.position.x,2,p2.position.z);

                animB(p2.userData.bones,'chargeKi',T*.025);

                if(!introAura2)introAura2=makeIntroAura(p2,0x0066ff);
                introAura2.position.copy(p2.position);introAura2.position.y+=1.5;
                introAura2.scale.set(1+Math.sin(T*.15)*.3,1.2+Math.sin(T*.2)*.2,1+Math.sin(T*.15)*.3);
                introAura2.material.opacity=.08+p*.12;

                if(T===130)makeGroundCrack(p2.position);
            }

            if(T===115){
                nameBox.innerHTML='<div style="font-size:2.2em;font-weight:bold;color:#4488ff;text-shadow:0 0 15px #06f,2px 2px 0 #000;letter-spacing:2px">'+sP2+'</div>';
                nameBox.style.opacity='1';nameBox.style.transform='translateX(0)';
                sfx('supercharge');
            }
            if(T===130){
                dialogBox.innerHTML='<div style="color:#ffd700;font-size:.8em;margin-bottom:3px">'+sP2+'</div><div style="color:#fff;font-size:1.05em;font-style:italic">"'+s2.introLine+'"</div>';
                dialogBox.style.opacity='1';
            }
        }

        // FASE 6: Câmera afasta + VS
        else if(T<=210){
            const p=(T-180)/30;
            if(T===181){
                nameBox.style.opacity='0';dialogBox.style.opacity='0';
                if(introAura2){scene.remove(introAura2);introAura2=null}
                if(groundCrack){scene.remove(groundCrack);groundCrack=null}
            }
            // Câmera lateral mostrando os dois
            const cx=(p1.position.x+p2.position.x)/2;
            const cz=(p1.position.z+p2.position.z)/2;
            const ddist=p1.position.distanceTo(p2.position);
            camera.position.x+=(cx-camera.position.x)*.08;
            camera.position.y+=(4-camera.position.y)*.08;
            camera.position.z+=(cz+ddist+8-camera.position.z)*.08;
            camera.lookAt(cx,2,cz);

            // VS aparece
            if(T===190){
                vsText.textContent='VS';
                vsText.style.transform='translate(-50%,-50%) scale(1)';
                sfx('chargeRelease');
            }
            if(T===205){
                vsText.style.transform='translate(-50%,-50%) scale(0)';
            }

            // Personagens em idle olhando um pro outro
            if(p1)animB(p1.userData.bones,'idle',T*.016);
            if(p2)animB(p2.userData.bones,'idle',T*.016);
        }

        // FASE 7: FIGHT!
        else if(T<=250){
            if(T===211){
                vsText.textContent='FIGHT!';
                vsText.style.color='#ffd700';
                vsText.style.textShadow='0 0 40px #ff0,0 0 80px #f00,0 0 120px #ff6600';
                vsText.style.transform='translate(-50%,-50%) scale(1.3)';
                sfx('ko');
                // Screen shake
                document.body.style.transform='translateX(3px)';
                setTimeout(()=>document.body.style.transform='translateX(-3px)',50);
                setTimeout(()=>document.body.style.transform='translateX(2px)',100);
                setTimeout(()=>document.body.style.transform='',150);
            }
            if(T===235){
                vsText.style.opacity='0';
                // Barras cinematicas recolhem
                barTop.style.height='0';barBot.style.height='0';
            }

            // Câmera transiciona pra gameplay (atrás do P1)
            if(T>220&&p1&&p2){
                const dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
                const cd=Math.max(5,p1.position.distanceTo(p2.position)*.4);
                camera.position.x+=(p1.position.x-dir.x*cd+dir.z*1.5-camera.position.x)*.06;
                camera.position.z+=(p1.position.z-dir.z*cd-dir.x*1.5-camera.position.z)*.06;
                camera.position.y+=(3.5-camera.position.y)*.06;
                const lx=p1.position.x+dir.x*p1.position.distanceTo(p2.position)*.6;
                const lz=p1.position.z+dir.z*p1.position.distanceTo(p2.position)*.6;
                camera.lookAt(lx,2,lz);
            }
        }

        // FIM
        else{
            introPlaying=false;gameOver=false;
            if(!sbMesh)loadSpringBonnie();
            if(overlay.parentNode)document.body.removeChild(overlay);
            startBGM();
            return;
        }

        renderer.render(scene,camera);
        if(introPlaying)requestAnimationFrame(introAnim);
    };
    introAnim();
}

// ======== KI BLAST CARREGADO ========
function createBigBlast(from,isP1,size){
    const r=.3*size;
    const g=new THREE.SphereGeometry(r,12,12);
    const m=new THREE.MeshBasicMaterial({color:isP1?0x00aaff:0xff4400});
    const b=new THREE.Mesh(g,m);
    b.position.copy(from.position);b.position.y+=2;
    const tgt=isP1?p2:p1;
    const dir=new THREE.Vector3().subVectors(tgt.position,from.position).normalize();
    // Glow grande
    const gl=new THREE.Mesh(new THREE.SphereGeometry(r*1.6,10,10),
        new THREE.MeshBasicMaterial({color:isP1?0x44ccff:0xff8844,transparent:true,opacity:.35}));
    b.add(gl);
    // Glow extra para mega
    if(size>=3){
        const gl2=new THREE.Mesh(new THREE.SphereGeometry(r*2.2,8,8),
            new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.15}));
        b.add(gl2);
    }
    scene.add(b);
    blasts.push({mesh:b,dir:dir,isP1:isP1,life:150,size:size,dmg:size*312});
}

// ======== KAMEHAMEHA ========
// ======== KAMEHAMEHA CINEMATICO (SPARKING ZERO STYLE) ========
var kameCharging=false, kameChargeTick=0, kameBeamGroup=null, kameCineBars=null;
var kameHoldDmg=0, kameHoldCost=0;
var kameProjectile=false, kameProjMesh=null, kameProjDir=null, kameProjDmg=0;

function useKamehameha(){
    const cost=stats1?stats1.sp1Cost:50;
    if(ki1<cost||kameCharging)return;
    // START CHARGING - cinematic effect
    kameCharging=true;
    kameChargeTick=0;
    kameHoldDmg=0;
    kameHoldCost=cost;
    ki1-=cost;document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:200000)*100)+'%';
    st1='ki';at1=0;cd1=999; // lock player during beam
    sfx('kamehameha');playVoiceClip('kamehameha');
    
    // CINEMATIC BARS (top and bottom black bars)
    if(!kameCineBars){
        kameCineBars=document.createElement('div');kameCineBars.id='kameCineBars';
        kameCineBars.innerHTML='<div id="kcBarTop" style="position:fixed;top:0;left:0;width:100%;height:0;background:#000;z-index:95;transition:height 0.3s"></div><div id="kcBarBot" style="position:fixed;bottom:0;left:0;width:100%;height:0;background:#000;z-index:95;transition:height 0.3s"></div>';
        document.body.appendChild(kameCineBars);
    }
    document.getElementById('kcBarTop').style.height='80px';
    document.getElementById('kcBarBot').style.height='80px';
    
    // CAMERA ZOOM (cinematic angle)
    if(camera){
        camera._origFov=camera.fov;
        camera.fov=28; // zoom in close for tension
        camera.updateProjectionMatrix();
    }
    
    // SLOW MOTION FLASH
    var gc=document.getElementById('game');
    if(gc)gc.style.filter='saturate(0.15) contrast(1.4) brightness(0.6)';
    // Darken the fog for tension (moved after beam creation)
    var _origFogColor=null;
    if(scene&&scene.fog){_origFogColor=scene.fog.color.clone();scene.fog.color.set(0x050510);scene.background=new THREE.Color(0x050510);}
    var _rainSpeed=false;
    if(window._rain){_rainSpeed=true;}
    
    // CREATE BEAM
    var dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
    kameBeamGroup=new THREE.Group();
    
    // Core beam (cylinder)
    var beamLen=p1.position.distanceTo(p2.position)+5;
    var coreGeo=new THREE.CylinderGeometry(0.3,0.3,beamLen,12);
    var coreMat=new THREE.MeshBasicMaterial({color:0x44ddff,transparent:true,opacity:0.9});
    var core=new THREE.Mesh(coreGeo,coreMat);
    core.name='core';
    kameBeamGroup.add(core);
    
    // Inner glow
    var innerGeo=new THREE.CylinderGeometry(0.6,0.6,beamLen,12);
    var innerMat=new THREE.MeshBasicMaterial({color:0x88eeff,transparent:true,opacity:0.4});
    var inner=new THREE.Mesh(innerGeo,innerMat);
    inner.name='inner';
    kameBeamGroup.add(inner);
    
    // Outer glow
    var outerGeo=new THREE.CylinderGeometry(1.0,1.0,beamLen,12);
    var outerMat=new THREE.MeshBasicMaterial({color:0xaaeeff,transparent:true,opacity:0.15});
    var outer=new THREE.Mesh(outerGeo,outerMat);
    outer.name='outer';
    kameBeamGroup.add(outer);
    
    // Impact sphere at end
    var impactGeo=new THREE.SphereGeometry(1.5,16,16);
    var impactMat=new THREE.MeshBasicMaterial({color:0x66eeff,transparent:true,opacity:0.4});
    var impact=new THREE.Mesh(impactGeo,impactMat);
    impact.name='impact';
    impact.position.y=beamLen/2;
    kameBeamGroup.add(impact);
    
    // Origin sphere (hands)
    var originGeo=new THREE.SphereGeometry(0.8,12,12);
    var originMat=new THREE.MeshBasicMaterial({color:0x44ddff,transparent:true,opacity:0.8});
    var origin=new THREE.Mesh(originGeo,originMat);
    origin.name='origin';
    origin.position.y=-beamLen/2;
    kameBeamGroup.add(origin);
    
    // Position beam between players
    var mid=new THREE.Vector3().addVectors(p1.position,p2.position).multiplyScalar(0.5);
    mid.y+=2;
    kameBeamGroup.position.copy(mid);
    kameBeamGroup.lookAt(p2.position.x,p2.position.y+2,p2.position.z);
    kameBeamGroup.rotateX(Math.PI/2);
    
    scene.add(kameBeamGroup);
    kameBeamGroup._origFogColor=_origFogColor;
    kameBeamGroup._rainSpeed=_rainSpeed;
    
    // Beam light
    var beamLight=new THREE.PointLight(0x44ddff,5,50);
    beamLight.position.copy(mid);
    scene.add(beamLight);
    kameBeamGroup._light=beamLight;
    
    // Screen shake
    kameBeamGroup._shakeInt=setInterval(function(){
        if(!kameCharging)return;
        document.body.style.transform='translate('+(Math.random()*8-4)+'px,'+(Math.random()*6-3)+'px)';
    },20);
}

// UPDATE KAMEHAMEHA BEAM (called in animate loop)
function updateKameBeam(){
    if(!kameCharging||!kameBeamGroup)return;
    kameChargeTick++;
    var kiMax=stats1?stats1.kiMax:100;
    
    // HOLD: drain more ki, increase damage and beam size
    if(kameChargeTick%6===0){
        // Ki NAO drena durante controle
        kameHoldDmg+=0.3*(stats1?stats1.dmgMul:1);
        
        // Grow beam
        kameBeamGroup.children.forEach(function(c){
            if(c.name==='core')c.scale.set(1+kameChargeTick*0.005,1,1+kameChargeTick*0.005);
            if(c.name==='inner')c.scale.set(1+kameChargeTick*0.004,1,1+kameChargeTick*0.004);
            if(c.name==='outer')c.scale.set(1+kameChargeTick*0.003,1,1+kameChargeTick*0.003);
            if(c.name==='impact')c.scale.set(1+kameChargeTick*0.006,1+kameChargeTick*0.006,1+kameChargeTick*0.006);
        });
        
        // Beam color intensifies
        var intensity=Math.min(1,kameChargeTick/60);
        kameBeamGroup.children.forEach(function(c){
            if(c.material){
                c.material.opacity=Math.min(0.95,c.material.opacity+0.003);
            }
        });
        if(kameBeamGroup._light)kameBeamGroup._light.intensity=3+kameChargeTick*0.03;
        
        // Continuous damage to enemy
        if(kameChargeTick%10===0 && p2){
            var dist=p1.position.distanceTo(p2.position);
            if(dist<25){
                var tickDmg=80*(stats1?stats1.dmgMul:1);
                hp2=Math.max(0,hp2-tickDmg);
                document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';
                kameHoldDmg+=tickDmg;
                st2='hit';at2=0;
            }
        }
        
        // Screen gets more blue
        var gc=document.getElementById('game');
        if(gc){
            var blue=Math.min(15,kameChargeTick*0.05);
            gc.style.filter='saturate(0.6) contrast(1.2) brightness('+(1.0+kameChargeTick*0.0003)+') hue-rotate(-'+blue+'deg)';
        }
    }
    
    // Auto-release after 300 ticks (5 seconds) or when ki runs out
    if(kameChargeTick>=300 || hp2<=0){
        releaseKameBeam();
    }
    
    // PRESS T to launch as controllable projectile!
    if(keys['t']){
        launchKameProjectile();
    }
    
    // Particle effects along beam
    if(kameChargeTick%5===0 && kameBeamGroup){
        var pGeo=new THREE.SphereGeometry(0.1+Math.random()*0.15,4,4);
        var pMat=new THREE.MeshBasicMaterial({color:Math.random()>0.5?0x44ddff:0xffffff,transparent:true,opacity:0.6});
        var particle=new THREE.Mesh(pGeo,pMat);
        var beamPos=kameBeamGroup.position.clone();
        particle.position.set(beamPos.x+(Math.random()-0.5)*2,beamPos.y+(Math.random()-0.5)*2,beamPos.z+(Math.random()-0.5)*2);
        scene.add(particle);
        setTimeout(function(){scene.remove(particle);},300);
    }
}

function releaseKameBeam(){
    if(!kameCharging)return;
    kameCharging=false;
    
    // FINAL EXPLOSION DAMAGE
    var finalDmg=(stats1?stats1.sp1Dmg:260)*5 + kameHoldDmg*0.5;
    if(p2 && p1.position.distanceTo(p2.position)<30){
        hp2=Math.max(0,hp2-finalDmg);
        document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';
        // ACERTOU! Ki vira po (zera todo)
        ki1=0;
        document.getElementById('ki1').style.width='0%';
        st2='hit';at2=0;
        // Big knockback
        var push=new THREE.Vector3().subVectors(p2.position,p1.position).normalize().multiplyScalar((12+kameChargeTick*0.1)*(selectedMap==='space'?5:1));
        p2.position.add(push);
    }
    
    // EXPLOSION EFFECT
    if(kameBeamGroup){
        var expGeo=new THREE.SphereGeometry(4+kameChargeTick*0.06,16,16);
        var expMat=new THREE.MeshBasicMaterial({color:0x44ddff,transparent:true,opacity:0.5});
        var exp=new THREE.Mesh(expGeo,expMat);
        exp.position.copy(p2?p2.position.clone():kameBeamGroup.position);
        exp.position.y+=2;
        scene.add(exp);
        var expT=0;
        var expInt=setInterval(function(){
            expT++;
            exp.scale.multiplyScalar(1.15);
            exp.material.opacity-=0.06;
            if(expT>=15){clearInterval(expInt);scene.remove(exp);}
        },30);
    }
    
    // CLEANUP
    if(kameBeamGroup){
        if(kameBeamGroup._light)scene.remove(kameBeamGroup._light);
        clearInterval(kameBeamGroup._shakeInt);
        scene.remove(kameBeamGroup);
        kameBeamGroup=null;
    }
    
    // Remove cinematic bars
    document.getElementById('kcBarTop').style.height='0';
    document.getElementById('kcBarBot').style.height='0';
    
    // Restore camera position and FOV
    if(camera){
        if(camera._savedPos)camera.position.copy(camera._savedPos);
        if(camera._origFov){camera.fov=camera._origFov;camera.updateProjectionMatrix();}
        else if(camera._savedFov){camera.fov=camera._savedFov;camera.updateProjectionMatrix();}
    }
    // Show players again
    if(p1)p1.visible=true;
    if(p2)p2.visible=true;
    
    // Restore filter and atmosphere
    var gc=document.getElementById('game');
    if(gc)gc.style.filter=getMapFilter();
    // Restore fog/sky to original map colors
    if(scene&&scene.fog){
        var fogColor=0x1a1a1f;
        if(typeof selectedMap!=='undefined'){
            if(selectedMap==='namek')fogColor=0x2a4a3a;
            else if(selectedMap==='desert')fogColor=0x8a6a3a;
            else if(selectedMap==='cell')fogColor=0x3a5a3a;
            else if(selectedMap==='hyperbolic')fogColor=0xffffff;
            else if(selectedMap==='space')fogColor=0x0a0a2a;
        }
        scene.fog.color.set(fogColor);
        scene.background=new THREE.Color(fogColor);
    }
    document.body.style.transform='';

    // Screen flash
    var flash=document.createElement('div');
    flash.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(68,221,255,0.25);z-index:96;pointer-events:none;transition:opacity 0.4s';
    document.body.appendChild(flash);
    setTimeout(function(){flash.style.opacity='0';},50);
    setTimeout(function(){flash.remove();},500);
    
    // Big shake
    var sk=0;
    var skInt=setInterval(function(){
        sk++;
        document.body.style.transform='translate('+(Math.random()*14-7)+'px,'+(Math.random()*10-5)+'px)';
        if(sk>=20){clearInterval(skInt);document.body.style.transform='';}
    },30);
    
    sfx('chargeRelease');
    cd1=30;spCd[1]=180;
    checkKO();
}

// Release beam when key 1 is released
addEventListener('keyup',function(e){
    if(e.key==='1'&&kameCharging){releaseKameBeam();}
});

// ======== KAMEHAMEHA PROJECTILE CONTROLAVEL ========
function launchKameProjectile(){
    if(!kameCharging||!kameBeamGroup||kameProjectile)return;
    
    // Store accumulated damage
    kameProjDmg=(stats1?stats1.sp1Dmg:260)*5 + kameHoldDmg;
    
    // Clean up beam but keep cinematic
    if(kameBeamGroup._light)scene.remove(kameBeamGroup._light);
    clearInterval(kameBeamGroup._shakeInt);
    scene.remove(kameBeamGroup);
    kameBeamGroup=null;
    kameCharging=false;
    
    // NO MORE KI DRAIN from here
    
    // Create big projectile ball
    var projGroup=new THREE.Group();
    
    // Core
    var coreSize=1.5+kameChargeTick*0.02;
    var core=new THREE.Mesh(
        new THREE.SphereGeometry(coreSize,16,16),
        new THREE.MeshBasicMaterial({color:0x44ddff,transparent:true,opacity:0.9})
    );
    projGroup.add(core);
    
    // Inner glow
    var inner=new THREE.Mesh(
        new THREE.SphereGeometry(coreSize*1.5,12,12),
        new THREE.MeshBasicMaterial({color:0x88eeff,transparent:true,opacity:0.35})
    );
    projGroup.add(inner);
    
    // Outer glow
    var outer=new THREE.Mesh(
        new THREE.SphereGeometry(coreSize*2.2,10,10),
        new THREE.MeshBasicMaterial({color:0xaaeeff,transparent:true,opacity:0.12})
    );
    projGroup.add(outer);
    
    // Trail ring
    var ring=new THREE.Mesh(
        new THREE.TorusGeometry(coreSize*1.2,0.1,8,24),
        new THREE.MeshBasicMaterial({color:0x66ccff,transparent:true,opacity:0.4})
    );
    projGroup.add(ring);
    
    // Position at player hands
    projGroup.position.copy(p1.position);
    projGroup.position.y+=2;
    scene.add(projGroup);
    
    // Light follows projectile
    var projLight=new THREE.PointLight(0x44ddff,6,40);
    projLight.position.copy(projGroup.position);
    scene.add(projLight);
    projGroup._light=projLight;
    
    // Direction toward enemy initially
    kameProjDir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
    kameProjMesh=projGroup;
    kameProjectile=true;
    
    // Lock player but enable projectile control
    cd1=999;
    st1='ki';
    
    // FIRST PERSON CAMERA - from behind the projectile
    if(camera){
        camera._savedPos=camera.position.clone();
        camera._savedFov=camera.fov;
        camera.fov=90; // wide angle for speed feel
        camera.updateProjectionMatrix();
    }
    // Hide player sprites during control
    if(p1)p1.visible=false;
    if(p2)p2.visible=false;
    
    sfx('bigki');
}

function updateKameProjectile(){
    if(!kameProjectile||!kameProjMesh)return;
    
    // CONTROL with WASD/arrows - steer the projectile
    var steerSpeed=0.6;
    if(keys['a']||keys['arrowleft']){
        kameProjDir.x-=steerSpeed*0.05;
        kameProjDir.normalize();
    }
    if(keys['d']||keys['arrowright']){
        kameProjDir.x+=steerSpeed*0.05;
        kameProjDir.normalize();
    }
    if(keys['w']||keys['arrowup']){
        kameProjDir.y+=steerSpeed*0.03;
        kameProjDir.normalize();
    }
    if(keys['s']||keys['arrowdown']){
        kameProjDir.y-=steerSpeed*0.03;
        kameProjDir.normalize();
    }
    
    // Move projectile
    var projSpeed=0.8;
    kameProjMesh.position.add(kameProjDir.clone().multiplyScalar(projSpeed));
    if(kameProjMesh._light)kameProjMesh._light.position.copy(kameProjMesh.position);
    
    // FIRST PERSON CAMERA - behind projectile looking forward
    if(camera){
        var camOffset=kameProjDir.clone().multiplyScalar(-2); // behind
        camOffset.y+=0.5; // slightly above
        camera.position.copy(kameProjMesh.position).add(camOffset);
        var lookAt=kameProjMesh.position.clone().add(kameProjDir.clone().multiplyScalar(10));
        camera.lookAt(lookAt);
        // Slight roll for speed feel
        camera.rotation.z=Math.sin(Date.now()*0.005)*0.03;
    }
    
    // Rotate ring for effect
    kameProjMesh.children.forEach(function(c){
        if(c.geometry&&c.geometry.type==='TorusGeometry'){
            c.rotation.x+=0.15;
            c.rotation.z+=0.1;
        }
    });
    
    // Pulse effect
    var pulse=1+Math.sin(Date.now()*0.01)*0.1;
    kameProjMesh.children[0].scale.set(pulse,pulse,pulse);
    
    // Speed lines HUD overlay
    if(!kameProjMesh._speedLines){
        var sl=document.createElement('div');sl.id='kameSpeedLines';
        sl.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:94;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0%,transparent 47%,rgba(68,221,255,0.06) 48%,transparent 49%,transparent 100%);animation:kameSpeed 0.1s linear infinite';
        var style=document.createElement('style');style.textContent='@keyframes kameSpeed{0%{background-position:0 0}100%{background-position:20px 0}}';
        sl.appendChild(style);
        document.body.appendChild(sl);
        kameProjMesh._speedLines=sl;
        
        // Crosshair
        var ch=document.createElement('div');ch.id='kameCrosshair';
        ch.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:94;pointer-events:none;width:40px;height:40px;border:2px solid rgba(68,221,255,0.5);border-radius:50%';
        ch.innerHTML='<div style="position:absolute;top:50%;left:0;width:100%;height:1px;background:rgba(68,221,255,0.3)"></div><div style="position:absolute;left:50%;top:0;height:100%;width:1px;background:rgba(68,221,255,0.3)"></div>';
        document.body.appendChild(ch);
        kameProjMesh._crosshair=ch;
    }
    
    // Trail particles
    if(Math.random()<0.5){
        var trail=new THREE.Mesh(
            new THREE.SphereGeometry(0.2+Math.random()*0.3,4,4),
            new THREE.MeshBasicMaterial({color:0x44ddff,transparent:true,opacity:0.4})
        );
        trail.position.copy(kameProjMesh.position);
        trail.position.x+=(Math.random()-0.5)*1;
        trail.position.y+=(Math.random()-0.5)*1;
        trail.position.z+=(Math.random()-0.5)*1;
        scene.add(trail);
        setTimeout(function(){scene.remove(trail);},400);
    }
    
    // Show enemy when getting close
    if(p2){
        var distToEnemy=kameProjMesh.position.distanceTo(p2.position);
        if(distToEnemy<15)p2.visible=true;
        else p2.visible=false;
    }
    
    // CHECK HIT on enemy
    if(p2&&kameProjMesh.position.distanceTo(p2.position)<4){
        // HIT! Apply all accumulated damage
        hp2=Math.max(0,hp2-kameProjDmg);
        document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';
        st2='hit';at2=0;
        
        // BIG knockback
        var push=new THREE.Vector3().subVectors(p2.position,kameProjMesh.position).normalize().multiplyScalar(15*(selectedMap==='space'?5:1));
        p2.position.add(push);
        
        // KI GOES TO ZERO on hit!
        ki1=0;
        document.getElementById('ki1').style.width='0%';
        
        // BIG EXPLOSION
        var expSize=4+kameChargeTick*0.05;
        var exp=new THREE.Mesh(
            new THREE.SphereGeometry(expSize,16,16),
            new THREE.MeshBasicMaterial({color:0x44ddff,transparent:true,opacity:0.6})
        );
        exp.position.copy(p2.position);exp.position.y+=2;
        scene.add(exp);
        var expT=0;
        var expInt=setInterval(function(){
            expT++;
            exp.scale.multiplyScalar(1.2);
            exp.material.opacity-=0.04;
            if(expT>=20){clearInterval(expInt);scene.remove(exp);}
        },25);
        
        sfx('chargeRelease');
        sfx('bigki');
        
        // Screen shake
        var hsk=0;
        var hskI=setInterval(function(){
            hsk++;
            document.body.style.transform='translate('+(Math.random()*16-8)+'px,'+(Math.random()*12-6)+'px)';
            if(hsk>=25){clearInterval(hskI);document.body.style.transform='';}
        },25);
        
        // Cleanup projectile
        endKameProjectile();
        checkKO();
        return;
    }
    
    // Timeout - projectile disappears after 5 seconds (300 frames)
    kameChargeTick++;
    if(kameChargeTick>=300){
        // Missed! Ki still goes to zero
        ki1=0;
        document.getElementById('ki1').style.width='0%';
        endKameProjectile();
    }
    
    // Out of bounds check
    if(kameProjMesh.position.length()>200){
        ki1=0;
        document.getElementById('ki1').style.width='0%';
        endKameProjectile();
    }
}

function endKameProjectile(){
    kameProjectile=false;
    if(kameProjMesh){
        if(kameProjMesh._light)scene.remove(kameProjMesh._light);
        scene.remove(kameProjMesh);
        kameProjMesh=null;
    }
    
    // Restore cinematic bars
    var bt=document.getElementById('kcBarTop');
    var bb=document.getElementById('kcBarBot');
    if(bt)bt.style.height='0';
    if(bb)bb.style.height='0';
    
    // Restore camera position and FOV
    if(camera){
        if(camera._savedPos)camera.position.copy(camera._savedPos);
        if(camera._origFov){camera.fov=camera._origFov;camera.updateProjectionMatrix();}
        else if(camera._savedFov){camera.fov=camera._savedFov;camera.updateProjectionMatrix();}
    }
    // Show players again
    if(p1)p1.visible=true;
    if(p2)p2.visible=true;
    
    // Restore filter
    var gc=document.getElementById('game');
    if(gc)gc.style.filter=getMapFilter();
    if(scene&&scene.fog){
        var fogColor=0x1a1a1f;
        if(typeof selectedMap!=='undefined'){
            if(selectedMap==='namek')fogColor=0x2a4a3a;
            else if(selectedMap==='desert')fogColor=0x8a6a3a;
            else if(selectedMap==='cell')fogColor=0x3a5a3a;
            else if(selectedMap==='hyperbolic')fogColor=0xffffff;
            else if(selectedMap==='space')fogColor=0x0a0a2a;
        }
        scene.fog.color.set(fogColor);
        scene.background=new THREE.Color(fogColor);
    }
    document.body.style.transform='';

    cd1=30;spCd[1]=180;
    st1='idle';
    
    // Remove speed lines and crosshair
    var sl=document.getElementById('kameSpeedLines');if(sl)sl.remove();
    var ch=document.getElementById('kameCrosshair');if(ch)ch.remove();
}

// ======== TELETRANSPORTE ========
function useTeleport(){
    const cost=stats1?stats1.sp2Cost:30;
    if(ki1<cost)return;
    ki1-=cost;document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:200000)*100)+'%';
    spCd[2]=90;sfx('teleport');playVoiceClip('teleport');
    // Speed lines effect
    var tpLines=document.createElement('div');tpLines.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:repeating-linear-gradient(90deg,transparent,transparent 48%,rgba(200,200,255,0.08) 49%,transparent 50%);transition:opacity 0.2s';
    document.body.appendChild(tpLines);setTimeout(function(){tpLines.style.opacity='0';},150);setTimeout(function(){tpLines.remove();},400);
    // Flash branco
    const tp=document.getElementById('tpFx');
    tp.style.background='rgba(255,255,255,0.2)';
    setTimeout(()=>tp.style.background='rgba(255,255,255,0)',200);
    // Spring Bonnie: 50% chance de teleportar pro Spring Bonnie quando perseguindo
    if(typeof sbChasing!=='undefined'&&sbChasing&&sbMesh&&Math.random()<0.5){
        var sbBehind=new THREE.Vector3().subVectors(p1.position,sbMesh.position).normalize().multiplyScalar(1.5);
        p1.position.copy(sbMesh.position).add(sbBehind);
        p1.position.y=GY;return;
    }
    // Mover atras do oponente
    const behind=new THREE.Vector3().subVectors(p2.position,p1.position).normalize().multiplyScalar(-2.5);
    p1.position.copy(p2.position).add(behind);
    p1.position.y=GY;
    // Auto-ataque apos teleporte
    setTimeout(()=>{
        if(!gameOver&&cd1<=0){
            st1='heavyPunch';at1=0;cd1=25;
            doHit(p1,p2,true,'heavyPunch',true);sfx('hpunch');
        }
    },150);
}

// ======== DRAGON RUSH ========
function useDragonRush(){
    const cost=stats1?stats1.sp3Cost:40;
    if(ki1<cost)return;
    ki1-=cost;document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:200000)*100)+'%';
    spCd[3]=150;sfx('dragonrush');playVoiceClip('dragonrush');st1='run';at1=0;cd1=50;
    // Cinematic rush effect
    var drFlash=document.createElement('div');drFlash.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(255,150,0,0.15);z-index:96;pointer-events:none;transition:opacity 0.6s';
    document.body.appendChild(drFlash);setTimeout(function(){drFlash.style.opacity='0';},200);setTimeout(function(){drFlash.remove();},800);
    var dsk=0;var dskI=setInterval(function(){dsk++;document.body.style.transform='translate('+(Math.random()*4-2)+'px,'+(Math.random()*3-1.5)+'px)';if(dsk>=8){clearInterval(dskI);document.body.style.transform='';}},40);
    // Serie rapida de ataques
    const attacks=['lightPunch','lightKick','heavyPunch','heavyKick'];
    attacks.forEach((atk,i)=>{
        setTimeout(()=>{
            if(!gameOver){
                const dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
                p1.position.add(dir.multiplyScalar(.5));
                st1=atk;at1=0;doHit(p1,p2,true,atk,i>=2);
                sfx(atk.includes('Punch')?(atk==='lightPunch'?'lpunch':'hpunch'):(atk==='lightKick'?'lkick':'hkick'));
            }
        },i*180);
    });
}

// ======== BARREIRA ========
function useBarrier(){
    const cost=stats1?stats1.sp4Cost:2250;
    if(ki1<cost)return;
    ki1-=cost;document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:200000)*100)+'%';
    spCd[4]=120;sfx('barrier');playVoiceClip('barrier');barrier1=true;
    // Barrier pulse
    var bPulse=document.createElement('div');bPulse.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:radial-gradient(circle,rgba(0,255,136,0.15),transparent 60%);transition:opacity 0.5s';
    document.body.appendChild(bPulse);setTimeout(function(){bPulse.style.opacity='0';},300);setTimeout(function(){bPulse.remove();},800);barrierTimer=120;
    // Criar mesh de barreira
    if(barrierMesh){scene.remove(barrierMesh)}
    const g=new THREE.SphereGeometry(2.5,16,16);
    const m=new THREE.MeshBasicMaterial({color:0x00ff88,transparent:true,opacity:.2,side:THREE.DoubleSide});
    barrierMesh=new THREE.Mesh(g,m);
    scene.add(barrierMesh);
}

// ======== AURA 3D ========
let auraMesh=null;
function updateAura3D(){
    if(!p1)return;
    if(p1.userData._aura){p1.userData._aura.forEach(function(o){scene.remove(o)});p1.userData._aura=[];}
    if(!bothBtns)return;
    var T=performance.now()*.001,objs=[];
    var glow=new THREE.Mesh(new THREE.SphereGeometry(3+Math.sin(T*8)*.5,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(.12+Math.sin(T*3)*.05,1,.5),transparent:true,opacity:.12,side:THREE.BackSide}));
    glow.position.copy(p1.position);glow.position.y+=2;scene.add(glow);objs.push(glow);
    for(var ai=0;ai<25;ai++){var aa=Math.random()*Math.PI*2,ar2=1+Math.random()*2,ah=Math.random()*5;
    var ap=new THREE.Mesh(new THREE.SphereGeometry(.06+Math.random()*.12,4,3),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(.08+Math.random()*.12,1,.6+Math.random()*.3),transparent:true,opacity:.3+Math.random()*.4}));
    ap.position.set(p1.position.x+Math.cos(aa+T*2)*ar2,p1.position.y+ah+Math.sin(T*10+ai)*.3,p1.position.z+Math.sin(aa+T*2)*ar2);scene.add(ap);objs.push(ap);}
    var ring=new THREE.Mesh(new THREE.TorusGeometry(2.5+Math.sin(T*5)*.3,.06,6,32),new THREE.MeshBasicMaterial({color:0xffdd00,transparent:true,opacity:.3+Math.sin(T*8)*.12}));
    ring.position.copy(p1.position);ring.position.y+=2;ring.rotation.x=Math.PI/2+Math.sin(T*2)*.3;ring.rotation.z=T*3;scene.add(ring);objs.push(ring);
    var flr=new THREE.Mesh(new THREE.RingGeometry(0,3+Math.min(1,ki1/100)*2,8),new THREE.MeshBasicMaterial({color:0xff6600,transparent:true,opacity:.12+Math.sin(T*6)*.06,side:THREE.DoubleSide}));
    flr.rotation.x=-Math.PI/2;flr.position.set(p1.position.x,1.02,p1.position.z);scene.add(flr);objs.push(flr);
    p1.userData._aura=objs;
}

function animate(){
    requestAnimationFrame(animate);
    if(!p1||!p2){if(renderer&&scene&&camera)renderer.render(scene,camera);return;}
    if(!gameOver){try{updateP1();updateCPU();}catch(e){console.error('update error:',e);}if(hp1<=0||hp2<=0){try{checkKO();}catch(e){console.error('checkKO error:',e);gameOver=true;}}}
    try{checarQuedaDaArena();}catch(e){console.error("ringout err:",e);}
    try{updateSpringBonnie();}catch(e){console.error("sb err:",e);}
    
    animB(p1.userData.bones,st1,at1);
    animB(p2.userData.bones,st2,at2);
    at1+=.016;at2+=.016;
    if(cd1>0)cd1--;if(cd2>0)cd2--;
    
    // Ki regen
    if(!gameOver){
        const kiMax1=stats1?stats1.kiMax:200000,kiMax2=stats2?stats2.kiMax:200000;
        if(ki1<kiMax1&&!keys['r'])ki1=Math.min(kiMax1,ki1+.05*(stats1?stats1.kiRegen:1));
        if(ki2<kiMax2)ki2=Math.min(kiMax2,ki2+.08*(stats2?stats2.kiRegen:1));
        document.getElementById('ki1').style.width=(ki1/kiMax1*100)+'%';
        document.getElementById('ki2').style.width=(ki2/kiMax2*100)+'%';
        if(!window._hpFC)window._hpFC=0;window._hpFC++;
        if(window._hpFC%10===0){
            var _hp1p=Math.round(hp1/(stats1?stats1.hp:100)*100),_hp2p=Math.round(hp2/(stats2?stats2.hp:100)*100);
            var _t1=document.getElementById('hp1txt'),_t2=document.getElementById('hp2txt');
            if(_t1){_t1.textContent=_hp1p+'%';_t1.style.color=_hp1p<=25?'#f44':'#fff';}
            if(_t2){_t2.textContent=_hp2p+'%';_t2.style.color=_hp2p<=25?'#f44':'#fff';}
        }
    }
    
    // Charge bar
    if(mouseDown&&mouseBtn===0){
        chargeAmount=Math.min(1,(Date.now()-mouseDownTime)/1000);
        document.getElementById('chargeFill').style.width=(chargeAmount*100)+'%';
    }
    
    updateBlasts();
    updateKameBeam();
    updateKameProjectile();
    checkCol();
    updateCam();

    // Carregar Ki com ambos botoes (aura)
    if(bothBtns&&!gameOver&&p1){
        ki1=Math.min(stats1?stats1.kiMax:200000,ki1+1333);
        document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:200000)*100)+'%';
        st1='chargeKi';
        auraSnd++;if(auraSnd%15===0)sfx('supercharge');
        updateAura3D();
    } else { updateAura3D(); auraSnd=0; }

    // Charge bar direito
    if(rightDown&&!leftDown&&!bothBtns){
        rightChargeAmt=Math.min(1,(Date.now()-rightDownTime)/1500);
        document.getElementById('rightChargeFill').style.width=(rightChargeAmt*100)+'%';
    }

    // Dash relativo ao oponente
    if(isDashing1&&p1&&p2){
        const dsp=.6;
        const ddx=p2.position.x-p1.position.x,ddz=p2.position.z-p1.position.z;
        const dd=Math.sqrt(ddx*ddx+ddz*ddz)||1;
        const dfx=ddx/dd,dfz=ddz/dd;
        const drx=dfz,drz=-dfx;
        if(dashDir1==='up'){p1.position.x+=dfx*dsp;p1.position.z+=dfz*dsp}
        if(dashDir1==='down'){p1.position.x-=dfx*dsp;p1.position.z-=dfz*dsp}
        if(dashDir1==='left'){p1.position.x-=drx*dsp;p1.position.z-=drz*dsp}
        if(dashDir1==='right'){p1.position.x+=drx*dsp;p1.position.z+=drz*dsp}
        dashTimer1--;if(dashTimer1<=0){isDashing1=false;dashDir1=null;}
    }
    if(dashCd1>0)dashCd1--;

    // Cooldowns especiais
    for(let k=1;k<=4;k++){
        if(spCd[k]>0){spCd[k]--;
            document.getElementById('sp'+k).className=spCd[k]>0?'cd':'ready';
        }
    }

    // Barreira update
    if(barrier1&&barrierMesh&&p1){
        barrierMesh.position.copy(p1.position);barrierMesh.position.y+=1.5;
        barrierMesh.material.opacity=.15+Math.sin(Date.now()*.01)*.1;
        barrierTimer--;
        if(barrierTimer<=0){barrier1=false;scene.remove(barrierMesh);barrierMesh=null;}
    }

    renderer.render(scene,camera);
}

// ======== BONE ANIMATION V22 - AMPLIFIED ========
function animB(bones,state,t){
    if(!bones||!bones.pelvis)return;
    const B=bones,S=Math.sin,C=Math.cos,A=Math.abs,P=Math.PI;
    Object.values(B).forEach(j=>{if(j.rotation)j.rotation.set(0,0,0);});

    switch(state){
    case 'idle':{
        const br=S(t*2.5)*.36;
        B.pelvis.rotation.x=S(t*3)*.24;
        B.pelvis.rotation.z=S(t*1.5)*.12;
        B.chest.rotation.x=br;
        B.chest.rotation.z=S(t*2)*.18;
        B.neck.rotation.x=S(t*1.5)*.35;
        B.neck.rotation.z=S(t*0.8)*.4;
        B.shoulderL.rotation.x=-.6+S(t*2.2)*.7;
        B.shoulderL.rotation.y=.55+S(t*1.5)*.35;
        B.shoulderL.rotation.z=S(t*1.8)*.3;
        B.elbowL.rotation.x=-1.2+S(t*2)*.5;
        B.shoulderR.rotation.x=-.6+S(t*2.2+1.2)*.7;
        B.shoulderR.rotation.y=-.55+S(t*1.5+.8)*.35;
        B.shoulderR.rotation.z=S(t*1.8+1)*.3;
        B.elbowR.rotation.x=-1.2+S(t*2+1)*.5;
        B.hipL.rotation.x=.3+S(t*2)*.2;B.kneeL.rotation.x=-.5;
        B.hipR.rotation.x=.2+S(t*2+1)*.2;B.kneeR.rotation.x=-.45;
        break;
    }
    case 'walk':{
        const sw=S(t*7)*1.2;
        B.pelvis.rotation.z=S(t*7)*.25;
        B.pelvis.rotation.y=S(t*7)*.2;
        B.hipL.rotation.x=sw;B.hipR.rotation.x=-sw;
        B.kneeL.rotation.x=-A(S(t*7))*1.3-.2;
        B.kneeR.rotation.x=-A(S(t*7+P))*1.3-.2;
        B.shoulderL.rotation.x=-sw*2.0;B.shoulderL.rotation.y=.35;
        B.shoulderL.rotation.z=S(t*7)*.45;
        B.shoulderR.rotation.x=sw*2.0;B.shoulderR.rotation.y=-.35;
        B.shoulderR.rotation.z=-S(t*7)*.45;
        B.elbowL.rotation.x=-.7-A(S(t*7))*1.1;
        B.elbowR.rotation.x=-.7-A(S(t*7+P))*1.1;
        B.chest.rotation.x=.12;B.chest.rotation.z=S(t*7)*.35;
        B.chest.rotation.y=S(t*7)*.25;
        B.neck.rotation.z=-S(t*7)*.3;
        break;
    }
    case 'run':{
        const sw=S(t*12)*1.6;
        B.pelvis.rotation.z=S(t*12)*.3;
        B.pelvis.rotation.y=S(t*12)*.25;
        B.pelvis.rotation.x=.2;
        B.hipL.rotation.x=sw;B.hipR.rotation.x=-sw;
        B.kneeL.rotation.x=-A(S(t*12))*1.6-.2;
        B.kneeR.rotation.x=-A(S(t*12+P))*1.6-.2;
        B.shoulderL.rotation.x=-sw*2.5;B.shoulderL.rotation.y=.3;
        B.shoulderL.rotation.z=S(t*12)*.55;
        B.shoulderR.rotation.x=sw*2.5;B.shoulderR.rotation.y=-.3;
        B.shoulderR.rotation.z=-S(t*12)*.55;
        B.elbowL.rotation.x=-1.0-A(S(t*12))*1.3;
        B.elbowR.rotation.x=-1.0-A(S(t*12+P))*1.3;
        B.chest.rotation.x=.3;B.chest.rotation.z=S(t*12)*.35;
        B.chest.rotation.y=S(t*12)*.3;
        B.neck.rotation.x=-.15;B.neck.rotation.z=-S(t*12)*.35;
        break;
    }
    case 'lightPunch':{
        const p=S((t*14)%P);
        B.chest.rotation.x=-.4*p;B.chest.rotation.z=-.7*p;
        B.chest.rotation.y=-.5*p;
        B.shoulderR.rotation.x=-2.8*p;B.shoulderR.rotation.y=-.8*(1-p);
        B.shoulderR.rotation.z=-.6*p;
        B.elbowR.rotation.x=-1.0*(1-p);
        B.shoulderL.rotation.x=-.8;B.shoulderL.rotation.y=1.0;
        B.elbowL.rotation.x=-1.8;
        B.hipL.rotation.x=.6*p;B.kneeL.rotation.x=-.6;
        B.hipR.rotation.x=-.4;B.kneeR.rotation.x=-.5;
        B.neck.rotation.z=-.5*p;B.neck.rotation.x=-.2*p;
        B.pelvis.rotation.y=-.4*p;
        break;
    }
    case 'heavyPunch':{
        const p=S((t*8)%P);
        B.chest.rotation.x=-.6*p;B.chest.rotation.z=-1.0*p;
        B.chest.rotation.y=-.7*p;
        B.shoulderR.rotation.x=-3.0*p;B.shoulderR.rotation.y=-.9*(1-p);
        B.shoulderR.rotation.z=-.7*p;
        B.elbowR.rotation.x=-.5*(1-p);
        B.shoulderL.rotation.x=-.7;B.shoulderL.rotation.y=1.2;
        B.elbowL.rotation.x=-2.0;
        B.hipL.rotation.x=.9*p;B.kneeL.rotation.x=-.8;
        B.hipR.rotation.x=-.4;B.kneeR.rotation.x=-.7;
        B.neck.rotation.z=-.7*p;B.neck.rotation.x=-.3*p;
        B.pelvis.rotation.y=-.5*p;B.pelvis.rotation.x=-.4*p;
        break;
    }
    case 'lightKick':{
        const p=S((t*14)%P);
        B.pelvis.rotation.x=-.5*p;B.pelvis.rotation.z=.6*p;
        B.chest.rotation.x=.6*p;B.chest.rotation.z=.4*p;
        B.hipR.rotation.x=-2.5*p;B.hipR.rotation.z=.6*p;
        B.kneeR.rotation.x=-1.0*(1-p);
        B.hipL.rotation.x=.5;B.kneeL.rotation.x=-.9;
        B.shoulderL.rotation.x=.8*p;B.shoulderL.rotation.y=.8;B.elbowL.rotation.x=-1.4;
        B.shoulderR.rotation.x=-1.2*p;B.shoulderR.rotation.y=-.8;B.elbowR.rotation.x=-1.6;
        B.neck.rotation.x=-.4*p;
        break;
    }
    case 'heavyKick':{
        const p=S((t*10)%P);
        B.pelvis.rotation.x=-.7*p;B.pelvis.rotation.z=.7*p;
        B.pelvis.rotation.y=.5*p;
        B.chest.rotation.x=.8*p;B.chest.rotation.z=.5*p;
        B.hipR.rotation.x=-3.0*p;B.hipR.rotation.z=.8*p;
        B.kneeR.rotation.x=-.6*(1-p);
        B.hipL.rotation.x=.7;B.kneeL.rotation.x=-1.0;
        B.shoulderL.rotation.x=1.2*p;B.shoulderL.rotation.y=1.0;B.elbowL.rotation.x=-1.6;
        B.shoulderR.rotation.x=-1.5*p;B.shoulderR.rotation.y=-.9;B.elbowR.rotation.x=-1.8;
        B.neck.rotation.x=-.5*p;B.neck.rotation.z=.4*p;
        break;
    }
    case 'ki':{
        const pulse=S(t*12)*.12;
        B.shoulderR.rotation.x=-1.2+pulse;B.shoulderR.rotation.y=-.2;
        B.shoulderR.rotation.z=-.15+S(t*15)*.08;
        B.elbowR.rotation.x=-.2+S(t*14)*.1;
        B.shoulderL.rotation.x=-1.2+pulse;B.shoulderL.rotation.y=.2;
        B.shoulderL.rotation.z=.15+S(t*15+1)*.08;
        B.elbowL.rotation.x=-.2+S(t*14+1)*.1;
        B.chest.rotation.x=-.12+S(t*10)*.04;
        B.pelvis.rotation.x=S(t*8)*.04;
        B.hipL.rotation.x=.2;B.kneeL.rotation.x=-.3;
        B.hipR.rotation.x=.15;B.kneeR.rotation.x=-.25;
        B.neck.rotation.x=-.08;
        break;
    }
    case 'chargeKi':{
        const sh=S(t*40)*.08;
        const pulse=S(t*6)*.05;
        B.pelvis.rotation.x=sh+pulse;B.pelvis.rotation.z=sh;
        B.pelvis.rotation.y=S(t*30)*.03;
        B.shoulderL.rotation.x=-.3+sh;B.shoulderL.rotation.y=.85;
        B.shoulderL.rotation.z=S(t*35)*.1;
        B.elbowL.rotation.x=-1.7+S(t*38)*.1;
        B.shoulderR.rotation.x=-.3-sh;B.shoulderR.rotation.y=-.85;
        B.shoulderR.rotation.z=-S(t*35)*.1;
        B.elbowR.rotation.x=-1.7+S(t*38+1)*.1;
        B.hipL.rotation.x=.25;B.hipL.rotation.y=-.2;B.kneeL.rotation.x=-.5;
        B.hipR.rotation.x=.25;B.hipR.rotation.y=.2;B.kneeR.rotation.x=-.5;
        B.chest.rotation.x=-.12+sh;B.chest.rotation.z=sh;
        B.chest.rotation.y=S(t*32)*.04;
        B.neck.rotation.x=-.15+S(t*35)*.06;B.neck.rotation.z=S(t*28)*.05;
        break;
    }
    case 'hit':{
        const r=A(S(t*14))*.7+.3;
        B.pelvis.rotation.x=.15*r;B.pelvis.rotation.z=S(t*12)*.1;
        B.chest.rotation.x=.4*r;B.chest.rotation.z=S(t*10)*.2;
        B.chest.rotation.y=S(t*8)*.1;
        B.neck.rotation.x=.4*r;B.neck.rotation.z=S(t*12)*.15;
        B.shoulderL.rotation.x=.6*r;B.shoulderL.rotation.y=.4;B.shoulderL.rotation.z=.2*r;
        B.elbowL.rotation.x=-.3-A(S(t*10))*.3;
        B.shoulderR.rotation.x=.7*r;B.shoulderR.rotation.y=-.4;B.shoulderR.rotation.z=-.2*r;
        B.elbowR.rotation.x=-.3-A(S(t*10+1))*.3;
        B.hipL.rotation.x=-.15+S(t*8)*.1;B.kneeL.rotation.x=-.2;
        B.hipR.rotation.x=-.2+S(t*8+1)*.1;B.kneeR.rotation.x=-.15;
        break;
    }
    case 'jump':{
        const fl=S(t*4)*.15;
        B.hipL.rotation.x=-.5+fl;B.kneeL.rotation.x=-.85;
        B.hipR.rotation.x=-.45+fl;B.kneeR.rotation.x=-.75;
        B.shoulderL.rotation.x=-.7+S(t*3)*.1;B.shoulderL.rotation.y=.5;
        B.shoulderL.rotation.z=S(t*4)*.08;
        B.elbowL.rotation.x=-.5+S(t*3.5)*.1;
        B.shoulderR.rotation.x=-.7+S(t*3+1)*.1;B.shoulderR.rotation.y=-.5;
        B.shoulderR.rotation.z=-S(t*4)*.08;
        B.elbowR.rotation.x=-.5+S(t*3.5+1)*.1;
        B.chest.rotation.x=-.15;B.chest.rotation.z=S(t*3)*.04;
        B.neck.rotation.x=-.1+S(t*2)*.05;
        B.pelvis.rotation.x=-.05;
        break;
    }
    case 'dash':{
        const d=S(t*20)*.06;
        B.chest.rotation.x=-.35+d;
        B.pelvis.rotation.x=-.15;
        B.shoulderL.rotation.x=.8;B.shoulderL.rotation.y=.3;B.elbowL.rotation.x=-.3;
        B.shoulderR.rotation.x=.8;B.shoulderR.rotation.y=-.3;B.elbowR.rotation.x=-.3;
        B.hipL.rotation.x=-.3+d;B.kneeL.rotation.x=-.6;
        B.hipR.rotation.x=-.2-d;B.kneeR.rotation.x=-.5;
        B.neck.rotation.x=-.2;
        break;
    }
    case 'block':{
        B.shoulderL.rotation.x=-.6;B.shoulderL.rotation.y=.2;B.elbowL.rotation.x=-1.8;
        B.shoulderR.rotation.x=-.6;B.shoulderR.rotation.y=-.2;B.elbowR.rotation.x=-1.8;
        B.chest.rotation.x=.05;B.pelvis.rotation.x=.05;
        B.hipL.rotation.x=.15;B.kneeL.rotation.x=-.35;
        B.hipR.rotation.x=.15;B.kneeR.rotation.x=-.35;
        B.neck.rotation.x=.05;
        break;
    }
    case 'dodge':{
        const p=S((t*18)%P);
        B.pelvis.rotation.z=1.2*p;B.pelvis.rotation.x=-.3*p;
        B.chest.rotation.z=.9*p;B.chest.rotation.x=-.2*p;
        B.neck.rotation.z=.5*p;
        B.shoulderL.rotation.x=-1.4*p;B.shoulderL.rotation.y=1.2;B.elbowL.rotation.x=-1.5;
        B.shoulderR.rotation.x=-.8*p;B.shoulderR.rotation.y=-.5;B.elbowR.rotation.x=-1.0;
        B.hipL.rotation.x=.6*p;B.kneeL.rotation.x=-.8;
        B.hipR.rotation.x=.3*p;B.kneeR.rotation.x=-.4;
        break;
    }
    case 'fly':{
        const h=S(t*2)*.05;
        B.pelvis.rotation.x=-.6+h;
        B.chest.rotation.x=-.5+h;
        B.neck.rotation.x=.3;
        B.shoulderL.rotation.x=-1.4+S(t*1.5)*.15;B.shoulderL.rotation.y=.5;B.shoulderL.rotation.z=.3;B.elbowL.rotation.x=-.4;
        B.shoulderR.rotation.x=-1.4+S(t*1.5+1)*.15;B.shoulderR.rotation.y=-.5;B.shoulderR.rotation.z=-.3;B.elbowR.rotation.x=-.4;
        B.hipL.rotation.x=.2+h;B.kneeL.rotation.x=-.15;
        B.hipR.rotation.x=.15+h;B.kneeR.rotation.x=-.1;
        break;
    }
    case 'powerup':{
        const p=S(t*8)*.4;const sh=S(t*30)*.06;
        B.pelvis.rotation.x=-.3+sh;B.pelvis.rotation.z=sh;
        B.chest.rotation.x=-.5+sh;
        B.neck.rotation.x=-.6+sh;
        B.shoulderL.rotation.x=-2.0+p;B.shoulderL.rotation.y=1.2;B.shoulderL.rotation.z=.8;B.elbowL.rotation.x=-.6;
        B.shoulderR.rotation.x=-2.0+p;B.shoulderR.rotation.y=-1.2;B.shoulderR.rotation.z=-.8;B.elbowR.rotation.x=-.6;
        B.hipL.rotation.x=.5;B.kneeL.rotation.x=-.8;B.hipR.rotation.x=.4;B.kneeR.rotation.x=-.7;
        break;
    }
    case 'transform':{
        const p=S(t*20)*.5;const sp=S(t*5)*.3;
        B.pelvis.rotation.x=-.8+p;B.pelvis.rotation.z=p*.5;
        B.chest.rotation.x=-1.0+sp;
        B.neck.rotation.x=-1.2;B.neck.rotation.z=p*.8;
        B.shoulderL.rotation.x=-2.5+p;B.shoulderL.rotation.y=1.8;B.shoulderL.rotation.z=1.2+sp;B.elbowL.rotation.x=-.3;
        B.shoulderR.rotation.x=-2.5+p;B.shoulderR.rotation.y=-1.8;B.shoulderR.rotation.z=-1.2-sp;B.elbowR.rotation.x=-.3;
        B.hipL.rotation.x=.8+sp*.3;B.kneeL.rotation.x=-1.2;B.hipR.rotation.x=.6+sp*.3;B.kneeR.rotation.x=-1.0;
        break;
    }
    case 'knockback':{
        const p=S((t*8)%P);
        B.pelvis.rotation.x=.8*p;B.pelvis.rotation.z=S(t*25)*.06;
        B.chest.rotation.x=1.0*p;
        B.neck.rotation.x=.8*p;
        B.shoulderL.rotation.x=.6*p;B.shoulderL.rotation.y=.8;B.elbowL.rotation.x=-1.0;
        B.shoulderR.rotation.x=.5*p;B.shoulderR.rotation.y=-.7;B.elbowR.rotation.x=-.9;
        B.hipL.rotation.x=-.4*p;B.kneeL.rotation.x=-.3;B.hipR.rotation.x=-.3*p;B.kneeR.rotation.x=-.3;
        break;
    }
    case 'ko':{
        const p=Math.min(1,t*.5);
        B.pelvis.rotation.x=1.8*p;B.pelvis.rotation.z=.4*p;
        B.chest.rotation.x=1.5*p;
        B.neck.rotation.x=1.0*p;B.neck.rotation.z=.5*p;
        B.shoulderL.rotation.x=1.2*p;B.shoulderL.rotation.y=1.0;B.elbowL.rotation.x=-.8;
        B.shoulderR.rotation.x=.8*p;B.shoulderR.rotation.y=-.8;B.elbowR.rotation.x=-.6;
        B.hipL.rotation.x=-1.0*p;B.kneeL.rotation.x=-1.4*p;
        B.hipR.rotation.x=-.8*p;B.kneeR.rotation.x=-1.2*p;
        break;
    }
    case 'teleport':{
        const p=S(t*25)*.08;
        B.pelvis.rotation.x=-.4+p;
        B.chest.rotation.x=-.6+p;
        B.neck.rotation.x=-.3;
        B.shoulderL.rotation.x=-1.8;B.shoulderL.rotation.y=.8;B.shoulderL.rotation.z=.6;B.elbowL.rotation.x=-.5;
        B.shoulderR.rotation.x=-1.8;B.shoulderR.rotation.y=-.8;B.shoulderR.rotation.z=-.6;B.elbowR.rotation.x=-.5;
        B.hipL.rotation.x=.6;B.kneeL.rotation.x=-1.0;B.hipR.rotation.x=.5;B.kneeR.rotation.x=-.9;
        break;
    }
    case 'counter':{
        const p=S((t*16)%P);
        B.chest.rotation.x=-.8*p;B.chest.rotation.z=1.0*p;B.chest.rotation.y=.7*p;
        B.shoulderR.rotation.x=-2.5*p;B.shoulderR.rotation.y=-1.0;B.shoulderR.rotation.z=1.2*p;B.elbowR.rotation.x=-.3*(1-p);
        B.shoulderL.rotation.x=.6;B.shoulderL.rotation.y=1.5;B.elbowL.rotation.x=-2.2;
        B.neck.rotation.z=.8*p;B.neck.rotation.x=-.4*p;
        B.pelvis.rotation.y=.6*p;B.pelvis.rotation.x=-.3*p;
        B.hipL.rotation.x=.8*p;B.hipR.rotation.x=-.3;B.kneeL.rotation.x=-.9;B.kneeR.rotation.x=-.4;
        break;
    }
    case 'fightStance':{
        const sw=S(t*2.5)*.06;
        B.pelvis.rotation.x=.15+sw;B.pelvis.rotation.z=sw;
        B.chest.rotation.x=.1+sw;
        B.neck.rotation.x=-.1;
        B.shoulderL.rotation.x=-.9+S(t*2)*.12;B.shoulderL.rotation.y=.8;B.shoulderL.rotation.z=.4;B.elbowL.rotation.x=-2.0;
        B.shoulderR.rotation.x=-1.1+S(t*2.2)*.1;B.shoulderR.rotation.y=-.6;B.shoulderR.rotation.z=-.3;B.elbowR.rotation.x=-1.8;
        B.hipL.rotation.x=.4;B.kneeL.rotation.x=-.6;B.hipR.rotation.x=.3;B.kneeR.rotation.x=-.5;
        break;
    }
    default:{
        const d=S(t*3)*.08;
        B.shoulderL.rotation.x=-.3+d;B.shoulderL.rotation.y=.4;B.elbowL.rotation.x=-.7;
        B.shoulderR.rotation.x=-.3-d;B.shoulderR.rotation.y=-.4;B.elbowR.rotation.x=-.7;
        B.hipL.rotation.x=.15+S(t*2)*.05;B.kneeL.rotation.x=-.2;
        B.hipR.rotation.x=.12+S(t*2+1)*.05;B.kneeR.rotation.x=-.2;
        B.chest.rotation.x=S(t*2)*.03;
        B.neck.rotation.z=S(t*1.5)*.05;
        break;
    }
    }

}

// ======== KI BLAST ========
function createBlast(from,isP1){
    const g=new THREE.SphereGeometry(.3,8,8);
    const m=new THREE.MeshBasicMaterial({color:isP1?0x00aaff:0xff4400});
    const b=new THREE.Mesh(g,m);
    b.position.copy(from.position);b.position.y+=2;
    const tgt=isP1?p2:p1;
    const dir=new THREE.Vector3().subVectors(tgt.position,from.position).normalize();
    // Glow
    const gl=new THREE.Mesh(new THREE.SphereGeometry(.5,8,8),new THREE.MeshBasicMaterial({color:isP1?0x44ccff:0xff8844,transparent:true,opacity:.4}));
    b.add(gl);
    scene.add(b);
    blasts.push({mesh:b,dir:dir,isP1:isP1,life:120});
}

function updateBlasts(){
    for(let i=blasts.length-1;i>=0;i--){
        const b=blasts[i];
        b.mesh.position.add(b.dir.clone().multiplyScalar(.45));
        b.life--;
        const tgt=b.isP1?p2:p1;
        const hitR=b.size?1.5+b.size*.5:2.5;
        const blDmg=b.dmg||416;
        if(b.mesh.position.distanceTo(tgt.position)<hitR){
            if(b.isP1){
                let finalDmg=blDmg;
                // barrier only in P1 defense block // barreira reduz dano recebido (mas blast eh do P1)
                hp2=Math.max(0,hp2-finalDmg);document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';st2='hit';at2=0;
            } else{
                let finalDmg=blDmg;
                if(barrier1)finalDmg*=.3; // barreira ativa reduz dano
                hp1=Math.max(0,hp1-finalDmg);document.getElementById('hp1').style.width=(hp1/(stats1?stats1.hp:100)*100)+'%';st1='hit';at1=0;
            }
            sfx(blDmg>10?'bigki':'hit');scene.remove(b.mesh);blasts.splice(i,1);checkKO();continue;
        }
        if(b.life<=0){scene.remove(b.mesh);blasts.splice(i,1)}
    }
}

function updateP1(){
    const spBase=stats1?stats1.speed:1;const sp=.15*spBase,jp=.35*spBase,gr=-.015;
    let mv=false;
    // Movimento RELATIVO ao oponente (W=avançar, S=recuar, A/D=strafe)
    const dx=p2.position.x-p1.position.x,dz=p2.position.z-p1.position.z;
    const dist=Math.sqrt(dx*dx+dz*dz)||1;
    const fwdX=dx/dist,fwdZ=dz/dist;
    const rightX=-fwdZ,rightZ=fwdX;
    if(keys['w']){p1.position.x+=fwdX*sp;p1.position.z+=fwdZ*sp;mv=true}
    if(keys['s']){p1.position.x-=fwdX*sp;p1.position.z-=fwdZ*sp;mv=true}
    if(keys['a']){p1.position.x-=rightX*sp;p1.position.z-=rightZ*sp;mv=true}
    if(keys['d']){p1.position.x+=rightX*sp;p1.position.z+=rightZ*sp;mv=true}
    
    // Face P2
    const a=Math.atan2(p2.position.x-p1.position.x,p2.position.z-p1.position.z);
    if(p1.userData.procedural){p1.rotation.y=a;}
    else{p1.rotation.z=a;}
    
    // Carregar Ki
    if(keys['r']&&!gameOver){
        ki1=Math.min(stats1?stats1.kiMax:200000,ki1+1333);
        document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:200000)*100)+'%';
        st1='chargeKi';
    } else if(cd1===0&&!mouseDown){
        if(p1.position.y>GY+.5)st1='jump';
        else if(mv)st1=keys['shift']?'run':'walk';
        else st1='idle';
    }
    
    if(keys[' ']&&Math.abs(p1.position.y-GY)<.3)v1.y=jp;
    v1.y+=gr;p1.position.y+=v1.y;
    if(p1.position.y<GY){p1.position.y=GY;v1.y=0}
    if(selectedMap==='space'&&!gameOver){const _rx=p1.position.x,_rz=p1.position.z;const _rr=topArenaRadius-7;if(_rx*_rx+_rz*_rz>_rr*_rr){hp1=0;document.getElementById('hp1').style.width='0%';checkKO();}}
    if(selectedMap!=='space'){p1.position.x=Math.max(-700,Math.min(700,p1.position.x));p1.position.z=Math.max(-700,Math.min(700,p1.position.z));}
}

function updateCPU(){
    const spBase=stats2?stats2.speed:1;const sp=.06*spBase,jp=.30*spBase,gr=-.015;
    // LOCAL 2P MODE
    if(isLocalMultiplayer&&p1&&p2){
        let mv2=false;
        const dx2=p1.position.x-p2.position.x,dz2=p1.position.z-p2.position.z,d2=Math.sqrt(dx2*dx2+dz2*dz2)||1;
        const fx2=dx2/d2,fz2=dz2/d2,rx2=fz2,rz2=-fx2;
        if(keys['i']){p2.position.x+=fx2*sp;p2.position.z+=fz2*sp;mv2=true}
        if(keys['k']){p2.position.x-=fx2*sp;p2.position.z-=fz2*sp;mv2=true}
        if(keys['j']){p2.position.x-=rx2*sp;p2.position.z-=rz2*sp;mv2=true}
        if(keys['l']){p2.position.x+=rx2*sp;p2.position.z+=rz2*sp;mv2=true}
        const a2=Math.atan2(p1.position.x-p2.position.x,p1.position.z-p2.position.z);
        if(p2.userData.procedural){p2.rotation.y=a2;}else{p2.rotation.z=a2+Math.PI;}
        if(keys['o']&&Math.abs(p2.position.y-GY)<.3)v2.y=jp;
        if(keys['u']&&cd2===0&&ki2>=20){ki2-=20;document.getElementById('ki2').style.width=(ki2/(stats2?stats2.kiMax:200000)*100)+'%';st2='ki';at2=0;cd2=40;createBlast(p2,false);sfx('ki')}
        if(keys['p']&&cd2===0){const atk2=Math.random()<.5?'lightPunch':'lightKick';st2=atk2;at2=0;cd2=15;doHit(p2,p1,false,atk2,false);sfx(atk2==='lightPunch'?'lpunch':'lkick');}
        if(cd2===0&&!mv2){if(p2.position.y>GY+.5)st2='jump';else if(mv2)st2='walk';else st2='idle';}
        v2.y+=gr;p2.position.y+=v2.y;
        if(p2.position.y<GY){p2.position.y=GY;v2.y=0}
        if(selectedMap==='space'&&!gameOver){const _rx2=p2.position.x,_rz2=p2.position.z;const _rr2=topArenaRadius-7;if(_rx2*_rx2+_rz2*_rz2>_rr2*_rr2){hp2=0;document.getElementById('hp2').style.width='0%';checkKO();}}
        p2.position.x=Math.max(-700,Math.min(700,p2.position.x));
        p2.position.z=Math.max(-700,Math.min(700,p2.position.z));
        return;
    }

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

// ============ V27 SPARKING ZERO ADDITIONS ============
// Mode system
// gameMode already declared by V26

// Override startMode for story support
var _v26StartMode=startMode;
startMode=function(m){
    if(m==='online'||m==='torneio'){alert('Modo em breve!');return;}
    if(m==='story'){startStoryMode();return;}
    gameMode=m;
    isLocalMultiplayer=(m==='local');
    document.getElementById('mainMenu').style.display='none';
    document.getElementById('menu').style.display='block';
}

// Team system variables
var team1=[],team2=[];
var team1Idx=0,team2Idx=0;
var team1HP=[],team2HP=[];
var ultimateReady1=false,ultimateReady2=false;
var sparkingMode1=false,sparkingMode2=false;
var sparkTimer1=0,sparkTimer2=0;

// Override sel() for team selection - alternates P1/P2
(function(){
    var _origSel=sel;
    sel=function(n,cardEl){
        // If already in team1, remove from team1
        if(team1.includes(n)){
            team1=team1.filter(function(x){return x!==n;});
            cardEl.classList.remove('sp1');delete cardEl.dataset.team;
            sP1=team1[0]||null;
        }
        // If already in team2, remove from team2
        else if(team2.includes(n)){
            team2=team2.filter(function(x){return x!==n;});
            cardEl.classList.remove('sp2');delete cardEl.dataset.team;
            sP2=team2[0]||null;
        }
        // New character: assign to team with fewer members (P1 first)
        else if(team1.length<=team2.length && team1.length<5){
            team1.push(n);cardEl.classList.add('sp1');cardEl.dataset.team='1';
            if(!sP1)sP1=n;
        }
        else if(team2.length<5){
            team2.push(n);cardEl.classList.add('sp2');cardEl.dataset.team='2';
            if(!sP2)sP2=n;
        }
        // Update selection info
        var info=document.getElementById('selInfo');
        if(!info){
            info=document.createElement('div');info.id='selInfo';
            info.style.cssText='color:#ffd700;text-align:center;margin:10px 0;font-size:1em;';
            var sb=document.getElementById('sb');
            if(sb)sb.parentNode.insertBefore(info,sb);
        }
        info.textContent='P1: '+team1.join(', ')+' | P2: '+team2.join(', ');
        var sb=document.getElementById('sb');
        if(sb)sb.style.display=(team1.length>=1&&team2.length>=1)?'block':'none';
    };
})();

// Override sb.onclick to handle team initialization
(function(){
    var sb=document.getElementById('sb');
    if(!sb)return;
    var _origOnclick=sb.onclick;
    sb.onclick=function(){
        // Initialize teams
        if(team1.length===0 && sP1) team1=[sP1];
        if(team2.length===0 && sP2) team2=[sP2];
        team1Idx=0;team2Idx=0;
        sP1=team1[0];sP2=team2[0];
        team1HP=team1.map(function(n){return CHAR_STATS[n]?CHAR_STATS[n].hp:100;});
        team2HP=team2.map(function(n){return CHAR_STATS[n]?CHAR_STATS[n].hp:100;});

        // Call original V26 onclick (which calls init3D, loadChar, etc.)
        if(_origOnclick) _origOnclick.call(this);

        // Add V27 HUD elements ON TOP (not replacing)
        addSparkingSkillBar();
        addTeamIndicator();
    };
})();

function addSparkingSkillBar(){
    // Add skill bar at bottom
    var existing=document.getElementById('sparkSkillBar');
    if(existing)existing.remove();
    var bar=document.createElement('div');bar.id='sparkSkillBar';
    bar.style.cssText='position:fixed;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:8px;z-index:300;pointer-events:none;';
    bar.innerHTML='<div style="color:#aaa;font-size:.7em;text-align:center;width:100%;margin-bottom:4px">[Q] Trocar Personagem | [5/F] Ultimate | [SPACE segurar] Voar</div>';
    var skills=[
        {key:'1',name:'Kamehameha',cost:50,color:'#f44'},
        {key:'2',name:'Teleporte',cost:30,color:'#4f4'},
        {key:'3',name:'Rush',cost:40,color:'#ff4'},
        {key:'4',name:'Barreira',cost:25,color:'#4ff'},
        {key:'5',name:'ULTIMATE',cost:'MAX Ki',color:'#ffd700'}
    ];
    var row=document.createElement('div');row.style.cssText='display:flex;gap:8px;justify-content:center;width:100%';
    skills.forEach(function(s){
        var d=document.createElement('div');
        d.style.cssText='background:rgba(0,0,0,.7);border:2px solid '+s.color+';border-radius:6px;padding:6px 12px;text-align:center;min-width:70px;';
        d.innerHTML='<div style="color:'+s.color+';font-weight:bold;font-size:1.1em">'+s.key+'</div><div style="color:#fff;font-size:.75em;font-weight:bold">'+s.name+'</div><div style="color:#aaa;font-size:.6em">'+s.cost+'</div>';
        row.appendChild(d);
    });
    bar.appendChild(row);
    document.body.appendChild(bar);
}

function addTeamIndicator(){
    var existing=document.getElementById('teamInd');
    if(existing)existing.remove();
    if(team1.length<=1&&team2.length<=1)return;
    var ind=document.createElement('div');ind.id='teamInd';
    ind.style.cssText='position:fixed;top:80px;left:10px;z-index:300;pointer-events:none;';
    team1.forEach(function(name,i){
        var d=document.createElement('div');
        d.style.cssText='color:'+(i===team1Idx?'#fff':'#666')+';font-size:.7em;margin:2px 0;'+(i===team1Idx?'text-shadow:0 0 5px #f00':'');
        d.textContent=(i===team1Idx?'> ':'')+name;
        ind.appendChild(d);
    });
    document.body.appendChild(ind);
}

// Switch character (Q key)
function switchChar(teamNum){
    if(teamNum===1 && team1.length>1){
        // Save current HP
        team1HP[team1Idx]=hp1;
        // Find next alive member
        var startIdx=team1Idx;
        do{
            team1Idx=(team1Idx+1)%team1.length;
        }while(team1HP[team1Idx]<=0 && team1Idx!==startIdx);
        if(team1HP[team1Idx]<=0)return; // all dead
        sP1=team1[team1Idx];
        hp1=team1HP[team1Idx];
        stats1=CHAR_STATS[sP1];
        document.getElementById('n1').textContent=sP1;
        // Reload character model
        if(p1&&scene){scene.remove(p1);p1=null;}
        loadChar(sP1,-8,GY,0,true);
        sfx('teleport');
        addTeamIndicator();
    }
}

// Ultimate ability (5/F key)
function useUltimate(){
    var kiMax=stats1?stats1.kiMax:100;
    if(ki1>=kiMax){
        ki1=0;
        // Big damage to all enemies
        hp2-=2080*(stats1?stats1.dmgMul:1);
        if(hp2<0)hp2=0;
        document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';
        // Sparking mode
        sparkingMode1=true;sparkTimer1=300;
        sfx('ultimate');playVoiceClip('ultimate');
        // CINEMATIC ULTIMATE
        var uBars=document.getElementById('kameCineBars');
        if(!uBars){uBars=document.createElement('div');uBars.id='kameCineBars';uBars.innerHTML='<div id="kcBarTop" style="position:fixed;top:0;left:0;width:100%;height:0;background:#000;z-index:95;transition:height 0.3s"></div><div id="kcBarBot" style="position:fixed;bottom:0;left:0;width:100%;height:0;background:#000;z-index:95;transition:height 0.3s"></div>';document.body.appendChild(uBars);}
        document.getElementById('kcBarTop').style.height='70px';document.getElementById('kcBarBot').style.height='70px';
        var uFlash=document.createElement('div');uFlash.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(255,200,0,0.3);z-index:96;pointer-events:none;transition:opacity 0.6s';
        document.body.appendChild(uFlash);setTimeout(function(){uFlash.style.opacity='0';},150);setTimeout(function(){uFlash.remove();},700);
        if(camera){var uFov=camera.fov;camera.fov=30;camera.updateProjectionMatrix();setTimeout(function(){camera.fov=uFov;camera.updateProjectionMatrix();},2000);}
        setTimeout(function(){document.getElementById('kcBarTop').style.height='0';document.getElementById('kcBarBot').style.height='0';},2000);
        var usk=0;var uskI=setInterval(function(){usk++;document.body.style.transform='translate('+(Math.random()*8-4)+'px,'+(Math.random()*6-3)+'px)';if(usk>=25){clearInterval(uskI);document.body.style.transform='';}},35);
        // Visual effect
        if(p1){
            createBlast(p1,true);createBlast(p1,true);createBlast(p1,true);
        }
    }
}

// Flying mechanic (hold SPACE in air)
// Integrated into existing updateP1 via override
(function(){
    var _origUpdateP1=updateP1;
    updateP1=function(){
        _origUpdateP1();
        // Flying: if in air and holding space and has ki
        if(p1 && keys[' '] && p1.position.y>GY+0.5 && ki1>0 && !topNoFly){
            v1.y=Math.max(v1.y,0.02); // hover/rise slowly
            ki1-=0.3;
            if(ki1<0)ki1=0;
        }
    };
})();

// Add Q and 5/F key handlers
(function(){
    document.addEventListener('keydown',function(e){
        if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
        var k=e.key.toLowerCase();
        if(k==='q' && !gameOver){switchChar(1);}
        if((k==='5'||k==='f') && !gameOver){useUltimate();}
    });
})();

// Story Mode

// ============ MODO HISTORIA - 300 EPISODIOS, 6 CAPITULOS ============
var STORY_DATA={
chapters:[
{name:'Saga Saiyan',color:'#ff6600',episodes:[
{ep:1,title:'O Inicio da Jornada',desc:'Goku comeca seu treinamento',p1:'Goku (Base Form)',p2:'Saibaman'},{ep:2,title:'Treinamento Pesado',desc:'Treinar ate o limite',p1:'Goku (Super Saiyan)',p2:'Nappa'},{ep:3,title:'Desafio no Torneio',desc:'Lutadores poderosos aparecem',p1:'Piccolo (2)',p2:'Nappa (2)'},{ep:4,title:'A Chegada dos Saiyans',desc:'Os Saiyans invadem a Terra',p1:'Gohan (Kid)',p2:'Vegeta (Base Form)'},{ep:5,title:'Proteger a Terra',desc:'Defender contra a ameaca',p1:'Krillin (2)',p2:'Vegeta (Super Saiyan)'},
{ep:6,title:'Batalha Mortal',desc:'Luta de vida ou morte',p1:'Yamcha (Casual)',p2:'Saibaman'},{ep:7,title:'Poder Oculto',desc:'Liberar o poder escondido',p1:'Tien',p2:'Nappa'},{ep:8,title:'Furia Saiyan',desc:'A raiva desperta poder',p1:'Chiaotzu',p2:'Nappa (2)'},{ep:9,title:'Ultimo Recurso',desc:'A tecnica final',p1:'Master Roshi',p2:'Vegeta (Base Form)'},{ep:10,title:'Vitoria Dificil',desc:'Vencer contra tudo',p1:'Goku (Base Form)',p2:'Vegeta (Super Saiyan)'},
{ep:11,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.11)',p1:'Goku (Super Saiyan)',p2:'Saibaman'},{ep:12,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.12)',p1:'Piccolo (2)',p2:'Nappa'},{ep:13,title:'Desafio no Torneio - Nivel 13',desc:'Lutadores poderosos aparecem (Ep.13)',p1:'Gohan (Kid)',p2:'Nappa (2)'},{ep:14,title:'A Chegada dos Saiyans - Desafio 14',desc:'Os Saiyans invadem a Terra (Ep.14)',p1:'Krillin (2)',p2:'Vegeta (Base Form)'},{ep:15,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.15)',p1:'Yamcha (Casual)',p2:'Vegeta (Super Saiyan)'},
{ep:16,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.16)',p1:'Tien',p2:'Saibaman'},{ep:17,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.17)',p1:'Chiaotzu',p2:'Nappa'},{ep:18,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.18)',p1:'Master Roshi',p2:'Nappa (2)'},{ep:19,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.19)',p1:'Goku (Base Form)',p2:'Vegeta (Base Form)'},{ep:20,title:'Vitoria Dificil - Parte 2',desc:'Vencer contra tudo (Ep.20)',p1:'Goku (Super Saiyan)',p2:'Vegeta (Super Saiyan)'},
{ep:21,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.21)',p1:'Piccolo (2)',p2:'Saibaman'},{ep:22,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.22)',p1:'Gohan (Kid)',p2:'Nappa'},{ep:23,title:'Desafio no Torneio - Nivel 23',desc:'Lutadores poderosos aparecem (Ep.23)',p1:'Krillin (2)',p2:'Nappa (2)'},{ep:24,title:'A Chegada dos Saiyans - Desafio 24',desc:'Os Saiyans invadem a Terra (Ep.24)',p1:'Yamcha (Casual)',p2:'Vegeta (Base Form)'},{ep:25,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.25)',p1:'Tien',p2:'Vegeta (Super Saiyan)'},
{ep:26,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.26)',p1:'Chiaotzu',p2:'Saibaman'},{ep:27,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.27)',p1:'Master Roshi',p2:'Nappa'},{ep:28,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.28)',p1:'Goku (Base Form)',p2:'Nappa (2)'},{ep:29,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.29)',p1:'Goku (Super Saiyan)',p2:'Vegeta (Base Form)'},{ep:30,title:'Vitoria Dificil - Parte 3',desc:'Vencer contra tudo (Ep.30)',p1:'Piccolo (2)',p2:'Vegeta (Super Saiyan)'},
{ep:31,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.31)',p1:'Gohan (Kid)',p2:'Saibaman'},{ep:32,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.32)',p1:'Krillin (2)',p2:'Nappa'},{ep:33,title:'Desafio no Torneio - Nivel 33',desc:'Lutadores poderosos aparecem (Ep.33)',p1:'Yamcha (Casual)',p2:'Nappa (2)'},{ep:34,title:'A Chegada dos Saiyans - Desafio 34',desc:'Os Saiyans invadem a Terra (Ep.34)',p1:'Tien',p2:'Vegeta (Base Form)'},{ep:35,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.35)',p1:'Chiaotzu',p2:'Vegeta (Super Saiyan)'},
{ep:36,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.36)',p1:'Master Roshi',p2:'Saibaman'},{ep:37,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.37)',p1:'Goku (Base Form)',p2:'Nappa'},{ep:38,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.38)',p1:'Goku (Super Saiyan)',p2:'Nappa (2)'},{ep:39,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.39)',p1:'Piccolo (2)',p2:'Vegeta (Base Form)'},{ep:40,title:'Vitoria Dificil - Parte 4',desc:'Vencer contra tudo (Ep.40)',p1:'Gohan (Kid)',p2:'Vegeta (Super Saiyan)'},
{ep:41,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.41)',p1:'Krillin (2)',p2:'Saibaman'},{ep:42,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.42)',p1:'Yamcha (Casual)',p2:'Nappa'},{ep:43,title:'Desafio no Torneio - Nivel 43',desc:'Lutadores poderosos aparecem (Ep.43)',p1:'Tien',p2:'Nappa (2)'},{ep:44,title:'A Chegada dos Saiyans - Desafio 44',desc:'Os Saiyans invadem a Terra (Ep.44)',p1:'Chiaotzu',p2:'Vegeta (Base Form)'},{ep:45,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.45)',p1:'Master Roshi',p2:'Vegeta (Super Saiyan)'},
{ep:46,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.46)',p1:'Goku (Base Form)',p2:'Saibaman'},{ep:47,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.47)',p1:'Goku (Super Saiyan)',p2:'Nappa'},{ep:48,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.48)',p1:'Piccolo (2)',p2:'Nappa (2)'},{ep:49,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.49)',p1:'Gohan (Kid)',p2:'Vegeta (Base Form)'},{ep:50,title:'Vitoria Dificil - Parte 5',desc:'Vencer contra tudo (Ep.50)',p1:'Krillin (2)',p2:'Vegeta (Super Saiyan)'},
{ep:51,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.51)',p1:'Yamcha (Casual)',p2:'Saibaman'},{ep:52,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.52)',p1:'Tien',p2:'Nappa'},{ep:53,title:'Desafio no Torneio - Nivel 53',desc:'Lutadores poderosos aparecem (Ep.53)',p1:'Chiaotzu',p2:'Nappa (2)'},{ep:54,title:'A Chegada dos Saiyans - Desafio 54',desc:'Os Saiyans invadem a Terra (Ep.54)',p1:'Master Roshi',p2:'Vegeta (Base Form)'},{ep:55,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.55)',p1:'Goku (Base Form)',p2:'Vegeta (Super Saiyan)'},
{ep:56,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.56)',p1:'Goku (Super Saiyan)',p2:'Saibaman'},{ep:57,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.57)',p1:'Piccolo (2)',p2:'Nappa'},{ep:58,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.58)',p1:'Gohan (Kid)',p2:'Nappa (2)'},{ep:59,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.59)',p1:'Krillin (2)',p2:'Vegeta (Base Form)'},{ep:60,title:'Vitoria Dificil - Parte 6',desc:'Vencer contra tudo (Ep.60)',p1:'Yamcha (Casual)',p2:'Vegeta (Super Saiyan)'},
{ep:61,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.61)',p1:'Tien',p2:'Saibaman'},{ep:62,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.62)',p1:'Chiaotzu',p2:'Nappa'},{ep:63,title:'Desafio no Torneio - Nivel 63',desc:'Lutadores poderosos aparecem (Ep.63)',p1:'Master Roshi',p2:'Nappa (2)'},{ep:64,title:'A Chegada dos Saiyans - Desafio 64',desc:'Os Saiyans invadem a Terra (Ep.64)',p1:'Goku (Base Form)',p2:'Vegeta (Base Form)'},{ep:65,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.65)',p1:'Goku (Super Saiyan)',p2:'Vegeta (Super Saiyan)'},
{ep:66,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.66)',p1:'Piccolo (2)',p2:'Saibaman'},{ep:67,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.67)',p1:'Gohan (Kid)',p2:'Nappa'},{ep:68,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.68)',p1:'Krillin (2)',p2:'Nappa (2)'},{ep:69,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.69)',p1:'Yamcha (Casual)',p2:'Vegeta (Base Form)'},{ep:70,title:'Vitoria Dificil - Parte 7',desc:'Vencer contra tudo (Ep.70)',p1:'Tien',p2:'Vegeta (Super Saiyan)'},
{ep:71,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.71)',p1:'Chiaotzu',p2:'Saibaman'},{ep:72,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.72)',p1:'Master Roshi',p2:'Nappa'},{ep:73,title:'Desafio no Torneio - Nivel 73',desc:'Lutadores poderosos aparecem (Ep.73)',p1:'Goku (Base Form)',p2:'Nappa (2)'},{ep:74,title:'A Chegada dos Saiyans - Desafio 74',desc:'Os Saiyans invadem a Terra (Ep.74)',p1:'Goku (Super Saiyan)',p2:'Vegeta (Base Form)'},{ep:75,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.75)',p1:'Piccolo (2)',p2:'Vegeta (Super Saiyan)'},
{ep:76,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.76)',p1:'Gohan (Kid)',p2:'Saibaman'},{ep:77,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.77)',p1:'Krillin (2)',p2:'Nappa'},{ep:78,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.78)',p1:'Yamcha (Casual)',p2:'Nappa (2)'},{ep:79,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.79)',p1:'Tien',p2:'Vegeta (Base Form)'},{ep:80,title:'Vitoria Dificil - Parte 8',desc:'Vencer contra tudo (Ep.80)',p1:'Chiaotzu',p2:'Vegeta (Super Saiyan)'},
{ep:81,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.81)',p1:'Master Roshi',p2:'Saibaman'},{ep:82,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.82)',p1:'Goku (Base Form)',p2:'Nappa'},{ep:83,title:'Desafio no Torneio - Nivel 83',desc:'Lutadores poderosos aparecem (Ep.83)',p1:'Goku (Super Saiyan)',p2:'Nappa (2)'},{ep:84,title:'A Chegada dos Saiyans - Desafio 84',desc:'Os Saiyans invadem a Terra (Ep.84)',p1:'Piccolo (2)',p2:'Vegeta (Base Form)'},{ep:85,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.85)',p1:'Gohan (Kid)',p2:'Vegeta (Super Saiyan)'},
{ep:86,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.86)',p1:'Krillin (2)',p2:'Saibaman'},{ep:87,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.87)',p1:'Yamcha (Casual)',p2:'Nappa'},{ep:88,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.88)',p1:'Tien',p2:'Nappa (2)'},{ep:89,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.89)',p1:'Chiaotzu',p2:'Vegeta (Base Form)'},{ep:90,title:'Vitoria Dificil - Parte 9',desc:'Vencer contra tudo (Ep.90)',p1:'Master Roshi',p2:'Vegeta (Super Saiyan)'},
{ep:91,title:'O Inicio da Jornada - Round 2',desc:'Goku comeca seu treinamento (Ep.91)',p1:'Goku (Base Form)',p2:'Saibaman'},{ep:92,title:'Treinamento Pesado - Rematch',desc:'Treinar ate o limite (Ep.92)',p1:'Goku (Super Saiyan)',p2:'Nappa'},{ep:93,title:'Desafio no Torneio - Nivel 93',desc:'Lutadores poderosos aparecem (Ep.93)',p1:'Piccolo (2)',p2:'Nappa (2)'},{ep:94,title:'A Chegada dos Saiyans - Desafio 94',desc:'Os Saiyans invadem a Terra (Ep.94)',p1:'Gohan (Kid)',p2:'Vegeta (Base Form)'},{ep:95,title:'Proteger a Terra - Hardcore',desc:'Defender contra a ameaca (Ep.95)',p1:'Krillin (2)',p2:'Vegeta (Super Saiyan)'},
{ep:96,title:'Batalha Mortal - Lendario',desc:'Luta de vida ou morte (Ep.96)',p1:'Yamcha (Casual)',p2:'Saibaman'},{ep:97,title:'Poder Oculto - Impossivel',desc:'Liberar o poder escondido (Ep.97)',p1:'Tien',p2:'Nappa'},{ep:98,title:'Furia Saiyan - Extremo',desc:'A raiva desperta poder (Ep.98)',p1:'Chiaotzu',p2:'Nappa (2)'},{ep:99,title:'Ultimo Recurso - Final',desc:'A tecnica final (Ep.99)',p1:'Master Roshi',p2:'Vegeta (Base Form)'},{ep:100,title:'Vitoria Dificil - Parte 10',desc:'Vencer contra tudo (Ep.100)',p1:'Goku (Base Form)',p2:'Vegeta (Super Saiyan)'}
]},
{name:'Saga Namek & Frieza',color:'#cc00ff',episodes:[
{ep:1,title:'Planeta Namek',desc:'A jornada a Namek comeca',p1:'Goku (Base Form)',p2:'Guldo'},{ep:2,title:'Forca Ginyu',desc:'Os guerreiros de elite de Frieza',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:3,title:'Poder de Frieza',desc:'O imperador do universo',p1:'Gohan (Kid)',p2:'Burter'},{ep:4,title:'Transformacao Final',desc:'A forma verdadeira de Frieza',p1:'Krillin (2)',p2:'Jeice'},{ep:5,title:'Super Saiyan Lendario',desc:'Goku desperta o lendario poder',p1:'Piccolo (2)',p2:'Captain Ginyu'},
{ep:6,title:'Raiva de Goku',desc:'A furia de um Saiyan',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:7,title:'Namek em Perigo',desc:'O planeta vai explodir',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:8,title:'Batalha Final',desc:'O confronto decisivo',p1:'Goku (Base Form)',p2:'Guldo'},{ep:9,title:'Esperanca dos Namekuseijins',desc:'Proteger Namek',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:10,title:'Fuga de Namek',desc:'Escapar antes da explosao',p1:'Gohan (Kid)',p2:'Burter'},
{ep:11,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.11)',p1:'Krillin (2)',p2:'Jeice'},{ep:12,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.12)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:13,title:'Poder de Frieza - Nivel 13',desc:'O imperador do universo (Ep.13)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:14,title:'Transformacao Final - Desafio 14',desc:'A forma verdadeira de Frieza (Ep.14)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:15,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.15)',p1:'Goku (Base Form)',p2:'Guldo'},
{ep:16,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.16)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:17,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.17)',p1:'Gohan (Kid)',p2:'Burter'},{ep:18,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.18)',p1:'Krillin (2)',p2:'Jeice'},{ep:19,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.19)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:20,title:'Fuga de Namek - Parte 2',desc:'Escapar antes da explosao (Ep.20)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},
{ep:21,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.21)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:22,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.22)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:23,title:'Poder de Frieza - Nivel 23',desc:'O imperador do universo (Ep.23)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:24,title:'Transformacao Final - Desafio 24',desc:'A forma verdadeira de Frieza (Ep.24)',p1:'Gohan (Kid)',p2:'Burter'},{ep:25,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.25)',p1:'Krillin (2)',p2:'Jeice'},
{ep:26,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.26)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:27,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.27)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:28,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.28)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:29,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.29)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:30,title:'Fuga de Namek - Parte 3',desc:'Escapar antes da explosao (Ep.30)',p1:'Goku (Super Saiyan)',p2:'Recoome'},
{ep:31,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.31)',p1:'Gohan (Kid)',p2:'Burter'},{ep:32,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.32)',p1:'Krillin (2)',p2:'Jeice'},{ep:33,title:'Poder de Frieza - Nivel 33',desc:'O imperador do universo (Ep.33)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:34,title:'Transformacao Final - Desafio 34',desc:'A forma verdadeira de Frieza (Ep.34)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:35,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.35)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},
{ep:36,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.36)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:37,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.37)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:38,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.38)',p1:'Gohan (Kid)',p2:'Burter'},{ep:39,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.39)',p1:'Krillin (2)',p2:'Jeice'},{ep:40,title:'Fuga de Namek - Parte 4',desc:'Escapar antes da explosao (Ep.40)',p1:'Piccolo (2)',p2:'Captain Ginyu'},
{ep:41,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.41)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:42,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.42)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:43,title:'Poder de Frieza - Nivel 43',desc:'O imperador do universo (Ep.43)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:44,title:'Transformacao Final - Desafio 44',desc:'A forma verdadeira de Frieza (Ep.44)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:45,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.45)',p1:'Gohan (Kid)',p2:'Burter'},
{ep:46,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.46)',p1:'Krillin (2)',p2:'Jeice'},{ep:47,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.47)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:48,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.48)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:49,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.49)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:50,title:'Fuga de Namek - Parte 5',desc:'Escapar antes da explosao (Ep.50)',p1:'Goku (Base Form)',p2:'Guldo'},
{ep:51,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.51)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:52,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.52)',p1:'Gohan (Kid)',p2:'Burter'},{ep:53,title:'Poder de Frieza - Nivel 53',desc:'O imperador do universo (Ep.53)',p1:'Krillin (2)',p2:'Jeice'},{ep:54,title:'Transformacao Final - Desafio 54',desc:'A forma verdadeira de Frieza (Ep.54)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:55,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.55)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},
{ep:56,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.56)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:57,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.57)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:58,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.58)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:59,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.59)',p1:'Gohan (Kid)',p2:'Burter'},{ep:60,title:'Fuga de Namek - Parte 6',desc:'Escapar antes da explosao (Ep.60)',p1:'Krillin (2)',p2:'Jeice'},
{ep:61,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.61)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:62,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.62)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:63,title:'Poder de Frieza - Nivel 63',desc:'O imperador do universo (Ep.63)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:64,title:'Transformacao Final - Desafio 64',desc:'A forma verdadeira de Frieza (Ep.64)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:65,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.65)',p1:'Goku (Super Saiyan)',p2:'Recoome'},
{ep:66,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.66)',p1:'Gohan (Kid)',p2:'Burter'},{ep:67,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.67)',p1:'Krillin (2)',p2:'Jeice'},{ep:68,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.68)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:69,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.69)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:70,title:'Fuga de Namek - Parte 7',desc:'Escapar antes da explosao (Ep.70)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},
{ep:71,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.71)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:72,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.72)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:73,title:'Poder de Frieza - Nivel 73',desc:'O imperador do universo (Ep.73)',p1:'Gohan (Kid)',p2:'Burter'},{ep:74,title:'Transformacao Final - Desafio 74',desc:'A forma verdadeira de Frieza (Ep.74)',p1:'Krillin (2)',p2:'Jeice'},{ep:75,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.75)',p1:'Piccolo (2)',p2:'Captain Ginyu'},
{ep:76,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.76)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:77,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.77)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:78,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.78)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:79,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.79)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:80,title:'Fuga de Namek - Parte 8',desc:'Escapar antes da explosao (Ep.80)',p1:'Gohan (Kid)',p2:'Burter'},
{ep:81,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.81)',p1:'Krillin (2)',p2:'Jeice'},{ep:82,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.82)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:83,title:'Poder de Frieza - Nivel 83',desc:'O imperador do universo (Ep.83)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:84,title:'Transformacao Final - Desafio 84',desc:'A forma verdadeira de Frieza (Ep.84)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:85,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.85)',p1:'Goku (Base Form)',p2:'Guldo'},
{ep:86,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.86)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:87,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.87)',p1:'Gohan (Kid)',p2:'Burter'},{ep:88,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.88)',p1:'Krillin (2)',p2:'Jeice'},{ep:89,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.89)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:90,title:'Fuga de Namek - Parte 9',desc:'Escapar antes da explosao (Ep.90)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},
{ep:91,title:'Planeta Namek - Round 2',desc:'A jornada a Namek comeca (Ep.91)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:92,title:'Forca Ginyu - Rematch',desc:'Os guerreiros de elite de Frieza (Ep.92)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:93,title:'Poder de Frieza - Nivel 93',desc:'O imperador do universo (Ep.93)',p1:'Goku (Super Saiyan)',p2:'Recoome'},{ep:94,title:'Transformacao Final - Desafio 94',desc:'A forma verdadeira de Frieza (Ep.94)',p1:'Gohan (Kid)',p2:'Burter'},{ep:95,title:'Super Saiyan Lendario - Hardcore',desc:'Goku desperta o lendario poder (Ep.95)',p1:'Krillin (2)',p2:'Jeice'},
{ep:96,title:'Raiva de Goku - Lendario',desc:'A furia de um Saiyan (Ep.96)',p1:'Piccolo (2)',p2:'Captain Ginyu'},{ep:97,title:'Namek em Perigo - Impossivel',desc:'O planeta vai explodir (Ep.97)',p1:'Piccolo (Cape) (2)',p2:'Frieza (First Form)'},{ep:98,title:'Batalha Final - Extremo',desc:'O confronto decisivo (Ep.98)',p1:'Vegeta (Base Form)',p2:'Frieza (Final Form)'},{ep:99,title:'Esperanca dos Namekuseijins - Final',desc:'Proteger Namek (Ep.99)',p1:'Goku (Base Form)',p2:'Guldo'},{ep:100,title:'Fuga de Namek - Parte 10',desc:'Escapar antes da explosao (Ep.100)',p1:'Goku (Super Saiyan)',p2:'Recoome'}
]},
{name:'Saga Android & Cell',color:'#00cc44',episodes:[
{ep:1,title:'Aviso do Futuro',desc:'Trunks chega do futuro',p1:'Goku (Super Saiyan)',p2:'Android 17'},{ep:2,title:'Os Androides Despertam',desc:'A ameaca artificial surge',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 18'},{ep:3,title:'Cell Aparece',desc:'O ser perfeito nasceu',p1:'Vegeta (Super Saiyan)',p2:'Cell (Imperfect)'},{ep:4,title:'Cell Games',desc:'O torneio do terror',p1:'Trunks (Super Saiyan)',p2:'Cell (Perfect)'},{ep:5,title:'Gohan Enfurecido',desc:'O poder de SSJ2',p1:'Piccolo (2)',p2:'Android 21'},
{ep:6,title:'Kamehameha Pai e Filho',desc:'A tecnica mais poderosa',p1:'Krillin (2)',p2:'Android 21 (Lab Coat)'},{ep:7,title:'Sacrificio Heroico',desc:'Proteger quem importa',p1:'Tien',p2:'Android 17'},{ep:8,title:'O Poder dos Androides',desc:'Maquinas de guerra',p1:'Android 16',p2:'Android 18'},{ep:9,title:'Forma Perfeita',desc:'Cell atinge a perfeicao',p1:'Android 18',p2:'Cell (Imperfect)'},{ep:10,title:'O Torneio de Cell',desc:'O desafio maximo',p1:'Goku (Super Saiyan)',p2:'Cell (Perfect)'},
{ep:11,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.11)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 21'},{ep:12,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.12)',p1:'Vegeta (Super Saiyan)',p2:'Android 21 (Lab Coat)'},{ep:13,title:'Cell Aparece - Nivel 13',desc:'O ser perfeito nasceu (Ep.13)',p1:'Trunks (Super Saiyan)',p2:'Android 17'},{ep:14,title:'Cell Games - Desafio 14',desc:'O torneio do terror (Ep.14)',p1:'Piccolo (2)',p2:'Android 18'},{ep:15,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.15)',p1:'Krillin (2)',p2:'Cell (Imperfect)'},
{ep:16,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.16)',p1:'Tien',p2:'Cell (Perfect)'},{ep:17,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.17)',p1:'Android 16',p2:'Android 21'},{ep:18,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.18)',p1:'Android 18',p2:'Android 21 (Lab Coat)'},{ep:19,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.19)',p1:'Goku (Super Saiyan)',p2:'Android 17'},{ep:20,title:'O Torneio de Cell - Parte 2',desc:'O desafio maximo (Ep.20)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 18'},
{ep:21,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.21)',p1:'Vegeta (Super Saiyan)',p2:'Cell (Imperfect)'},{ep:22,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.22)',p1:'Trunks (Super Saiyan)',p2:'Cell (Perfect)'},{ep:23,title:'Cell Aparece - Nivel 23',desc:'O ser perfeito nasceu (Ep.23)',p1:'Piccolo (2)',p2:'Android 21'},{ep:24,title:'Cell Games - Desafio 24',desc:'O torneio do terror (Ep.24)',p1:'Krillin (2)',p2:'Android 21 (Lab Coat)'},{ep:25,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.25)',p1:'Tien',p2:'Android 17'},
{ep:26,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.26)',p1:'Android 16',p2:'Android 18'},{ep:27,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.27)',p1:'Android 18',p2:'Cell (Imperfect)'},{ep:28,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.28)',p1:'Goku (Super Saiyan)',p2:'Cell (Perfect)'},{ep:29,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.29)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 21'},{ep:30,title:'O Torneio de Cell - Parte 3',desc:'O desafio maximo (Ep.30)',p1:'Vegeta (Super Saiyan)',p2:'Android 21 (Lab Coat)'},
{ep:31,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.31)',p1:'Trunks (Super Saiyan)',p2:'Android 17'},{ep:32,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.32)',p1:'Piccolo (2)',p2:'Android 18'},{ep:33,title:'Cell Aparece - Nivel 33',desc:'O ser perfeito nasceu (Ep.33)',p1:'Krillin (2)',p2:'Cell (Imperfect)'},{ep:34,title:'Cell Games - Desafio 34',desc:'O torneio do terror (Ep.34)',p1:'Tien',p2:'Cell (Perfect)'},{ep:35,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.35)',p1:'Android 16',p2:'Android 21'},
{ep:36,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.36)',p1:'Android 18',p2:'Android 21 (Lab Coat)'},{ep:37,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.37)',p1:'Goku (Super Saiyan)',p2:'Android 17'},{ep:38,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.38)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 18'},{ep:39,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.39)',p1:'Vegeta (Super Saiyan)',p2:'Cell (Imperfect)'},{ep:40,title:'O Torneio de Cell - Parte 4',desc:'O desafio maximo (Ep.40)',p1:'Trunks (Super Saiyan)',p2:'Cell (Perfect)'},
{ep:41,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.41)',p1:'Piccolo (2)',p2:'Android 21'},{ep:42,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.42)',p1:'Krillin (2)',p2:'Android 21 (Lab Coat)'},{ep:43,title:'Cell Aparece - Nivel 43',desc:'O ser perfeito nasceu (Ep.43)',p1:'Tien',p2:'Android 17'},{ep:44,title:'Cell Games - Desafio 44',desc:'O torneio do terror (Ep.44)',p1:'Android 16',p2:'Android 18'},{ep:45,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.45)',p1:'Android 18',p2:'Cell (Imperfect)'},
{ep:46,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.46)',p1:'Goku (Super Saiyan)',p2:'Cell (Perfect)'},{ep:47,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.47)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 21'},{ep:48,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.48)',p1:'Vegeta (Super Saiyan)',p2:'Android 21 (Lab Coat)'},{ep:49,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.49)',p1:'Trunks (Super Saiyan)',p2:'Android 17'},{ep:50,title:'O Torneio de Cell - Parte 5',desc:'O desafio maximo (Ep.50)',p1:'Piccolo (2)',p2:'Android 18'},
{ep:51,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.51)',p1:'Krillin (2)',p2:'Cell (Imperfect)'},{ep:52,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.52)',p1:'Tien',p2:'Cell (Perfect)'},{ep:53,title:'Cell Aparece - Nivel 53',desc:'O ser perfeito nasceu (Ep.53)',p1:'Android 16',p2:'Android 21'},{ep:54,title:'Cell Games - Desafio 54',desc:'O torneio do terror (Ep.54)',p1:'Android 18',p2:'Android 21 (Lab Coat)'},{ep:55,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.55)',p1:'Goku (Super Saiyan)',p2:'Android 17'},
{ep:56,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.56)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 18'},{ep:57,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.57)',p1:'Vegeta (Super Saiyan)',p2:'Cell (Imperfect)'},{ep:58,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.58)',p1:'Trunks (Super Saiyan)',p2:'Cell (Perfect)'},{ep:59,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.59)',p1:'Piccolo (2)',p2:'Android 21'},{ep:60,title:'O Torneio de Cell - Parte 6',desc:'O desafio maximo (Ep.60)',p1:'Krillin (2)',p2:'Android 21 (Lab Coat)'},
{ep:61,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.61)',p1:'Tien',p2:'Android 17'},{ep:62,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.62)',p1:'Android 16',p2:'Android 18'},{ep:63,title:'Cell Aparece - Nivel 63',desc:'O ser perfeito nasceu (Ep.63)',p1:'Android 18',p2:'Cell (Imperfect)'},{ep:64,title:'Cell Games - Desafio 64',desc:'O torneio do terror (Ep.64)',p1:'Goku (Super Saiyan)',p2:'Cell (Perfect)'},{ep:65,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.65)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 21'},
{ep:66,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.66)',p1:'Vegeta (Super Saiyan)',p2:'Android 21 (Lab Coat)'},{ep:67,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.67)',p1:'Trunks (Super Saiyan)',p2:'Android 17'},{ep:68,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.68)',p1:'Piccolo (2)',p2:'Android 18'},{ep:69,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.69)',p1:'Krillin (2)',p2:'Cell (Imperfect)'},{ep:70,title:'O Torneio de Cell - Parte 7',desc:'O desafio maximo (Ep.70)',p1:'Tien',p2:'Cell (Perfect)'},
{ep:71,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.71)',p1:'Android 16',p2:'Android 21'},{ep:72,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.72)',p1:'Android 18',p2:'Android 21 (Lab Coat)'},{ep:73,title:'Cell Aparece - Nivel 73',desc:'O ser perfeito nasceu (Ep.73)',p1:'Goku (Super Saiyan)',p2:'Android 17'},{ep:74,title:'Cell Games - Desafio 74',desc:'O torneio do terror (Ep.74)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 18'},{ep:75,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.75)',p1:'Vegeta (Super Saiyan)',p2:'Cell (Imperfect)'},
{ep:76,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.76)',p1:'Trunks (Super Saiyan)',p2:'Cell (Perfect)'},{ep:77,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.77)',p1:'Piccolo (2)',p2:'Android 21'},{ep:78,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.78)',p1:'Krillin (2)',p2:'Android 21 (Lab Coat)'},{ep:79,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.79)',p1:'Tien',p2:'Android 17'},{ep:80,title:'O Torneio de Cell - Parte 8',desc:'O desafio maximo (Ep.80)',p1:'Android 16',p2:'Android 18'},
{ep:81,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.81)',p1:'Android 18',p2:'Cell (Imperfect)'},{ep:82,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.82)',p1:'Goku (Super Saiyan)',p2:'Cell (Perfect)'},{ep:83,title:'Cell Aparece - Nivel 83',desc:'O ser perfeito nasceu (Ep.83)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 21'},{ep:84,title:'Cell Games - Desafio 84',desc:'O torneio do terror (Ep.84)',p1:'Vegeta (Super Saiyan)',p2:'Android 21 (Lab Coat)'},{ep:85,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.85)',p1:'Trunks (Super Saiyan)',p2:'Android 17'},
{ep:86,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.86)',p1:'Piccolo (2)',p2:'Android 18'},{ep:87,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.87)',p1:'Krillin (2)',p2:'Cell (Imperfect)'},{ep:88,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.88)',p1:'Tien',p2:'Cell (Perfect)'},{ep:89,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.89)',p1:'Android 16',p2:'Android 21'},{ep:90,title:'O Torneio de Cell - Parte 9',desc:'O desafio maximo (Ep.90)',p1:'Android 18',p2:'Android 21 (Lab Coat)'},
{ep:91,title:'Aviso do Futuro - Round 2',desc:'Trunks chega do futuro (Ep.91)',p1:'Goku (Super Saiyan)',p2:'Android 17'},{ep:92,title:'Os Androides Despertam - Rematch',desc:'A ameaca artificial surge (Ep.92)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Android 18'},{ep:93,title:'Cell Aparece - Nivel 93',desc:'O ser perfeito nasceu (Ep.93)',p1:'Vegeta (Super Saiyan)',p2:'Cell (Imperfect)'},{ep:94,title:'Cell Games - Desafio 94',desc:'O torneio do terror (Ep.94)',p1:'Trunks (Super Saiyan)',p2:'Cell (Perfect)'},{ep:95,title:'Gohan Enfurecido - Hardcore',desc:'O poder de SSJ2 (Ep.95)',p1:'Piccolo (2)',p2:'Android 21'},
{ep:96,title:'Kamehameha Pai e Filho - Lendario',desc:'A tecnica mais poderosa (Ep.96)',p1:'Krillin (2)',p2:'Android 21 (Lab Coat)'},{ep:97,title:'Sacrificio Heroico - Impossivel',desc:'Proteger quem importa (Ep.97)',p1:'Tien',p2:'Android 17'},{ep:98,title:'O Poder dos Androides - Extremo',desc:'Maquinas de guerra (Ep.98)',p1:'Android 16',p2:'Android 18'},{ep:99,title:'Forma Perfeita - Final',desc:'Cell atinge a perfeicao (Ep.99)',p1:'Android 18',p2:'Cell (Imperfect)'},{ep:100,title:'O Torneio de Cell - Parte 10',desc:'O desafio maximo (Ep.100)',p1:'Goku (Super Saiyan)',p2:'Cell (Perfect)'}
]},
{name:'Saga Majin Buu',color:'#ff44aa',episodes:[
{ep:1,title:'O Grande Saiyaman',desc:'Gohan vira super heroi',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:2,title:'Torneio Mundial',desc:'O torneio de artes marciais',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:3,title:'Majin Vegeta',desc:'O orgulho de um principe',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:4,title:'Buu Desperta',desc:'O monstro cor-de-rosa',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:5,title:'Fusao!',desc:'Goten e Trunks se fundem',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},
{ep:6,title:'Gohan Mistico',desc:'O poder definitivo de Gohan',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:7,title:'Vegito Aparece',desc:'A fusao dos Potaras',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:8,title:'Kid Buu',desc:'A forma mais perigosa',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:9,title:'Genki Dama',desc:'A energia de toda a Terra',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:10,title:'Hercule Salva o Dia',desc:'O verdadeiro heroi',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},
{ep:11,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.11)',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:12,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.12)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:13,title:'Majin Vegeta - Nivel 13',desc:'O orgulho de um principe (Ep.13)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:14,title:'Buu Desperta - Desafio 14',desc:'O monstro cor-de-rosa (Ep.14)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},{ep:15,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.15)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},
{ep:16,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.16)',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:17,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.17)',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:18,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.18)',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:19,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.19)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:20,title:'Hercule Salva o Dia - Parte 2',desc:'O verdadeiro heroi (Ep.20)',p1:'Vegeta (Majin)',p2:'Kid Buu'},
{ep:21,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.21)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:22,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.22)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:23,title:'Majin Vegeta - Nivel 23',desc:'O orgulho de um principe (Ep.23)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},{ep:24,title:'Buu Desperta - Desafio 24',desc:'O monstro cor-de-rosa (Ep.24)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:25,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.25)',p1:'Great Saiyaman',p2:'Majin Buu'},
{ep:26,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.26)',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:27,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.27)',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:28,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.28)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:29,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.29)',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:30,title:'Hercule Salva o Dia - Parte 3',desc:'O verdadeiro heroi (Ep.30)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},
{ep:31,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.31)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:32,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.32)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},{ep:33,title:'Majin Vegeta - Nivel 33',desc:'O orgulho de um principe (Ep.33)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:34,title:'Buu Desperta - Desafio 34',desc:'O monstro cor-de-rosa (Ep.34)',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:35,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.35)',p1:'Videl (Short Hair)',p2:'Kid Buu'},
{ep:36,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.36)',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:37,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.37)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:38,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.38)',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:39,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.39)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:40,title:'Hercule Salva o Dia - Parte 4',desc:'O verdadeiro heroi (Ep.40)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},
{ep:41,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.41)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},{ep:42,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.42)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:43,title:'Majin Vegeta - Nivel 43',desc:'O orgulho de um principe (Ep.43)',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:44,title:'Buu Desperta - Desafio 44',desc:'O monstro cor-de-rosa (Ep.44)',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:45,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.45)',p1:'Hercule',p2:'Vegeta (Majin)'},
{ep:46,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.46)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:47,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.47)',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:48,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.48)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:49,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.49)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:50,title:'Hercule Salva o Dia - Parte 5',desc:'O verdadeiro heroi (Ep.50)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},
{ep:51,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.51)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:52,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.52)',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:53,title:'Majin Vegeta - Nivel 53',desc:'O orgulho de um principe (Ep.53)',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:54,title:'Buu Desperta - Desafio 54',desc:'O monstro cor-de-rosa (Ep.54)',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:55,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.55)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},
{ep:56,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.56)',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:57,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.57)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:58,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.58)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:59,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.59)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},{ep:60,title:'Hercule Salva o Dia - Parte 6',desc:'O verdadeiro heroi (Ep.60)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},
{ep:61,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.61)',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:62,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.62)',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:63,title:'Majin Vegeta - Nivel 63',desc:'O orgulho de um principe (Ep.63)',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:64,title:'Buu Desperta - Desafio 64',desc:'O monstro cor-de-rosa (Ep.64)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:65,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.65)',p1:'Vegeta (Majin)',p2:'Kid Buu'},
{ep:66,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.66)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:67,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.67)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:68,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.68)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},{ep:69,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.69)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:70,title:'Hercule Salva o Dia - Parte 7',desc:'O verdadeiro heroi (Ep.70)',p1:'Great Saiyaman',p2:'Majin Buu'},
{ep:71,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.71)',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:72,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.72)',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:73,title:'Majin Vegeta - Nivel 73',desc:'O orgulho de um principe (Ep.73)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:74,title:'Buu Desperta - Desafio 74',desc:'O monstro cor-de-rosa (Ep.74)',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:75,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.75)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},
{ep:76,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.76)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:77,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.77)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},{ep:78,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.78)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:79,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.79)',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:80,title:'Hercule Salva o Dia - Parte 8',desc:'O verdadeiro heroi (Ep.80)',p1:'Videl (Short Hair)',p2:'Kid Buu'},
{ep:81,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.81)',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:82,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.82)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:83,title:'Majin Vegeta - Nivel 83',desc:'O orgulho de um principe (Ep.83)',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:84,title:'Buu Desperta - Desafio 84',desc:'O monstro cor-de-rosa (Ep.84)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:85,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.85)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},
{ep:86,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.86)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},{ep:87,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.87)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:88,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.88)',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:89,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.89)',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:90,title:'Hercule Salva o Dia - Parte 9',desc:'O verdadeiro heroi (Ep.90)',p1:'Hercule',p2:'Vegeta (Majin)'},
{ep:91,title:'O Grande Saiyaman - Round 2',desc:'Gohan vira super heroi (Ep.91)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'},{ep:92,title:'Torneio Mundial - Rematch',desc:'O torneio de artes marciais (Ep.92)',p1:'Vegeta (Majin)',p2:'Kid Buu'},{ep:93,title:'Majin Vegeta - Nivel 93',desc:'O orgulho de um principe (Ep.93)',p1:'Gohan (Adult)',p2:'Vegeta (Majin)'},{ep:94,title:'Buu Desperta - Desafio 94',desc:'O monstro cor-de-rosa (Ep.94)',p1:'Gohan (Adult) (2)',p2:'Majin Buu'},{ep:95,title:'Fusao! - Hardcore',desc:'Goten e Trunks se fundem (Ep.95)',p1:'Gotenks (Super Saiyan 3)',p2:'Kid Buu'},
{ep:96,title:'Gohan Mistico - Lendario',desc:'O poder definitivo de Gohan (Ep.96)',p1:'Vegito (Base Form)',p2:'Vegeta (Majin)'},{ep:97,title:'Vegito Aparece - Impossivel',desc:'A fusao dos Potaras (Ep.97)',p1:'Great Saiyaman',p2:'Majin Buu'},{ep:98,title:'Kid Buu - Extremo',desc:'A forma mais perigosa (Ep.98)',p1:'Videl (Short Hair)',p2:'Kid Buu'},{ep:99,title:'Genki Dama - Final',desc:'A energia de toda a Terra (Ep.99)',p1:'Hercule',p2:'Vegeta (Majin)'},{ep:100,title:'Hercule Salva o Dia - Parte 10',desc:'O verdadeiro heroi (Ep.100)',p1:'Goku (Super Saiyan 3)',p2:'Majin Buu'}
]},
{name:'Saga Battle of Gods & Resurrection F',color:'#9900ff',episodes:[
{ep:1,title:'O Deus da Destruicao',desc:'Beerus acorda faminto',p1:'Goku (Super Saiyan)',p2:'Beerus'},{ep:2,title:'Super Saiyan God',desc:'O ritual do Deus',p1:'Goku (Super Saiyan Blue)',p2:'Whis'},{ep:3,title:'Treinamento com Whis',desc:'O anjo treinador',p1:'Vegeta (Super Saiyan)',p2:'Frieza (Golden Frieza)'},{ep:4,title:'Frieza Ressuscitado',desc:'O imperador volta',p1:'Vegeta (Super Saiyan Blue)',p2:'Frieza (Final Form)'},{ep:5,title:'Golden Frieza',desc:'A forma dourada',p1:'Gohan (Adult)',p2:'Beerus'},
{ep:6,title:'Super Saiyan Blue',desc:'O poder dos deuses',p1:'Piccolo (2)',p2:'Whis'},{ep:7,title:'Furia Divina',desc:'O poder de Beerus',p1:'Krillin (2)',p2:'Frieza (Golden Frieza)'},{ep:8,title:'Vegeta vs Beerus',desc:'O orgulho do principe',p1:'Master Roshi',p2:'Frieza (Final Form)'},{ep:9,title:'Exercito de Frieza',desc:'Soldados atacam a Terra',p1:'Tien',p2:'Beerus'},{ep:10,title:'Revanche Cosmica',desc:'A batalha final contra Frieza',p1:'Goku (Super Saiyan)',p2:'Whis'},
{ep:11,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.11)',p1:'Goku (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},{ep:12,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.12)',p1:'Vegeta (Super Saiyan)',p2:'Frieza (Final Form)'},{ep:13,title:'Treinamento com Whis - Nivel 13',desc:'O anjo treinador (Ep.13)',p1:'Vegeta (Super Saiyan Blue)',p2:'Beerus'},{ep:14,title:'Frieza Ressuscitado - Desafio 14',desc:'O imperador volta (Ep.14)',p1:'Gohan (Adult)',p2:'Whis'},{ep:15,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.15)',p1:'Piccolo (2)',p2:'Frieza (Golden Frieza)'},
{ep:16,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.16)',p1:'Krillin (2)',p2:'Frieza (Final Form)'},{ep:17,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.17)',p1:'Master Roshi',p2:'Beerus'},{ep:18,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.18)',p1:'Tien',p2:'Whis'},{ep:19,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.19)',p1:'Goku (Super Saiyan)',p2:'Frieza (Golden Frieza)'},{ep:20,title:'Revanche Cosmica - Parte 2',desc:'A batalha final contra Frieza (Ep.20)',p1:'Goku (Super Saiyan Blue)',p2:'Frieza (Final Form)'},
{ep:21,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.21)',p1:'Vegeta (Super Saiyan)',p2:'Beerus'},{ep:22,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.22)',p1:'Vegeta (Super Saiyan Blue)',p2:'Whis'},{ep:23,title:'Treinamento com Whis - Nivel 23',desc:'O anjo treinador (Ep.23)',p1:'Gohan (Adult)',p2:'Frieza (Golden Frieza)'},{ep:24,title:'Frieza Ressuscitado - Desafio 24',desc:'O imperador volta (Ep.24)',p1:'Piccolo (2)',p2:'Frieza (Final Form)'},{ep:25,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.25)',p1:'Krillin (2)',p2:'Beerus'},
{ep:26,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.26)',p1:'Master Roshi',p2:'Whis'},{ep:27,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.27)',p1:'Tien',p2:'Frieza (Golden Frieza)'},{ep:28,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.28)',p1:'Goku (Super Saiyan)',p2:'Frieza (Final Form)'},{ep:29,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.29)',p1:'Goku (Super Saiyan Blue)',p2:'Beerus'},{ep:30,title:'Revanche Cosmica - Parte 3',desc:'A batalha final contra Frieza (Ep.30)',p1:'Vegeta (Super Saiyan)',p2:'Whis'},
{ep:31,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.31)',p1:'Vegeta (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},{ep:32,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.32)',p1:'Gohan (Adult)',p2:'Frieza (Final Form)'},{ep:33,title:'Treinamento com Whis - Nivel 33',desc:'O anjo treinador (Ep.33)',p1:'Piccolo (2)',p2:'Beerus'},{ep:34,title:'Frieza Ressuscitado - Desafio 34',desc:'O imperador volta (Ep.34)',p1:'Krillin (2)',p2:'Whis'},{ep:35,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.35)',p1:'Master Roshi',p2:'Frieza (Golden Frieza)'},
{ep:36,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.36)',p1:'Tien',p2:'Frieza (Final Form)'},{ep:37,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.37)',p1:'Goku (Super Saiyan)',p2:'Beerus'},{ep:38,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.38)',p1:'Goku (Super Saiyan Blue)',p2:'Whis'},{ep:39,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.39)',p1:'Vegeta (Super Saiyan)',p2:'Frieza (Golden Frieza)'},{ep:40,title:'Revanche Cosmica - Parte 4',desc:'A batalha final contra Frieza (Ep.40)',p1:'Vegeta (Super Saiyan Blue)',p2:'Frieza (Final Form)'},
{ep:41,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.41)',p1:'Gohan (Adult)',p2:'Beerus'},{ep:42,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.42)',p1:'Piccolo (2)',p2:'Whis'},{ep:43,title:'Treinamento com Whis - Nivel 43',desc:'O anjo treinador (Ep.43)',p1:'Krillin (2)',p2:'Frieza (Golden Frieza)'},{ep:44,title:'Frieza Ressuscitado - Desafio 44',desc:'O imperador volta (Ep.44)',p1:'Master Roshi',p2:'Frieza (Final Form)'},{ep:45,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.45)',p1:'Tien',p2:'Beerus'},
{ep:46,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.46)',p1:'Goku (Super Saiyan)',p2:'Whis'},{ep:47,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.47)',p1:'Goku (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},{ep:48,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.48)',p1:'Vegeta (Super Saiyan)',p2:'Frieza (Final Form)'},{ep:49,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.49)',p1:'Vegeta (Super Saiyan Blue)',p2:'Beerus'},{ep:50,title:'Revanche Cosmica - Parte 5',desc:'A batalha final contra Frieza (Ep.50)',p1:'Gohan (Adult)',p2:'Whis'},
{ep:51,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.51)',p1:'Piccolo (2)',p2:'Frieza (Golden Frieza)'},{ep:52,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.52)',p1:'Krillin (2)',p2:'Frieza (Final Form)'},{ep:53,title:'Treinamento com Whis - Nivel 53',desc:'O anjo treinador (Ep.53)',p1:'Master Roshi',p2:'Beerus'},{ep:54,title:'Frieza Ressuscitado - Desafio 54',desc:'O imperador volta (Ep.54)',p1:'Tien',p2:'Whis'},{ep:55,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.55)',p1:'Goku (Super Saiyan)',p2:'Frieza (Golden Frieza)'},
{ep:56,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.56)',p1:'Goku (Super Saiyan Blue)',p2:'Frieza (Final Form)'},{ep:57,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.57)',p1:'Vegeta (Super Saiyan)',p2:'Beerus'},{ep:58,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.58)',p1:'Vegeta (Super Saiyan Blue)',p2:'Whis'},{ep:59,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.59)',p1:'Gohan (Adult)',p2:'Frieza (Golden Frieza)'},{ep:60,title:'Revanche Cosmica - Parte 6',desc:'A batalha final contra Frieza (Ep.60)',p1:'Piccolo (2)',p2:'Frieza (Final Form)'},
{ep:61,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.61)',p1:'Krillin (2)',p2:'Beerus'},{ep:62,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.62)',p1:'Master Roshi',p2:'Whis'},{ep:63,title:'Treinamento com Whis - Nivel 63',desc:'O anjo treinador (Ep.63)',p1:'Tien',p2:'Frieza (Golden Frieza)'},{ep:64,title:'Frieza Ressuscitado - Desafio 64',desc:'O imperador volta (Ep.64)',p1:'Goku (Super Saiyan)',p2:'Frieza (Final Form)'},{ep:65,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.65)',p1:'Goku (Super Saiyan Blue)',p2:'Beerus'},
{ep:66,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.66)',p1:'Vegeta (Super Saiyan)',p2:'Whis'},{ep:67,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.67)',p1:'Vegeta (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},{ep:68,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.68)',p1:'Gohan (Adult)',p2:'Frieza (Final Form)'},{ep:69,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.69)',p1:'Piccolo (2)',p2:'Beerus'},{ep:70,title:'Revanche Cosmica - Parte 7',desc:'A batalha final contra Frieza (Ep.70)',p1:'Krillin (2)',p2:'Whis'},
{ep:71,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.71)',p1:'Master Roshi',p2:'Frieza (Golden Frieza)'},{ep:72,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.72)',p1:'Tien',p2:'Frieza (Final Form)'},{ep:73,title:'Treinamento com Whis - Nivel 73',desc:'O anjo treinador (Ep.73)',p1:'Goku (Super Saiyan)',p2:'Beerus'},{ep:74,title:'Frieza Ressuscitado - Desafio 74',desc:'O imperador volta (Ep.74)',p1:'Goku (Super Saiyan Blue)',p2:'Whis'},{ep:75,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.75)',p1:'Vegeta (Super Saiyan)',p2:'Frieza (Golden Frieza)'},
{ep:76,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.76)',p1:'Vegeta (Super Saiyan Blue)',p2:'Frieza (Final Form)'},{ep:77,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.77)',p1:'Gohan (Adult)',p2:'Beerus'},{ep:78,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.78)',p1:'Piccolo (2)',p2:'Whis'},{ep:79,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.79)',p1:'Krillin (2)',p2:'Frieza (Golden Frieza)'},{ep:80,title:'Revanche Cosmica - Parte 8',desc:'A batalha final contra Frieza (Ep.80)',p1:'Master Roshi',p2:'Frieza (Final Form)'},
{ep:81,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.81)',p1:'Tien',p2:'Beerus'},{ep:82,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.82)',p1:'Goku (Super Saiyan)',p2:'Whis'},{ep:83,title:'Treinamento com Whis - Nivel 83',desc:'O anjo treinador (Ep.83)',p1:'Goku (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},{ep:84,title:'Frieza Ressuscitado - Desafio 84',desc:'O imperador volta (Ep.84)',p1:'Vegeta (Super Saiyan)',p2:'Frieza (Final Form)'},{ep:85,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.85)',p1:'Vegeta (Super Saiyan Blue)',p2:'Beerus'},
{ep:86,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.86)',p1:'Gohan (Adult)',p2:'Whis'},{ep:87,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.87)',p1:'Piccolo (2)',p2:'Frieza (Golden Frieza)'},{ep:88,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.88)',p1:'Krillin (2)',p2:'Frieza (Final Form)'},{ep:89,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.89)',p1:'Master Roshi',p2:'Beerus'},{ep:90,title:'Revanche Cosmica - Parte 9',desc:'A batalha final contra Frieza (Ep.90)',p1:'Tien',p2:'Whis'},
{ep:91,title:'O Deus da Destruicao - Round 2',desc:'Beerus acorda faminto (Ep.91)',p1:'Goku (Super Saiyan)',p2:'Frieza (Golden Frieza)'},{ep:92,title:'Super Saiyan God - Rematch',desc:'O ritual do Deus (Ep.92)',p1:'Goku (Super Saiyan Blue)',p2:'Frieza (Final Form)'},{ep:93,title:'Treinamento com Whis - Nivel 93',desc:'O anjo treinador (Ep.93)',p1:'Vegeta (Super Saiyan)',p2:'Beerus'},{ep:94,title:'Frieza Ressuscitado - Desafio 94',desc:'O imperador volta (Ep.94)',p1:'Vegeta (Super Saiyan Blue)',p2:'Whis'},{ep:95,title:'Golden Frieza - Hardcore',desc:'A forma dourada (Ep.95)',p1:'Gohan (Adult)',p2:'Frieza (Golden Frieza)'},
{ep:96,title:'Super Saiyan Blue - Lendario',desc:'O poder dos deuses (Ep.96)',p1:'Piccolo (2)',p2:'Frieza (Final Form)'},{ep:97,title:'Furia Divina - Impossivel',desc:'O poder de Beerus (Ep.97)',p1:'Krillin (2)',p2:'Beerus'},{ep:98,title:'Vegeta vs Beerus - Extremo',desc:'O orgulho do principe (Ep.98)',p1:'Master Roshi',p2:'Whis'},{ep:99,title:'Exercito de Frieza - Final',desc:'Soldados atacam a Terra (Ep.99)',p1:'Tien',p2:'Frieza (Golden Frieza)'},{ep:100,title:'Revanche Cosmica - Parte 10',desc:'A batalha final contra Frieza (Ep.100)',p1:'Goku (Super Saiyan)',p2:'Frieza (Final Form)'}
]},
{name:'Saga Universe 6 & Goku Black',color:'#00aaff',episodes:[
{ep:1,title:'Torneio Universo 6 vs 7',desc:'Dois universos se enfrentam',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:2,title:'Hit o Assassino',desc:'O guerreiro do tempo',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:3,title:'Goku Black Aparece',desc:'Uma copia maligna de Goku',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:4,title:'Rose Negro',desc:'O poder distorcido',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:5,title:'Zamasu Imortal',desc:'O deus corrompido',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},
{ep:6,title:'Trunks do Futuro',desc:'A esperanca do futuro',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:7,title:'Fusao Vegito Blue',desc:'O poder maximo dos Potaras',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:8,title:'Luta pelo Futuro',desc:'Proteger a linha do tempo',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:9,title:'Caulifa SSJ',desc:'A Saiyan do Universo 6',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:10,title:'Kefla Fusao',desc:'O poder combinado',p1:'Trunks (Casual)',p2:'Zamasu'},
{ep:11,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.11)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:12,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.12)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:13,title:'Goku Black Aparece - Nivel 13',desc:'Uma copia maligna de Goku (Ep.13)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:14,title:'Rose Negro - Desafio 14',desc:'O poder distorcido (Ep.14)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:15,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.15)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},
{ep:16,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.16)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:17,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.17)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:18,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.18)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:19,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.19)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:20,title:'Kefla Fusao - Parte 2',desc:'O poder combinado (Ep.20)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},
{ep:21,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.21)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:22,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.22)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:23,title:'Goku Black Aparece - Nivel 23',desc:'Uma copia maligna de Goku (Ep.23)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:24,title:'Rose Negro - Desafio 24',desc:'O poder distorcido (Ep.24)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:25,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.25)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},
{ep:26,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.26)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:27,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.27)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:28,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.28)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:29,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.29)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:30,title:'Kefla Fusao - Parte 3',desc:'O poder combinado (Ep.30)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},
{ep:31,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.31)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:32,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.32)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:33,title:'Goku Black Aparece - Nivel 33',desc:'Uma copia maligna de Goku (Ep.33)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:34,title:'Rose Negro - Desafio 34',desc:'O poder distorcido (Ep.34)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:35,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.35)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},
{ep:36,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.36)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:37,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.37)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:38,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.38)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:39,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.39)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:40,title:'Kefla Fusao - Parte 4',desc:'O poder combinado (Ep.40)',p1:'Trunks (Casual)',p2:'Zamasu'},
{ep:41,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.41)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:42,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.42)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:43,title:'Goku Black Aparece - Nivel 43',desc:'Uma copia maligna de Goku (Ep.43)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:44,title:'Rose Negro - Desafio 44',desc:'O poder distorcido (Ep.44)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:45,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.45)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},
{ep:46,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.46)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:47,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.47)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:48,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.48)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:49,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.49)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:50,title:'Kefla Fusao - Parte 5',desc:'O poder combinado (Ep.50)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},
{ep:51,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.51)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:52,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.52)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:53,title:'Goku Black Aparece - Nivel 53',desc:'Uma copia maligna de Goku (Ep.53)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:54,title:'Rose Negro - Desafio 54',desc:'O poder distorcido (Ep.54)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:55,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.55)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},
{ep:56,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.56)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:57,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.57)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:58,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.58)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:59,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.59)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:60,title:'Kefla Fusao - Parte 6',desc:'O poder combinado (Ep.60)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},
{ep:61,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.61)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:62,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.62)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:63,title:'Goku Black Aparece - Nivel 63',desc:'Uma copia maligna de Goku (Ep.63)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:64,title:'Rose Negro - Desafio 64',desc:'O poder distorcido (Ep.64)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:65,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.65)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},
{ep:66,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.66)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:67,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.67)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:68,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.68)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:69,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.69)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:70,title:'Kefla Fusao - Parte 7',desc:'O poder combinado (Ep.70)',p1:'Trunks (Casual)',p2:'Zamasu'},
{ep:71,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.71)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:72,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.72)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:73,title:'Goku Black Aparece - Nivel 73',desc:'Uma copia maligna de Goku (Ep.73)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:74,title:'Rose Negro - Desafio 74',desc:'O poder distorcido (Ep.74)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:75,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.75)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},
{ep:76,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.76)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:77,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.77)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:78,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.78)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:79,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.79)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:80,title:'Kefla Fusao - Parte 8',desc:'O poder combinado (Ep.80)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},
{ep:81,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.81)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:82,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.82)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:83,title:'Goku Black Aparece - Nivel 83',desc:'Uma copia maligna de Goku (Ep.83)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:84,title:'Rose Negro - Desafio 84',desc:'O poder distorcido (Ep.84)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:85,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.85)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},
{ep:86,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.86)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:87,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.87)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:88,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.88)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:89,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.89)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},{ep:90,title:'Kefla Fusao - Parte 9',desc:'O poder combinado (Ep.90)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},
{ep:91,title:'Torneio Universo 6 vs 7 - Round 2',desc:'Dois universos se enfrentam (Ep.91)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:92,title:'Hit o Assassino - Rematch',desc:'O guerreiro do tempo (Ep.92)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:93,title:'Goku Black Aparece - Nivel 93',desc:'Uma copia maligna de Goku (Ep.93)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:94,title:'Rose Negro - Desafio 94',desc:'O poder distorcido (Ep.94)',p1:'Trunks (Casual)',p2:'Zamasu'},{ep:95,title:'Zamasu Imortal - Hardcore',desc:'O deus corrompido (Ep.95)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black'},
{ep:96,title:'Trunks do Futuro - Lendario',desc:'A esperanca do futuro (Ep.96)',p1:'Gogeta (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:97,title:'Fusao Vegito Blue - Impossivel',desc:'O poder maximo dos Potaras (Ep.97)',p1:'Goku (Super Saiyan Blue)',p2:'Hit'},{ep:98,title:'Luta pelo Futuro - Extremo',desc:'Proteger a linha do tempo (Ep.98)',p1:'Vegeta (Super Saiyan Blue)',p2:'Caulifa'},{ep:99,title:'Caulifa SSJ - Final',desc:'A Saiyan do Universo 6 (Ep.99)',p1:'Trunks (Super Saiyan)',p2:'Kefla'},{ep:100,title:'Kefla Fusao - Parte 10',desc:'O poder combinado (Ep.100)',p1:'Trunks (Casual)',p2:'Zamasu'}
]},
{name:'Saga Torneio do Poder',color:'#ff0044',episodes:[
{ep:1,title:'48 Minutos',desc:'O torneio mais importante',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:2,title:'Ultra Instinto',desc:'O poder alem dos deuses',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:3,title:'Jiren o Mais Forte',desc:'O guerreiro invencivel',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:4,title:'Vegeta Alem do Limite',desc:'Evolucao do principe',p1:'Gohan (Adult)',p2:'Kefla'},{ep:5,title:'Android 17 MVP',desc:'O heroi inesperado',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:6,title:'Eliminacao',desc:'Sobreviver ou cair',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:7,title:'Trabalho em Equipe',desc:'Os guerreiros unidos',p1:'Piccolo (2)',p2:'Hit'},{ep:8,title:'Master Roshi Brilha',desc:'O mestre mostra sua forca',p1:'Krillin (2)',p2:'Caulifa'},{ep:9,title:'Goku vs Jiren Final',desc:'O confronto do seculo',p1:'Master Roshi',p2:'Kefla'},{ep:10,title:'Desejo ao Super Shenron',desc:'O desejo que salva tudo',p1:'Tien',p2:'Beerus'},
{ep:11,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.11)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:12,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.12)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:13,title:'Jiren o Mais Forte - Nivel 13',desc:'O guerreiro invencivel (Ep.13)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:14,title:'Vegeta Alem do Limite - Desafio 14',desc:'Evolucao do principe (Ep.14)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:15,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.15)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:16,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.16)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:17,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.17)',p1:'Piccolo (2)',p2:'Hit'},{ep:18,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.18)',p1:'Krillin (2)',p2:'Caulifa'},{ep:19,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.19)',p1:'Master Roshi',p2:'Kefla'},{ep:20,title:'Desejo ao Super Shenron - Parte 2',desc:'O desejo que salva tudo (Ep.20)',p1:'Tien',p2:'Beerus'},
{ep:21,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.21)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:22,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.22)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:23,title:'Jiren o Mais Forte - Nivel 23',desc:'O guerreiro invencivel (Ep.23)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:24,title:'Vegeta Alem do Limite - Desafio 24',desc:'Evolucao do principe (Ep.24)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:25,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.25)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:26,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.26)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:27,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.27)',p1:'Piccolo (2)',p2:'Hit'},{ep:28,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.28)',p1:'Krillin (2)',p2:'Caulifa'},{ep:29,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.29)',p1:'Master Roshi',p2:'Kefla'},{ep:30,title:'Desejo ao Super Shenron - Parte 3',desc:'O desejo que salva tudo (Ep.30)',p1:'Tien',p2:'Beerus'},
{ep:31,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.31)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:32,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.32)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:33,title:'Jiren o Mais Forte - Nivel 33',desc:'O guerreiro invencivel (Ep.33)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:34,title:'Vegeta Alem do Limite - Desafio 34',desc:'Evolucao do principe (Ep.34)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:35,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.35)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:36,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.36)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:37,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.37)',p1:'Piccolo (2)',p2:'Hit'},{ep:38,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.38)',p1:'Krillin (2)',p2:'Caulifa'},{ep:39,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.39)',p1:'Master Roshi',p2:'Kefla'},{ep:40,title:'Desejo ao Super Shenron - Parte 4',desc:'O desejo que salva tudo (Ep.40)',p1:'Tien',p2:'Beerus'},
{ep:41,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.41)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:42,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.42)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:43,title:'Jiren o Mais Forte - Nivel 43',desc:'O guerreiro invencivel (Ep.43)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:44,title:'Vegeta Alem do Limite - Desafio 44',desc:'Evolucao do principe (Ep.44)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:45,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.45)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:46,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.46)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:47,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.47)',p1:'Piccolo (2)',p2:'Hit'},{ep:48,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.48)',p1:'Krillin (2)',p2:'Caulifa'},{ep:49,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.49)',p1:'Master Roshi',p2:'Kefla'},{ep:50,title:'Desejo ao Super Shenron - Parte 5',desc:'O desejo que salva tudo (Ep.50)',p1:'Tien',p2:'Beerus'},
{ep:51,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.51)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:52,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.52)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:53,title:'Jiren o Mais Forte - Nivel 53',desc:'O guerreiro invencivel (Ep.53)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:54,title:'Vegeta Alem do Limite - Desafio 54',desc:'Evolucao do principe (Ep.54)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:55,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.55)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:56,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.56)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:57,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.57)',p1:'Piccolo (2)',p2:'Hit'},{ep:58,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.58)',p1:'Krillin (2)',p2:'Caulifa'},{ep:59,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.59)',p1:'Master Roshi',p2:'Kefla'},{ep:60,title:'Desejo ao Super Shenron - Parte 6',desc:'O desejo que salva tudo (Ep.60)',p1:'Tien',p2:'Beerus'},
{ep:61,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.61)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:62,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.62)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:63,title:'Jiren o Mais Forte - Nivel 63',desc:'O guerreiro invencivel (Ep.63)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:64,title:'Vegeta Alem do Limite - Desafio 64',desc:'Evolucao do principe (Ep.64)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:65,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.65)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:66,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.66)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:67,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.67)',p1:'Piccolo (2)',p2:'Hit'},{ep:68,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.68)',p1:'Krillin (2)',p2:'Caulifa'},{ep:69,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.69)',p1:'Master Roshi',p2:'Kefla'},{ep:70,title:'Desejo ao Super Shenron - Parte 7',desc:'O desejo que salva tudo (Ep.70)',p1:'Tien',p2:'Beerus'},
{ep:71,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.71)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:72,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.72)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:73,title:'Jiren o Mais Forte - Nivel 73',desc:'O guerreiro invencivel (Ep.73)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:74,title:'Vegeta Alem do Limite - Desafio 74',desc:'Evolucao do principe (Ep.74)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:75,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.75)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:76,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.76)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:77,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.77)',p1:'Piccolo (2)',p2:'Hit'},{ep:78,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.78)',p1:'Krillin (2)',p2:'Caulifa'},{ep:79,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.79)',p1:'Master Roshi',p2:'Kefla'},{ep:80,title:'Desejo ao Super Shenron - Parte 8',desc:'O desejo que salva tudo (Ep.80)',p1:'Tien',p2:'Beerus'},
{ep:81,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.81)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:82,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.82)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:83,title:'Jiren o Mais Forte - Nivel 83',desc:'O guerreiro invencivel (Ep.83)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:84,title:'Vegeta Alem do Limite - Desafio 84',desc:'Evolucao do principe (Ep.84)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:85,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.85)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:86,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.86)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:87,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.87)',p1:'Piccolo (2)',p2:'Hit'},{ep:88,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.88)',p1:'Krillin (2)',p2:'Caulifa'},{ep:89,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.89)',p1:'Master Roshi',p2:'Kefla'},{ep:90,title:'Desejo ao Super Shenron - Parte 9',desc:'O desejo que salva tudo (Ep.90)',p1:'Tien',p2:'Beerus'},
{ep:91,title:'48 Minutos - Round 2',desc:'O torneio mais importante (Ep.91)',p1:'Goku (Super Saiyan Blue)',p2:'Jiren'},{ep:92,title:'Ultra Instinto - Rematch',desc:'O poder alem dos deuses (Ep.92)',p1:'Goku (Ultra Instinct)',p2:'Hit'},{ep:93,title:'Jiren o Mais Forte - Nivel 93',desc:'O guerreiro invencivel (Ep.93)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Caulifa'},{ep:94,title:'Vegeta Alem do Limite - Desafio 94',desc:'Evolucao do principe (Ep.94)',p1:'Gohan (Adult)',p2:'Kefla'},{ep:95,title:'Android 17 MVP - Hardcore',desc:'O heroi inesperado (Ep.95)',p1:'Android 17 (Ranger)',p2:'Beerus'},
{ep:96,title:'Eliminacao - Lendario',desc:'Sobreviver ou cair (Ep.96)',p1:'Android 18 (Casual)',p2:'Jiren'},{ep:97,title:'Trabalho em Equipe - Impossivel',desc:'Os guerreiros unidos (Ep.97)',p1:'Piccolo (2)',p2:'Hit'},{ep:98,title:'Master Roshi Brilha - Extremo',desc:'O mestre mostra sua forca (Ep.98)',p1:'Krillin (2)',p2:'Caulifa'},{ep:99,title:'Goku vs Jiren Final - Final',desc:'O confronto do seculo (Ep.99)',p1:'Master Roshi',p2:'Kefla'},{ep:100,title:'Desejo ao Super Shenron - Parte 10',desc:'O desejo que salva tudo (Ep.100)',p1:'Tien',p2:'Beerus'}
]},
{name:'Saga Broly & Filmes',color:'#44ff00',episodes:[
{ep:1,title:'Broly o Lendario',desc:'O Saiyan mais forte',p1:'Goku (Super Saiyan Blue)',p2:'Broly (Base Form)'},{ep:2,title:'Gogeta Nasce',desc:'A fusao perfeita',p1:'Vegeta (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},{ep:3,title:'Poder Descontrolado',desc:'Broly perde o controle',p1:'Gogeta (Super Saiyan Blue)',p2:'Broly (Legendary Super Saiyan)'},{ep:4,title:'Cooler Aparece',desc:'O irmao de Frieza',p1:'Gogeta (Super Saiyan 4)',p2:'Cooler (Final Form)'},{ep:5,title:'Janemba Dimensional',desc:'O demonio das dimensoes',p1:'Gohan (Adult) (2)',p2:'Jamemba'},
{ep:6,title:'Super Baby',desc:'O parasita tuffle',p1:'Piccolo (2)',p2:'Super Baby 2'},{ep:7,title:'Bardock o Pai de Goku',desc:'A origem de tudo',p1:'Bardock (Base Form)',p2:'Broly (Base Form)'},{ep:8,title:'GT Aventuras',desc:'A jornada pelas estrelas',p1:'Bardock (Super Saiyan)',p2:'Broly (Dragon Ball Super)'},{ep:9,title:'Fusao SSJ4',desc:'O poder maximo de GT',p1:'Bulma',p2:'Broly (Legendary Super Saiyan)'},{ep:10,title:'Super Hero',desc:'Os novos herois',p1:'Goku (Super Saiyan Blue)',p2:'Cooler (Final Form)'},
{ep:11,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.11)',p1:'Vegeta (Super Saiyan Blue)',p2:'Jamemba'},{ep:12,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.12)',p1:'Gogeta (Super Saiyan Blue)',p2:'Super Baby 2'},{ep:13,title:'Poder Descontrolado - Nivel 13',desc:'Broly perde o controle (Ep.13)',p1:'Gogeta (Super Saiyan 4)',p2:'Broly (Base Form)'},{ep:14,title:'Cooler Aparece - Desafio 14',desc:'O irmao de Frieza (Ep.14)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},{ep:15,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.15)',p1:'Piccolo (2)',p2:'Broly (Legendary Super Saiyan)'},
{ep:16,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.16)',p1:'Bardock (Base Form)',p2:'Cooler (Final Form)'},{ep:17,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.17)',p1:'Bardock (Super Saiyan)',p2:'Jamemba'},{ep:18,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.18)',p1:'Bulma',p2:'Super Baby 2'},{ep:19,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.19)',p1:'Goku (Super Saiyan Blue)',p2:'Broly (Base Form)'},{ep:20,title:'Super Hero - Parte 2',desc:'Os novos herois (Ep.20)',p1:'Vegeta (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},
{ep:21,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.21)',p1:'Gogeta (Super Saiyan Blue)',p2:'Broly (Legendary Super Saiyan)'},{ep:22,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.22)',p1:'Gogeta (Super Saiyan 4)',p2:'Cooler (Final Form)'},{ep:23,title:'Poder Descontrolado - Nivel 23',desc:'Broly perde o controle (Ep.23)',p1:'Gohan (Adult) (2)',p2:'Jamemba'},{ep:24,title:'Cooler Aparece - Desafio 24',desc:'O irmao de Frieza (Ep.24)',p1:'Piccolo (2)',p2:'Super Baby 2'},{ep:25,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.25)',p1:'Bardock (Base Form)',p2:'Broly (Base Form)'},
{ep:26,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.26)',p1:'Bardock (Super Saiyan)',p2:'Broly (Dragon Ball Super)'},{ep:27,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.27)',p1:'Bulma',p2:'Broly (Legendary Super Saiyan)'},{ep:28,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.28)',p1:'Goku (Super Saiyan Blue)',p2:'Cooler (Final Form)'},{ep:29,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.29)',p1:'Vegeta (Super Saiyan Blue)',p2:'Jamemba'},{ep:30,title:'Super Hero - Parte 3',desc:'Os novos herois (Ep.30)',p1:'Gogeta (Super Saiyan Blue)',p2:'Super Baby 2'},
{ep:31,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.31)',p1:'Gogeta (Super Saiyan 4)',p2:'Broly (Base Form)'},{ep:32,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.32)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},{ep:33,title:'Poder Descontrolado - Nivel 33',desc:'Broly perde o controle (Ep.33)',p1:'Piccolo (2)',p2:'Broly (Legendary Super Saiyan)'},{ep:34,title:'Cooler Aparece - Desafio 34',desc:'O irmao de Frieza (Ep.34)',p1:'Bardock (Base Form)',p2:'Cooler (Final Form)'},{ep:35,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.35)',p1:'Bardock (Super Saiyan)',p2:'Jamemba'},
{ep:36,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.36)',p1:'Bulma',p2:'Super Baby 2'},{ep:37,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.37)',p1:'Goku (Super Saiyan Blue)',p2:'Broly (Base Form)'},{ep:38,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.38)',p1:'Vegeta (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},{ep:39,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.39)',p1:'Gogeta (Super Saiyan Blue)',p2:'Broly (Legendary Super Saiyan)'},{ep:40,title:'Super Hero - Parte 4',desc:'Os novos herois (Ep.40)',p1:'Gogeta (Super Saiyan 4)',p2:'Cooler (Final Form)'},
{ep:41,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.41)',p1:'Gohan (Adult) (2)',p2:'Jamemba'},{ep:42,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.42)',p1:'Piccolo (2)',p2:'Super Baby 2'},{ep:43,title:'Poder Descontrolado - Nivel 43',desc:'Broly perde o controle (Ep.43)',p1:'Bardock (Base Form)',p2:'Broly (Base Form)'},{ep:44,title:'Cooler Aparece - Desafio 44',desc:'O irmao de Frieza (Ep.44)',p1:'Bardock (Super Saiyan)',p2:'Broly (Dragon Ball Super)'},{ep:45,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.45)',p1:'Bulma',p2:'Broly (Legendary Super Saiyan)'},
{ep:46,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.46)',p1:'Goku (Super Saiyan Blue)',p2:'Cooler (Final Form)'},{ep:47,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.47)',p1:'Vegeta (Super Saiyan Blue)',p2:'Jamemba'},{ep:48,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.48)',p1:'Gogeta (Super Saiyan Blue)',p2:'Super Baby 2'},{ep:49,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.49)',p1:'Gogeta (Super Saiyan 4)',p2:'Broly (Base Form)'},{ep:50,title:'Super Hero - Parte 5',desc:'Os novos herois (Ep.50)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},
{ep:51,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.51)',p1:'Piccolo (2)',p2:'Broly (Legendary Super Saiyan)'},{ep:52,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.52)',p1:'Bardock (Base Form)',p2:'Cooler (Final Form)'},{ep:53,title:'Poder Descontrolado - Nivel 53',desc:'Broly perde o controle (Ep.53)',p1:'Bardock (Super Saiyan)',p2:'Jamemba'},{ep:54,title:'Cooler Aparece - Desafio 54',desc:'O irmao de Frieza (Ep.54)',p1:'Bulma',p2:'Super Baby 2'},{ep:55,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.55)',p1:'Goku (Super Saiyan Blue)',p2:'Broly (Base Form)'},
{ep:56,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.56)',p1:'Vegeta (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},{ep:57,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.57)',p1:'Gogeta (Super Saiyan Blue)',p2:'Broly (Legendary Super Saiyan)'},{ep:58,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.58)',p1:'Gogeta (Super Saiyan 4)',p2:'Cooler (Final Form)'},{ep:59,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.59)',p1:'Gohan (Adult) (2)',p2:'Jamemba'},{ep:60,title:'Super Hero - Parte 6',desc:'Os novos herois (Ep.60)',p1:'Piccolo (2)',p2:'Super Baby 2'},
{ep:61,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.61)',p1:'Bardock (Base Form)',p2:'Broly (Base Form)'},{ep:62,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.62)',p1:'Bardock (Super Saiyan)',p2:'Broly (Dragon Ball Super)'},{ep:63,title:'Poder Descontrolado - Nivel 63',desc:'Broly perde o controle (Ep.63)',p1:'Bulma',p2:'Broly (Legendary Super Saiyan)'},{ep:64,title:'Cooler Aparece - Desafio 64',desc:'O irmao de Frieza (Ep.64)',p1:'Goku (Super Saiyan Blue)',p2:'Cooler (Final Form)'},{ep:65,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.65)',p1:'Vegeta (Super Saiyan Blue)',p2:'Jamemba'},
{ep:66,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.66)',p1:'Gogeta (Super Saiyan Blue)',p2:'Super Baby 2'},{ep:67,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.67)',p1:'Gogeta (Super Saiyan 4)',p2:'Broly (Base Form)'},{ep:68,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.68)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},{ep:69,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.69)',p1:'Piccolo (2)',p2:'Broly (Legendary Super Saiyan)'},{ep:70,title:'Super Hero - Parte 7',desc:'Os novos herois (Ep.70)',p1:'Bardock (Base Form)',p2:'Cooler (Final Form)'},
{ep:71,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.71)',p1:'Bardock (Super Saiyan)',p2:'Jamemba'},{ep:72,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.72)',p1:'Bulma',p2:'Super Baby 2'},{ep:73,title:'Poder Descontrolado - Nivel 73',desc:'Broly perde o controle (Ep.73)',p1:'Goku (Super Saiyan Blue)',p2:'Broly (Base Form)'},{ep:74,title:'Cooler Aparece - Desafio 74',desc:'O irmao de Frieza (Ep.74)',p1:'Vegeta (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},{ep:75,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.75)',p1:'Gogeta (Super Saiyan Blue)',p2:'Broly (Legendary Super Saiyan)'},
{ep:76,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.76)',p1:'Gogeta (Super Saiyan 4)',p2:'Cooler (Final Form)'},{ep:77,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.77)',p1:'Gohan (Adult) (2)',p2:'Jamemba'},{ep:78,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.78)',p1:'Piccolo (2)',p2:'Super Baby 2'},{ep:79,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.79)',p1:'Bardock (Base Form)',p2:'Broly (Base Form)'},{ep:80,title:'Super Hero - Parte 8',desc:'Os novos herois (Ep.80)',p1:'Bardock (Super Saiyan)',p2:'Broly (Dragon Ball Super)'},
{ep:81,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.81)',p1:'Bulma',p2:'Broly (Legendary Super Saiyan)'},{ep:82,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.82)',p1:'Goku (Super Saiyan Blue)',p2:'Cooler (Final Form)'},{ep:83,title:'Poder Descontrolado - Nivel 83',desc:'Broly perde o controle (Ep.83)',p1:'Vegeta (Super Saiyan Blue)',p2:'Jamemba'},{ep:84,title:'Cooler Aparece - Desafio 84',desc:'O irmao de Frieza (Ep.84)',p1:'Gogeta (Super Saiyan Blue)',p2:'Super Baby 2'},{ep:85,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.85)',p1:'Gogeta (Super Saiyan 4)',p2:'Broly (Base Form)'},
{ep:86,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.86)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},{ep:87,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.87)',p1:'Piccolo (2)',p2:'Broly (Legendary Super Saiyan)'},{ep:88,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.88)',p1:'Bardock (Base Form)',p2:'Cooler (Final Form)'},{ep:89,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.89)',p1:'Bardock (Super Saiyan)',p2:'Jamemba'},{ep:90,title:'Super Hero - Parte 9',desc:'Os novos herois (Ep.90)',p1:'Bulma',p2:'Super Baby 2'},
{ep:91,title:'Broly o Lendario - Round 2',desc:'O Saiyan mais forte (Ep.91)',p1:'Goku (Super Saiyan Blue)',p2:'Broly (Base Form)'},{ep:92,title:'Gogeta Nasce - Rematch',desc:'A fusao perfeita (Ep.92)',p1:'Vegeta (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},{ep:93,title:'Poder Descontrolado - Nivel 93',desc:'Broly perde o controle (Ep.93)',p1:'Gogeta (Super Saiyan Blue)',p2:'Broly (Legendary Super Saiyan)'},{ep:94,title:'Cooler Aparece - Desafio 94',desc:'O irmao de Frieza (Ep.94)',p1:'Gogeta (Super Saiyan 4)',p2:'Cooler (Final Form)'},{ep:95,title:'Janemba Dimensional - Hardcore',desc:'O demonio das dimensoes (Ep.95)',p1:'Gohan (Adult) (2)',p2:'Jamemba'},
{ep:96,title:'Super Baby - Lendario',desc:'O parasita tuffle (Ep.96)',p1:'Piccolo (2)',p2:'Super Baby 2'},{ep:97,title:'Bardock o Pai de Goku - Impossivel',desc:'A origem de tudo (Ep.97)',p1:'Bardock (Base Form)',p2:'Broly (Base Form)'},{ep:98,title:'GT Aventuras - Extremo',desc:'A jornada pelas estrelas (Ep.98)',p1:'Bardock (Super Saiyan)',p2:'Broly (Dragon Ball Super)'},{ep:99,title:'Fusao SSJ4 - Final',desc:'O poder maximo de GT (Ep.99)',p1:'Bulma',p2:'Broly (Legendary Super Saiyan)'},{ep:100,title:'Super Hero - Parte 10',desc:'Os novos herois (Ep.100)',p1:'Goku (Super Saiyan Blue)',p2:'Cooler (Final Form)'}
]},
{name:'Saga What If - E Se...',color:'#ffaa00',episodes:[
{ep:1,title:'E Se Vegeta Vencesse',desc:'Uma historia alternativa',p1:'Goku (Base Form)',p2:'Bardock (Base Form)'},{ep:2,title:'Fusao Impossivel',desc:'Fusoes que nunca aconteceram',p1:'Goku (Super Saiyan)',p2:'Bardock (Super Saiyan)'},{ep:3,title:'Vilao vs Vilao',desc:'Os viloes se enfrentam',p1:'Goku (Super Saiyan 3)',p2:'Bulma'},{ep:4,title:'Heroi vs Heroi',desc:'Quem e o mais forte?',p1:'Goku (Super Saiyan Blue)',p2:'Android 16'},{ep:5,title:'Torneio dos Deuses',desc:'Todos os deuses lutam',p1:'Goku (Super Saiyan Blue, Whis Gi)',p2:'Android 17'},
{ep:6,title:'Linha do Tempo Quebrada',desc:'O tempo esta errado',p1:'Goku (Ultra Instinct)',p2:'Android 17 (Ranger)'},{ep:7,title:'Universo Espelho',desc:'Herois sao viloes',p1:'Goku (Super Saiyan 4)',p2:'Android 18'},{ep:8,title:'A Revanche',desc:'Revanches epicas',p1:'Goku (GT)',p2:'Android 18 (Casual)'},{ep:9,title:'Poder Maximo',desc:'Todos no nivel maximo',p1:'Vegeta (Base Form)',p2:'Android 21'},{ep:10,title:'Batalha Final',desc:'O combate definitivo',p1:'Vegeta (Super Saiyan)',p2:'Android 21 (Lab Coat)'},
{ep:11,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.11)',p1:'Vegeta (Super Saiyan Blue)',p2:'Frieza (First Form)'},{ep:12,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.12)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Frieza (Final Form)'},{ep:13,title:'Vilao vs Vilao - Nivel 13',desc:'Os viloes se enfrentam (Ep.13)',p1:'Vegeta (Majin)',p2:'Frieza (Golden Frieza)'},{ep:14,title:'Heroi vs Heroi - Desafio 14',desc:'Quem e o mais forte? (Ep.14)',p1:'Gohan (Kid)',p2:'Cell (Imperfect)'},{ep:15,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.15)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Cell (Perfect)'},
{ep:16,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.16)',p1:'Gohan (Adult)',p2:'Majin Buu'},{ep:17,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.17)',p1:'Gohan (Adult) (2)',p2:'Kid Buu'},{ep:18,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.18)',p1:'Piccolo (2)',p2:'Broly (Base Form)'},{ep:19,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.19)',p1:'Piccolo (Cape) (2)',p2:'Broly (Dragon Ball Super)'},{ep:20,title:'Batalha Final - Parte 2',desc:'O combate definitivo (Ep.20)',p1:'Piccolo (Postboy)',p2:'Broly (Legendary Super Saiyan)'},
{ep:21,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.21)',p1:'Trunks (Super Saiyan)',p2:'Hit'},{ep:22,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.22)',p1:'Trunks (Casual)',p2:'Jiren'},{ep:23,title:'Vilao vs Vilao - Nivel 23',desc:'Os viloes se enfrentam (Ep.23)',p1:'Krillin (2)',p2:'Beerus'},{ep:24,title:'Heroi vs Heroi - Desafio 24',desc:'Quem e o mais forte? (Ep.24)',p1:'Krillin (Police Officer) (2)',p2:'Whis'},{ep:25,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.25)',p1:'Yamcha (Casual)',p2:'Zamasu'},
{ep:26,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.26)',p1:'Tien',p2:'Goku Black'},{ep:27,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.27)',p1:'Tien (2)',p2:'Goku Black (Super Saiyan Rose)'},{ep:28,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.28)',p1:'Tien (Gi)',p2:'Cooler (Final Form)'},{ep:29,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.29)',p1:'Chiaotzu',p2:'Jamemba'},{ep:30,title:'Batalha Final - Parte 3',desc:'O combate definitivo (Ep.30)',p1:'Master Roshi',p2:'Super Baby 2'},
{ep:31,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.31)',p1:'Hercule',p2:'Saibaman'},{ep:32,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.32)',p1:'Videl (Short Hair)',p2:'Nappa'},{ep:33,title:'Vilao vs Vilao - Nivel 33',desc:'Os viloes se enfrentam (Ep.33)',p1:'Videl (Long Hair)',p2:'Nappa (2)'},{ep:34,title:'Heroi vs Heroi - Desafio 34',desc:'Quem e o mais forte? (Ep.34)',p1:'Great Saiyaman',p2:'Captain Ginyu'},{ep:35,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.35)',p1:'Great Saiyaman (w_ Helmet)',p2:'Burter'},
{ep:36,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.36)',p1:'Gotenks (Super Saiyan 3)',p2:'Guldo'},{ep:37,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.37)',p1:'Vegito (Base Form)',p2:'Recoome'},{ep:38,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.38)',p1:'Vegito (Super Saiyan Blue)',p2:'Jeice'},{ep:39,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.39)',p1:'Gogeta (Super Saiyan 4)',p2:'Caulifa'},{ep:40,title:'Batalha Final - Parte 4',desc:'O combate definitivo (Ep.40)',p1:'Gogeta (Super Saiyan Blue)',p2:'Kefla'},
{ep:41,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.41)',p1:'Goku (Base Form)',p2:'Bardock (Base Form)'},{ep:42,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.42)',p1:'Goku (Super Saiyan)',p2:'Bardock (Super Saiyan)'},{ep:43,title:'Vilao vs Vilao - Nivel 43',desc:'Os viloes se enfrentam (Ep.43)',p1:'Goku (Super Saiyan 3)',p2:'Bulma'},{ep:44,title:'Heroi vs Heroi - Desafio 44',desc:'Quem e o mais forte? (Ep.44)',p1:'Goku (Super Saiyan Blue)',p2:'Android 16'},{ep:45,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.45)',p1:'Goku (Super Saiyan Blue, Whis Gi)',p2:'Android 17'},
{ep:46,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.46)',p1:'Goku (Ultra Instinct)',p2:'Android 17 (Ranger)'},{ep:47,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.47)',p1:'Goku (Super Saiyan 4)',p2:'Android 18'},{ep:48,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.48)',p1:'Goku (GT)',p2:'Android 18 (Casual)'},{ep:49,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.49)',p1:'Vegeta (Base Form)',p2:'Android 21'},{ep:50,title:'Batalha Final - Parte 5',desc:'O combate definitivo (Ep.50)',p1:'Vegeta (Super Saiyan)',p2:'Android 21 (Lab Coat)'},
{ep:51,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.51)',p1:'Vegeta (Super Saiyan Blue)',p2:'Frieza (First Form)'},{ep:52,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.52)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Frieza (Final Form)'},{ep:53,title:'Vilao vs Vilao - Nivel 53',desc:'Os viloes se enfrentam (Ep.53)',p1:'Vegeta (Majin)',p2:'Frieza (Golden Frieza)'},{ep:54,title:'Heroi vs Heroi - Desafio 54',desc:'Quem e o mais forte? (Ep.54)',p1:'Gohan (Kid)',p2:'Cell (Imperfect)'},{ep:55,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.55)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Cell (Perfect)'},
{ep:56,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.56)',p1:'Gohan (Adult)',p2:'Majin Buu'},{ep:57,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.57)',p1:'Gohan (Adult) (2)',p2:'Kid Buu'},{ep:58,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.58)',p1:'Piccolo (2)',p2:'Broly (Base Form)'},{ep:59,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.59)',p1:'Piccolo (Cape) (2)',p2:'Broly (Dragon Ball Super)'},{ep:60,title:'Batalha Final - Parte 6',desc:'O combate definitivo (Ep.60)',p1:'Piccolo (Postboy)',p2:'Broly (Legendary Super Saiyan)'},
{ep:61,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.61)',p1:'Trunks (Super Saiyan)',p2:'Hit'},{ep:62,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.62)',p1:'Trunks (Casual)',p2:'Jiren'},{ep:63,title:'Vilao vs Vilao - Nivel 63',desc:'Os viloes se enfrentam (Ep.63)',p1:'Krillin (2)',p2:'Beerus'},{ep:64,title:'Heroi vs Heroi - Desafio 64',desc:'Quem e o mais forte? (Ep.64)',p1:'Krillin (Police Officer) (2)',p2:'Whis'},{ep:65,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.65)',p1:'Yamcha (Casual)',p2:'Zamasu'},
{ep:66,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.66)',p1:'Tien',p2:'Goku Black'},{ep:67,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.67)',p1:'Tien (2)',p2:'Goku Black (Super Saiyan Rose)'},{ep:68,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.68)',p1:'Tien (Gi)',p2:'Cooler (Final Form)'},{ep:69,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.69)',p1:'Chiaotzu',p2:'Jamemba'},{ep:70,title:'Batalha Final - Parte 7',desc:'O combate definitivo (Ep.70)',p1:'Master Roshi',p2:'Super Baby 2'},
{ep:71,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.71)',p1:'Hercule',p2:'Saibaman'},{ep:72,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.72)',p1:'Videl (Short Hair)',p2:'Nappa'},{ep:73,title:'Vilao vs Vilao - Nivel 73',desc:'Os viloes se enfrentam (Ep.73)',p1:'Videl (Long Hair)',p2:'Nappa (2)'},{ep:74,title:'Heroi vs Heroi - Desafio 74',desc:'Quem e o mais forte? (Ep.74)',p1:'Great Saiyaman',p2:'Captain Ginyu'},{ep:75,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.75)',p1:'Great Saiyaman (w_ Helmet)',p2:'Burter'},
{ep:76,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.76)',p1:'Gotenks (Super Saiyan 3)',p2:'Guldo'},{ep:77,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.77)',p1:'Vegito (Base Form)',p2:'Recoome'},{ep:78,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.78)',p1:'Vegito (Super Saiyan Blue)',p2:'Jeice'},{ep:79,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.79)',p1:'Gogeta (Super Saiyan 4)',p2:'Caulifa'},{ep:80,title:'Batalha Final - Parte 8',desc:'O combate definitivo (Ep.80)',p1:'Gogeta (Super Saiyan Blue)',p2:'Kefla'},
{ep:81,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.81)',p1:'Goku (Base Form)',p2:'Bardock (Base Form)'},{ep:82,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.82)',p1:'Goku (Super Saiyan)',p2:'Bardock (Super Saiyan)'},{ep:83,title:'Vilao vs Vilao - Nivel 83',desc:'Os viloes se enfrentam (Ep.83)',p1:'Goku (Super Saiyan 3)',p2:'Bulma'},{ep:84,title:'Heroi vs Heroi - Desafio 84',desc:'Quem e o mais forte? (Ep.84)',p1:'Goku (Super Saiyan Blue)',p2:'Android 16'},{ep:85,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.85)',p1:'Goku (Super Saiyan Blue, Whis Gi)',p2:'Android 17'},
{ep:86,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.86)',p1:'Goku (Ultra Instinct)',p2:'Android 17 (Ranger)'},{ep:87,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.87)',p1:'Goku (Super Saiyan 4)',p2:'Android 18'},{ep:88,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.88)',p1:'Goku (GT)',p2:'Android 18 (Casual)'},{ep:89,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.89)',p1:'Vegeta (Base Form)',p2:'Android 21'},{ep:90,title:'Batalha Final - Parte 9',desc:'O combate definitivo (Ep.90)',p1:'Vegeta (Super Saiyan)',p2:'Android 21 (Lab Coat)'},
{ep:91,title:'E Se Vegeta Vencesse - Round 2',desc:'Uma historia alternativa (Ep.91)',p1:'Vegeta (Super Saiyan Blue)',p2:'Frieza (First Form)'},{ep:92,title:'Fusao Impossivel - Rematch',desc:'Fusoes que nunca aconteceram (Ep.92)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Frieza (Final Form)'},{ep:93,title:'Vilao vs Vilao - Nivel 93',desc:'Os viloes se enfrentam (Ep.93)',p1:'Vegeta (Majin)',p2:'Frieza (Golden Frieza)'},{ep:94,title:'Heroi vs Heroi - Desafio 94',desc:'Quem e o mais forte? (Ep.94)',p1:'Gohan (Kid)',p2:'Cell (Imperfect)'},{ep:95,title:'Torneio dos Deuses - Hardcore',desc:'Todos os deuses lutam (Ep.95)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Cell (Perfect)'},
{ep:96,title:'Linha do Tempo Quebrada - Lendario',desc:'O tempo esta errado (Ep.96)',p1:'Gohan (Adult)',p2:'Majin Buu'},{ep:97,title:'Universo Espelho - Impossivel',desc:'Herois sao viloes (Ep.97)',p1:'Gohan (Adult) (2)',p2:'Kid Buu'},{ep:98,title:'A Revanche - Extremo',desc:'Revanches epicas (Ep.98)',p1:'Piccolo (2)',p2:'Broly (Base Form)'},{ep:99,title:'Poder Maximo - Final',desc:'Todos no nivel maximo (Ep.99)',p1:'Piccolo (Cape) (2)',p2:'Broly (Dragon Ball Super)'},{ep:100,title:'Batalha Final - Parte 10',desc:'O combate definitivo (Ep.100)',p1:'Piccolo (Postboy)',p2:'Broly (Legendary Super Saiyan)'}
]},
{name:'Saga Lendaria - Desafio Final',color:'#ffd700',episodes:[
{ep:1,title:'O Desafio Supremo',desc:'Os mais fortes do universo',p1:'Goku (Ultra Instinct)',p2:'Jiren'},{ep:2,title:'Ultra Instinto Dominado',desc:'O poder completo',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Broly (Dragon Ball Super)'},{ep:3,title:'Vegeta Ultra Ego',desc:'Alem do limite do limite',p1:'Gogeta (Super Saiyan Blue)',p2:'Kid Buu'},{ep:4,title:'Fusao dos Deuses',desc:'Poder divino ao maximo',p1:'Vegito (Super Saiyan Blue)',p2:'Cell (Perfect)'},{ep:5,title:'Boss Rush',desc:'Todos os viloes de uma vez',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Frieza (Golden Frieza)'},
{ep:6,title:'Modo Sobrevivencia',desc:'Quantos voce aguenta?',p1:'Gohan (Adult) (2)',p2:'Beerus'},{ep:7,title:'O Guerreiro Definitivo',desc:'Prove seu valor',p1:'Goku (Ultra Instinct)',p2:'Zamasu'},{ep:8,title:'Batalha de 1000 Anos',desc:'Uma luta eterna',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Goku Black (Super Saiyan Rose)'},{ep:9,title:'True Final Boss',desc:'O verdadeiro desafio final',p1:'Gogeta (Super Saiyan Blue)',p2:'Jiren'},{ep:10,title:'Lenda Completa',desc:'Voce e uma lenda!',p1:'Vegito (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},
{ep:11,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.11)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Kid Buu'},{ep:12,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.12)',p1:'Gohan (Adult) (2)',p2:'Cell (Perfect)'},{ep:13,title:'Vegeta Ultra Ego - Nivel 13',desc:'Alem do limite do limite (Ep.13)',p1:'Goku (Ultra Instinct)',p2:'Frieza (Golden Frieza)'},{ep:14,title:'Fusao dos Deuses - Desafio 14',desc:'Poder divino ao maximo (Ep.14)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Beerus'},{ep:15,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.15)',p1:'Gogeta (Super Saiyan Blue)',p2:'Zamasu'},
{ep:16,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.16)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:17,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.17)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Jiren'},{ep:18,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.18)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},{ep:19,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.19)',p1:'Goku (Ultra Instinct)',p2:'Kid Buu'},{ep:20,title:'Lenda Completa - Parte 2',desc:'Voce e uma lenda! (Ep.20)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Cell (Perfect)'},
{ep:21,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.21)',p1:'Gogeta (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},{ep:22,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.22)',p1:'Vegito (Super Saiyan Blue)',p2:'Beerus'},{ep:23,title:'Vegeta Ultra Ego - Nivel 23',desc:'Alem do limite do limite (Ep.23)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Zamasu'},{ep:24,title:'Fusao dos Deuses - Desafio 24',desc:'Poder divino ao maximo (Ep.24)',p1:'Gohan (Adult) (2)',p2:'Goku Black (Super Saiyan Rose)'},{ep:25,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.25)',p1:'Goku (Ultra Instinct)',p2:'Jiren'},
{ep:26,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.26)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Broly (Dragon Ball Super)'},{ep:27,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.27)',p1:'Gogeta (Super Saiyan Blue)',p2:'Kid Buu'},{ep:28,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.28)',p1:'Vegito (Super Saiyan Blue)',p2:'Cell (Perfect)'},{ep:29,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.29)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Frieza (Golden Frieza)'},{ep:30,title:'Lenda Completa - Parte 3',desc:'Voce e uma lenda! (Ep.30)',p1:'Gohan (Adult) (2)',p2:'Beerus'},
{ep:31,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.31)',p1:'Goku (Ultra Instinct)',p2:'Zamasu'},{ep:32,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.32)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Goku Black (Super Saiyan Rose)'},{ep:33,title:'Vegeta Ultra Ego - Nivel 33',desc:'Alem do limite do limite (Ep.33)',p1:'Gogeta (Super Saiyan Blue)',p2:'Jiren'},{ep:34,title:'Fusao dos Deuses - Desafio 34',desc:'Poder divino ao maximo (Ep.34)',p1:'Vegito (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},{ep:35,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.35)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Kid Buu'},
{ep:36,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.36)',p1:'Gohan (Adult) (2)',p2:'Cell (Perfect)'},{ep:37,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.37)',p1:'Goku (Ultra Instinct)',p2:'Frieza (Golden Frieza)'},{ep:38,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.38)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Beerus'},{ep:39,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.39)',p1:'Gogeta (Super Saiyan Blue)',p2:'Zamasu'},{ep:40,title:'Lenda Completa - Parte 4',desc:'Voce e uma lenda! (Ep.40)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},
{ep:41,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.41)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Jiren'},{ep:42,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.42)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},{ep:43,title:'Vegeta Ultra Ego - Nivel 43',desc:'Alem do limite do limite (Ep.43)',p1:'Goku (Ultra Instinct)',p2:'Kid Buu'},{ep:44,title:'Fusao dos Deuses - Desafio 44',desc:'Poder divino ao maximo (Ep.44)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Cell (Perfect)'},{ep:45,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.45)',p1:'Gogeta (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},
{ep:46,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.46)',p1:'Vegito (Super Saiyan Blue)',p2:'Beerus'},{ep:47,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.47)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Zamasu'},{ep:48,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.48)',p1:'Gohan (Adult) (2)',p2:'Goku Black (Super Saiyan Rose)'},{ep:49,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.49)',p1:'Goku (Ultra Instinct)',p2:'Jiren'},{ep:50,title:'Lenda Completa - Parte 5',desc:'Voce e uma lenda! (Ep.50)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Broly (Dragon Ball Super)'},
{ep:51,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.51)',p1:'Gogeta (Super Saiyan Blue)',p2:'Kid Buu'},{ep:52,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.52)',p1:'Vegito (Super Saiyan Blue)',p2:'Cell (Perfect)'},{ep:53,title:'Vegeta Ultra Ego - Nivel 53',desc:'Alem do limite do limite (Ep.53)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Frieza (Golden Frieza)'},{ep:54,title:'Fusao dos Deuses - Desafio 54',desc:'Poder divino ao maximo (Ep.54)',p1:'Gohan (Adult) (2)',p2:'Beerus'},{ep:55,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.55)',p1:'Goku (Ultra Instinct)',p2:'Zamasu'},
{ep:56,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.56)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Goku Black (Super Saiyan Rose)'},{ep:57,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.57)',p1:'Gogeta (Super Saiyan Blue)',p2:'Jiren'},{ep:58,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.58)',p1:'Vegito (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},{ep:59,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.59)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Kid Buu'},{ep:60,title:'Lenda Completa - Parte 6',desc:'Voce e uma lenda! (Ep.60)',p1:'Gohan (Adult) (2)',p2:'Cell (Perfect)'},
{ep:61,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.61)',p1:'Goku (Ultra Instinct)',p2:'Frieza (Golden Frieza)'},{ep:62,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.62)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Beerus'},{ep:63,title:'Vegeta Ultra Ego - Nivel 63',desc:'Alem do limite do limite (Ep.63)',p1:'Gogeta (Super Saiyan Blue)',p2:'Zamasu'},{ep:64,title:'Fusao dos Deuses - Desafio 64',desc:'Poder divino ao maximo (Ep.64)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:65,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.65)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Jiren'},
{ep:66,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.66)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},{ep:67,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.67)',p1:'Goku (Ultra Instinct)',p2:'Kid Buu'},{ep:68,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.68)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Cell (Perfect)'},{ep:69,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.69)',p1:'Gogeta (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},{ep:70,title:'Lenda Completa - Parte 7',desc:'Voce e uma lenda! (Ep.70)',p1:'Vegito (Super Saiyan Blue)',p2:'Beerus'},
{ep:71,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.71)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Zamasu'},{ep:72,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.72)',p1:'Gohan (Adult) (2)',p2:'Goku Black (Super Saiyan Rose)'},{ep:73,title:'Vegeta Ultra Ego - Nivel 73',desc:'Alem do limite do limite (Ep.73)',p1:'Goku (Ultra Instinct)',p2:'Jiren'},{ep:74,title:'Fusao dos Deuses - Desafio 74',desc:'Poder divino ao maximo (Ep.74)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Broly (Dragon Ball Super)'},{ep:75,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.75)',p1:'Gogeta (Super Saiyan Blue)',p2:'Kid Buu'},
{ep:76,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.76)',p1:'Vegito (Super Saiyan Blue)',p2:'Cell (Perfect)'},{ep:77,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.77)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Frieza (Golden Frieza)'},{ep:78,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.78)',p1:'Gohan (Adult) (2)',p2:'Beerus'},{ep:79,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.79)',p1:'Goku (Ultra Instinct)',p2:'Zamasu'},{ep:80,title:'Lenda Completa - Parte 8',desc:'Voce e uma lenda! (Ep.80)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Goku Black (Super Saiyan Rose)'},
{ep:81,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.81)',p1:'Gogeta (Super Saiyan Blue)',p2:'Jiren'},{ep:82,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.82)',p1:'Vegito (Super Saiyan Blue)',p2:'Broly (Dragon Ball Super)'},{ep:83,title:'Vegeta Ultra Ego - Nivel 83',desc:'Alem do limite do limite (Ep.83)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Kid Buu'},{ep:84,title:'Fusao dos Deuses - Desafio 84',desc:'Poder divino ao maximo (Ep.84)',p1:'Gohan (Adult) (2)',p2:'Cell (Perfect)'},{ep:85,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.85)',p1:'Goku (Ultra Instinct)',p2:'Frieza (Golden Frieza)'},
{ep:86,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.86)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Beerus'},{ep:87,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.87)',p1:'Gogeta (Super Saiyan Blue)',p2:'Zamasu'},{ep:88,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.88)',p1:'Vegito (Super Saiyan Blue)',p2:'Goku Black (Super Saiyan Rose)'},{ep:89,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.89)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Jiren'},{ep:90,title:'Lenda Completa - Parte 9',desc:'Voce e uma lenda! (Ep.90)',p1:'Gohan (Adult) (2)',p2:'Broly (Dragon Ball Super)'},
{ep:91,title:'O Desafio Supremo - Round 2',desc:'Os mais fortes do universo (Ep.91)',p1:'Goku (Ultra Instinct)',p2:'Kid Buu'},{ep:92,title:'Ultra Instinto Dominado - Rematch',desc:'O poder completo (Ep.92)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Cell (Perfect)'},{ep:93,title:'Vegeta Ultra Ego - Nivel 93',desc:'Alem do limite do limite (Ep.93)',p1:'Gogeta (Super Saiyan Blue)',p2:'Frieza (Golden Frieza)'},{ep:94,title:'Fusao dos Deuses - Desafio 94',desc:'Poder divino ao maximo (Ep.94)',p1:'Vegito (Super Saiyan Blue)',p2:'Beerus'},{ep:95,title:'Boss Rush - Hardcore',desc:'Todos os viloes de uma vez (Ep.95)',p1:'Gohan (Teen, Super Saiyan 2)',p2:'Zamasu'},
{ep:96,title:'Modo Sobrevivencia - Lendario',desc:'Quantos voce aguenta? (Ep.96)',p1:'Gohan (Adult) (2)',p2:'Goku Black (Super Saiyan Rose)'},{ep:97,title:'O Guerreiro Definitivo - Impossivel',desc:'Prove seu valor (Ep.97)',p1:'Goku (Ultra Instinct)',p2:'Jiren'},{ep:98,title:'Batalha de 1000 Anos - Extremo',desc:'Uma luta eterna (Ep.98)',p1:'Vegeta (Super Saiyan Blue, Whis Armor)',p2:'Broly (Dragon Ball Super)'},{ep:99,title:'True Final Boss - Final',desc:'O verdadeiro desafio final (Ep.99)',p1:'Gogeta (Super Saiyan Blue)',p2:'Kid Buu'},{ep:100,title:'Lenda Completa - Parte 10',desc:'Voce e uma lenda! (Ep.100)',p1:'Vegito (Super Saiyan Blue)',p2:'Cell (Perfect)'}
]}
]
}

function startStoryMode(){
    document.getElementById('mainMenu').style.display='none';
    var div=document.createElement('div');div.id='storyDiv';
    div.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(180deg,#0a0a1a 0%,#1a0a2a 100%);z-index:3000;overflow-y:auto;color:#fff;font-family:Arial Black,sans-serif;';
    
    var html='<div style="text-align:center;padding:20px"><h1 style="color:#ffd700;font-size:2em;text-shadow:0 0 20px #f80;margin:10px 0">MODO HISTORIA</h1>';
    html+='<p style="color:#aaa;margin-bottom:20px">300 Episodios | 6 Capitulos</p>';
    html+='<button onclick="document.getElementById(\'storyDiv\').remove();document.getElementById(\'mainMenu\').style.display=\'flex\'" style="background:rgba(255,255,255,.1);color:#aaa;border:1px solid #555;padding:8px 20px;border-radius:6px;cursor:pointer;margin-bottom:20px;font-family:Arial Black">VOLTAR</button></div>';
    
    STORY_DATA.chapters.forEach(function(ch,ci){
        html+='<div style="margin:10px 20px;background:rgba(255,255,255,.05);border:2px solid '+ch.color+';border-radius:12px;overflow:hidden">';
        html+='<div onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\'" style="padding:15px 20px;cursor:pointer;background:linear-gradient(90deg,rgba(0,0,0,.3),transparent);display:flex;justify-content:space-between;align-items:center">';
        html+='<span style="color:'+ch.color+';font-size:1.3em">'+ch.name+'</span>';
        html+='<span style="color:#888;font-size:.8em">'+ch.episodes.length+' episodios</span></div>';
        html+='<div style="display:none;padding:10px">';
        
        ch.episodes.forEach(function(ep){
            html+='<div onclick="playStoryEp('+ci+','+ch.episodes.indexOf(ep)+')" style="display:flex;justify-content:space-between;align-items:center;padding:10px 15px;margin:3px 0;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:6px;cursor:pointer;transition:all .2s" onmouseover="this.style.background=\'rgba(255,215,0,.1)\';this.style.borderColor=\''+ch.color+'\'" onmouseout="this.style.background=\'rgba(255,255,255,.03)\';this.style.borderColor=\'rgba(255,255,255,.08)\'">';
            html+='<div><span style="color:'+ch.color+';font-weight:bold;margin-right:10px">EP '+ep.ep+'</span>';
            html+='<span style="color:#fff">'+ep.title+'</span>';
            html+='<span style="color:#666;font-size:.8em;margin-left:10px">'+ep.desc+'</span></div>';
            html+='<div style="color:#888;font-size:.75em;text-align:right;min-width:120px">'+ep.p1+'<br>vs '+ep.p2+'</div></div>';
        });
        
        html+='</div></div>';
    });
    
    div.innerHTML=html;
    document.body.appendChild(div);
}

function playStoryEp(chapterIdx,epIdx){
    var ch=STORY_DATA.chapters[chapterIdx];
    var ep=ch.episodes[epIdx];
    var div=document.getElementById('storyDiv');
    if(div)div.remove();
    
    if(!CH[ep.p1]){ep.p1=Object.keys(CH)[0];}
    if(!CH[ep.p2]){ep.p2=Object.keys(CH)[1];}
    
    sP1=ep.p1;sP2=ep.p2;
    team1=[sP1];team2=[sP2];
    gameMode='story';
    storyChapterIdx=chapterIdx;storyEpIdx=epIdx;
    
    document.getElementById('menu').style.display='none';
    document.getElementById('game').style.display='block';
    document.getElementById('hud').style.display='flex';
    document.getElementById('ctrlHelp').style.display='block';
    stats1=CHAR_STATS[sP1];stats2=CHAR_STATS[sP2];
    hp1=stats1.hp;hp2=stats2.hp;ki1=stats1.kiMax;ki2=stats2.kiMax;
    team1HP=[hp1];team2HP=[hp2];
    document.getElementById('hp1').style.width='100%';
    document.getElementById('hp2').style.width='100%';
    document.getElementById('ki1').style.width='100%';
    document.getElementById('ki2').style.width='100%';
    document.getElementById('n1').textContent=sP1;
    document.getElementById('n2').textContent=sP2+' (CPU)';
    actx.resume();
    try{init3D();}catch(e){console.error(e);}
    document.getElementById('specialBar').style.display='block';
    if(typeof addSparkingSkillBar==='function')addSparkingSkillBar();
}

var storyChapterIdx=0,storyEpIdx=0;
function launchStoryFight(){
    var div=document.getElementById('storyDiv');
    if(div)div.remove();
    playStoryEp(storyChapterIdx,storyEpIdx);
}
// Override checkKO for story mode
(function(){
    var _origCheckKO=checkKO;
    checkKO=function(){
        if(gameMode==='story'){
            if(hp2<=0 && !gameOver){
                var ch=STORY_DATA.chapters[storyChapterIdx];
                storyEpIdx++;
                if(storyEpIdx>=ch.episodes.length){
                    // Chapter complete!
                    storyChapterIdx++;storyEpIdx=0;
                    if(storyChapterIdx>=STORY_DATA.chapters.length){
                        // Game complete!
                        gameOver=true;
                        var d=document.createElement('div');d.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);color:#ffd700;font-size:2em;z-index:9999;text-align:center;text-shadow:0 0 20px #f80;font-family:Arial Black';
                        d.innerHTML='MODO HISTORIA COMPLETO!<br><span style="font-size:.5em;color:#fff">Parabens! Voce completou todas as sagas!</span>';
                        document.body.appendChild(d);
                        return;
                    }
                    // Next chapter
                    var nextCh=STORY_DATA.chapters[storyChapterIdx];
                    gameOver=true;
                    setTimeout(function(){
                        var d=document.createElement('div');d.id='storyDiv';
                        d.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,#0a0a1a,#1a0a2a);z-index:3000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:Arial Black,sans-serif;';
                        d.innerHTML='<h1 style="color:#4f4;font-size:1.5em">CAPITULO COMPLETO!</h1>'+
                            '<h2 style="color:#ffd700;margin:20px 0">Proximo: '+(nextCh.name||nextCh.title||'')+'</h2>'+
                            '<p style="color:#ccc">'+(nextCh.episodes?nextCh.episodes[0].desc:'')+'</p>'+
                            '<button onclick="launchStoryFight()" style="margin-top:20px;background:linear-gradient(135deg,#f80,#f00);color:#fff;font-size:1.2em;font-weight:bold;padding:15px 40px;border:2px solid #ffd700;border-radius:10px;cursor:pointer;font-family:Arial Black">CONTINUAR</button>';
                        document.body.appendChild(d);
                    },2000);
                    return;
                }
                // Next enemy in same chapter
                sP2=ch.episodes[storyEpIdx].p2;
                stats2=CHAR_STATS[sP2];
                hp2=stats2.hp;
                document.getElementById('n2').textContent=sP2+' (CPU)';
                document.getElementById('hp2').style.width='100%';
                if(p2&&scene){scene.remove(p2);p2=null;}
                loadChar(sP2,8,GY,0,false);
                sfx('teleport');
                return;
            }
            if(hp1<=0 && !gameOver){
                gameOver=true;
                setTimeout(function(){
                    var d=document.createElement('div');d.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);color:#f44;font-size:1.5em;z-index:9999;text-align:center;font-family:Arial Black';
                    d.innerHTML='DERROTA!<br><button onclick="this.parentNode.remove();launchStoryFight()" style="margin-top:15px;background:#f00;color:#fff;border:2px solid #ffd700;padding:10px 30px;border-radius:8px;cursor:pointer;font-size:.7em;font-family:Arial Black">TENTAR NOVAMENTE</button>';
                    document.body.appendChild(d);
                },1500);
                return;
            }
        } else {
            // Team-based KO for VS modes
            if(hp2<=0 && !gameOver && team2.length>1){
                team2HP[team2Idx]=0;
                // Find next alive
                var found=false;
                for(var i=0;i<team2.length;i++){
                    if(i!==team2Idx && team2HP[i]>0){
                        team2Idx=i;sP2=team2[i];hp2=team2HP[i];
                        stats2=CHAR_STATS[sP2];
                        document.getElementById('n2').textContent=sP2+(isLocalMultiplayer?'':' (CPU)');
                        document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';
                        if(p2&&scene){scene.remove(p2);p2=null;}
                        loadChar(sP2,8,GY,0,false);
                        sfx('teleport');
                        found=true;break;
                    }
                }
                if(!found) _origCheckKO();
                return;
            }
            if(hp1<=0 && !gameOver && team1.length>1){
                team1HP[team1Idx]=0;
                var found=false;
                for(var i=0;i<team1.length;i++){
                    if(i!==team1Idx && team1HP[i]>0){
                        team1Idx=i;sP1=team1[i];hp1=team1HP[i];
                        stats1=CHAR_STATS[sP1];
                        document.getElementById('n1').textContent=sP1;
                        document.getElementById('hp1').style.width=(hp1/(stats1?stats1.hp:100)*100)+'%';
                        if(p1&&scene){scene.remove(p1);p1=null;}
                        loadChar(sP1,-8,GY,0,true);
                        sfx('teleport');
                        found=true;break;
                    }
                }
                if(!found) _origCheckKO();
                return;
            }
            _origCheckKO();
        }
    };
})();

// Remove dash (override isDashing check to always be false)
// isDashing already declared by V26


// ========== LOCAL RANKING SYSTEM ==========
var rankingData=null;
function loadRanking(){
    try{
        var d=localStorage.getItem('dbfz_ranking');
        rankingData=d?JSON.parse(d):{wins:0,losses:0,total:0,chars:{}};
    }catch(e){rankingData={wins:0,losses:0,total:0,chars:{}};}
}
function saveRanking(){
    try{localStorage.setItem('dbfz_ranking',JSON.stringify(rankingData));}catch(e){}
}
function recordWin(charName,enemyName){
    if(!rankingData)loadRanking();
    rankingData.wins++;rankingData.total++;
    if(!rankingData.chars[charName])rankingData.chars[charName]={wins:0,losses:0,name:charName};
    rankingData.chars[charName].wins++;
    saveRanking();
}
function recordLoss(charName,enemyName){
    if(!rankingData)loadRanking();
    rankingData.losses++;rankingData.total++;
    if(!rankingData.chars[charName])rankingData.chars[charName]={wins:0,losses:0,name:charName};
    rankingData.chars[charName].losses++;
    saveRanking();
}
function getRank(){
    if(!rankingData||rankingData.total===0)return{rank:'Iniciante',stars:0};
    var wr=rankingData.wins/Math.max(1,rankingData.total);
    if(rankingData.wins>=100&&wr>=.8)return{rank:'LENDA',stars:5,color:'#ffd700'};
    if(rankingData.wins>=50&&wr>=.7)return{rank:'Mestre',stars:4,color:'#ff6b00'};
    if(rankingData.wins>=25&&wr>=.6)return{rank:'Veterano',stars:3,color:'#0cf'};
    if(rankingData.wins>=10)return{rank:'Guerreiro',stars:2,color:'#4f4'};
    if(rankingData.wins>=3)return{rank:'Lutador',stars:1,color:'#fff'};
    return{rank:'Iniciante',stars:0,color:'#aaa'};
}
function showRankingPanel(won,myChar,enemyChar){
    if(!rankingData)loadRanking();
    if(won)recordWin(myChar,enemyChar);else recordLoss(myChar,enemyChar);
    var rank=getRank();
    var wr=rankingData.total>0?Math.round(rankingData.wins/rankingData.total*100):0;

    // Remove old panel if exists
    var old=document.getElementById('rankPanel');if(old)old.remove();

    var panel=document.createElement('div');panel.id='rankPanel';
    panel.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:500;background:linear-gradient(135deg,rgba(10,10,30,.95),rgba(20,10,40,.95));border:3px solid '+(won?'#ffd700':'#f44')+';border-radius:16px;padding:30px 40px;min-width:350px;color:#fff;font-family:Arial Black,sans-serif;text-align:center;box-shadow:0 0 40px '+(won?'rgba(255,215,0,.4)':'rgba(255,0,0,.3)')+';';

    var starsHTML='';
    for(var i=0;i<5;i++)starsHTML+='<span style="font-size:1.5em;color:'+(i<rank.stars?'#ffd700':'#333')+'">'+(i<rank.stars?'\u2605':'\u2606')+'</span>';

    // Top chars by wins
    var charArr=Object.values(rankingData.chars).sort(function(a,b){return b.wins-a.wins;});
    var topCharsHTML='';
    for(var i=0;i<Math.min(5,charArr.length);i++){
        var c=charArr[i];
        topCharsHTML+='<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.1);font-size:.75em"><span style="color:#ffd700">#'+(i+1)+'</span><span>'+c.name+'</span><span style="color:#4f4">'+c.wins+'W</span><span style="color:#f44">'+c.losses+'L</span></div>';
    }

    panel.innerHTML=
        '<div style="font-size:2em;margin-bottom:10px;color:'+(won?'#ffd700':'#f44')+'">'+(won?'VITORIA!':'DERROTA')+'</div>'+
        '<div style="font-size:.9em;color:#aaa;margin-bottom:15px">'+myChar+' vs '+enemyChar+'</div>'+
        '<div style="margin:15px 0">'+starsHTML+'</div>'+
        '<div style="font-size:1.3em;color:'+(rank.color||'#fff')+';margin:5px 0">Rank: '+rank.rank+'</div>'+
        '<div style="display:flex;justify-content:center;gap:30px;margin:15px 0;font-size:.9em">'+
            '<div><span style="color:#4f4;font-size:1.5em">'+rankingData.wins+'</span><br>Vitorias</div>'+
            '<div><span style="color:#f44;font-size:1.5em">'+rankingData.losses+'</span><br>Derrotas</div>'+
            '<div><span style="color:#0cf;font-size:1.5em">'+wr+'%</span><br>Win Rate</div>'+
        '</div>'+
        (topCharsHTML?'<div style="margin-top:15px;text-align:left"><div style="color:#ffd700;font-size:.85em;margin-bottom:8px">TOP PERSONAGENS</div>'+topCharsHTML+'</div>':'')+
        '<div style="margin-top:20px;display:flex;gap:10px;justify-content:center">'+
            '<button onclick="document.getElementById(\'rankPanel\').remove();restartMatch()" style="background:linear-gradient(135deg,#f80,#f00);color:#fff;font-size:1em;font-weight:bold;padding:12px 25px;border:2px solid #ffd700;border-radius:8px;cursor:pointer;font-family:Arial Black">REMATCH</button>'+
            '<button onclick="document.getElementById(\'rankPanel\').remove();backToMenu()" style="background:rgba(0,0,0,.7);color:#fff;font-size:1em;font-weight:bold;padding:12px 25px;border:2px solid #555;border-radius:8px;cursor:pointer;font-family:Arial Black">MENU</button>'+
        '</div>';
    document.body.appendChild(panel);
}
loadRanking();

// Override showRestartUI to show ranking instead
(function(){
    var _origShowRestart=showRestartUI;
    showRestartUI=function(){
        // Hide default restart UI
        setTimeout(function(){
            var won=(hp2<=0);
            showRankingPanel(won,sP1,sP2);
            // Hide default buttons (ranking has its own)
            var rb=document.getElementById('restartBtn');if(rb)rb.style.display='none';
            var mb=document.getElementById('menuBtn');if(mb)mb.style.display='none';
        },1600);
    };
})();



// ========== ONLINE MODE (Simulated Matchmaking) ==========
var playerName='';
var onlineOpponentName='';
var FAKE_PLAYERS=[
    'xDarkGoku99','SSJ_Vegeta','BrolyMASTER','GohanUltimate','FriezaLord',
    'TrunksSSJ','PiccoloSan','KrillinOP','Cell_Perfect','BuuKid',
    'Hit_Universe6','Jiren_Full','Gogeta_Blue','VegitoSSJ','Beerus_God',
    'Whis_Angel','Zamasu_Rose','Broly_LSSJ','Gotenks_SSJ3','Android18',
    'Android17MVP','TienShinhan','Yamcha_Wolf','Majin_Vegeta','Bardock_SSJ',
    'Raditz_Saiyan','Nappa_Elite','Ginyu_Force','Cooler_Final','Janemba_Super',
    'Tapion_Hero','GT_Goku_SSJ4','GT_Vegeta_SS4','Pan_Fighter','Videl_Kick',
    'Mr_Satan_Champ','Kefla_SSJ2','Caulifla_SSJ','Cabba_Pride','Toppo_Justice',
    'DBS_Broly_RAGE','Cheelai_Fan','Granolah_Wish','Gas_Heeter','Moro_Magic',
    'BlackFrieza_XX','BeastGohan77','OrangePickle','GokuUI_Sign','VegetaUE_x'
];
var ONLINE_TITLES=['Iniciante','Lutador','Guerreiro','Veterano','Mestre','LENDA','Deus','Ultra Instinto'];

function getPlayerName(){
    var inp=document.getElementById('playerNameInput');
    if(inp&&inp.value.trim())return inp.value.trim();
    var saved=localStorage.getItem('dbfz_playerName');
    if(saved)return saved;
    return 'Jogador';
}

function savePlayerName(n){
    localStorage.setItem('dbfz_playerName',n);
    var inp=document.getElementById('playerNameInput');
    if(inp)inp.value=n;
}

// Load saved name on start
(function(){
    var saved=localStorage.getItem('dbfz_playerName');
    if(saved){
        setTimeout(function(){
            var inp=document.getElementById('playerNameInput');
            if(inp)inp.value=saved;
        },100);
    }
})();

function startOnlineMode(){
    playerName=getPlayerName();
    if(playerName==='Jogador'||!playerName){
        // Flash the input to indicate they need a name
        var inp=document.getElementById('playerNameInput');
        if(inp){
            inp.style.borderColor='#f44';
            inp.style.boxShadow='0 0 20px rgba(255,0,0,.5)';
            inp.placeholder='DIGITE SEU NOME PRIMEIRO!';
            setTimeout(function(){
                inp.style.borderColor='rgba(255,215,0,.5)';
                inp.style.boxShadow='none';
                inp.placeholder='Digite seu nome...';
            },2000);
            inp.focus();
        }
        return;
    }
    savePlayerName(playerName);

    // Show matchmaking screen
    var mm=document.createElement('div');mm.id='matchmakingScreen';
    mm.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,#0a0a1a,#0a1a0a);z-index:3000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:Arial Black,sans-serif;';

    // Pick random opponent
    onlineOpponentName=FAKE_PLAYERS[Math.floor(Math.random()*FAKE_PLAYERS.length)];
    var oppRank=ONLINE_TITLES[Math.floor(Math.random()*ONLINE_TITLES.length)];
    var oppWins=Math.floor(Math.random()*500)+10;
    var oppWR=Math.floor(Math.random()*40)+50;

    mm.innerHTML=
        '<div style="font-size:1.5em;color:#4f4;margin-bottom:30px;animation:pulse 1.5s infinite">PROCURANDO OPONENTE...</div>'+
        '<div class="matchmaking-dots" style="font-size:2em;color:#4f4;margin-bottom:40px">...</div>'+
        '<div style="font-size:.8em;color:#666">Conectando ao servidor...</div>';
    document.body.appendChild(mm);

    // Simulate finding a match after 2-4 seconds
    var searchTime=2000+Math.random()*2000;
    setTimeout(function(){
        mm.innerHTML=
            '<div style="font-size:1.2em;color:#ffd700;margin-bottom:30px">OPONENTE ENCONTRADO!</div>'+
            '<div style="display:flex;gap:60px;align-items:center;margin:20px 0">'+
                '<div style="text-align:center">'+
                    '<div style="font-size:1.5em;color:#4f4">'+playerName+'</div>'+
                    '<div style="font-size:.7em;color:#aaa;margin-top:5px">Voce</div>'+
                '</div>'+
                '<div style="font-size:2em;color:#f44">VS</div>'+
                '<div style="text-align:center">'+
                    '<div style="font-size:1.5em;color:#f44">'+onlineOpponentName+'</div>'+
                    '<div style="font-size:.7em;color:#aaa;margin-top:5px">'+oppRank+' | '+oppWins+'W | '+oppWR+'% WR</div>'+
                '</div>'+
            '</div>'+
            '<div style="font-size:.8em;color:#666;margin-top:30px">Iniciando batalha...</div>';

        // Start the fight after showing matchup
        setTimeout(function(){
            mm.remove();
            // Go to character select
            gameMode='vscpu';
            isLocalMultiplayer=false;
            document.getElementById('mainMenu').style.display='none';
            document.getElementById('menu').style.display='block';
            // Set flag for online mode display
            window._isOnlineMatch=true;
        },2500);
    },searchTime);
}

// Override the name display to show online opponent name
(function(){
    var _origSbClick=document.getElementById('sb');
    if(!_origSbClick)return;
    var _prevOnclick=_origSbClick.onclick;
    _origSbClick.onclick=function(){
        if(_prevOnclick)_prevOnclick.call(this);
        // If online match, update names
        if(window._isOnlineMatch){
            var pn=getPlayerName();
            document.getElementById('n1').textContent=sP1+' ['+pn+']';
            document.getElementById('n2').textContent=sP2+' ['+onlineOpponentName+']';
            window._isOnlineMatch=false;
            window._currentOnlineMatch=true;
        }
    };
})();

// Override showRankingPanel to show online opponent name
(function(){
    var _origShowRanking=showRankingPanel;
    showRankingPanel=function(won,myChar,enemyChar){
        if(window._currentOnlineMatch){
            window._currentOnlineMatch=false;
            // Custom online ranking panel
            if(!rankingData)loadRanking();
            if(won)recordWin(myChar,enemyChar);else recordLoss(myChar,enemyChar);
            var rank=getRank();
            var wr=rankingData.total>0?Math.round(rankingData.wins/rankingData.total*100):0;
            var pn=getPlayerName();

            var old=document.getElementById('rankPanel');if(old)old.remove();
            var panel=document.createElement('div');panel.id='rankPanel';
            panel.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:500;background:linear-gradient(135deg,rgba(10,10,30,.95),rgba(20,10,40,.95));border:3px solid '+(won?'#ffd700':'#f44')+';border-radius:16px;padding:30px 40px;min-width:400px;color:#fff;font-family:Arial Black,sans-serif;text-align:center;box-shadow:0 0 40px '+(won?'rgba(255,215,0,.4)':'rgba(255,0,0,.3)')+';';

            var starsHTML='';
            for(var i=0;i<5;i++)starsHTML+='<span style="font-size:1.5em;color:'+(i<rank.stars?'#ffd700':'#333')+'">'+(i<rank.stars?'\u2605':'\u2606')+'</span>';

            panel.innerHTML=
                '<div style="font-size:.8em;color:#4f4;margin-bottom:5px">PARTIDA ONLINE</div>'+
                '<div style="font-size:2em;margin-bottom:10px;color:'+(won?'#ffd700':'#f44')+'">'+(won?'VITORIA!':'DERROTA')+'</div>'+
                '<div style="display:flex;justify-content:center;gap:20px;margin:10px 0;font-size:.85em">'+
                    '<span style="color:#4f4">'+pn+' ('+myChar+')</span>'+
                    '<span style="color:#888">vs</span>'+
                    '<span style="color:#f44">'+onlineOpponentName+' ('+enemyChar+')</span>'+
                '</div>'+
                '<div style="margin:15px 0">'+starsHTML+'</div>'+
                '<div style="font-size:1.3em;color:'+(rank.color||'#fff')+'">Rank: '+rank.rank+'</div>'+
                '<div style="display:flex;justify-content:center;gap:30px;margin:15px 0;font-size:.9em">'+
                    '<div><span style="color:#4f4;font-size:1.5em">'+rankingData.wins+'</span><br>Vitorias</div>'+
                    '<div><span style="color:#f44;font-size:1.5em">'+rankingData.losses+'</span><br>Derrotas</div>'+
                    '<div><span style="color:#0cf;font-size:1.5em">'+wr+'%</span><br>Win Rate</div>'+
                '</div>'+
                '<div style="margin-top:20px;display:flex;gap:10px;justify-content:center">'+
                    '<button onclick="document.getElementById(\'rankPanel\').remove();startOnlineMode()" style="background:linear-gradient(135deg,rgba(0,200,100,.5),rgba(0,150,50,.3));color:#4f4;font-size:1em;font-weight:bold;padding:12px 25px;border:2px solid rgba(0,255,100,.5);border-radius:8px;cursor:pointer;font-family:Arial Black">NOVA PARTIDA ONLINE</button>'+
                    '<button onclick="document.getElementById(\'rankPanel\').remove();backToMenu()" style="background:rgba(0,0,0,.7);color:#fff;font-size:1em;font-weight:bold;padding:12px 25px;border:2px solid #555;border-radius:8px;cursor:pointer;font-family:Arial Black">MENU</button>'+
                '</div>';
            document.body.appendChild(panel);
        } else {
            _origShowRanking(won,myChar,enemyChar);
        }
    };
})();



// ========== SPARKING ZERO HP BAR SYSTEM ==========
// HP is split into 3 bars. Each bar = 1/3 of total HP.
// Bar 3 (green) depletes first, then bar 2 (orange), then bar 1 (red).
function updateSZBars(hp,maxHp,barPrefix,lblPrefix){
    var pct=hp/maxHp;
    var N=10;
    var isP2=(barPrefix==='hp2bar');
    for(var i=1;i<=N;i++){
        var bar=document.getElementById(barPrefix+i);
        var wrap=document.getElementById(barPrefix+i+'wrap');
        var lbl=document.getElementById(lblPrefix+i);
        if(!bar)continue;
        // Bar i covers range: (i-1)/N to i/N
        var lo=(i-1)/N, hi=i/N;
        if(pct>=hi){
            bar.style.width='100%';
            if(wrap)wrap.style.opacity='1';
        } else if(pct>lo){
            bar.style.width=((pct-lo)/(hi-lo)*100)+'%';
            if(wrap)wrap.style.opacity='1';
        } else {
            bar.style.width='0%';
            if(wrap)wrap.style.opacity='.25';
        }
        // Danger pulse on bar 1 when very low
        if(i===1 && pct<=0.05 && pct>0){
            bar.style.animation='szBarDanger .5s infinite';
        } else {
            bar.style.animation='none';
        }
        // Active bar label highlight
        if(lbl){
            if(pct>lo && pct<=hi) lbl.style.color='#fff';
            else if(pct>hi) lbl.style.color='rgba(255,255,255,.4)';
            else lbl.style.color='rgba(255,255,255,.15)';
        }
    }
}

// Override the animate loop HP display - update every 3 frames
(function(){
    var _szFC=0;
    var _origAnimate=animate;
    // We can't easily override animate since it's called via requestAnimationFrame
    // Instead, hook into the existing frame counter
    setInterval(function(){
        if(typeof hp1==='undefined'||typeof hp2==='undefined')return;
        if(typeof stats1==='undefined'||typeof stats2==='undefined')return;
        if(!stats1||!stats2)return;
        updateSZBars(hp1,stats1.hp,'hp1bar','hp1lbl');
        updateSZBars(hp2,stats2.hp,'hp2bar','hp2lbl');
    },50); // 20fps update for bars
})();

// Reset bars when match starts
(function(){
    var _origRestart=restartMatch;
    restartMatch=function(){
        _origRestart();
        // Reset bar opacity
        for(var _ri=1;_ri<=10;_ri++){
            ['hp1bar','hp2bar'].forEach(function(pre){
                var el=document.getElementById(pre+_ri);
                var wr=document.getElementById(pre+_ri+'wrap');
                if(el){el.style.width='100%';el.style.animation='none';}
                if(wr)wr.style.opacity='1';
            });
        }
    };
})();



// ========== SPARKING ZERO COMBO MECHANICS ==========
var comboTimer1=0,comboTimer2=0;
var comboString1=[],comboString2=[];
var vanishCooldown1=0,vanishCooldown2=0;
var superDashing1=false,superDashing2=false;
var sparkingActive1=false,sparkingActive2=false;
var sparkingTimer1=0,sparkingTimer2=0;
var gamePaused=false;

// Combo damage scaling (more hits = less damage per hit, like Sparking Zero)
function comboDmgScale(comboCount){
    if(comboCount<=1) return 1.0;
    if(comboCount<=3) return 0.9;
    if(comboCount<=5) return 0.75;
    if(comboCount<=8) return 0.6;
    if(comboCount<=12) return 0.45;
    return 0.3; // max scaling
}

// VANISH ATTACK (press V) - teleport behind and hit
function useVanish(){
    if(vanishCooldown1>0||ki1<30||gameOver||gamePaused)return;
    ki1-=30;
    vanishCooldown1=120;
    sfx('teleport');playVoiceClip('vanish');
    // Vanish dark flash
    var vFlash=document.createElement('div');vFlash.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:rgba(0,0,30,0.3);transition:opacity 0.15s';
    document.body.appendChild(vFlash);setTimeout(function(){vFlash.style.opacity='0';},80);setTimeout(function(){vFlash.remove();},300);
    if(p1&&p2){
        // Teleport behind P2
        var dir=new THREE.Vector3().subVectors(p1.position,p2.position).normalize();
        p1.position.copy(p2.position).add(dir.multiplyScalar(-3));
        p1.position.y=GY;
        // Auto-hit after vanish
        setTimeout(function(){
            if(!gameOver){
                st1='heavyPunch';at1=0;cd1=25;
                doHit(p1,p2,true,'heavyPunch',true);
                sfx('chargeRelease');
                combo1++;
                if(combo1>1)showC(combo1,true);
            }
        },150);
    }
}

// SUPER DASH (press E) - fly toward enemy at high speed
function useSuperDash(){
    if(ki1<450||gameOver||superDashing1||gamePaused)return;
    ki1-=450;
    superDashing1=true;
    sfx('charge');playVoiceClip('superdash');
    // Dash speed lines
    var sdLines=document.createElement('div');sdLines.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:repeating-linear-gradient(0deg,transparent,transparent 45%,rgba(100,180,255,0.06) 47%,transparent 49%);transition:opacity 0.4s';
    document.body.appendChild(sdLines);setTimeout(function(){sdLines.style.opacity='0';},400);setTimeout(function(){sdLines.remove();},800);
    // Will be handled in updateP1 override
    setTimeout(function(){superDashing1=false;},600);
}

// SPARKING BLAST (press 5 or F) - power up! Regen HP+KI, more damage
function useSparkingBlast(){
    if(sparkingActive1||gameOver||gamePaused)return;
    sparkingActive1=true;
    sparkingTimer1=600; // lasts 10 seconds at 60fps
    sfx('supercharge');playVoiceClip('sparking');
    // Sparking golden pulse
    var spPulse=document.createElement('div');spPulse.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:radial-gradient(circle,rgba(255,215,0,0.2),transparent 60%);transition:opacity 0.6s';
    document.body.appendChild(spPulse);setTimeout(function(){spPulse.style.opacity='0';},400);setTimeout(function(){spPulse.remove();},1000);
    var spsk=0;var spskI=setInterval(function(){spsk++;document.body.style.transform='translate('+(Math.random()*3-1.5)+'px,'+(Math.random()*3-1.5)+'px)';if(spsk>=10){clearInterval(spskI);document.body.style.transform='';}},40);
    // Visual effect
    var sparkDiv=document.getElementById('sparkEffect');
    if(!sparkDiv){
        sparkDiv=document.createElement('div');sparkDiv.id='sparkEffect';
        sparkDiv.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:90;background:radial-gradient(circle,rgba(255,200,0,.15),transparent 70%);animation:szBarFlash 0.3s ease-out 3';
        document.body.appendChild(sparkDiv);
    }
    sparkDiv.style.display='block';
    setTimeout(function(){if(sparkDiv)sparkDiv.style.display='none';},900);
}

// SNAP BACK (press G) - smash enemy far away (reset neutral)
function useSnapBack(){
    if(ki1<600||gameOver||cd1>0||gamePaused)return;
    ki1-=600;cd1=40;
    if(p1&&p2){
        sfx('chargeRelease');playVoiceClip('snapback');
        // Impact shake
        var sbsk=0;var sbskI=setInterval(function(){sbsk++;document.body.style.transform='translate('+(Math.random()*5-2.5)+'px,0)';if(sbsk>=6){clearInterval(sbskI);document.body.style.transform='';}},35);
        st1='heavyKick';at1=0;
        doHit(p1,p2,true,'heavyKick',true);
        // Extra knockback
        var push=new THREE.Vector3().subVectors(p2.position,p1.position).normalize().multiplyScalar(8);
        p2.position.add(push);
    }
}


// ======== METEOR SMASH (press X) - slam enemy to ground ========
function useMeteorSmash(){
    if(ki1<1050||gameOver||cd1>0||gamePaused)return;
    ki1-=1050;cd1=45;
    sfx('hpunch');playVoiceClip('meteorsmash');
    // Meteor impact cinematic
    setTimeout(function(){
        var msFlash=document.createElement('div');msFlash.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:radial-gradient(circle at 50% 80%,rgba(255,100,0,0.2),transparent 50%);transition:opacity 0.3s';
        document.body.appendChild(msFlash);setTimeout(function(){msFlash.style.opacity='0';},200);setTimeout(function(){msFlash.remove();},500);
        var msk=0;var mskI=setInterval(function(){msk++;document.body.style.transform='translate(0,'+(Math.random()*6-3)+'px)';if(msk>=8){clearInterval(mskI);document.body.style.transform='';}},30);
    },200);
    if(p1&&p2){
        st1='heavyKick';at1=0;
        // Teleport above enemy
        p1.position.x=p2.position.x;
        p1.position.y=p2.position.y+6;
        p1.position.z=p2.position.z;
        setTimeout(function(){
            if(!gameOver){
                doHit(p1,p2,true,'heavyKick',true);
                p2.position.y=1;
                v2.y=-2;
                sfx('chargeRelease');
                combo1++;
                if(combo1>1)showC(combo1,true);
            }
        },200);
    }
}

// ======== ENERGY BURST (press B) - AOE explosion around player ========
function useEnergyBurst(){
    if(ki1<1350||gameOver||cd1>0||gamePaused)return;
    ki1-=1350;cd1=50;
    sfx('supercharge');playVoiceClip('energyburst');
    // Burst ring effect
    var ebRing=document.createElement('div');ebRing.style.cssText='position:fixed;top:50%;left:50%;width:10px;height:10px;border-radius:50%;border:3px solid rgba(255,170,0,0.4);z-index:96;pointer-events:none;transform:translate(-50%,-50%);transition:all 0.4s ease-out';
    document.body.appendChild(ebRing);
    setTimeout(function(){ebRing.style.width='80vw';ebRing.style.height='80vw';ebRing.style.opacity='0';ebRing.style.borderWidth='1px';},10);
    setTimeout(function(){ebRing.remove();},500);
    if(p1&&p2){
        st1='ki';at1=0;
        // Create explosion sphere
        var expGeo=new THREE.SphereGeometry(5,16,16);
        var expMat=new THREE.MeshBasicMaterial({color:0xffaa00,transparent:true,opacity:0.6,side:THREE.DoubleSide});
        var exp=new THREE.Mesh(expGeo,expMat);
        exp.position.copy(p1.position);exp.position.y+=2;
        scene.add(exp);
        // Expand and fade
        var expT=0;
        var expInt=setInterval(function(){
            expT++;
            exp.scale.set(1+expT*0.3,1+expT*0.3,1+expT*0.3);
            exp.material.opacity=0.6-expT*0.04;
            if(expT>=15){clearInterval(expInt);scene.remove(exp);}
        },30);
        // Hit if close
        if(p1.position.distanceTo(p2.position)<8){
            var dmg=624*(stats1?stats1.dmgMul:1);
            hp2-=dmg;if(hp2<0)hp2=0;
            document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';
            var push=new THREE.Vector3().subVectors(p2.position,p1.position).normalize().multiplyScalar(6);
            p2.position.add(push);
            sfx('chargeRelease');
            combo1++;if(combo1>1)showC(combo1,true);
        }
    }
}

// ======== SPIRIT BOMB (press H) - big slow projectile, massive damage ========
function useSpiritBomb(){
    if(ki1<7200||gameOver||cd1>0||gamePaused)return;
    ki1-=7200;cd1=120;
    sfx('kamehameha');playVoiceClip('spiritbomb');
    // Cinematic effect
    var sBars=document.getElementById('kameCineBars');
    if(!sBars){sBars=document.createElement('div');sBars.id='kameCineBars';sBars.innerHTML='<div id="kcBarTop" style="position:fixed;top:0;left:0;width:100%;height:0;background:#000;z-index:95;transition:height 0.3s"></div><div id="kcBarBot" style="position:fixed;bottom:0;left:0;width:100%;height:0;background:#000;z-index:95;transition:height 0.3s"></div>';document.body.appendChild(sBars);}
    document.getElementById('kcBarTop').style.height='50px';document.getElementById('kcBarBot').style.height='50px';
    setTimeout(function(){document.getElementById('kcBarTop').style.height='0';document.getElementById('kcBarBot').style.height='0';},2000);
    // Camera zoom
    if(camera){var of=camera.fov;camera.fov=40;camera.updateProjectionMatrix();setTimeout(function(){camera.fov=of;camera.updateProjectionMatrix();},1500);}
    // Slow mo flash
    var gc2=document.getElementById('game');if(gc2)gc2.style.filter='saturate(0.35) contrast(1.15) brightness(1.0)';
    setTimeout(function(){if(gc2)gc2.style.filter=getMapFilter();},1500);
    if(p1&&p2){
        st1='ki';at1=0;
        var g=new THREE.SphereGeometry(1.5,16,16);
        var m=new THREE.MeshBasicMaterial({color:0x66ccff,transparent:true,opacity:0.7});
        var sb=new THREE.Mesh(g,m);
        sb.position.copy(p1.position);sb.position.y+=5;
        // Inner glow
        var gl=new THREE.Mesh(new THREE.SphereGeometry(2.2,12,12),new THREE.MeshBasicMaterial({color:0xaaeeff,transparent:true,opacity:0.2}));
        sb.add(gl);
        // Outer glow
        var gl2=new THREE.Mesh(new THREE.SphereGeometry(3,10,10),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.08}));
        sb.add(gl2);
        scene.add(sb);
        var dir=new THREE.Vector3().subVectors(p2.position,sb.position).normalize();
        blasts.push({mesh:sb,dir:dir,isP1:true,life:200,size:4,dmg:1300*(stats1?stats1.dmgMul:1)});
    }
}

// ======== KAIOKEN RUSH (press Y) - speed boost + auto combo ========
function useKaiokenRush(){
    if(ki1<1500||gameOver||cd1>0||gamePaused)return;
    ki1-=1500;cd1=60;
    sfx('dragonrush');playVoiceClip('kaioken');
    // Red flash cinematic
    var kkFlash=document.createElement('div');kkFlash.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(255,0,0,0.2);z-index:96;pointer-events:none;transition:opacity 0.8s';
    document.body.appendChild(kkFlash);setTimeout(function(){kkFlash.style.opacity='0';},200);setTimeout(function(){kkFlash.remove();},1000);
    if(p1&&p2){
        st1='run';at1=0;
        // Red aura flash
        var gc=document.getElementById('game');
        if(gc)gc.style.filter='saturate(0.4) contrast(1.3) brightness(1.1) hue-rotate(-10deg)';
        setTimeout(function(){if(gc)gc.style.filter=getMapFilter();},1500);
        // Rush: 6 rapid hits
        var rushAtks=['lightPunch','lightKick','lightPunch','lightKick','heavyPunch','heavyKick'];
        rushAtks.forEach(function(atk,i){
            setTimeout(function(){
                if(!gameOver){
                    var dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
                    p1.position.add(dir.multiplyScalar(0.6));
                    st1=atk;at1=0;doHit(p1,p2,true,atk,i>=4);
                    sfx(atk.includes('Punch')?'lpunch':'lkick');
                    combo1++;if(combo1>1)showC(combo1,true);
                }
            },i*120);
        });
    }
}

// ======== FINAL FLASH (press N) - wide beam, high damage ========
function useFinalFlash(){
    if(ki1<5850||gameOver||cd1>0||gamePaused)return;
    ki1-=5850;cd1=90;
    sfx('kamehameha');playVoiceClip('finalflash');
    // Cinematic flash
    var ffFlash=document.createElement('div');ffFlash.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(255,255,0,0.2);z-index:96;pointer-events:none;transition:opacity 0.5s';
    document.body.appendChild(ffFlash);setTimeout(function(){ffFlash.style.opacity='0';},100);setTimeout(function(){ffFlash.remove();},600);
    // Screen shake
    var fsk=0;var fskI=setInterval(function(){fsk++;document.body.style.transform='translate('+(Math.random()*6-3)+'px,'+(Math.random()*4-2)+'px)';if(fsk>=12){clearInterval(fskI);document.body.style.transform='';}},40);
    if(p1&&p2){
        st1='ki';at1=0;
        var dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
        // Create wide beam (multiple parallel projectiles)
        for(var i=-2;i<=2;i++){
            (function(offset){
                setTimeout(function(){
                    var g=new THREE.SphereGeometry(0.4,8,8);
                    var m=new THREE.MeshBasicMaterial({color:0xffff00,transparent:true,opacity:0.8});
                    var b=new THREE.Mesh(g,m);
                    b.position.copy(p1.position);b.position.y+=2+offset*0.5;
                    var gl=new THREE.Mesh(new THREE.SphereGeometry(0.7,6,6),new THREE.MeshBasicMaterial({color:0xffdd44,transparent:true,opacity:0.25}));
                    b.add(gl);
                    scene.add(b);
                    blasts.push({mesh:b,dir:dir.clone(),isP1:true,life:90,size:1.5,dmg:416*(stats1?stats1.dmgMul:1)});
                },Math.abs(offset)*40);
            })(i);
        }
    }
}

// Override updateP1 to add super dash and sparking effects
(function(){
    var _origUpdateP1_sz=updateP1;
    updateP1=function(){
        if(gamePaused)return;
        _origUpdateP1_sz();
        // Super Dash: fly toward enemy
        if(superDashing1&&p1&&p2){
            var dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
            p1.position.add(dir.multiplyScalar(0.8));
            // Auto-attack when close
            if(p1.position.distanceTo(p2.position)<4){
                superDashing1=false;
                st1='heavyPunch';at1=0;cd1=20;
                doHit(p1,p2,true,'heavyPunch',false);
                sfx('lpunch');
            }
        }
        // Sparking: regen HP and KI
        if(sparkingActive1){
            sparkingTimer1--;
            var maxHp=stats1?stats1.hp:100;
            var maxKi=stats1?stats1.kiMax:100;
            hp1=Math.min(maxHp,hp1+maxHp*0.001); // slow HP regen
            ki1=Math.min(maxKi,ki1+50); // KI regen boost
            if(sparkingTimer1<=0)sparkingActive1=false;
        }
        // Vanish cooldown
        if(vanishCooldown1>0)vanishCooldown1--;
    };
})();

// Override updateCPU to pause
(function(){
    var _origUpdateCPU_sz=updateCPU;
    updateCPU=function(){
        if(gamePaused)return;
        _origUpdateCPU_sz();
    };
})();

// Override doHit for combo scaling
(function(){
    var _origDoHit=doHit;
    doHit=function(atk,def,isP1,type,charged){
        // Apply combo scaling
        var cc=isP1?combo1:combo2;
        var scale=comboDmgScale(cc);
        // We scale by temporarily modifying dmgMul, then restoring
        var atkStats=isP1?stats1:stats2;
        var origMul=atkStats?atkStats.dmgMul:1;
        if(atkStats)atkStats.dmgMul=origMul*scale;
        // Sparking damage boost
        if(isP1&&sparkingActive1&&atkStats)atkStats.dmgMul*=1.3;
        _origDoHit(atk,def,isP1,type,charged);
        // Restore
        if(atkStats)atkStats.dmgMul=origMul;
    };
})();

// Add new key bindings
(function(){
    addEventListener('keydown',function(e){
        if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
        var k=e.key.toLowerCase();
        if(k==='v'){e.preventDefault();useVanish();}
        
        if(k==='5'||k==='f'){e.preventDefault();useSparkingBlast();}
        
        
        
        if(k==='h'){e.preventDefault();useSpiritBomb();}
        
        if(k==='n'){e.preventDefault();useFinalFlash();}
        if(k==='escape'||k==='p'){e.preventDefault();togglePause();}
    });
})();

// ========== PAUSE MENU ==========
function togglePause(){
    if(gameOver)return;
    // Only pause during gameplay (when hud is visible)
    var hud=document.getElementById('hud');
    if(!hud||hud.style.display==='none')return;

    gamePaused=!gamePaused;
    var old=document.getElementById('pauseMenu');
    if(gamePaused){
        if(old)old.remove();
        var pm=document.createElement('div');pm.id='pauseMenu';
        pm.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.8);z-index:2000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Arial Black,sans-serif;';
        pm.innerHTML=
            '<div style="color:#ffd700;font-size:2.5em;text-shadow:0 0 20px #f80;margin-bottom:30px">PAUSA</div>'+
            '<div style="display:flex;flex-direction:column;gap:12px;width:280px">'+
                '<button onclick="togglePause()" style="background:linear-gradient(135deg,rgba(0,200,100,.4),rgba(0,150,50,.3));color:#fff;font-size:1.1em;font-weight:bold;padding:14px;border:2px solid rgba(0,255,100,.5);border-radius:8px;cursor:pointer;font-family:Arial Black">CONTINUAR</button>'+
                '<button onclick="togglePause();restartMatch()" style="background:linear-gradient(135deg,rgba(255,100,0,.3),rgba(255,0,0,.2));color:#fff;font-size:1.1em;font-weight:bold;padding:14px;border:2px solid rgba(255,215,0,.5);border-radius:8px;cursor:pointer;font-family:Arial Black">REINICIAR</button>'+
                '<button onclick="togglePause();showComboList()" style="background:linear-gradient(135deg,rgba(200,0,200,.3),rgba(150,0,150,.2));color:#f0f;font-size:1.1em;font-weight:bold;padding:14px;border:2px solid rgba(200,0,200,.5);border-radius:8px;cursor:pointer;font-family:Arial Black">LISTA DE COMBOS</button>'+
                '<button onclick="togglePause();backToMenu()" style="background:rgba(0,0,0,.5);color:#fff;font-size:1.1em;font-weight:bold;padding:14px;border:2px solid #555;border-radius:8px;cursor:pointer;font-family:Arial Black">VOLTAR AO MENU</button>'+
            '</div>'+
            '<div style="margin-top:30px;color:#888;font-size:.7em;text-align:center;line-height:1.8">'+
                'ESC/P = Pausar | TAB/C = Lista de Combos<br>'+
                'V = Vanish (30 Ki) - Teleporta atras do inimigo<br>H = Spirit Bomb (80 Ki) | N = Final Flash (65 Ki)<br>'+
                ''+
                ''+
                'F/5 = Sparking Blast - Regenera vida e ki<br>'+
                '1 = Kamehameha | 2 = Teleporte | 3 = Rush | 4 = Barreira<br>'+
                'MOUSE ESQ = Soco/Chute | MOUSE DIR = Ki Blast<br>'+
                'WASD = Mover | SPACE = Pular | R = Carregar Ki'+
            '</div>';
        document.body.appendChild(pm);
    } else {
        if(old)old.remove();
    }
}

// Show combo counter with Sparking Zero style
(function(){
    var _origShowC=typeof showC==='function'?showC:null;
    showC=function(count,isP1){
        var old=document.getElementById('comboDisp'+(isP1?'1':'2'));
        if(old)old.remove();
        var d=document.createElement('div');
        d.id='comboDisp'+(isP1?'1':'2');
        var x=isP1?'15%':'85%';
        var col=count>=10?'#ffd700':count>=5?'#ff6b00':'#fff';
        var size=Math.min(3,1.2+count*0.15);
        d.style.cssText='position:fixed;top:40%;left:'+x+';transform:translate(-50%,-50%);z-index:200;text-align:center;pointer-events:none;font-family:Arial Black,sans-serif;';
        d.innerHTML='<div style="font-size:'+size+'em;color:'+col+';text-shadow:0 0 15px rgba(255,100,0,.8),2px 2px 4px #000">'+count+'</div>'+
            '<div style="font-size:.7em;color:#ff6b00;text-shadow:1px 1px 3px #000;letter-spacing:3px">COMBO</div>'+
            (count>=10?'<div style="font-size:.5em;color:#ffd700;margin-top:2px">INCREDIBLE!</div>':'')+
            (count>=5&&count<10?'<div style="font-size:.5em;color:#ff6b00;margin-top:2px">GREAT!</div>':'');
        document.body.appendChild(d);
        setTimeout(function(){if(d.parentNode)d.remove();},1500);
    };
})();



// ========== COMBO LIST ==========
function showComboList(){
    var old=document.getElementById('comboListPanel');if(old){old.remove();return;}
    var p=document.createElement('div');p.id='comboListPanel';
    p.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.92);z-index:3000;overflow-y:auto;font-family:Arial Black,sans-serif;color:#fff;padding:20px;box-sizing:border-box';
    p.innerHTML='<div style="max-width:800px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:15px"><h1 style="color:#ffd700;font-size:1.6em;text-shadow:0 0 15px #f80;margin:0">LISTA DE COMBOS</h1><button id="clCloseBtn" style="background:#f00;color:#fff;border:none;padding:8px 20px;border-radius:6px;cursor:pointer;font-family:Arial Black;font-size:1em">FECHAR [X]</button></div><div style="margin-bottom:15px;background:rgba(255,100,0,.1);border:2px solid rgba(255,100,0,.4);border-radius:10px;padding:12px"><h2 style="color:rgba(255,100,0,1);font-size:1.1em;margin:0 0 8px 0;border-bottom:1px solid rgba(255,100,0,.3);padding-bottom:4px">ATAQUES BASICOS</h2><table style="width:100%;border-collapse:collapse"><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#ffd700;width:30%">Mouse Esq (rapido)</td><td style="padding:6px;color:#fff;width:25%">Soco/Chute leve</td><td style="padding:6px;color:#aaa;font-size:.85em">Rapido, pouco dano, bom pra combo</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#ffd700;width:30%">Mouse Esq (segurar)</td><td style="padding:6px;color:#fff;width:25%">Charge Attack</td><td style="padding:6px;color:#aaa;font-size:.85em">Mais dano, mais knockback</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#ffd700;width:30%">Mouse Dir (rapido)</td><td style="padding:6px;color:#fff;width:25%">Ki Blast</td><td style="padding:6px;color:#aaa;font-size:.85em">Projetil de energia, 20 Ki</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#ffd700;width:30%">Mouse Dir (segurar)</td><td style="padding:6px;color:#fff;width:25%">Ki Blast Grande</td><td style="padding:6px;color:#aaa;font-size:.85em">Projetil forte, 40 Ki</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#ffd700;width:30%">Ambos Mouse</td><td style="padding:6px;color:#fff;width:25%">Carregar Ki</td><td style="padding:6px;color:#aaa;font-size:.85em">Segure ambos pra carregar</td></tr></table></div><div style="margin-bottom:15px;background:rgba(0,100,255,.1);border:2px solid rgba(0,100,255,.4);border-radius:10px;padding:12px"><h2 style="color:rgba(0,100,255,1);font-size:1.1em;margin:0 0 8px 0;border-bottom:1px solid rgba(0,100,255,.3);padding-bottom:4px">MOVIMENTO</h2><table style="width:100%;border-collapse:collapse"><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#0af;width:30%">W/A/S/D</td><td style="padding:6px;color:#fff;width:25%">Mover</td><td style="padding:6px;color:#aaa;font-size:.85em">Todas as direcoes</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#0af;width:30%">SPACE</td><td style="padding:6px;color:#fff;width:25%">Pular/Voar</td><td style="padding:6px;color:#aaa;font-size:.85em">Segure pra voar (gasta Ki)</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#0af;width:30%">V</td><td style="padding:6px;color:#fff;width:25%">Vanish (30 Ki)</td><td style="padding:6px;color:#aaa;font-size:.85em">Teleporta ATRAS e ataca</td></tr></table></div><div style="margin-bottom:15px;background:rgba(200,0,200,.1);border:2px solid rgba(200,0,200,.4);border-radius:10px;padding:12px"><h2 style="color:rgba(200,0,200,1);font-size:1.1em;margin:0 0 8px 0;border-bottom:1px solid rgba(200,0,200,.3);padding-bottom:4px">ESPECIAIS & SPARKING</h2><table style="width:100%;border-collapse:collapse"><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#f0f;width:30%">1</td><td style="padding:6px;color:#fff;width:25%">Kamehameha (50 Ki)</td><td style="padding:6px;color:#aaa;font-size:.85em">Projetil massivo, alto dano</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#f0f;width:30%">2</td><td style="padding:6px;color:#fff;width:25%">Teletransporte (30 Ki)</td><td style="padding:6px;color:#aaa;font-size:.85em">Teleporta na frente</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#f0f;width:30%">3</td><td style="padding:6px;color:#fff;width:25%">Dragon Rush (40 Ki)</td><td style="padding:6px;color:#aaa;font-size:.85em">Investida unblockable!</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#f0f;width:30%">4</td><td style="padding:6px;color:#fff;width:25%">Barreira (25 Ki)</td><td style="padding:6px;color:#aaa;font-size:.85em">Escudo reduz 70% dano</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#f0f;width:30%">R</td><td style="padding:6px;color:#fff;width:25%">Carregar Ki</td><td style="padding:6px;color:#aaa;font-size:.85em">Segure pra carregar rapido</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#ffd700;width:30%">F/5</td><td style="padding:6px;color:#fff;width:25%">Sparking Blast</td><td style="padding:6px;color:#aaa;font-size:.85em">Regen HP+Ki, +30% dano 10s</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#f0f;width:30%">H</td><td style="padding:6px;color:#fff;width:25%">Spirit Bomb (80 Ki)</td><td style="padding:6px;color:#aaa;font-size:.85em">Projetil massivo lento, dano enorme</td></tr><tr style="border-bottom:1px solid rgba(255,255,255,.1)"><td style="padding:6px;color:#f0f;width:30%">N</td><td style="padding:6px;color:#fff;width:25%">Final Flash (65 Ki)</td><td style="padding:6px;color:#aaa;font-size:.85em">Beam largo, 5 projeteis</td></tr></table></div><div style="margin-bottom:15px;background:rgba(255,0,0,.1);border:2px solid rgba(255,0,0,.4);border-radius:10px;padding:12px"><h2 style="color:#f44;font-size:1.1em;margin:0 0 8px 0;border-bottom:1px solid rgba(255,0,0,.3);padding-bottom:4px">GUIA DE COMBOS</h2><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #ff6b00"><div style="color:#ff6b00;font-weight:bold">Combo Basico</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">Esq x3 &rarr; Esq (segurar)</div><div style="color:#aaa;font-size:.8em">3 leves + 1 pesado = knockback</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #ff6b00"><div style="color:#ff6b00;font-weight:bold">Combo Aereo</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">SPACE &rarr; Esq x2 &rarr; segurar</div><div style="color:#aaa;font-size:.8em">Pula, 2 socos no ar, pesado</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #0af"><div style="color:#0af;font-weight:bold">Vanish Combo</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">Esq x2 &rarr; V &rarr; segurar</div><div style="color:#aaa;font-size:.8em">2 socos, vanish atras, pesado</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #f0f"><div style="color:#f0f;font-weight:bold">Dragon Rush Mix</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">Esq &rarr; 3 &rarr; Esq x2</div><div style="color:#aaa;font-size:.8em">Soco, Rush unblockable, 2 socos</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #f0f"><div style="color:#f0f;font-weight:bold">Snap Back Reset</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">G &rarr; E &rarr; Esq x3</div><div style="color:#aaa;font-size:.8em">Empurra, dash, combo novo</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #ffd700"><div style="color:#ffd700;font-weight:bold">Sparking Combo</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">F &rarr; Esq x3 &rarr; V &rarr; 1</div><div style="color:#aaa;font-size:.8em">Sparking+combo+vanish+Kame (+30%)</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #ffd700"><div style="color:#ffd700;font-weight:bold">Combo Infinito*</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">Esq &rarr; V &rarr; repetir</div><div style="color:#aaa;font-size:.8em">Alterna socos e vanish (muito Ki!)</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #0f0"><div style="color:#0f0;font-weight:bold">Barrier Bait</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">4 &rarr; espera ataque &rarr; V &rarr; Esq x3 &rarr; 1</div><div style="color:#aaa;font-size:.8em">Barreira, vanish na reacao, combo+Kame</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #0f0"><div style="color:#0f0;font-weight:bold">Ki Trap</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">Dir x3 &rarr; V &rarr; Esq x2 &rarr; 3</div><div style="color:#aaa;font-size:.8em">3 ki blasts, vanish, 2 socos, Dragon Rush</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #0f0"><div style="color:#0f0;font-weight:bold">Rush Mix-Up</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">3 &rarr; V &rarr; 3 &rarr; segurar</div><div style="color:#aaa;font-size:.8em">Rush, vanish, rush de novo, pesado</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #0f0"><div style="color:#0f0;font-weight:bold">Stagger Pressure</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">Esq &rarr; pausa &rarr; Esq &rarr; pausa &rarr; Esq &rarr; segurar</div><div style="color:#aaa;font-size:.8em">Socos com pausas pra confundir, finaliza pesado</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #f00"><div style="color:#f00;font-weight:bold">TOD (Touch of Death)</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">F &rarr; E &rarr; Esq x3 &rarr; V &rarr; Esq x2 &rarr; 1</div><div style="color:#aaa;font-size:.8em">Sparking+Dash+Combo+Vanish+Kame=KO!</div></div><div style="margin-bottom:10px;padding:8px 10px;background:rgba(0,0,0,.3);border-radius:6px;border-left:4px solid #f00"><div style="color:#f00;font-weight:bold">Ultimate Combo</div><div style="color:#fff;font-size:.9em;margin:3px 0;font-family:monospace;background:rgba(255,255,255,.05);padding:4px 6px;border-radius:3px">F &rarr; Esq x3 &rarr; 3 &rarr; V &rarr; Esq x2 &rarr; 1 &rarr; G</div><div style="color:#aaa;font-size:.8em">O combo mais devastador!</div></div><div style="color:#888;font-size:.7em;margin-top:8px;font-style:italic">* Combo scaling: mais hits = menos dano por hit (min 30%)</div></div><div style="margin-bottom:15px;background:rgba(0,200,0,.1);border:2px solid rgba(0,200,0,.4);border-radius:10px;padding:12px"><h2 style="color:#4f4;font-size:1.1em;margin:0 0 8px 0">DICAS</h2><ul style="color:#ccc;font-size:.85em;line-height:1.8;margin:0;padding-left:20px"><li><b style="color:#ffd700">Sparking (F)</b> com pouca vida pra regenerar!</li><li><b style="color:#0af">Vanish (V)</b> e a melhor ferramenta de combo</li><li><b style="color:#f0f">Dragon Rush (3)</b> nao pode ser bloqueado!</li><li>Segure <b style="color:#4f4">ambos mouse</b> pra carregar Ki</li></ul></div><div style="text-align:center;margin:15px 0"><button id="clCloseBtn2" style="background:linear-gradient(135deg,#f80,#f00);color:#fff;font-size:1em;font-weight:bold;padding:10px 35px;border:2px solid #ffd700;border-radius:8px;cursor:pointer;font-family:Arial Black">FECHAR</button></div></div>';
    p.querySelector('#clCloseBtn').onclick=function(){p.remove();};
    var cb2=p.querySelector('#clCloseBtn2');if(cb2)cb2.onclick=function(){p.remove();};
    document.body.appendChild(p);
}

addEventListener('keydown',function(e){
    if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
    if(e.key==='Tab'){e.preventDefault();showComboList();}
    if(e.key.toLowerCase()==='c'&&!e.ctrlKey){
        var hud=document.getElementById('hud');
        if(hud&&hud.style.display!=='none'){showComboList();}
    }
});



// ========== SETTINGS / CONFIGURACOES ==========
var gameSettings={
    keys:{
        up:'w', down:'s', left:'a', right:'d',
        jump:'space', chargeKi:'r',
        vanish:'v', superDash:'e', snapBack:'g', sparking:'f',
        sp1:'1', sp2:'2', sp3:'3', sp4:'4',
        pause:'escape'
    },
    graphics:{
        shadows:true, particles:true, quality:'high'
    }
};

// Load saved settings
(function(){
    try{
        var s=localStorage.getItem('dbfz_settings');
        if(s){var d=JSON.parse(s);if(d.keys)gameSettings.keys=d.keys;if(d.graphics)gameSettings.graphics=d.graphics;}
    }catch(e){}
})();

function saveSettings(){
    try{localStorage.setItem('dbfz_settings',JSON.stringify(gameSettings));}catch(e){}
}

function showSettings(){
    var old=document.getElementById('settingsPanel');if(old){old.remove();return;}
    var p=document.createElement('div');p.id='settingsPanel';
    p.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.92);z-index:3000;overflow-y:auto;font-family:Arial Black,sans-serif;color:#fff;padding:20px;box-sizing:border-box';

    var ks=gameSettings.keys;
    var gs=gameSettings.graphics;

    var html='<div style="max-width:700px;margin:0 auto">';
    html+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px"><h1 style="color:#ffd700;font-size:1.6em;text-shadow:0 0 15px #f80;margin:0">CONFIGURACOES</h1><button id="stCloseBtn" style="background:#f00;color:#fff;border:none;padding:8px 20px;border-radius:6px;cursor:pointer;font-family:Arial Black;font-size:1em">FECHAR [X]</button></div>';

    // CONTROLS SECTION
    html+='<div style="margin-bottom:20px;background:rgba(0,100,255,.1);border:2px solid rgba(0,100,255,.4);border-radius:10px;padding:15px">';
    html+='<h2 style="color:#0af;font-size:1.2em;margin:0 0 12px 0;border-bottom:1px solid rgba(0,100,255,.3);padding-bottom:5px">CONTROLES</h2>';
    html+='<div style="color:#888;font-size:.75em;margin-bottom:10px">Clique no botao e aperte a nova tecla para mudar</div>';

    var keyList=[
        ['up','Cima'],['down','Baixo'],['left','Esquerda'],['right','Direita'],
        ['jump','Pular/Voar'],['chargeKi','Carregar Ki'],
        ['vanish','Vanish'],['superDash','Super Dash'],['snapBack','Snap Back'],['sparking','Sparking Blast'],
        ['sp1','Especial 1 (Kamehameha)'],['sp2','Especial 2 (Teleporte)'],['sp3','Especial 3 (Rush)'],['sp4','Especial 4 (Barreira)'],
        ['pause','Pausar']
    ];

    html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
    for(var i=0;i<keyList.length;i++){
        var kid=keyList[i][0];
        var klabel=keyList[i][1];
        var kval=ks[kid]||'?';
        var dispVal=kval==='space'?'SPACE':kval==='escape'?'ESC':kval.toUpperCase();
        html+='<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(0,0,0,.3);border-radius:4px">';
        html+='<span style="color:#ccc;font-size:.8em">'+klabel+'</span>';
        html+='<button class="keyBindBtn" data-key="'+kid+'" style="background:rgba(255,215,0,.15);color:#ffd700;border:1px solid rgba(255,215,0,.4);padding:4px 12px;border-radius:4px;cursor:pointer;font-family:monospace;font-size:.85em;min-width:50px;text-align:center">'+dispVal+'</button>';
        html+='</div>';
    }
    html+='</div>';
    html+='<div style="margin-top:10px;text-align:center"><button id="resetKeysBtn" style="background:rgba(255,0,0,.2);color:#f88;border:1px solid rgba(255,0,0,.4);padding:6px 20px;border-radius:4px;cursor:pointer;font-family:Arial Black;font-size:.8em">RESETAR CONTROLES</button></div>';
    html+='</div>';

    // GRAPHICS SECTION
    html+='<div style="margin-bottom:20px;background:rgba(0,200,0,.1);border:2px solid rgba(0,200,0,.4);border-radius:10px;padding:15px">';
    html+='<h2 style="color:#4f4;font-size:1.2em;margin:0 0 12px 0;border-bottom:1px solid rgba(0,200,0,.3);padding-bottom:5px">GRAFICOS</h2>';

    html+='<div style="display:flex;flex-direction:column;gap:10px">';

    // Quality
    html+='<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(0,0,0,.3);border-radius:4px">';
    html+='<span style="color:#ccc;font-size:.85em">Qualidade</span>';
    html+='<div style="display:flex;gap:6px">';
    var quals=['low','medium','high','unreal'];
    var qLabels=['BAIXA','MEDIA','ALTA','UNREAL'];
    for(var q=0;q<4;q++){
        var sel=gs.quality===quals[q];
        var isUnreal=quals[q]==='unreal';
        var btnStyle='background:'+(sel?'rgba(0,255,0,.3)':'rgba(0,0,0,.3)')+';color:'+(sel?'#4f4':'#888')+';border:1px solid '+(sel?'#4f4':'#555')+';padding:4px 10px;border-radius:4px;cursor:pointer;font-family:Arial Black;font-size:.75em';
        if(isUnreal){btnStyle='background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;border:2px solid #a78bfa;padding:4px 10px;border-radius:6px;cursor:pointer;font-family:Arial Black;font-size:.75em;box-shadow:0 0 15px rgba(118,75,162,0.5);font-weight:bold';}
        html+='<button class="qualBtn" data-quality="'+quals[q]+'" style="'+btnStyle+'">'+qLabels[q]+'</button>';
    }
    html+='</div></div>';

    // Shadows toggle
    html+='<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(0,0,0,.3);border-radius:4px">';
    html+='<span style="color:#ccc;font-size:.85em">Sombras</span>';
    html+='<button id="shadowToggle" style="background:'+(gs.shadows?'rgba(0,255,0,.3)':'rgba(255,0,0,.2)')+';color:'+(gs.shadows?'#4f4':'#f88')+';border:1px solid '+(gs.shadows?'#4f4':'#f44')+';padding:4px 14px;border-radius:4px;cursor:pointer;font-family:Arial Black;font-size:.8em">'+(gs.shadows?'ON':'OFF')+'</button>';
    html+='</div>';

    // Particles toggle
    html+='<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(0,0,0,.3);border-radius:4px">';
    html+='<span style="color:#ccc;font-size:.85em">Particulas</span>';
    html+='<button id="particleToggle" style="background:'+(gs.particles?'rgba(0,255,0,.3)':'rgba(255,0,0,.2)')+';color:'+(gs.particles?'#4f4':'#f88')+';border:1px solid '+(gs.particles?'#4f4':'#f44')+';padding:4px 14px;border-radius:4px;cursor:pointer;font-family:Arial Black;font-size:.8em">'+(gs.particles?'ON':'OFF')+'</button>';
    html+='</div>';

    html+='</div></div>';

    // Save button
    html+='<div style="text-align:center;margin:20px 0"><button id="saveSettingsBtn" style="background:linear-gradient(135deg,#f80,#f00);color:#fff;font-size:1.1em;font-weight:bold;padding:12px 40px;border:2px solid #ffd700;border-radius:8px;cursor:pointer;font-family:Arial Black">SALVAR & FECHAR</button></div>';
    html+='</div>';

    p.innerHTML=html;

    // Event: close
    p.querySelector('#stCloseBtn').onclick=function(){p.remove();};
    p.querySelector('#saveSettingsBtn').onclick=function(){saveSettings();p.remove();applyGraphicsSettings();};

    // Event: key rebinding
    var keyBtns=p.querySelectorAll('.keyBindBtn');
    keyBtns.forEach(function(btn){
        btn.onclick=function(){
            var self=this;
            self.textContent='...';
            self.style.background='rgba(255,100,0,.4)';
            self.style.color='#fff';
            var handler=function(ev){
                ev.preventDefault();ev.stopPropagation();
                var newKey=ev.key.toLowerCase();
                if(newKey===' ')newKey='space';
                gameSettings.keys[self.dataset.key]=newKey;
                self.textContent=newKey==='space'?'SPACE':newKey==='escape'?'ESC':newKey.toUpperCase();
                self.style.background='rgba(255,215,0,.15)';
                self.style.color='#ffd700';
                document.removeEventListener('keydown',handler,true);
                saveSettings();
            };
            document.addEventListener('keydown',handler,true);
        };
    });

    // Event: reset keys
    p.querySelector('#resetKeysBtn').onclick=function(){
        gameSettings.keys={up:'w',down:'s',left:'a',right:'d',jump:'space',chargeKi:'r',vanish:'v',superDash:'e',snapBack:'g',sparking:'f',sp1:'1',sp2:'2',sp3:'3',sp4:'4',pause:'escape'};
        saveSettings();
        p.remove();
        showSettings();
    };

    // Event: quality buttons
    var qualBtns=p.querySelectorAll('.qualBtn');
    qualBtns.forEach(function(btn){
        btn.onclick=function(){
            gameSettings.graphics.quality=this.dataset.quality;
            qualBtns.forEach(function(b){
                var s=b.dataset.quality===gameSettings.graphics.quality;
                b.style.background=s?'rgba(0,255,0,.3)':'rgba(0,0,0,.3)';
                b.style.color=s?'#4f4':'#888';
                b.style.borderColor=s?'#4f4':'#555';
            });
            saveSettings();
        };
    });

    // Event: shadow toggle
    p.querySelector('#shadowToggle').onclick=function(){
        gameSettings.graphics.shadows=!gameSettings.graphics.shadows;
        var on=gameSettings.graphics.shadows;
        this.textContent=on?'ON':'OFF';
        this.style.background=on?'rgba(0,255,0,.3)':'rgba(255,0,0,.2)';
        this.style.color=on?'#4f4':'#f88';
        this.style.borderColor=on?'#4f4':'#f44';
        saveSettings();
    };

    // Event: particle toggle
    p.querySelector('#particleToggle').onclick=function(){
        gameSettings.graphics.particles=!gameSettings.graphics.particles;
        var on=gameSettings.graphics.particles;
        this.textContent=on?'ON':'OFF';
        this.style.background=on?'rgba(0,255,0,.3)':'rgba(255,0,0,.2)';
        this.style.color=on?'#4f4':'#f88';
        this.style.borderColor=on?'#4f4':'#f44';
        saveSettings();
    };

    document.body.appendChild(p);
}

// Apply graphics settings to renderer
function applyGraphicsSettings(){
    if(typeof renderer==='undefined'||!renderer)return;
    var gs=gameSettings.graphics;
    renderer.shadowMap.enabled=gs.shadows;
    
    // Desabilitar UNREAL se não for selecionado
    if(gs.quality!=='unreal' && window.disableUnrealGraphics){
        window.disableUnrealGraphics();
    }
    
    if(gs.quality==='low'){
        renderer.setPixelRatio(0.75);
    } else if(gs.quality==='medium'){
        renderer.setPixelRatio(1);
    } else if(gs.quality==='unreal'){
        renderer.setPixelRatio(window.devicePixelRatio||1);
        console.log('[SETTINGS] Ativando UNREAL...');
        // Tentar ativar, com retry se falhar
        if(window.enhanceGraphics){
            var success = window.enhanceGraphics();
            if(!success){
                console.log('[SETTINGS] Tentando novamente em 1s...');
                setTimeout(function(){
                    if(window.enhanceGraphics){
                        window.enhanceGraphics();
                    }
                }, 1000);
            }
        }
    } else {
        renderer.setPixelRatio(window.devicePixelRatio||1);
    }
}

// Override key handlers to use custom bindings
(function(){
    var origKeyDown=null;
    addEventListener('keydown',function(e){
        var k=e.key.toLowerCase();
        if(k===' ')k='space';
        var ks=gameSettings.keys;
        // Map custom keys to game actions
        if(k===ks.vanish){e.preventDefault();useVanish();}
        if(k===ks.superDash){e.preventDefault();useSuperDash();}
        if(k===ks.snapBack){e.preventDefault();useSnapBack();}
        if(k===ks.sparking){e.preventDefault();useSparkingBlast();}
        if(k===ks.pause){e.preventDefault();togglePause();}
    });
})();

// ============ END V27 SPARKING ZERO ADDITIONS ============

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

// ============ PAUSE SYSTEM ============
var gamePaused = false;
function togglePause(){
    if(gameOver || !gameStarted) return;
    gamePaused = !gamePaused;
    var ps = document.getElementById('pauseScreen');
    if(ps) ps.style.display = gamePaused ? 'flex' : 'none';
}
function backToMenuFromPause(){
    gamePaused = false;
    var ps = document.getElementById('pauseScreen');
    if(ps) ps.style.display = 'none';
    if(typeof backToMenu === 'function') backToMenu();
}
document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && gameStarted && !gameOver) togglePause();
});

// ============ VICTORY SCREEN ============
function showVictoryScreen(winner, loser){
    var vs = document.getElementById('victoryScreen');
    if(!vs) return;
    var wn = document.getElementById('winnerName');
    var wt = document.getElementById('winText');
    var ms = document.getElementById('matchStats');
    if(wn) wn.textContent = winner;
    if(wt) wt.textContent = 'VENCE!';
    if(ms) ms.innerHTML = 'Tempo de luta: ' + Math.floor((Date.now() - (window._matchStartTime||Date.now()))/1000) + 's';
    setTimeout(function(){ vs.style.display = 'flex'; }, 2500);
}

