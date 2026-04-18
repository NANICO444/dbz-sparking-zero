// Voice Attack System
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
