/*
 * Dragon Ball Sparking Zero V2.0 - Game Modes
 * Story Mode (71 episodes), Training Mode, Tournament Mode, Arcade/Survival Mode
 */
(function(){
'use strict';

// Wait for game to be ready
const _initInterval = setInterval(function(){
    if(typeof window.sP1 === 'undefined' && typeof window.gameOver === 'undefined') return;
    clearInterval(_initInterval);
    initGameModes();
}, 500);

function initGameModes(){

    // ========== STORY MODE DATA ==========
    const SAGAS = [
        { name: 'SAGA SAIYAN', color: '#ff4400', episodes: [
            {ep:1, title:'A Chegada de Raditz', p1:'Goku', p2:'Raditz', map:'namek', dialog:'Raditz... voce diz que e meu irmao?!'},
            {ep:2, title:'Sacrificio de Goku', p1:'Piccolo', p2:'Raditz', map:'grassland', dialog:'Makankosappo! Vou acabar com voce!'},
            {ep:3, title:'Treinamento com Rei Kai', p1:'Goku', p2:'Nappa', map:'desert', dialog:'Kaioken... TIMES TWO!'},
            {ep:4, title:'Nappa vs Guerreiros Z', p1:'Vegeta', p2:'Nappa', map:'rocky', dialog:'Nappa, voce e inutil!'},
            {ep:5, title:'Goku vs Vegeta', p1:'Goku', p2:'Vegeta', map:'rocky', dialog:'Vamos ver quem e mais forte, Kakaroto!'},
            {ep:6, title:'Oozaru Vegeta', p1:'Goku', p2:'Vegeta', map:'rocky', dialog:'Olhe para a lua cheia, Kakaroto!'},
        ]},
        { name: 'SAGA NAMEK', color: '#00cc44', episodes: [
            {ep:7, title:'Chegada em Namek', p1:'Gohan', p2:'Dodoria', map:'namek', dialog:'Temos que encontrar as Dragon Balls!'},
            {ep:8, title:'Vegeta vs Zarbon', p1:'Vegeta', p2:'Zarbon', map:'namek', dialog:'Eu sou o Principe dos Saiyajins!'},
            {ep:9, title:'Ginyu Force: Recoome', p1:'Goku', p2:'Recoome', map:'namek', dialog:'Recoome... ULTRA FIGHTING BOMBER!'},
            {ep:10, title:'Ginyu Force: Burter & Jeice', p1:'Goku', p2:'Burter', map:'namek', dialog:'Voce nao e tao rapido assim!'},
            {ep:11, title:'Captain Ginyu', p1:'Goku', p2:'Captain Ginyu', map:'namek', dialog:'CHANGE NOW!'},
            {ep:12, title:'Frieza 1a Forma', p1:'Vegeta', p2:'Frieza', map:'namek', dialog:'Frieza! Hoje voce morre!'},
            {ep:13, title:'Frieza 2a Forma', p1:'Piccolo', p2:'Frieza', map:'namek', dialog:'Eu me fundi com Nail!'},
            {ep:14, title:'Frieza Forma Final', p1:'Goku', p2:'Frieza', map:'namek', dialog:'Voce... matou o Krillin...'},
            {ep:15, title:'Super Saiyajin Goku!', p1:'SSJ Goku', p2:'Frieza', map:'namek', dialog:'Eu sou o Super Saiyajin... SON GOKU!'},
        ]},
        { name: 'SAGA ANDROIDES', color: '#0088ff', episodes: [
            {ep:16, title:'Futuro de Trunks', p1:'Future Trunks', p2:'Android 17', map:'city', dialog:'Eu vim do futuro para salvar todos!'},
            {ep:17, title:'Trunks vs Frieza', p1:'Future Trunks', p2:'Frieza', map:'grassland', dialog:'Voce nao conhece o poder de um Super Saiyajin!'},
            {ep:18, title:'Androides Aparecem', p1:'Goku', p2:'Android 19', map:'city', dialog:'Androides... entao era isso!'},
            {ep:19, title:'Vegeta vs Android 18', p1:'Vegeta', p2:'Android 18', map:'city', dialog:'Eu sou o Super Vegeta!'},
            {ep:20, title:'Piccolo vs Android 17', p1:'Piccolo', p2:'Android 17', map:'grassland', dialog:'Eu me fundi com Kami!'},
            {ep:21, title:'Cell Aparece', p1:'Piccolo', p2:'Cell', map:'city', dialog:'Que tipo de monstro e voce?!'},
            {ep:22, title:'Cell Forma Perfeita', p1:'Vegeta', p2:'Cell', map:'desert', dialog:'Cell... forme perfeita? Mostre-me!'},
        ]},
        { name: 'SAGA CELL', color: '#aa00ff', episodes: [
            {ep:23, title:'Cell Games Comecam!', p1:'Goku', p2:'Cell', map:'tournament', dialog:'Torneio de Cell... vamos comecar!'},
            {ep:24, title:'Goku vs Cell', p1:'Goku', p2:'Cell', map:'tournament', dialog:'Cell, voce e realmente forte!'},
            {ep:25, title:'Gohan Desperta', p1:'Gohan', p2:'Cell', map:'tournament', dialog:'Chega... voce vai PAGAR!'},
            {ep:26, title:'SSJ2 Gohan!', p1:'SSJ2 Gohan', p2:'Cell', map:'tournament', dialog:'Este e o poder da raiva de um Saiyajin!'},
            {ep:27, title:'Cell Juniors', p1:'SSJ2 Gohan', p2:'Cell Jr', map:'tournament', dialog:'Vou destruir todos voces!'},
            {ep:28, title:'Kamehameha Pai e Filho', p1:'SSJ2 Gohan', p2:'Cell', map:'tournament', dialog:'Ka...me...ha...me...HAAAA!'},
        ]},
        { name: 'SAGA MAJIN BUU', color: '#ff00aa', episodes: [
            {ep:29, title:'Torneio Mundial', p1:'Goku', p2:'Vegeta', map:'tournament', dialog:'Vegeta, vamos lutar como nos velhos tempos!'},
            {ep:30, title:'Majin Vegeta', p1:'Goku', p2:'Majin Vegeta', map:'rocky', dialog:'Kakaroto! Finalmente vou provar que sou superior!'},
            {ep:31, title:'Majin Buu Desperta', p1:'SSJ3 Goku', p2:'Majin Buu', map:'grassland', dialog:'Esse e o Super Saiyajin 3!'},
            {ep:32, title:'Gotenks vs Buu', p1:'Gotenks', p2:'Super Buu', map:'hyperbolic', dialog:'Super Ghost Kamikaze Attack!'},
            {ep:33, title:'Mystic Gohan', p1:'Mystic Gohan', p2:'Super Buu', map:'grassland', dialog:'Meu poder foi liberado pelo anciao Kaioshin!'},
            {ep:34, title:'Vegetto!', p1:'Vegetto', p2:'Super Buu', map:'inside_buu', dialog:'Eu sou Vegetto! Goku e Vegeta juntos!'},
            {ep:35, title:'Kid Buu - Batalha Final', p1:'Goku', p2:'Kid Buu', map:'supreme_kai', dialog:'Genki Dama! Poder de todos da Terra!'},
            {ep:36, title:'Goku vs Kid Buu Final', p1:'SSJ3 Goku', p2:'Kid Buu', map:'supreme_kai', dialog:'Buu... voce foi um adversario incrivel!'},
        ]},
        { name: 'SAGA BATTLE OF GODS', color: '#ffd700', episodes: [
            {ep:37, title:'Beerus Desperta', p1:'Goku', p2:'Beerus', map:'king_kai', dialog:'Beerus-sama... o Deus da Destruicao?!'},
            {ep:38, title:'SSJ3 vs Beerus', p1:'SSJ3 Goku', p2:'Beerus', map:'king_kai', dialog:'Mesmo no SSJ3... nao e suficiente!'},
            {ep:39, title:'Super Saiyajin God!', p1:'SSG Goku', p2:'Beerus', map:'space', dialog:'Este e o poder de um Deus Saiyajin!'},
            {ep:40, title:'Batalha nos Ceus', p1:'SSG Goku', p2:'Beerus', map:'space', dialog:'Beerus! Eu vou proteger a Terra!'},
        ]},
        { name: 'SAGA RESURRECTION F', color: '#cc00cc', episodes: [
            {ep:41, title:'Golden Frieza', p1:'SSGSS Goku', p2:'Golden Frieza', map:'grassland', dialog:'Frieza... voce voltou mais forte!'},
            {ep:42, title:'Vegeta vs Golden Frieza', p1:'SSGSS Vegeta', p2:'Golden Frieza', map:'grassland', dialog:'Frieza! Desta vez EU vou te derrotar!'},
        ]},
        { name: 'SAGA UNIVERSE 6', color: '#00ddff', episodes: [
            {ep:43, title:'Goku vs Hit', p1:'SSGSS Goku', p2:'Hit', map:'tournament', dialog:'Hit... o lendario assassino do Universo 6!'},
            {ep:44, title:'Kaioken Blue!', p1:'SSGSS Goku', p2:'Hit', map:'tournament', dialog:'Kaioken... vezes DEZ! HAAA!'},
            {ep:45, title:'Vegeta vs Cabba', p1:'Vegeta', p2:'Cabba', map:'tournament', dialog:'Mostre-me o orgulho Saiyajin, Cabba!'},
        ]},
        { name: 'SAGA GOKU BLACK', color: '#990066', episodes: [
            {ep:46, title:'Goku Black Aparece', p1:'Goku', p2:'Goku Black', map:'future_city', dialog:'Quem e voce?! Voce tem meu rosto!'},
            {ep:47, title:'Rose Goku Black', p1:'SSGSS Vegeta', p2:'Goku Black Rose', map:'future_city', dialog:'Rose... entao esse e o ki divino maligno!'},
            {ep:48, title:'Zamasu Fusao', p1:'Vegetto Blue', p2:'Merged Zamasu', map:'future_city', dialog:'Vegetto Blue! O poder maximo!'},
            {ep:49, title:'Trunks - Espirito do Futuro', p1:'Future Trunks SSJ Rage', p2:'Merged Zamasu', map:'future_city', dialog:'Este e o poder de todos... Espada Genki!'},
        ]},
        { name: 'TORNEIO DO PODER', color: '#ff0000', episodes: [
            {ep:50, title:'80 Lutadores!', p1:'Goku', p2:'Bergamo', map:'tournament_of_power', dialog:'Torneio do Poder... comecou!'},
            {ep:51, title:'Caulifla SSJ2', p1:'Goku', p2:'Caulifla', map:'tournament_of_power', dialog:'Voce aprende rapido, Caulifla!'},
            {ep:52, title:'Kale Berserker', p1:'Goku', p2:'Kale', map:'tournament_of_power', dialog:'Esse poder... e como o Broly!'},
            {ep:53, title:'Hit vs Jiren', p1:'Hit', p2:'Jiren', map:'tournament_of_power', dialog:'Time Skip... nao funciona?!'},
            {ep:54, title:'Goku vs Kefla', p1:'SSGSS Goku', p2:'Kefla', map:'tournament_of_power', dialog:'Kefla! Fusao do Universo 6!'},
            {ep:55, title:'Ultra Instinto Omen', p1:'Ultra Instinct Omen Goku', p2:'Kefla', map:'tournament_of_power', dialog:'Meu corpo se move sozinho...'},
            {ep:56, title:'Vegeta vs Toppo', p1:'SSBE Vegeta', p2:'Toppo', map:'tournament_of_power', dialog:'Eu farei por Cabba... e pelo Universo 7!'},
            {ep:57, title:'Goku vs Jiren Round 1', p1:'SSGSS Goku', p2:'Jiren', map:'tournament_of_power', dialog:'Jiren... voce e o mais forte que ja enfrentei!'},
            {ep:58, title:'Ultra Instinct Dominado!', p1:'Mastered Ultra Instinct Goku', p2:'Jiren', map:'tournament_of_power', dialog:'Ultra Instinto... COMPLETO!'},
            {ep:59, title:'Jiren Full Power', p1:'Mastered Ultra Instinct Goku', p2:'Full Power Jiren', map:'tournament_of_power', dialog:'Jiren! Este e meu poder maximo!'},
            {ep:60, title:'Trio Final', p1:'Goku', p2:'Jiren', map:'tournament_of_power', dialog:'Goku, Frieza e 17... JUNTOS!'},
        ]},
        { name: 'SAGA BROLY', color: '#00ff44', episodes: [
            {ep:61, title:'Broly Aparece', p1:'Vegeta', p2:'Broly', map:'arctic', dialog:'Quem e esse Saiyajin?!'},
            {ep:62, title:'SSG Vegeta vs Broly', p1:'SSG Vegeta', p2:'Broly', map:'arctic', dialog:'Ele fica mais forte a cada segundo!'},
            {ep:63, title:'SSGSS Goku vs Broly', p1:'SSGSS Goku', p2:'Broly', map:'arctic', dialog:'Broly! Seu poder e inacreditavel!'},
            {ep:64, title:'Gogeta Blue!', p1:'Gogeta Blue', p2:'Full Power Broly', map:'arctic', dialog:'Eu sou Gogeta! E vou te parar, Broly!'},
        ]},
        { name: 'SAGA GRANOLAH', color: '#ff8800', episodes: [
            {ep:65, title:'Goku vs Granolah', p1:'Ultra Instinct Omen Goku', p2:'Granolah', map:'cereal', dialog:'Granolah... o sobrevivente dos Cerealeans!'},
            {ep:66, title:'Vegeta Ultra Ego', p1:'Ultra Ego Vegeta', p2:'Granolah', map:'cereal', dialog:'Ultra Ego... quanto mais luto, mais forte fico!'},
            {ep:67, title:'Gas - O Mais Forte', p1:'Goku', p2:'Gas', map:'cereal', dialog:'Gas do Exercito Heeter!'},
        ]},
        { name: 'SAGA BEAST', color: '#ff00ff', episodes: [
            {ep:68, title:'Cell Max Aparece', p1:'Gohan', p2:'Cell Max', map:'red_ribbon', dialog:'Cell... voltou?! Mas diferente!'},
            {ep:69, title:'Orange Piccolo', p1:'Orange Piccolo', p2:'Cell Max', map:'red_ribbon', dialog:'Shenron me deu poder alem do potencial!'},
            {ep:70, title:'Gohan Beast!', p1:'Gohan Beast', p2:'Cell Max', map:'red_ribbon', dialog:'NAOOO! Piccolo-san!'},
            {ep:71, title:'Kamehameha Especial!', p1:'Gohan Beast', p2:'Cell Max', map:'red_ribbon', dialog:'Todo meu poder... AGORA! Special Beam KAMEHAMEHA!'},
        ]}
    ];

    // Map fallback - use existing maps if saga map doesn't exist
    const MAP_FALLBACKS = {
        'namek': 'namek', 'grassland': 'grassland', 'desert': 'desert',
        'rocky': 'rocky', 'city': 'city', 'tournament': 'tournament',
        'space': 'space', 'hyperbolic': 'hyperbolic', 'inside_buu': 'namek',
        'supreme_kai': 'space', 'king_kai': 'space', 'future_city': 'city',
        'tournament_of_power': 'tournament', 'arctic': 'rocky',
        'cereal': 'grassland', 'red_ribbon': 'city'
    };

    // Character fallback - use closest available char
    function resolveChar(name){
        if(typeof CH !== 'undefined' && CH[name]) return name;
        // Fallback mapping for characters that might not exist
        const fallbacks = {
            'SSJ Goku': 'Goku SSJ', 'SSJ2 Gohan': 'Gohan SSJ2', 'SSJ3 Goku': 'Goku SSJ3',
            'SSG Goku': 'Goku SSG', 'SSGSS Goku': 'Goku SSGSS', 'SSGSS Vegeta': 'Vegeta SSGSS',
            'Majin Vegeta': 'Vegeta', 'Mystic Gohan': 'Gohan', 'Gotenks': 'Gotenks',
            'Vegetto': 'Vegetto', 'Vegetto Blue': 'Vegetto', 'Golden Frieza': 'Frieza',
            'Goku Black': 'Goku', 'Goku Black Rose': 'Goku', 'Merged Zamasu': 'Zamasu',
            'Future Trunks SSJ Rage': 'Future Trunks', 'Caulifla': 'Caulifla',
            'Kale': 'Kale', 'Kefla': 'Kefla', 'Jiren': 'Jiren', 'Full Power Jiren': 'Jiren',
            'Ultra Instinct Omen Goku': 'Goku', 'Mastered Ultra Instinct Goku': 'Goku MUI',
            'SSBE Vegeta': 'Vegeta SSBE', 'Toppo': 'Toppo', 'Bergamo': 'Bergamo',
            'Gogeta Blue': 'Gogeta', 'Full Power Broly': 'Broly', 'Broly': 'Broly',
            'Granolah': 'Granolah', 'Ultra Ego Vegeta': 'Vegeta',
            'Gas': 'Gas', 'Cell Max': 'Cell', 'Orange Piccolo': 'Piccolo',
            'Gohan Beast': 'Gohan', 'Cell Jr': 'Cell',
            'Raditz': 'Raditz', 'Nappa': 'Nappa', 'Dodoria': 'Dodoria',
            'Zarbon': 'Zarbon', 'Recoome': 'Recoome', 'Burter': 'Burter',
            'Captain Ginyu': 'Captain Ginyu', 'Android 17': 'Android 17',
            'Android 18': 'Android 18', 'Android 19': 'Android 19',
            'Cell': 'Cell', 'Beerus': 'Beerus', 'Hit': 'Hit',
            'Cabba': 'Cabba', 'Kid Buu': 'Kid Buu', 'Majin Buu': 'Majin Buu',
            'Super Buu': 'Super Buu'
        };
        var fb = fallbacks[name];
        if(fb && typeof CH !== 'undefined' && CH[fb]) return fb;
        // Last resort: find any character
        if(typeof CH !== 'undefined'){
            var keys = Object.keys(CH);
            // Try partial name match
            for(var i=0;i<keys.length;i++){
                if(keys[i].toLowerCase().indexOf(name.split(' ')[0].toLowerCase()) !== -1) return keys[i];
            }
            return keys[0] || 'Goku';
        }
        return name;
    }

    function resolveMap(mapId){
        if(typeof window.ARENA_DATA !== 'undefined'){
            var arenas = Object.keys(window.ARENA_DATA);
            if(arenas.indexOf(mapId) !== -1) return mapId;
            var fb = MAP_FALLBACKS[mapId];
            if(fb && arenas.indexOf(fb) !== -1) return fb;
            return arenas[0] || 'grassland';
        }
        return MAP_FALLBACKS[mapId] || 'grassland';
    }

    // ========== STORY MODE UI ==========
    var storyProgress = {};
    try{ storyProgress = JSON.parse(localStorage.getItem('dbz_story_progress') || '{}'); } catch(e){}

    function saveStoryProgress(){
        try{ localStorage.setItem('dbz_story_progress', JSON.stringify(storyProgress)); }catch(e){}
    }

    window.startStoryMode = function(){
        var overlay = document.createElement('div');
        overlay.id = 'storyOverlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,#0a0a2a,#1a0a1a);z-index:2000;overflow-y:auto;padding:20px;font-family:Russo One,Arial Black,sans-serif';

        var html = '<div style="text-align:center;margin-bottom:20px">';
        html += '<h1 style="color:#ffd700;font-size:2.5em;text-shadow:0 0 20px #ff6b00;margin-bottom:5px">MODO HISTORIA</h1>';
        html += '<p style="color:#aaa;font-size:.9em">71 Episodios - Dragon Ball Z ate Dragon Ball Super</p>';
        html += '<button id="storyBack" style="position:absolute;top:15px;left:15px;background:rgba(255,0,0,.7);color:#fff;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;font-family:inherit;font-size:.9em">VOLTAR</button>';
        html += '</div>';

        SAGAS.forEach(function(saga, si){
            html += '<div style="margin:15px auto;max-width:900px">';
            html += '<h2 style="color:'+saga.color+';font-size:1.3em;margin-bottom:10px;padding:8px 15px;background:rgba(0,0,0,.5);border-left:4px solid '+saga.color+';border-radius:0 8px 8px 0;text-shadow:0 0 10px '+saga.color+'">'+saga.name+'</h2>';
            html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;padding:0 10px">';

            saga.episodes.forEach(function(ep){
                var done = storyProgress['ep_'+ep.ep];
                var locked = false;
                if(ep.ep > 1 && !storyProgress['ep_'+(ep.ep-1)]) locked = true;
                // First episode always unlocked
                if(ep.ep === 1) locked = false;

                var bg = locked ? 'rgba(50,50,50,.5)' : (done ? 'rgba(0,180,0,.15)' : 'rgba(255,255,255,.08)');
                var border = done ? '2px solid #00cc44' : (locked ? '2px solid #333' : '2px solid rgba(255,255,255,.2)');
                var cursor = locked ? 'not-allowed' : 'pointer';
                var opacity = locked ? '0.4' : '1';

                html += '<div class="storyEp" data-ep="'+ep.ep+'" data-locked="'+locked+'" style="background:'+bg+';border:'+border+';border-radius:8px;padding:10px;cursor:'+cursor+';opacity:'+opacity+';transition:all .2s">';
                html += '<div style="color:#ffd700;font-size:.7em;margin-bottom:3px">EP. '+ep.ep+'</div>';
                html += '<div style="color:#fff;font-size:.85em;font-weight:bold;margin-bottom:4px">'+ep.title+'</div>';
                html += '<div style="color:#aaa;font-size:.65em">'+ep.p1+' vs '+ep.p2+'</div>';
                if(done) html += '<div style="color:#00cc44;font-size:.6em;margin-top:3px">COMPLETO</div>';
                if(locked) html += '<div style="color:#666;font-size:.6em;margin-top:3px">BLOQUEADO</div>';
                html += '</div>';
            });

            html += '</div></div>';
        });

        overlay.innerHTML = html;
        document.body.appendChild(overlay);

        document.getElementById('storyBack').onclick = function(){
            overlay.remove();
        };

        overlay.querySelectorAll('.storyEp').forEach(function(el){
            if(el.dataset.locked === 'true') return;
            el.onmouseenter = function(){ if(el.dataset.locked !== 'true') el.style.transform='scale(1.03)'; };
            el.onmouseleave = function(){ el.style.transform='scale(1)'; };
            el.onclick = function(){
                var epNum = parseInt(el.dataset.ep);
                startStoryEpisode(epNum);
                overlay.remove();
            };
        });
    };

    function findEpisode(epNum){
        for(var s=0;s<SAGAS.length;s++){
            for(var e=0;e<SAGAS[s].episodes.length;e++){
                if(SAGAS[s].episodes[e].ep === epNum) return {saga:SAGAS[s], episode:SAGAS[s].episodes[e]};
            }
        }
        return null;
    }

    function startStoryEpisode(epNum){
        var data = findEpisode(epNum);
        if(!data) return;
        var ep = data.episode;

        // Show dialog first
        var dialogOv = document.createElement('div');
        dialogOv.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.9);z-index:3000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Russo One,Arial Black,sans-serif';

        dialogOv.innerHTML = '<div style="text-align:center;max-width:600px;padding:30px">' +
            '<div style="color:#ffd700;font-size:1em;margin-bottom:10px">'+data.saga.name+' - EP. '+ep.ep+'</div>' +
            '<div style="color:#fff;font-size:1.8em;margin-bottom:20px;text-shadow:0 0 15px '+data.saga.color+'">'+ep.title+'</div>' +
            '<div style="background:rgba(0,0,0,.6);border:2px solid #ffd700;border-radius:10px;padding:15px 25px;margin-bottom:30px">' +
            '<div style="color:#ff4400;font-size:.9em;margin-bottom:5px">'+ep.p1+':</div>' +
            '<div style="color:#fff;font-size:1.1em;font-style:italic">"'+ep.dialog+'"</div></div>' +
            '<div style="color:#aaa;font-size:.8em;margin-bottom:20px">'+ep.p1+' VS '+ep.p2+'</div>' +
            '<button id="storyFight" style="background:linear-gradient(135deg,#ff6b00,#f00);color:#fff;font-size:1.5em;padding:12px 40px;border:none;border-radius:10px;cursor:pointer;font-family:inherit;box-shadow:0 4px 15px rgba(255,0,0,.5)">LUTAR!</button>' +
            '</div>';

        document.body.appendChild(dialogOv);

        document.getElementById('storyFight').onclick = function(){
            dialogOv.remove();
            // Set characters and start fight
            var p1Name = resolveChar(ep.p1);
            var p2Name = resolveChar(ep.p2);
            var mapName = resolveMap(ep.map);

            window.sP1 = p1Name;
            window.sP2 = p2Name;
            window.selectedMap = mapName;
            window._storyEpisode = epNum;

            if(typeof window.startBattle === 'function'){
                window.startBattle();
            } else if(typeof window.startGame === 'function'){
                window.startGame();
            }
        };
    }

    // Hook into game over to mark story episode complete
    var _origCheckKO = window.checkKO;
    if(typeof _origCheckKO === 'function'){
        window.checkKO = function(){
            _origCheckKO.apply(this, arguments);
            if(window._storyEpisode && window.gameOver){
                // Check if P1 won (hp2 <= 0)
                if(typeof hp2 !== 'undefined' && hp2 <= 0){
                    storyProgress['ep_'+window._storyEpisode] = true;
                    saveStoryProgress();
                    showStoryComplete(window._storyEpisode);
                }
                window._storyEpisode = null;
            }
        };
    }

    function showStoryComplete(epNum){
        var next = findEpisode(epNum + 1);
        setTimeout(function(){
            var ov = document.createElement('div');
            ov.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.95);border:3px solid #ffd700;border-radius:15px;padding:30px 50px;z-index:5000;text-align:center;font-family:Russo One,Arial Black,sans-serif';
            ov.innerHTML = '<div style="color:#ffd700;font-size:2em;margin-bottom:10px">EPISODIO COMPLETO!</div>' +
                '<div style="color:#0f0;font-size:1.2em;margin-bottom:20px">EP. '+epNum+' concluido!</div>' +
                (next ? '<button id="storyNext" style="background:#ff6b00;color:#fff;padding:10px 30px;border:none;border-radius:8px;cursor:pointer;font-family:inherit;font-size:1.1em;margin-right:10px">PROXIMO EPISODIO</button>' : '') +
                '<button id="storyMenu" style="background:#666;color:#fff;padding:10px 30px;border:none;border-radius:8px;cursor:pointer;font-family:inherit;font-size:1.1em">MENU</button>';
            document.body.appendChild(ov);

            if(next){
                document.getElementById('storyNext').onclick = function(){
                    ov.remove();
                    if(typeof backToMenu === 'function') backToMenu();
                    setTimeout(function(){ startStoryEpisode(epNum + 1); }, 500);
                };
            }
            document.getElementById('storyMenu').onclick = function(){
                ov.remove();
                if(typeof backToMenu === 'function') backToMenu();
            };
        }, 2000);
    }

    // ========== TRAINING MODE ==========
    window.startTrainingMode = function(){
        // Show character select for training
        var overlay = document.createElement('div');
        overlay.id = 'trainingSelect';
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,#0a1a2e,#0a2a1a);z-index:2000;overflow-y:auto;padding:20px;font-family:Russo One,Arial Black,sans-serif';

        var charNames = typeof CH !== 'undefined' ? Object.keys(CH).sort() : ['Goku'];
        var html = '<div style="text-align:center;margin-bottom:15px">';
        html += '<h1 style="color:#00ff88;font-size:2.2em;text-shadow:0 0 20px #00ff88;margin-bottom:5px">MODO TREINO</h1>';
        html += '<p style="color:#aaa;font-size:.85em">Escolha seu personagem. O oponente nao ataca. HP infinito.</p>';
        html += '<button id="trainBack" style="position:absolute;top:15px;left:15px;background:rgba(255,0,0,.7);color:#fff;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;font-family:inherit;font-size:.9em">VOLTAR</button>';
        html += '</div>';

        html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;max-width:1200px;margin:0 auto;padding-bottom:80px">';
        charNames.forEach(function(name){
            html += '<div class="trainChar" data-name="'+name+'" style="background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);border-radius:8px;padding:10px;text-align:center;cursor:pointer;transition:all .2s">';
            html += '<div style="color:#fff;font-size:.8em;font-weight:bold">'+name+'</div>';
            html += '</div>';
        });
        html += '</div>';

        document.body.appendChild(overlay);
        overlay.innerHTML = html;

        document.getElementById('trainBack').onclick = function(){ overlay.remove(); };

        overlay.querySelectorAll('.trainChar').forEach(function(el){
            el.onmouseenter = function(){ el.style.borderColor='#00ff88'; el.style.transform='scale(1.05)'; };
            el.onmouseleave = function(){ el.style.borderColor='rgba(255,255,255,.2)'; el.style.transform='scale(1)'; };
            el.onclick = function(){
                var name = el.dataset.name;
                overlay.remove();
                launchTraining(name);
            };
        });
    };

    function launchTraining(charName){
        window.sP1 = charName;
        window.sP2 = charName; // Mirror match by default
        window.selectedMap = 'grassland';
        window._trainingMode = true;

        if(typeof window.startBattle === 'function'){
            window.startBattle();
        } else if(typeof window.startGame === 'function'){
            window.startGame();
        }

        // Training mode: make P2 passive and HP infinite
        var trainInterval = setInterval(function(){
            if(typeof window.gameOver === 'undefined') return;
            if(!window._trainingMode){ clearInterval(trainInterval); return; }
            // Keep both HPs full
            if(typeof window.hp1 !== 'undefined') window.hp1 = Math.max(window.hp1, 1000);
            if(typeof window.hp2 !== 'undefined') window.hp2 = Math.max(window.hp2, 1000);
            // Update HP bars
            try{
                var h1 = document.getElementById('hp1');
                var h2 = document.getElementById('hp2');
                if(h1) h1.style.width = '100%';
                if(h2) h2.style.width = '100%';
            }catch(e){}
        }, 100);

        // Show training HUD
        setTimeout(function(){
            var hud = document.createElement('div');
            hud.id = 'trainingHUD';
            hud.style.cssText = 'position:fixed;top:50%;right:10px;transform:translateY(-50%);background:rgba(0,0,0,.8);border:2px solid #00ff88;border-radius:10px;padding:12px;z-index:200;font-family:Russo One,Arial Black,sans-serif;font-size:.7em;color:#fff;max-width:180px';
            hud.innerHTML = '<div style="color:#00ff88;font-size:1.1em;margin-bottom:8px;text-align:center">TREINO</div>' +
                '<div style="margin-bottom:4px">HP: INFINITO</div>' +
                '<div style="margin-bottom:4px">KI: INFINITO</div>' +
                '<div style="margin-bottom:8px;color:#aaa;font-size:.85em">Oponente passivo</div>' +
                '<div style="color:#ffd700;font-size:.85em;margin-bottom:4px">CONTROLES:</div>' +
                '<div style="color:#aaa;font-size:.8em;line-height:1.5">WASD: Mover<br>Mouse: Mirar<br>Clique: Ataque<br>Space: Pular<br>Shift: Bloquear<br>1-4: Especiais<br>R: Carregar Ki</div>' +
                '<button id="trainExit" style="margin-top:10px;background:#ff0000;color:#fff;border:none;padding:6px 15px;border-radius:6px;cursor:pointer;font-family:inherit;font-size:1em;width:100%">SAIR</button>';
            document.body.appendChild(hud);

            document.getElementById('trainExit').onclick = function(){
                window._trainingMode = false;
                hud.remove();
                if(typeof backToMenu === 'function') backToMenu();
            };
        }, 1500);

        // Also give infinite ki
        var kiInterval = setInterval(function(){
            if(!window._trainingMode){ clearInterval(kiInterval); return; }
            if(typeof window.ki1 !== 'undefined') window.ki1 = 100;
        }, 200);
    }

    // ========== TOURNAMENT MODE ==========
    window.startTournamentMode = function(){
        var charNames = typeof CH !== 'undefined' ? Object.keys(CH).sort() : ['Goku'];

        var overlay = document.createElement('div');
        overlay.id = 'tournamentOverlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,#2a1a0a,#1a0a2a);z-index:2000;overflow-y:auto;padding:20px;font-family:Russo One,Arial Black,sans-serif';

        // Generate 8-fighter bracket
        var shuffled = charNames.slice().sort(function(){ return Math.random() - 0.5; });
        var fighters = shuffled.slice(0, 8);

        var html = '<div style="text-align:center;margin-bottom:15px">';
        html += '<h1 style="color:#ffd700;font-size:2.2em;text-shadow:0 0 20px #ffd700;margin-bottom:5px">TORNEIO MUNDIAL</h1>';
        html += '<p style="color:#aaa;font-size:.85em">Escolha seu lutador e venca 3 lutas para ser o campeao!</p>';
        html += '<button id="tournBack" style="position:absolute;top:15px;left:15px;background:rgba(255,0,0,.7);color:#fff;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;font-family:inherit;font-size:.9em">VOLTAR</button>';
        html += '</div>';

        html += '<div style="text-align:center;margin-bottom:20px;color:#ffd700;font-size:1em">Escolha seu lutador:</div>';
        html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;max-width:1000px;margin:0 auto;padding-bottom:20px">';
        charNames.forEach(function(name){
            html += '<div class="tournChar" data-name="'+name+'" style="background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);border-radius:8px;padding:8px;text-align:center;cursor:pointer;transition:all .2s">';
            html += '<div style="color:#fff;font-size:.75em;font-weight:bold">'+name+'</div></div>';
        });
        html += '</div>';

        document.body.appendChild(overlay);
        overlay.innerHTML = html;

        document.getElementById('tournBack').onclick = function(){ overlay.remove(); };

        overlay.querySelectorAll('.tournChar').forEach(function(el){
            el.onmouseenter = function(){ el.style.borderColor='#ffd700'; el.style.transform='scale(1.05)'; };
            el.onmouseleave = function(){ el.style.borderColor='rgba(255,255,255,.2)'; el.style.transform='scale(1)'; };
            el.onclick = function(){
                var playerChar = el.dataset.name;
                overlay.remove();
                // Generate bracket
                var bracket = fighters.slice();
                if(bracket.indexOf(playerChar) === -1) bracket[0] = playerChar;
                startTournamentBracket(playerChar, bracket);
            };
        });
    };

    function startTournamentBracket(playerChar, fighters){
        window._tournamentData = {
            player: playerChar,
            fighters: fighters,
            round: 0,
            bracket: [
                {match:1, p1:fighters[0], p2:fighters[1], winner:null},
                {match:2, p1:fighters[2], p2:fighters[3], winner:null},
                {match:3, p1:fighters[4], p2:fighters[5], winner:null},
                {match:4, p1:fighters[6], p2:fighters[7], winner:null}
            ],
            semis: [],
            finals: null
        };

        showTournamentBracketUI();
    }

    function showTournamentBracketUI(){
        var td = window._tournamentData;
        if(!td) return;

        var ov = document.createElement('div');
        ov.id = 'bracketOverlay';
        ov.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.95);z-index:3000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Russo One,Arial Black,sans-serif';

        var roundNames = ['QUARTAS DE FINAL', 'SEMI-FINAL', 'FINAL'];
        var roundLabel = roundNames[td.round] || 'TORNEIO';

        var html = '<h2 style="color:#ffd700;font-size:1.8em;margin-bottom:20px;text-shadow:0 0 15px #ffd700">'+roundLabel+'</h2>';

        var currentMatches = td.round === 0 ? td.bracket : (td.round === 1 ? td.semis : [td.finals]);
        var nextMatch = null;

        for(var i=0;i<currentMatches.length;i++){
            var m = currentMatches[i];
            if(!m.winner){
                nextMatch = m;
                break;
            }
        }

        if(nextMatch){
            html += '<div style="background:rgba(50,50,50,.5);border:2px solid #ffd700;border-radius:12px;padding:25px 40px;text-align:center;margin-bottom:20px">';
            html += '<div style="color:#ff4400;font-size:1.3em;margin-bottom:5px">'+nextMatch.p1+'</div>';
            html += '<div style="color:#ffd700;font-size:1em;margin:5px 0">VS</div>';
            html += '<div style="color:#0088ff;font-size:1.3em;margin-bottom:15px">'+nextMatch.p2+'</div>';

            var isPlayerMatch = (nextMatch.p1 === td.player || nextMatch.p2 === td.player);
            if(isPlayerMatch){
                html += '<button id="tournFight" style="background:linear-gradient(135deg,#ff6b00,#f00);color:#fff;font-size:1.3em;padding:10px 35px;border:none;border-radius:10px;cursor:pointer;font-family:inherit">LUTAR!</button>';
            } else {
                html += '<button id="tournSim" style="background:linear-gradient(135deg,#666,#444);color:#fff;font-size:1.1em;padding:8px 25px;border:none;border-radius:10px;cursor:pointer;font-family:inherit">SIMULAR</button>';
            }
            html += '</div>';
        } else {
            // Round complete, advance
            advanceTournament();
            ov.remove();
            return;
        }

        ov.innerHTML = html;
        document.body.appendChild(ov);

        if(document.getElementById('tournFight')){
            document.getElementById('tournFight').onclick = function(){
                ov.remove();
                window.sP1 = nextMatch.p1 === td.player ? nextMatch.p1 : nextMatch.p2;
                window.sP2 = nextMatch.p1 === td.player ? nextMatch.p2 : nextMatch.p1;
                window.selectedMap = 'tournament';
                window._tournamentMatch = nextMatch;
                if(typeof window.startBattle === 'function') window.startBattle();
                else if(typeof window.startGame === 'function') window.startGame();
            };
        }

        if(document.getElementById('tournSim')){
            document.getElementById('tournSim').onclick = function(){
                // Simulate match (random)
                nextMatch.winner = Math.random() > 0.5 ? nextMatch.p1 : nextMatch.p2;
                ov.remove();
                setTimeout(function(){ showTournamentBracketUI(); }, 300);
            };
        }
    }

    function advanceTournament(){
        var td = window._tournamentData;
        if(!td) return;

        if(td.round === 0){
            // Quartas done, build semis
            td.semis = [
                {match:5, p1:td.bracket[0].winner, p2:td.bracket[1].winner, winner:null},
                {match:6, p1:td.bracket[2].winner, p2:td.bracket[3].winner, winner:null}
            ];
            td.round = 1;
            showTournamentBracketUI();
        } else if(td.round === 1){
            // Semis done, build final
            td.finals = {match:7, p1:td.semis[0].winner, p2:td.semis[1].winner, winner:null};
            td.round = 2;
            showTournamentBracketUI();
        } else {
            // Tournament over
            var champion = td.finals.winner;
            showTournamentResult(champion);
        }
    }

    function showTournamentResult(champion){
        var td = window._tournamentData;
        var won = (champion === td.player);

        var ov = document.createElement('div');
        ov.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.95);z-index:4000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Russo One,Arial Black,sans-serif';

        ov.innerHTML = '<div style="text-align:center">' +
            (won ? '<div style="color:#ffd700;font-size:3em;text-shadow:0 0 30px #ffd700;margin-bottom:15px">CAMPEAO!</div>' :
                   '<div style="color:#ff0000;font-size:2.5em;text-shadow:0 0 20px #f00;margin-bottom:15px">DERROTA</div>') +
            '<div style="color:#fff;font-size:1.5em;margin-bottom:25px">'+champion+' e o campeao do torneio!</div>' +
            '<button id="tournEnd" style="background:#ff6b00;color:#fff;font-size:1.2em;padding:10px 35px;border:none;border-radius:10px;cursor:pointer;font-family:inherit">VOLTAR AO MENU</button>' +
            '</div>';

        document.body.appendChild(ov);
        document.getElementById('tournEnd').onclick = function(){
            ov.remove();
            window._tournamentData = null;
            if(typeof backToMenu === 'function') backToMenu();
        };
    }

    // Hook checkKO for tournament
    var _prevCheckKO = window.checkKO;
    if(typeof _prevCheckKO === 'function'){
        window.checkKO = function(){
            _prevCheckKO.apply(this, arguments);
            if(window._tournamentMatch && window.gameOver){
                var m = window._tournamentMatch;
                if(typeof hp2 !== 'undefined' && hp2 <= 0){
                    m.winner = window.sP1;
                } else {
                    m.winner = window.sP2;
                }
                window._tournamentMatch = null;
                // Check if player lost
                var td = window._tournamentData;
                if(td && m.winner !== td.player && (m.p1 === td.player || m.p2 === td.player)){
                    setTimeout(function(){
                        showTournamentResult(m.winner);
                    }, 2000);
                } else {
                    setTimeout(function(){
                        if(typeof backToMenu === 'function') backToMenu();
                        setTimeout(showTournamentBracketUI, 500);
                    }, 2000);
                }
            }
        };
    }

    // ========== ARCADE / SURVIVAL MODE ==========
    window.startArcadeMode = function(){
        var charNames = typeof CH !== 'undefined' ? Object.keys(CH).sort() : ['Goku'];

        var overlay = document.createElement('div');
        overlay.id = 'arcadeOverlay';
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,#1a0a0a,#2a0a1a);z-index:2000;overflow-y:auto;padding:20px;font-family:Russo One,Arial Black,sans-serif';

        var html = '<div style="text-align:center;margin-bottom:15px">';
        html += '<h1 style="color:#ff4400;font-size:2.2em;text-shadow:0 0 20px #ff4400;margin-bottom:5px">MODO ARCADE</h1>';
        html += '<p style="color:#aaa;font-size:.85em">Derrote 10 oponentes seguidos! Dificuldade aumenta a cada luta.</p>';
        html += '<button id="arcadeBack" style="position:absolute;top:15px;left:15px;background:rgba(255,0,0,.7);color:#fff;border:none;padding:8px 16px;border-radius:8px;cursor:pointer;font-family:inherit;font-size:.9em">VOLTAR</button>';
        html += '</div>';

        html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;max-width:1000px;margin:0 auto;padding-bottom:20px">';
        charNames.forEach(function(name){
            html += '<div class="arcChar" data-name="'+name+'" style="background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);border-radius:8px;padding:8px;text-align:center;cursor:pointer;transition:all .2s">';
            html += '<div style="color:#fff;font-size:.75em;font-weight:bold">'+name+'</div></div>';
        });
        html += '</div>';

        document.body.appendChild(overlay);
        overlay.innerHTML = html;

        document.getElementById('arcadeBack').onclick = function(){ overlay.remove(); };

        overlay.querySelectorAll('.arcChar').forEach(function(el){
            el.onmouseenter = function(){ el.style.borderColor='#ff4400'; el.style.transform='scale(1.05)'; };
            el.onmouseleave = function(){ el.style.borderColor='rgba(255,255,255,.2)'; el.style.transform='scale(1)'; };
            el.onclick = function(){
                overlay.remove();
                startArcadeRun(el.dataset.name);
            };
        });
    };

    function startArcadeRun(playerChar){
        var charNames = typeof CH !== 'undefined' ? Object.keys(CH).sort() : ['Goku'];
        var opponents = charNames.filter(function(n){ return n !== playerChar; }).sort(function(){ return Math.random()-0.5; }).slice(0,10);
        if(opponents.length < 10){
            while(opponents.length < 10) opponents.push(charNames[Math.floor(Math.random()*charNames.length)]);
        }

        window._arcadeData = {
            player: playerChar,
            opponents: opponents,
            round: 0,
            wins: 0
        };

        showArcadeMatchUI();
    }

    function showArcadeMatchUI(){
        var ad = window._arcadeData;
        if(!ad || ad.round >= ad.opponents.length) return;

        var ov = document.createElement('div');
        ov.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.95);z-index:3000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Russo One,Arial Black,sans-serif';

        var opp = ad.opponents[ad.round];
        ov.innerHTML = '<div style="text-align:center">' +
            '<div style="color:#ffd700;font-size:1em;margin-bottom:10px">ARCADE - LUTA '+(ad.round+1)+' / 10</div>' +
            '<div style="color:#ff4400;font-size:1.5em;margin-bottom:5px">'+ad.player+'</div>' +
            '<div style="color:#ffd700;font-size:1.2em;margin:5px 0">VS</div>' +
            '<div style="color:#0088ff;font-size:1.5em;margin-bottom:15px">'+opp+'</div>' +
            '<div style="color:#aaa;font-size:.8em;margin-bottom:20px">Vitorias: '+ad.wins+' | Dificuldade: '+(ad.round < 3 ? 'FACIL' : (ad.round < 6 ? 'NORMAL' : (ad.round < 9 ? 'DIFICIL' : 'INSANO')))+'</div>' +
            '<button id="arcFight" style="background:linear-gradient(135deg,#ff6b00,#f00);color:#fff;font-size:1.3em;padding:10px 35px;border:none;border-radius:10px;cursor:pointer;font-family:inherit">LUTAR!</button>' +
            '</div>';

        document.body.appendChild(ov);

        document.getElementById('arcFight').onclick = function(){
            ov.remove();
            window.sP1 = ad.player;
            window.sP2 = opp;
            var maps = typeof window.ARENA_DATA !== 'undefined' ? Object.keys(window.ARENA_DATA) : ['grassland'];
            window.selectedMap = maps[Math.floor(Math.random()*maps.length)];
            window._arcadeActive = true;

            // Set AI difficulty based on round
            if(typeof window._setAIDifficulty === 'function'){
                var diff = ad.round < 3 ? 'easy' : (ad.round < 6 ? 'normal' : (ad.round < 9 ? 'hard' : 'insane'));
                window._setAIDifficulty(diff);
            }

            if(typeof window.startBattle === 'function') window.startBattle();
            else if(typeof window.startGame === 'function') window.startGame();
        };
    }

    // Hook checkKO for arcade
    var _arcCheckKO = window.checkKO;
    if(typeof _arcCheckKO === 'function'){
        window.checkKO = function(){
            _arcCheckKO.apply(this, arguments);
            if(window._arcadeActive && window.gameOver){
                var ad = window._arcadeData;
                if(!ad) return;
                window._arcadeActive = false;

                if(typeof hp2 !== 'undefined' && hp2 <= 0){
                    // Player won
                    ad.wins++;
                    ad.round++;
                    if(ad.round >= 10){
                        setTimeout(function(){
                            showArcadeComplete(ad);
                        }, 2000);
                    } else {
                        setTimeout(function(){
                            if(typeof backToMenu === 'function') backToMenu();
                            setTimeout(showArcadeMatchUI, 500);
                        }, 2000);
                    }
                } else {
                    // Player lost
                    setTimeout(function(){
                        showArcadeGameOver(ad);
                    }, 2000);
                }
            }
        };
    }

    function showArcadeComplete(ad){
        var ov = document.createElement('div');
        ov.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.95);z-index:4000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Russo One,Arial Black,sans-serif';

        ov.innerHTML = '<div style="text-align:center">' +
            '<div style="color:#ffd700;font-size:3em;text-shadow:0 0 30px #ffd700;margin-bottom:15px">ARCADE COMPLETO!</div>' +
            '<div style="color:#fff;font-size:1.3em;margin-bottom:5px">'+ad.player+' venceu todos os 10 oponentes!</div>' +
            '<div style="color:#0f0;font-size:1.1em;margin-bottom:25px">Vitorias: '+ad.wins+'/10</div>' +
            '<button id="arcEnd" style="background:#ff6b00;color:#fff;font-size:1.2em;padding:10px 35px;border:none;border-radius:10px;cursor:pointer;font-family:inherit">MENU</button></div>';

        document.body.appendChild(ov);
        document.getElementById('arcEnd').onclick = function(){
            ov.remove();
            window._arcadeData = null;
            if(typeof backToMenu === 'function') backToMenu();
        };
    }

    function showArcadeGameOver(ad){
        var ov = document.createElement('div');
        ov.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.95);z-index:4000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Russo One,Arial Black,sans-serif';

        ov.innerHTML = '<div style="text-align:center">' +
            '<div style="color:#ff0000;font-size:2.5em;text-shadow:0 0 20px #f00;margin-bottom:15px">GAME OVER</div>' +
            '<div style="color:#fff;font-size:1.2em;margin-bottom:5px">Derrotado na luta '+(ad.round+1)+'</div>' +
            '<div style="color:#aaa;font-size:1em;margin-bottom:25px">Vitorias: '+ad.wins+'/10</div>' +
            '<button id="arcRetry" style="background:#ff6b00;color:#fff;font-size:1.1em;padding:8px 25px;border:none;border-radius:8px;cursor:pointer;font-family:inherit;margin-right:10px">TENTAR DE NOVO</button>' +
            '<button id="arcQuit" style="background:#666;color:#fff;font-size:1.1em;padding:8px 25px;border:none;border-radius:8px;cursor:pointer;font-family:inherit">MENU</button></div>';

        document.body.appendChild(ov);

        document.getElementById('arcRetry').onclick = function(){
            ov.remove();
            startArcadeRun(ad.player);
        };
        document.getElementById('arcQuit').onclick = function(){
            ov.remove();
            window._arcadeData = null;
            if(typeof backToMenu === 'function') backToMenu();
        };
    }

    // ========== CONNECT MENU BUTTONS ==========
    setTimeout(function(){
        // Hook into menu buttons
        var btns = document.querySelectorAll('#menu button, #menu .menuBtn');
        btns.forEach(function(btn){
            var text = btn.textContent.trim().toUpperCase();
            if(text.indexOf('HISTORIA') !== -1 || text.indexOf('STORY') !== -1){
                btn.onclick = function(e){ e.preventDefault(); window.startStoryMode(); };
            }
            if(text.indexOf('TREINO') !== -1 || text.indexOf('TRAINING') !== -1 || text.indexOf('PRACTICE') !== -1){
                btn.onclick = function(e){ e.preventDefault(); window.startTrainingMode(); };
            }
            if(text.indexOf('TORNEIO') !== -1 || text.indexOf('TOURNAMENT') !== -1){
                btn.onclick = function(e){ e.preventDefault(); window.startTournamentMode(); };
            }
            if(text.indexOf('ARCADE') !== -1 || text.indexOf('SURVIVAL') !== -1){
                btn.onclick = function(e){ e.preventDefault(); window.startArcadeMode(); };
            }
        });
    }, 1000);

    // Clean up training mode on back to menu
    var _origBackToMenu = window.backToMenu;
    if(typeof _origBackToMenu === 'function'){
        window.backToMenu = function(){
            window._trainingMode = false;
            var th = document.getElementById('trainingHUD');
            if(th) th.remove();
            _origBackToMenu.apply(this, arguments);
        };
    }

    console.log('[GameModes] Story (71 eps), Training, Tournament, Arcade loaded');
}
})();
