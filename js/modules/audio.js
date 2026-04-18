// Audio System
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

// Bokurano by Eve — loaded from file
let musicaJogo;
let musicReady=false;
(function(){
    musicaJogo=new Audio('/assets/audio/asset_1.mp3');
    musicaJogo.loop=true;
    musicaJogo.volume=1.0;
    musicaJogo.addEventListener('canplaythrough',function(){
        musicReady=true;
        console.log('[MUSIC] Bokurano loaded!');
    });
    musicaJogo.load();
})();

function playMenuMusic(){
    if(musicReady){
        musicaJogo.play().catch(function(e){console.log('[MUSIC] blocked, click to start');});
        menuMusicPlaying=true;
    }
}

function stopMenuMusic(){
    musicaJogo.pause();
    menuMusicPlaying=false;
}

// Start on first user interaction
function startMusic(){
    if(!menuMusicPlaying && musicReady){
        musicaJogo.play().then(function(){
            menuMusicPlaying=true;
            console.log('[MUSIC] Bokurano playing!');
        }).catch(function(){});
    }
}
document.addEventListener('click',startMusic);
document.addEventListener('keydown',startMusic);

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
