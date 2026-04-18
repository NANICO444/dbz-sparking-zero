// BGM System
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
