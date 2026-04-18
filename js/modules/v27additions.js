// V27 Sparking Zero Additions - Story, Ranking, Online, HP Bars, Combos, Special Moves, Pause, Settings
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
                            '<h2 style="color:#ffd700;margin:20px 0">Proximo: '+nextCh.title+'</h2>'+
                            '<p style="color:#ccc">'+nextCh.desc+'</p>'+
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
