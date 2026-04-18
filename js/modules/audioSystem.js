// ============================================================
// audioSystem.js — Plugin que SUBSTITUI o sistema de audio
// Carrega DEPOIS de game.js via monkey-patch (setTimeout 500ms)
// ============================================================

setTimeout(function(){
    'use strict';

    console.log('[AudioSystem] Inicializando sistema de audio avancado...');

    // ========================================================
    // 1. AUDIO MIXER — Buses separados
    // ========================================================
    var masterGain = actx.createGain();
    var bgmBus = actx.createGain();
    var sfxBus = actx.createGain();
    var voiceBus = actx.createGain();

    masterGain.gain.value = 1.0;
    bgmBus.gain.value = 0.7;
    sfxBus.gain.value = 0.9;
    voiceBus.gain.value = 0.8;

    masterGain.connect(actx.destination);
    bgmBus.connect(masterGain);
    sfxBus.connect(masterGain);
    voiceBus.connect(masterGain);

    // Expor globalmente
    window.masterGain = masterGain;
    window.bgmBus = bgmBus;
    window.sfxBus = sfxBus;
    window.voiceBus = voiceBus;

    // Volume control functions
    window.setMasterVolume = function(v){ masterGain.gain.value = Math.max(0, Math.min(1, v)); };
    window.setBGMVolume = function(v){ bgmBus.gain.value = Math.max(0, Math.min(1, v)); };
    window.setSFXVolume = function(v){ sfxBus.gain.value = Math.max(0, Math.min(1, v)); };
    window.setVoiceVolume = function(v){ voiceBus.gain.value = Math.max(0, Math.min(1, v)); };

    // ========================================================
    // UTILIDADES internas
    // ========================================================

    // Noise buffer generator (conecta ao sfxBus por padrao)
    function makeNoise(dur, vol, decay, bus){
        bus = bus || sfxBus;
        var buf = actx.createBuffer(1, actx.sampleRate * dur, actx.sampleRate);
        var d = buf.getChannelData(0);
        for(var i = 0; i < d.length; i++){
            d[i] = (Math.random() * 2 - 1) * vol * Math.exp(-i / (actx.sampleRate * decay));
        }
        var s = actx.createBufferSource();
        s.buffer = buf;
        var g = actx.createGain();
        g.gain.value = 1.0;
        s.connect(g);
        g.connect(bus);
        return { source: s, gain: g };
    }

    // Oscillator helper — conecta ao bus especificado
    function makeOsc(type, freq, dur, vol, bus){
        bus = bus || sfxBus;
        var t = actx.currentTime;
        var o = actx.createOscillator();
        var g = actx.createGain();
        o.type = type;
        o.frequency.value = freq;
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g);
        g.connect(bus);
        o.start(t);
        o.stop(t + dur);
        return { osc: o, gain: g };
    }

    // Sweep oscillator
    function makeSweep(type, freqStart, freqEnd, dur, vol, bus){
        bus = bus || sfxBus;
        var t = actx.currentTime;
        var o = actx.createOscillator();
        var g = actx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freqStart, t);
        o.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), t + dur);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g);
        g.connect(bus);
        o.start(t);
        o.stop(t + dur + 0.01);
        return { osc: o, gain: g };
    }

    // Simple convolver for reverb effect
    function createReverbBuffer(duration, decay){
        var len = actx.sampleRate * duration;
        var buf = actx.createBuffer(2, len, actx.sampleRate);
        for(var ch = 0; ch < 2; ch++){
            var d = buf.getChannelData(ch);
            for(var i = 0; i < len; i++){
                d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * decay));
            }
        }
        return buf;
    }

    // Pre-create reverb buffer
    var reverbBuffer = createReverbBuffer(1.5, 0.8);

    function createReverb(bus){
        bus = bus || sfxBus;
        var convolver = actx.createConvolver();
        convolver.buffer = reverbBuffer;
        var wetGain = actx.createGain();
        wetGain.gain.value = 0.3;
        convolver.connect(wetGain);
        wetGain.connect(bus);
        return convolver;
    }

    // Delay node
    function createDelay(time, feedback, bus){
        bus = bus || sfxBus;
        var delay = actx.createDelay(2.0);
        delay.delayTime.value = time;
        var fb = actx.createGain();
        fb.gain.value = feedback;
        var wet = actx.createGain();
        wet.gain.value = 0.25;
        delay.connect(fb);
        fb.connect(delay);
        delay.connect(wet);
        wet.connect(bus);
        return delay;
    }

    // ========================================================
    // 6. SPATIAL AUDIO basico
    // ========================================================
    function getSpatialPan(playerObj){
        // Retorna valor de pan entre -1 e 1 baseado na posicao X
        if(!playerObj || !playerObj.position) return 0;
        // Assume que a tela vai de -10 a 10 em X (ajustar conforme o jogo)
        var x = playerObj.position.x || 0;
        var pan = Math.max(-1, Math.min(1, x / 10));
        return pan;
    }

    function createSpatialPanner(playerObj){
        var panner = actx.createStereoPanner();
        panner.pan.value = getSpatialPan(playerObj);
        return panner;
    }

    // ========================================================
    // 2. NOVOS SFX PROCEDURAIS com camadas
    // ========================================================
    window.sfx = function(type, playerObj){
        var t = actx.currentTime;
        var pan = 0;
        if(playerObj){
            pan = getSpatialPan(playerObj);
        }

        // Helper para aplicar panning espacial
        function spatialConnect(node){
            if(pan !== 0){
                var panner = actx.createStereoPanner();
                panner.pan.value = pan;
                node.connect(panner);
                panner.connect(sfxBus);
            } else {
                node.connect(sfxBus);
            }
        }

        switch(type){

            // === LIGHT PUNCH ===
            case 'lpunch':
            case 'lightPunch': {
                // Noise burst 20ms
                var n1 = makeNoise(0.02, 0.6, 0.008);
                n1.source.start(t);
                // Sine 200Hz 30ms
                makeOsc('sine', 200, 0.03, 0.3);
                // Sub bass 60Hz 15ms
                makeOsc('sine', 60, 0.015, 0.2);
                break;
            }

            // === HEAVY PUNCH ===
            case 'hpunch':
            case 'heavyPunch': {
                // Noise burst 40ms
                var n2 = makeNoise(0.04, 0.8, 0.015);
                n2.source.start(t);
                // Sawtooth 100Hz 50ms
                makeOsc('sawtooth', 100, 0.05, 0.4);
                // Sub 40Hz 30ms
                makeOsc('sine', 40, 0.03, 0.3);
                // Delay echo
                var delay1 = createDelay(0.08, 0.3);
                var echoNoise = makeNoise(0.04, 0.5, 0.015);
                echoNoise.source.connect(delay1);
                echoNoise.source.start(t);
                break;
            }

            // === LIGHT KICK ===
            case 'lkick':
            case 'lightKick': {
                // Noise 25ms
                var n3 = makeNoise(0.025, 0.5, 0.01);
                n3.source.start(t);
                // Square 250Hz 20ms
                makeOsc('square', 250, 0.02, 0.3);
                // Sine 180Hz 15ms
                makeOsc('sine', 180, 0.015, 0.25);
                break;
            }

            // === HEAVY KICK ===
            case 'hkick':
            case 'heavyKick': {
                // Noise 50ms
                var n4 = makeNoise(0.05, 0.9, 0.02);
                n4.source.start(t);
                // Sawtooth 80Hz 60ms
                makeOsc('sawtooth', 80, 0.06, 0.5);
                // Sub 30Hz 40ms
                makeOsc('sine', 30, 0.04, 0.35);
                // Reverb layer
                var revNode = createReverb();
                var revNoise = makeNoise(0.05, 0.4, 0.02);
                revNoise.source.connect(revNode);
                revNoise.source.start(t);
                break;
            }

            // === KI BLAST ===
            case 'ki':
            case 'kiBlast': {
                // Sine sweep 400->1200Hz 200ms
                makeSweep('sine', 400, 1200, 0.2, 0.3);
                // Noise tail 100ms
                var n5 = makeNoise(0.1, 0.35, 0.04);
                n5.source.start(t + 0.1);
                // Extra harmonic layer
                makeSweep('triangle', 600, 1800, 0.18, 0.15);
                break;
            }

            // === KAMEHAMEHA ===
            case 'kamehameha': {
                // Sawtooth base 60Hz
                var o1 = actx.createOscillator();
                var g1 = actx.createGain();
                o1.type = 'sawtooth';
                o1.frequency.value = 60;
                g1.gain.setValueAtTime(0.2, t);
                g1.gain.exponentialRampToValueAtTime(0.001, t + 2);
                o1.connect(g1); g1.connect(sfxBus);
                o1.start(t); o1.stop(t + 2);

                // Sine 120Hz
                var o2 = actx.createOscillator();
                var g2 = actx.createGain();
                o2.type = 'sine';
                o2.frequency.value = 120;
                g2.gain.setValueAtTime(0.25, t);
                g2.gain.exponentialRampToValueAtTime(0.001, t + 2);
                o2.connect(g2); g2.connect(sfxBus);
                o2.start(t); o2.stop(t + 2);

                // Noise layer crescendo
                var noiseBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
                var nd = noiseBuf.getChannelData(0);
                for(var i = 0; i < nd.length; i++){
                    nd[i] = (Math.random() * 2 - 1) * 0.5;
                }
                var ns = actx.createBufferSource();
                ns.buffer = noiseBuf;
                var ng = actx.createGain();
                ng.gain.setValueAtTime(0.1, t);
                ng.gain.linearRampToValueAtTime(0.5, t + 1.5);
                ng.gain.exponentialRampToValueAtTime(0.001, t + 2);
                ns.connect(ng); ng.connect(sfxBus);
                ns.start(t);

                // Sweep 100->2000Hz
                var oSweep = actx.createOscillator();
                var gSweep = actx.createGain();
                oSweep.type = 'sine';
                oSweep.frequency.setValueAtTime(100, t);
                oSweep.frequency.exponentialRampToValueAtTime(2000, t + 1.8);
                gSweep.gain.setValueAtTime(0.15, t);
                gSweep.gain.exponentialRampToValueAtTime(0.001, t + 2);
                oSweep.connect(gSweep); gSweep.connect(sfxBus);
                oSweep.start(t); oSweep.stop(t + 2);
                break;
            }

            // === EXPLOSION ===
            case 'explosion': {
                // Noise burst 100ms
                var ne = makeNoise(0.1, 1.0, 0.03);
                ne.source.start(t);
                // Sub 30Hz 200ms
                makeOsc('sine', 30, 0.2, 0.5);
                // Sine sweep 500->50Hz 300ms
                makeSweep('sine', 500, 50, 0.3, 0.35);
                // Reverb on explosion
                var revExp = createReverb();
                var revNExp = makeNoise(0.1, 0.6, 0.03);
                revNExp.source.connect(revExp);
                revNExp.source.start(t);
                break;
            }

            // === BLOCK ===
            case 'block':
            case 'barrier': {
                // Metallic ring — two detuned sines
                var ob1 = actx.createOscillator();
                var ob2 = actx.createOscillator();
                var gb = actx.createGain();
                ob1.type = 'sine'; ob1.frequency.value = 800;
                ob2.type = 'sine'; ob2.frequency.value = 1207; // slightly detuned from 1200
                gb.gain.setValueAtTime(0.3, t);
                gb.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
                ob1.connect(gb); ob2.connect(gb);
                gb.connect(sfxBus);
                ob1.start(t); ob1.stop(t + 0.05);
                ob2.start(t); ob2.stop(t + 0.05);
                // Noise 10ms
                var nb = makeNoise(0.01, 0.2, 0.004);
                nb.source.start(t);
                break;
            }

            // === TRANSFORM ===
            case 'transform': {
                // Rising sweep 100->3000Hz 2s
                var oTr = actx.createOscillator();
                var gTr = actx.createGain();
                oTr.type = 'sawtooth';
                oTr.frequency.setValueAtTime(100, t);
                oTr.frequency.exponentialRampToValueAtTime(3000, t + 2);
                gTr.gain.setValueAtTime(0.1, t);
                gTr.gain.linearRampToValueAtTime(0.35, t + 1.5);
                gTr.gain.exponentialRampToValueAtTime(0.001, t + 2);
                oTr.connect(gTr); gTr.connect(sfxBus);
                oTr.start(t); oTr.stop(t + 2.1);

                // Sub rumble
                var oSub = actx.createOscillator();
                var gSub = actx.createGain();
                oSub.type = 'sine';
                oSub.frequency.value = 40;
                gSub.gain.setValueAtTime(0.2, t);
                gSub.gain.exponentialRampToValueAtTime(0.001, t + 2);
                oSub.connect(gSub); gSub.connect(sfxBus);
                oSub.start(t); oSub.stop(t + 2.1);

                // Noise crescendo
                var trBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
                var trD = trBuf.getChannelData(0);
                for(var j = 0; j < trD.length; j++){
                    trD[j] = (Math.random() * 2 - 1);
                }
                var trSrc = actx.createBufferSource();
                trSrc.buffer = trBuf;
                var trG = actx.createGain();
                trG.gain.setValueAtTime(0.02, t);
                trG.gain.linearRampToValueAtTime(0.5, t + 1.8);
                trG.gain.exponentialRampToValueAtTime(0.001, t + 2);
                trSrc.connect(trG); trG.connect(sfxBus);
                trSrc.start(t);
                break;
            }

            // === MENU SELECT ===
            case 'menuSelect':
            case 'select': {
                // Two sines 600->800Hz quick 50ms
                var oSel1 = actx.createOscillator();
                var gSel = actx.createGain();
                oSel1.type = 'sine';
                oSel1.frequency.setValueAtTime(600, t);
                oSel1.frequency.linearRampToValueAtTime(800, t + 0.05);
                gSel.gain.setValueAtTime(0.25, t);
                gSel.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
                oSel1.connect(gSel); gSel.connect(sfxBus);
                oSel1.start(t); oSel1.stop(t + 0.08);

                var oSel2 = actx.createOscillator();
                var gSel2 = actx.createGain();
                oSel2.type = 'sine';
                oSel2.frequency.setValueAtTime(800, t + 0.02);
                gSel2.gain.setValueAtTime(0.2, t + 0.02);
                gSel2.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
                oSel2.connect(gSel2); gSel2.connect(sfxBus);
                oSel2.start(t + 0.02); oSel2.stop(t + 0.08);
                break;
            }

            // === MENU HOVER ===
            case 'menuHover':
            case 'hover': {
                makeOsc('sine', 400, 0.02, 0.15);
                break;
            }

            // === KO ===
            case 'ko': {
                // Dramatic 5-note sequence with reverb
                var koNotes = [150, 200, 120, 250, 100];
                var koDurs =  [0.3, 0.25, 0.35, 0.2, 0.6];
                var koRev = createReverb();
                var koDelay = 0;
                for(var kn = 0; kn < koNotes.length; kn++){
                    (function(note, dur, startDelay){
                        setTimeout(function(){
                            var oKo = actx.createOscillator();
                            var gKo = actx.createGain();
                            var ct = actx.currentTime;
                            oKo.type = 'sine';
                            oKo.frequency.value = note;
                            gKo.gain.setValueAtTime(0.35, ct);
                            gKo.gain.exponentialRampToValueAtTime(0.001, ct + dur);
                            oKo.connect(gKo);
                            gKo.connect(sfxBus);
                            // Also send to reverb
                            gKo.connect(koRev);
                            oKo.start(ct);
                            oKo.stop(ct + dur);
                            // Sub layer
                            var oSub2 = actx.createOscillator();
                            var gSub2 = actx.createGain();
                            oSub2.type = 'sine';
                            oSub2.frequency.value = note / 2;
                            gSub2.gain.setValueAtTime(0.2, ct);
                            gSub2.gain.exponentialRampToValueAtTime(0.001, ct + dur);
                            oSub2.connect(gSub2);
                            gSub2.connect(sfxBus);
                            oSub2.start(ct);
                            oSub2.stop(ct + dur);
                        }, startDelay);
                    })(koNotes[kn], koDurs[kn], koDelay);
                    koDelay += koDurs[kn] * 600; // ms between notes
                }
                break;
            }

            // === DASH ===
            case 'dash': {
                // Short whoosh — noise filtered bandpass sweep
                var dashBuf = actx.createBuffer(1, actx.sampleRate * 0.08, actx.sampleRate);
                var dashD = dashBuf.getChannelData(0);
                for(var di = 0; di < dashD.length; di++){
                    dashD[di] = (Math.random() * 2 - 1) * Math.exp(-di / (actx.sampleRate * 0.03));
                }
                var dashSrc = actx.createBufferSource();
                dashSrc.buffer = dashBuf;
                var bpf = actx.createBiquadFilter();
                bpf.type = 'bandpass';
                bpf.frequency.setValueAtTime(800, t);
                bpf.frequency.exponentialRampToValueAtTime(3000, t + 0.06);
                bpf.Q.value = 2;
                var dashG = actx.createGain();
                dashG.gain.setValueAtTime(0.5, t);
                dashG.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
                dashSrc.connect(bpf);
                bpf.connect(dashG);
                dashG.connect(sfxBus);
                dashSrc.start(t);
                break;
            }

            // === CHARGE KI ===
            case 'charge':
            case 'chargeKi':
            case 'kiCharge': {
                // Continuous rising tone with increasing harmonics
                var cDur = 1.5;
                var oC1 = actx.createOscillator();
                var gC1 = actx.createGain();
                oC1.type = 'sine';
                oC1.frequency.setValueAtTime(150, t);
                oC1.frequency.linearRampToValueAtTime(600, t + cDur);
                gC1.gain.setValueAtTime(0.15, t);
                gC1.gain.linearRampToValueAtTime(0.3, t + cDur);
                oC1.connect(gC1); gC1.connect(sfxBus);
                oC1.start(t); oC1.stop(t + cDur + 0.1);

                // 2nd harmonic
                var oC2 = actx.createOscillator();
                var gC2 = actx.createGain();
                oC2.type = 'triangle';
                oC2.frequency.setValueAtTime(300, t);
                oC2.frequency.linearRampToValueAtTime(1200, t + cDur);
                gC2.gain.setValueAtTime(0.05, t);
                gC2.gain.linearRampToValueAtTime(0.2, t + cDur);
                oC2.connect(gC2); gC2.connect(sfxBus);
                oC2.start(t); oC2.stop(t + cDur + 0.1);

                // 3rd harmonic (comes in later)
                var oC3 = actx.createOscillator();
                var gC3 = actx.createGain();
                oC3.type = 'sawtooth';
                oC3.frequency.setValueAtTime(450, t);
                oC3.frequency.linearRampToValueAtTime(1800, t + cDur);
                gC3.gain.setValueAtTime(0.0, t);
                gC3.gain.linearRampToValueAtTime(0.12, t + cDur);
                oC3.connect(gC3); gC3.connect(sfxBus);
                oC3.start(t); oC3.stop(t + cDur + 0.1);

                // Noise rising
                var cNoiseBuf = actx.createBuffer(1, actx.sampleRate * cDur, actx.sampleRate);
                var cND = cNoiseBuf.getChannelData(0);
                for(var ci = 0; ci < cND.length; ci++){
                    cND[ci] = (Math.random() * 2 - 1);
                }
                var cNSrc = actx.createBufferSource();
                cNSrc.buffer = cNoiseBuf;
                var cNG = actx.createGain();
                cNG.gain.setValueAtTime(0.02, t);
                cNG.gain.linearRampToValueAtTime(0.15, t + cDur);
                cNSrc.connect(cNG); cNG.connect(sfxBus);
                cNSrc.start(t);
                break;
            }

            // === TELEPORT ===
            case 'teleport': {
                // Reverse reverb effect — compressed noise burst
                var tpBuf = actx.createBuffer(1, actx.sampleRate * 0.12, actx.sampleRate);
                var tpD = tpBuf.getChannelData(0);
                // Reversed envelope — starts quiet, gets loud, then cuts
                for(var ti = 0; ti < tpD.length; ti++){
                    var env = Math.pow(ti / tpD.length, 3);
                    tpD[ti] = (Math.random() * 2 - 1) * env * 0.7;
                }
                var tpSrc = actx.createBufferSource();
                tpSrc.buffer = tpBuf;
                var tpG = actx.createGain();
                tpG.gain.value = 0.6;
                tpSrc.connect(tpG);
                tpG.connect(sfxBus);
                tpSrc.start(t);

                // High ping at the end
                var tpO = actx.createOscillator();
                var tpOG = actx.createGain();
                tpO.type = 'sine';
                tpO.frequency.value = 1500;
                tpOG.gain.setValueAtTime(0.3, t + 0.1);
                tpOG.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
                tpO.connect(tpOG); tpOG.connect(sfxBus);
                tpO.start(t + 0.1); tpO.stop(t + 0.17);

                // Second high ping
                var tpO2 = actx.createOscillator();
                var tpOG2 = actx.createGain();
                tpO2.type = 'sine';
                tpO2.frequency.value = 2000;
                tpOG2.gain.setValueAtTime(0.2, t + 0.12);
                tpOG2.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
                tpO2.connect(tpOG2); tpOG2.connect(sfxBus);
                tpO2.start(t + 0.12); tpO2.stop(t + 0.18);
                break;
            }

            // === BIG KI (Super Ki Blast) ===
            case 'bigki': {
                makeOsc('sine', 120, 0.6, 0.3);
                makeOsc('sine', 180, 0.5, 0.2);
                makeOsc('sawtooth', 90, 0.7, 0.15);
                var nBig = makeNoise(0.3, 0.4, 0.1);
                nBig.source.start(t);
                break;
            }

            // === DRAGON RUSH ===
            case 'dragonrush': {
                makeOsc('square', 200, 0.05, 0.3);
                makeOsc('square', 300, 0.05, 0.25);
                makeOsc('square', 400, 0.05, 0.2);
                setTimeout(function(){
                    makeOsc('square', 250, 0.04, 0.3);
                    makeOsc('square', 350, 0.04, 0.25);
                }, 80);
                setTimeout(function(){
                    makeOsc('square', 500, 0.06, 0.3);
                    var nDR = makeNoise(0.08, 0.6, 0.02);
                    nDR.source.start();
                }, 160);
                break;
            }

            // === CHARGE RELEASE ===
            case 'chargeRelease': {
                makeOsc('sawtooth', 60, 0.4, 0.6);
                makeOsc('square', 300, 0.15, 0.4);
                makeOsc('sine', 100, 0.35, 0.5);
                var nCR = makeNoise(0.2, 1.0, 0.04);
                nCR.source.start(t);
                break;
            }

            // === SUPER CHARGE ===
            case 'supercharge': {
                makeOsc('sawtooth', 50, 0.2, 0.15);
                makeOsc('sine', 100, 0.15, 0.1);
                var nSC = makeNoise(0.1, 0.2, 0.05);
                nSC.source.start(t);
                break;
            }

            // === AURA ===
            case 'aura': {
                makeOsc('triangle', 60, 0.15, 0.08);
                makeOsc('sine', 120, 0.1, 0.06);
                break;
            }

            // === HIT (generic) ===
            case 'hit': {
                var nHit = makeNoise(0.12, 0.9, 0.025);
                nHit.source.start(t);
                makeOsc('sine', 100, 0.1, 0.4);
                break;
            }

            // === COMBO ===
            case 'combo': {
                [500, 700, 900].forEach(function(f){
                    makeOsc('sine', f, 0.08, 0.2);
                });
                break;
            }

            // === SPARKING ===
            case 'sparking': {
                makeSweep('sawtooth', 200, 2000, 1.0, 0.2);
                makeOsc('sine', 100, 1.0, 0.15);
                var nSp = makeNoise(0.5, 0.3, 0.15);
                nSp.source.start(t);
                break;
            }

            default:
                // Unknown SFX — do nothing
                break;
        }
    };

    // ========================================================
    // 3. BGM DE LUTA PROCEDURAL MELHORADA
    // ========================================================
    var battleBGMActive = false;
    var battleBGMTimers = [];
    var battleBGMIntensity = 1.0; // 1.0 = normal, increases when HP low

    // Escala menor harmonica: C, D, Eb, F, G, Ab, B
    var minorHarmonic = [262, 294, 311, 349, 392, 415, 494, 523, 587, 622, 698, 784];
    var bassNotes = [65, 73, 82, 87, 98, 110, 82, 73]; // Bass pattern
    var melodyPatterns = [
        [0, 2, 4, 5, 4, 2, 0, 7],   // Padrao heroico
        [4, 5, 7, 4, 2, 0, 2, 4],   // Ascendente
        [7, 5, 4, 2, 4, 5, 7, 9],   // Epico
        [0, 4, 7, 11, 7, 4, 0, 2]   // Dramatico
    ];

    var currentPattern = 0;
    var battleBeat = 0;
    var bpm = 140;
    var beatInterval = 60000 / bpm; // ms per beat

    function playBattleBGM(){
        if(battleBGMActive) return;
        battleBGMActive = true;
        battleBeat = 0;
        currentPattern = 0;

        function battleTick(){
            if(!battleBGMActive) return;

            var ct = actx.currentTime;
            var beatInBar = battleBeat % 8;
            var bar = Math.floor(battleBeat / 8);

            // Change pattern every 4 bars
            if(battleBeat % 32 === 0 && battleBeat > 0){
                currentPattern = (currentPattern + 1) % melodyPatterns.length;
            }

            // === KICK DRUM (beat 0, 2, 4, 6 — or every beat when intense) ===
            var doKick = (battleBGMIntensity >= 1.5) ? true : (beatInBar % 2 === 0);
            if(doKick){
                var kickOsc = actx.createOscillator();
                var kickGain = actx.createGain();
                kickOsc.type = 'sine';
                kickOsc.frequency.setValueAtTime(80 * battleBGMIntensity, ct);
                kickOsc.frequency.exponentialRampToValueAtTime(20, ct + 0.1);
                kickGain.gain.setValueAtTime(0.25, ct);
                kickGain.gain.exponentialRampToValueAtTime(0.001, ct + 0.12);
                kickOsc.connect(kickGain); kickGain.connect(bgmBus);
                kickOsc.start(ct); kickOsc.stop(ct + 0.12);
            }

            // === SNARE (beat 2, 6) ===
            if(beatInBar === 2 || beatInBar === 6){
                var snareBuf = actx.createBuffer(1, actx.sampleRate * 0.08, actx.sampleRate);
                var snareD = snareBuf.getChannelData(0);
                for(var si = 0; si < snareD.length; si++){
                    snareD[si] = (Math.random() * 2 - 1) * 0.6 * Math.exp(-si / (actx.sampleRate * 0.02));
                }
                var snareSrc = actx.createBufferSource();
                snareSrc.buffer = snareBuf;
                var snareG = actx.createGain();
                snareG.gain.value = 0.2;
                snareSrc.connect(snareG); snareG.connect(bgmBus);
                snareSrc.start(ct);

                // Snare body
                var snareOsc = actx.createOscillator();
                var snareOG = actx.createGain();
                snareOsc.type = 'triangle';
                snareOsc.frequency.value = 180;
                snareOG.gain.setValueAtTime(0.12, ct);
                snareOG.gain.exponentialRampToValueAtTime(0.001, ct + 0.06);
                snareOsc.connect(snareOG); snareOG.connect(bgmBus);
                snareOsc.start(ct); snareOsc.stop(ct + 0.06);
            }

            // === HIHAT (every beat, open on offbeats) ===
            var hhDur = (beatInBar % 2 === 1) ? 0.04 : 0.02;
            var hhBuf = actx.createBuffer(1, actx.sampleRate * hhDur, actx.sampleRate);
            var hhD = hhBuf.getChannelData(0);
            for(var hi = 0; hi < hhD.length; hi++){
                hhD[hi] = (Math.random() * 2 - 1) * 0.3 * Math.exp(-hi / (actx.sampleRate * 0.005));
            }
            var hhSrc = actx.createBufferSource();
            hhSrc.buffer = hhBuf;
            // Highpass filter for hihat
            var hhFilter = actx.createBiquadFilter();
            hhFilter.type = 'highpass';
            hhFilter.frequency.value = 6000;
            var hhG = actx.createGain();
            hhG.gain.value = 0.08;
            hhSrc.connect(hhFilter);
            hhFilter.connect(hhG);
            hhG.connect(bgmBus);
            hhSrc.start(ct);

            // === BASS LINE (mudando pattern) ===
            if(beatInBar % 2 === 0){
                var bassIdx = (Math.floor(beatInBar / 2) + bar) % bassNotes.length;
                var bassFreq = bassNotes[bassIdx] * (battleBGMIntensity >= 1.5 ? 1.1 : 1.0);
                var bassOsc = actx.createOscillator();
                var bassG = actx.createGain();
                bassOsc.type = 'triangle';
                bassOsc.frequency.value = bassFreq;
                bassG.gain.setValueAtTime(0.12, ct);
                bassG.gain.exponentialRampToValueAtTime(0.001, ct + 0.18);
                bassOsc.connect(bassG); bassG.connect(bgmBus);
                bassOsc.start(ct); bassOsc.stop(ct + 0.18);
            }

            // === LEAD MELODY (heroica em escala menor harmonica) ===
            var pattern = melodyPatterns[currentPattern];
            var noteIdx = pattern[beatInBar];
            var melodyFreq = minorHarmonic[noteIdx % minorHarmonic.length];
            // Transpose up when intense
            if(battleBGMIntensity >= 1.5) melodyFreq *= 1.06;

            var melOsc = actx.createOscillator();
            var melG = actx.createGain();
            melOsc.type = 'square';
            melOsc.frequency.value = melodyFreq;
            var melVol = 0.06 * battleBGMIntensity;
            melG.gain.setValueAtTime(Math.min(melVol, 0.12), ct);
            melG.gain.exponentialRampToValueAtTime(0.001, ct + 0.12);
            melOsc.connect(melG); melG.connect(bgmBus);
            melOsc.start(ct); melOsc.stop(ct + 0.13);

            battleBeat++;
            var timer = setTimeout(battleTick, beatInterval / battleBGMIntensity);
            battleBGMTimers.push(timer);
        }

        battleTick();
        console.log('[AudioSystem] Battle BGM started @ ' + bpm + ' BPM');
    }

    function stopBattleBGM(){
        battleBGMActive = false;
        for(var i = 0; i < battleBGMTimers.length; i++){
            clearTimeout(battleBGMTimers[i]);
        }
        battleBGMTimers = [];
        battleBeat = 0;
        console.log('[AudioSystem] Battle BGM stopped');
    }

    // Update intensity based on HP
    function updateBattleIntensity(p1HP, p2HP, maxHP){
        if(!battleBGMActive) return;
        maxHP = maxHP || 100;
        var lowestHP = Math.min(p1HP, p2HP);
        var ratio = lowestHP / maxHP;
        if(ratio < 0.2){
            battleBGMIntensity = 1.8; // Very intense
        } else if(ratio < 0.4){
            battleBGMIntensity = 1.5; // Tense
        } else if(ratio < 0.6){
            battleBGMIntensity = 1.2; // Getting there
        } else {
            battleBGMIntensity = 1.0; // Normal
        }
    }

    // Expor globalmente
    window.playBattleBGM = playBattleBGM;
    window.stopBattleBGM = stopBattleBGM;
    window.updateBattleIntensity = updateBattleIntensity;

    // ========================================================
    // 5. BGM PROCEDURAL DE MENU (substituir Bokurano)
    // ========================================================
    var menuBGMActive = false;
    var menuBGMTimers = [];

    function playMenuBGM(){
        if(menuBGMActive) return;
        menuBGMActive = true;

        // Acorde misterioso estilo Dragon Ball menu
        // Am(add9): A2, C3, E3, B3 = 110, 131, 165, 247
        var menuChords = [
            [110, 131, 165, 247],  // Am(add9)
            [98, 131, 165, 220],   // Am/G
            [87, 110, 165, 220],   // Fmaj7-ish
            [98, 123, 165, 196]    // G sus
        ];
        var menuBeat = 0;
        var chordIdx = 0;

        function menuTick(){
            if(!menuBGMActive) return;
            var ct = actx.currentTime;
            var beatInPhrase = menuBeat % 16;

            // Change chord every 4 beats
            if(beatInPhrase % 4 === 0){
                chordIdx = Math.floor(beatInPhrase / 4) % menuChords.length;
            }

            var chord = menuChords[chordIdx];

            // === PAD: sustained chord tones ===
            for(var ci2 = 0; ci2 < chord.length; ci2++){
                var padOsc = actx.createOscillator();
                var padG = actx.createGain();
                padOsc.type = 'sine';
                padOsc.frequency.value = chord[ci2];
                var padVol = 0.04;
                padG.gain.setValueAtTime(padVol, ct);
                padG.gain.setValueAtTime(padVol, ct + 0.3);
                padG.gain.exponentialRampToValueAtTime(0.001, ct + 0.45);
                padOsc.connect(padG); padG.connect(bgmBus);
                padOsc.start(ct); padOsc.stop(ct + 0.46);
            }

            // === MELODY: sparse, mysterious arpeggio ===
            if(beatInPhrase % 2 === 0){
                var melNote = chord[(beatInPhrase / 2) % chord.length] * 2; // octave up
                var mOsc = actx.createOscillator();
                var mG = actx.createGain();
                mOsc.type = 'triangle';
                mOsc.frequency.value = melNote;
                mG.gain.setValueAtTime(0.06, ct);
                mG.gain.exponentialRampToValueAtTime(0.001, ct + 0.35);
                mOsc.connect(mG); mG.connect(bgmBus);
                mOsc.start(ct); mOsc.stop(ct + 0.36);

                // Reverb tail
                var menuRev = createReverb(bgmBus);
                var mOsc2 = actx.createOscillator();
                var mG2 = actx.createGain();
                mOsc2.type = 'triangle';
                mOsc2.frequency.value = melNote;
                mG2.gain.setValueAtTime(0.03, ct);
                mG2.gain.exponentialRampToValueAtTime(0.001, ct + 0.3);
                mOsc2.connect(mG2);
                mG2.connect(menuRev);
                mOsc2.start(ct); mOsc2.stop(ct + 0.31);
            }

            // === SUB BASS: slow pulse ===
            if(beatInPhrase % 4 === 0){
                var subOsc = actx.createOscillator();
                var subG = actx.createGain();
                subOsc.type = 'sine';
                subOsc.frequency.value = chord[0] / 2; // sub octave
                subG.gain.setValueAtTime(0.08, ct);
                subG.gain.exponentialRampToValueAtTime(0.001, ct + 0.8);
                subOsc.connect(subG); subG.connect(bgmBus);
                subOsc.start(ct); subOsc.stop(ct + 0.81);
            }

            menuBeat++;
            var timer = setTimeout(menuTick, 400); // Calm tempo ~150ms per subdivision
            menuBGMTimers.push(timer);
        }

        menuTick();
        console.log('[AudioSystem] Menu BGM started');
    }

    function stopMenuBGM(){
        menuBGMActive = false;
        for(var i = 0; i < menuBGMTimers.length; i++){
            clearTimeout(menuBGMTimers[i]);
        }
        menuBGMTimers = [];
        console.log('[AudioSystem] Menu BGM stopped');
    }

    // ========================================================
    // 4. FUNCAO DE CROSSFADE
    // ========================================================
    function crossfade(fromBus, toBus, duration){
        duration = duration || 1.0;
        var ct = actx.currentTime;
        var fromVol = fromBus.gain.value;
        var toVol = toBus.gain.value;

        // Fade out from
        fromBus.gain.setValueAtTime(fromVol, ct);
        fromBus.gain.linearRampToValueAtTime(0, ct + duration);

        // Fade in to
        toBus.gain.setValueAtTime(0, ct);
        toBus.gain.linearRampToValueAtTime(toVol, ct + duration);
    }

    window.crossfade = crossfade;

    // ========================================================
    // MONKEY-PATCH: Substituir funcoes do game.js
    // ========================================================

    // Parar a musica Bokurano e remover listeners de auto-start
    if(typeof musicaJogo !== 'undefined' && musicaJogo){
        musicaJogo.pause();
        musicaJogo.src = '';
        musicaJogo = null;
    }
    if(typeof menuMusicPlaying !== 'undefined'){
        menuMusicPlaying = false;
    }

    // Remover listeners antigos de click/keydown para musica
    document.removeEventListener('click', startMusic);
    document.removeEventListener('keydown', startMusic);

    // Override playMenuMusic
    window.playMenuMusic = function(){
        playMenuBGM();
        menuMusicPlaying = true;
    };

    // Override stopMenuMusic
    window.stopMenuMusic = function(){
        stopMenuBGM();
        menuMusicPlaying = false;
    };

    // Override startMusic (usado em auto-start)
    window.startMusic = function(){
        if(!menuMusicPlaying && !menuBGMActive){
            // Resume AudioContext if suspended
            if(actx.state === 'suspended'){
                actx.resume();
            }
            playMenuBGM();
            menuMusicPlaying = true;
            console.log('[AudioSystem] Menu BGM auto-started');
        }
    };

    // Re-add listeners with new function
    document.addEventListener('click', window.startMusic);
    document.addEventListener('keydown', window.startMusic);

    // Override toggleMenuMusic
    window.toggleMenuMusic = function(){
        var btn = document.getElementById('muteBtn');
        if(menuBGMActive){
            stopMenuBGM();
            menuMusicPlaying = false;
            if(btn) btn.textContent = 'MUSICA: OFF';
        } else {
            playMenuBGM();
            menuMusicPlaying = true;
            if(btn) btn.textContent = 'MUSICA: ON';
        }
    };

    // Override startBGM (battle BGM)
    window.startBGM = function(){
        if(typeof bgmOn !== 'undefined' && bgmOn) return;
        bgmOn = true;
        stopMenuBGM(); // Stop menu music when battle starts
        playBattleBGM();
    };

    // Override stopBGM if it exists or create it
    window.stopBGM = function(){
        bgmOn = false;
        stopBattleBGM();
    };

    // Override osc to route through sfxBus
    window.osc = function(type, freq, dur, vol){
        makeOsc(type, freq, dur, vol, sfxBus);
    };

    // Override noise to route through sfxBus
    window.noise = function(dur, vol, decay){
        var result = makeNoise(dur, vol, decay, sfxBus);
        return result.source;
    };

    // Patch playVoiceClip to use voiceBus
    var _origPlayVoiceClip = window.playVoiceClip;
    window.playVoiceClip = function(name){
        if(!actx) return;
        if(typeof voiceReady !== 'undefined' && !voiceReady && typeof initVoices === 'function'){
            initVoices();
        }
        if(typeof voiceCache !== 'undefined' && voiceCache[name]){
            var src = actx.createBufferSource();
            src.buffer = voiceCache[name];
            var g = actx.createGain();
            g.gain.value = 0.8;
            src.connect(g);
            g.connect(voiceBus); // Route through voiceBus instead of destination
            src.start();
            return;
        }
        // Fallback to original for speech synthesis
        if(_origPlayVoiceClip){
            _origPlayVoiceClip(name);
        }
    };

    // Expose menu BGM functions
    window.playMenuBGM = playMenuBGM;
    window.stopMenuBGM = stopMenuBGM;

    // Expose spatial audio
    window.getSpatialPan = getSpatialPan;
    window.createSpatialPanner = createSpatialPanner;

    console.log('[AudioSystem] Sistema de audio avancado carregado com sucesso!');
    console.log('[AudioSystem] Mixer: master=' + masterGain.gain.value +
        ' bgm=' + bgmBus.gain.value +
        ' sfx=' + sfxBus.gain.value +
        ' voice=' + voiceBus.gain.value);

}, 500);
