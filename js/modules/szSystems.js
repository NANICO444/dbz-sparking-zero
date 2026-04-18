// SZ Systems - Combat, Movement, Ki, Defense, Transformation, Tag Team

// ============================================================
// DRAGON BALL SPARKING ZERO - COMPLETE SYSTEMS INTEGRATION
// All 11 systems converted for browser, hooks into existing game
// ============================================================
(function(){
'use strict';

// === NEW GLOBAL STATE ===
window.guardStamina1=400; window.guardStamina2=400;
window.maxGuardStamina=400;
window.sparkingGauge1=0; window.sparkingGauge2=0;
window.maxPowerGauge1=0; window.maxPowerGauge2=0;
window.maxPowerActive1=false; window.maxPowerActive2=false;
window.currentForm1='Base'; window.currentForm2='Base';
window.perceptionActive1=false; window.perceptionActive2=false;
window.perceptionTimer1=0; window.perceptionTimer2=0;
window.battleDamageState1='PRISTINE'; window.battleDamageState2='PRISTINE';
window.justGuardWindow1=0; window.justGuardWindow2=0;
window.revengeCounterCD1=0; window.revengeCounterCD2=0;
window.perceptionCD1=0; window.perceptionCD2=0;

// === SZ NAMESPACE ===
window.SZ = {};

// ============ CHARACTER STATS ============
SZ.CharacterStats = function(cfg){
  return {
    name:cfg.name, race:cfg.race||'Unknown', form:cfg.form||'Base',
    availableForms:cfg.availableForms||['Base'], type:cfg.type||'standard',
    costPoints:cfg.costPoints||5,
    stats:{attack:cfg.attack||5, ki_blast:cfg.ki_blast||5, defense:cfg.defense||5,
           speed:cfg.speed||5, ki_power:cfg.ki_power||5, stamina:cfg.stamina||5},
    maxHealth:cfg.maxHealth||20000, health:cfg.maxHealth||20000,
    maxKi:cfg.maxKi||7, ki:cfg.startKi||3,
    maxStamina:cfg.maxStamina||400, stamina:cfg.maxStamina||400,
    blastStocks:cfg.blastStocks||2, sparkingGauge:0, sparkingActive:false,
    maxPowerGauge:0, maxPowerActive:false, state:'idle', isGrounded:true,
    comboCount:0, currentComboHits:0, throwDamage:cfg.throwDamage||1500,
    blast1:cfg.blast1||null, blast2:cfg.blast2||null, ultimate:cfg.ultimate||null,
    zItems:[]
  };
};

SZ.PRESETS = {
  GOKU_BASE:{name:'Goku (Base)',race:'Saiyan',type:'standard',costPoints:5,
    attack:6,ki_blast:7,defense:5,speed:7,ki_power:8,stamina:6,
    maxHealth:22000,maxKi:7,startKi:3,maxStamina:400,blastStocks:2,
    availableForms:['Base','Super Saiyan','Super Saiyan 2','Super Saiyan 3','Super Saiyan God','Super Saiyan Blue','Ultra Instinct'],
    blast1:{name:'Kaioken',type:'buff',kiCost:2,effect:'attack_boost'},
    blast2:{name:'Kamehameha',type:'beam',kiCost:3,damage:5000},
    ultimate:{name:'Super Kamehameha',type:'beam',kiCost:5,damage:12000},throwDamage:1800},
  VEGETA_BASE:{name:'Vegeta (Base)',race:'Saiyan',type:'power',costPoints:5,
    attack:7,ki_blast:8,defense:5,speed:6,ki_power:8,stamina:5,
    maxHealth:21000,maxKi:7,startKi:3,maxStamina:380,blastStocks:2,
    availableForms:['Base','Super Saiyan','Super Saiyan 2','Super Saiyan Blue','SSBE','Ultra Ego'],
    blast1:{name:'Explosive Wave',type:'aoe',kiCost:2,damage:2000},
    blast2:{name:'Galick Gun',type:'beam',kiCost:3,damage:5200},
    ultimate:{name:'Final Flash',type:'beam',kiCost:5,damage:13000},throwDamage:1900},
  FRIEZA:{name:'Frieza (Final Form)',race:'Frieza Race',type:'technique',costPoints:6,
    attack:6,ki_blast:9,defense:5,speed:7,ki_power:9,stamina:5,
    maxHealth:23000,maxKi:7,startKi:4,maxStamina:370,blastStocks:2,
    availableForms:['Final Form','Golden Frieza','Black Frieza'],
    blast1:{name:'You Might Die This Time',type:'projectile',kiCost:2,damage:2500},
    blast2:{name:'Death Beam',type:'beam',kiCost:2,damage:4000},
    ultimate:{name:'Death Ball',type:'sphere',kiCost:5,damage:14000},throwDamage:1600},
  GOHAN_BEAST:{name:'Gohan (Beast)',race:'Saiyan',type:'power',costPoints:9,
    attack:9,ki_blast:9,defense:7,speed:8,ki_power:10,stamina:7,
    maxHealth:28000,maxKi:7,startKi:5,maxStamina:450,blastStocks:3,
    availableForms:['Beast'],
    blast1:{name:'Potential Unleashed',type:'buff',kiCost:2,effect:'all_boost'},
    blast2:{name:'Special Beam Cannon',type:'beam',kiCost:3,damage:6000},
    ultimate:{name:'Beast Kamehameha',type:'beam',kiCost:7,damage:18000},throwDamage:2200},
  BROLY:{name:'Broly (Super)',race:'Saiyan',type:'power',costPoints:8,
    attack:10,ki_blast:7,defense:8,speed:5,ki_power:9,stamina:8,
    maxHealth:30000,maxKi:7,startKi:3,maxStamina:500,blastStocks:2,
    availableForms:['Base','Wrathful','Super Saiyan','Full Power Super Saiyan'],
    blast1:{name:'Gigantic Rage',type:'aoe',kiCost:2,damage:3000},
    blast2:{name:'Eraser Cannon',type:'sphere',kiCost:3,damage:5500},
    ultimate:{name:'Gigantic Catastrophe',type:'beam',kiCost:6,damage:16000},throwDamage:2500}
};

// ============ COMBAT SYSTEM ============
SZ.Combat = {
  COMBO_SCALING:{1:1.0,2:1.0,3:0.95,4:0.90,5:0.85,6:0.80,7:0.75,8:0.70,9:0.65,10:0.60},
  COMBO_ROUTES:{
    RUSH_COMBO:{hits:5,baseDamage:[300,300,350,400,500],finisher:'knockback'},
    HEAVY_FINISH:{hits:4,baseDamage:[300,300,350,800],finisher:'smash_down'},
    LIFT_STRIKE:{hits:1,baseDamage:[600],finisher:'launch_up'},
    SMASH_ATTACK:{hits:1,baseDamage:[1000],finisher:'wall_bounce',staminaCost:50},
    AERIAL_COMBO:{hits:4,baseDamage:[280,280,320,600],finisher:'smash_down'},
    CHARGED_HEAVY:{hits:1,baseDamage:[1500],finisher:'crumple',staminaCost:30,breaksGuard:true},
    STEP_IN_ATTACK:{hits:2,baseDamage:[400,500],finisher:'stagger',staminaCost:50},
    SWAY_ATTACK:{hits:1,baseDamage:[800],finisher:'stagger',staminaCost:80,hasIFrames:true},
    ROLLING_HAMMER:{hits:1,baseDamage:[900],finisher:'ground_bounce',staminaCost:40}
  },
  FRAME_DATA:{
    lightAttack:{startup:4,active:3,recovery:8,hitstun:12,blockstun:6},
    heavyAttack:{startup:10,active:5,recovery:14,hitstun:20,blockstun:10},
    smashAttack:{startup:14,active:6,recovery:18,hitstun:30,blockstun:14},
    aerialAttack:{startup:5,active:3,recovery:10,hitstun:14,blockstun:7},
    chargedHeavy:{startup:25,active:8,recovery:22,hitstun:40,breaksGuard:true}
  },
  THROW:{baseDamage:1500,staminaCost:100,techWindow:0.3,
    types:{FORWARD:{dir:'forward'},BACK:{dir:'backward'},AIR:{dir:'down',extraDmg:500}}}
};

// ============ MOVEMENT SYSTEM ============
SZ.Movement = {
  DRAGON_DASH:{baseSpeed:30,staminaCost:100,maxDuration:3.0,tracksEnemy:true,hasAura:true},
  VANISH:{staminaCost:200,iFrames:0.4,maxChain:3,cooldown:0.5},
  Z_VANISH:{staminaCost:300,requiresHitstun:true,iFrames:0.5,breaksCombo:true,cooldown:1.0},
  HIGH_SPEED:{staminaCost:50,iFrames:0.2,distance:5.0,cooldown:0.3},
  STEP_IN:{staminaCost:30,distance:3.0,cooldown:0.2},
  SWAY:{staminaCost:60,iFrames:0.15,counterBonus:1.3,cooldown:0.3},
  KNOCKBACK:{
    LIGHT_STAGGER:{distance:2,duration:0.3,canTech:true},
    HEAVY_KNOCKBACK:{distance:15,duration:0.8,canTech:true,wallSplat:true,wallDmg:300},
    SMASH_DOWN:{vForce:-30,duration:1.0,canTech:true,crater:true,craterSize:'medium'},
    LAUNCH_UP:{vForce:25,duration:0.6,canTech:false,followUp:true},
    WALL_BOUNCE:{distance:20,bounce:5,duration:1.2,wallDmg:500,destroysWall:true},
    GROUND_BOUNCE:{vForce:10,duration:0.8,canTech:true,followUp:true,crater:true},
    PLANET_SMASH:{distance:50,vForce:-50,duration:2.0,canTech:false,crater:true,craterSize:'massive'}
  }
};

// ============ KI SYSTEM ============
SZ.Ki = {
  CHARGE_RATES:{NORMAL:{rate:0.8,aura:'white'},MAX_POWER:{rate:1.5,aura:'yellow'},SPARKING:{rate:2.0,aura:'rainbow'}},
  BLASTS:{
    SINGLE:{dmg:100,speed:25,range:50,kiCost:0,canDeflect:true},
    RAPID:{dmg:50,pps:8,speed:30,kiCost:0.5},
    HOMING:{dmg:150,speed:15,tracking:0.8,kiCost:0.3},
    CHARGED:{dmg:400,speed:20,kiCost:0.5,explosionRadius:5}
  },
  BEAM_TYPES:{BEAM:{canClash:true,holdable:true},BALL:{canClash:true,canDeflect:true,radius:10},
    BARRAGE:{count:12},WAVE:{aoe:true,radius:15,pushback:true},RUSH_BLAST:{melee:true,superArmor:true,hits:5}},
  KI_CLASH:{maxDuration:5.0,winnerBonus:1.5},
  MAX_POWER:{duration:15,benefits:{kiChargeX2:true,dmgMul:1.2,speedMul:1.1,superArmorDash:true}}
};

// ============ DEFENSE SYSTEM ============
SZ.Defense = {
  GUARD:{standing:{dmgReduc:0.8,chipPct:0.05,staDrain:20},aerial:{dmgReduc:0.75,chipPct:0.08,staDrain:25}},
  JUST_GUARD:{window:0.1,dmgReduc:1.0,staRecover:30,advFrames:8,canCounter:true},
  Z_COUNTER:{staCost:150,dmg:800,knockback:'LIGHT_STAGGER',cooldown:60},
  REVENGE_COUNTER:{kiCost:3,dmg:2000,knockback:'HEAVY_KNOCKBACK',cooldown:300,requiresHitstun:true,aoeRadius:3},
  PERCEPTION:{staCost:100,duration:2.0,cooldown:480,effects:{slowMo:true,counterMul:1.5,autoDodgeKi:true}},
  GUARD_BREAK:{stunDuration:2.0,staPenalty:-100,recoveryDelay:3.0},
  TECH_RECOVERY:{ground:{staCost:30,iFrames:0.3},air:{staCost:40,iFrames:0.25}}
};

// ============ TRANSFORMATION SYSTEM ============
SZ.Transform = {
  FORMS:{
    SUPER_SAIYAN:{name:'Super Saiyan',kiCost:3,boost:{atk:1.3,ki_blast:1.3,spd:1.2,ki_pow:1.4,def:1.1},
      permanent:true,aura:'golden',hair:'golden',eyes:'green',lightning:false,time:2.0,cinematic:true},
    SUPER_SAIYAN_2:{name:'Super Saiyan 2',kiCost:4,prev:'SUPER_SAIYAN',
      boost:{atk:1.5,ki_blast:1.5,spd:1.4,ki_pow:1.6,def:1.2},
      permanent:true,aura:'golden_intense',hair:'golden_spiky',eyes:'green',lightning:true,time:2.0},
    SUPER_SAIYAN_3:{name:'Super Saiyan 3',kiCost:5,prev:'SUPER_SAIYAN_2',
      boost:{atk:1.8,ki_blast:1.7,spd:1.5,ki_pow:2.0,def:1.0},
      kiDrain:0.3,permanent:false,aura:'golden_massive',hair:'golden_long',eyes:'green',lightning:true,time:3.5},
    SUPER_SAIYAN_GOD:{name:'Super Saiyan God',kiCost:4,
      boost:{atk:1.6,ki_blast:1.8,spd:1.7,ki_pow:1.9,def:1.4},
      permanent:true,aura:'fiery_red',hair:'red',eyes:'red',time:2.5,godKi:true},
    SUPER_SAIYAN_BLUE:{name:'Super Saiyan Blue',kiCost:5,prev:'SUPER_SAIYAN_GOD',
      boost:{atk:1.8,ki_blast:2.0,spd:1.8,ki_pow:2.2,def:1.5},
      kiDrain:0.1,permanent:false,aura:'blue_flame',hair:'blue',eyes:'blue',time:2.0,godKi:true},
    SSBE:{name:'SSBE',kiCost:6,prev:'SUPER_SAIYAN_BLUE',
      boost:{atk:2.0,ki_blast:2.2,spd:2.0,ki_pow:2.5,def:1.6},
      kiDrain:0.2,permanent:false,aura:'deep_blue',hair:'deep_blue',eyes:'blue',exclusive:['Vegeta']},
    ULTRA_INSTINCT_SIGN:{name:'UI Sign',kiCost:5,
      boost:{atk:1.7,ki_blast:1.8,spd:2.5,ki_pow:2.0,def:1.8},
      kiDrain:0.2,permanent:false,aura:'silver_white',hair:'silver',eyes:'silver',time:4.0},
    ULTRA_INSTINCT:{name:'Ultra Instinct',kiCost:7,prev:'ULTRA_INSTINCT_SIGN',
      boost:{atk:2.0,ki_blast:2.0,spd:3.0,ki_pow:2.5,def:2.0},
      kiDrain:0.3,permanent:false,aura:'silver_divine',hair:'white',eyes:'silver',autoDodge:true,time:5.0},
    ULTRA_EGO:{name:'Ultra Ego',kiCost:6,
      boost:{atk:2.2,ki_blast:1.8,spd:2.0,ki_pow:2.0,def:1.0},
      kiDrain:0.2,permanent:false,aura:'purple_destructive',hair:'purple',eyes:'purple',exclusive:['Vegeta']},
    GOLDEN_FRIEZA:{name:'Golden Frieza',kiCost:5,
      boost:{atk:2.0,ki_blast:2.2,spd:2.0,ki_pow:2.5,def:1.5},
      kiDrain:0.15,permanent:false,bodyColor:'gold',exclusive:['Frieza']},
    BLACK_FRIEZA:{name:'Black Frieza',kiCost:7,prev:'GOLDEN_FRIEZA',
      boost:{atk:2.8,ki_blast:2.8,spd:2.8,ki_pow:3.0,def:2.5},
      kiDrain:0.4,permanent:false,bodyColor:'black_metallic',exclusive:['Frieza']},
    WRATHFUL:{name:'Wrathful',kiCost:3,
      boost:{atk:1.5,ki_blast:1.3,spd:1.2,ki_pow:1.4,def:1.4},
      permanent:true,eyes:'yellow',aura:'green',exclusive:['Broly']},
    FULL_POWER_SSJ:{name:'Full Power SSJ',kiCost:6,prev:'SUPER_SAIYAN',
      boost:{atk:2.5,ki_blast:2.0,spd:1.5,ki_pow:2.5,def:2.0},
      kiDrain:0.2,permanent:false,aura:'green_golden',massive:true,superArmor:true,exclusive:['Broly']},
    KAIOKEN:{name:'Kaioken',kiCost:2,boost:{atk:1.4,spd:1.4,ki_pow:1.2,def:0.9},
      kiDrain:0.2,permanent:false,aura:'red_kaioken',exclusive:['Goku']},
    BEAST:{name:'Beast',kiCost:7,boost:{atk:2.5,ki_blast:2.5,spd:2.2,ki_pow:3.0,def:2.0},
      kiDrain:0.3,permanent:false,aura:'red_white',hair:'white_red',eyes:'red',exclusive:['Gohan']},
    POTARA:{name:'Vegito (Potara)',type:'fusion',duration:30,
      boost:{atk:2.5,ki_blast:2.5,spd:2.5,ki_pow:3.0,def:2.0}},
    FUSION_DANCE:{name:'Gogeta (Fusion)',type:'fusion',duration:25,
      boost:{atk:2.8,ki_blast:2.3,spd:2.8,ki_pow:2.8,def:1.8}}
  }
};

// ============ SPECIAL ATTACK DATABASE ============
SZ.SpecialAttack = {
  MOVES:{
    GOKU:{blast1:[{name:'Kaioken',type:'BUFF',kiCost:2,effect:{atk:1.4,spd:1.4},duration:10}],
      blast2:[{name:'Kamehameha',type:'BEAM',kiCost:3,damage:5000,clashable:true},
              {name:'Instant Kamehameha',type:'BEAM',kiCost:4,damage:6000,teleport:true}],
      ultimate:[{name:'Super Kamehameha',type:'BEAM',kiCost:5,damage:12000,cinematic:true},
                {name:'Spirit Bomb',type:'BALL',kiCost:7,damage:20000,cinematic:true}]},
    VEGETA:{blast1:[{name:'Explosive Wave',type:'AOE',kiCost:2,damage:2000,knockback:true}],
      blast2:[{name:'Galick Gun',type:'BEAM',kiCost:3,damage:5200,clashable:true},
              {name:'Big Bang Attack',type:'BALL',kiCost:3,damage:4500}],
      ultimate:[{name:'Final Flash',type:'BEAM',kiCost:5,damage:13000,cinematic:true},
                {name:'Gamma Burst Flash',type:'BEAM',kiCost:6,damage:15000,cinematic:true}]},
    FRIEZA:{blast1:[{name:'Psycho Barrier',type:'BARRIER',kiCost:2,duration:4,reflects:true}],
      blast2:[{name:'Death Beam',type:'BEAM',kiCost:2,damage:4000,piercing:true},
              {name:'Death Saucer',type:'PROJ',kiCost:3,damage:3500,homing:true}],
      ultimate:[{name:'Death Ball',type:'BALL',kiCost:5,damage:14000,cinematic:true},
                {name:'Destroy The Planet!',type:'BALL',kiCost:7,damage:22000,cinematic:true}]},
    GOHAN:{blast1:[{name:'Potential Unleashed',type:'BUFF',kiCost:2,effect:{atk:1.3,ki_pow:1.3},duration:15}],
      blast2:[{name:'Masenko',type:'BEAM',kiCost:3,damage:4800,clashable:true},
              {name:'Special Beam Cannon',type:'BEAM',kiCost:3,damage:5500,piercing:true}],
      ultimate:[{name:'Father-Son Kamehameha',type:'BEAM',kiCost:6,damage:16000,cinematic:true},
                {name:'Beast Kamehameha',type:'BEAM',kiCost:7,damage:20000,cinematic:true}]},
    BROLY:{blast1:[{name:'Gigantic Rage',type:'AOE',kiCost:2,damage:3000,superArmor:true}],
      blast2:[{name:'Eraser Cannon',type:'BALL',kiCost:3,damage:5500},
              {name:'Blaster Meteor',type:'BARRAGE',kiCost:4,damage:7000}],
      ultimate:[{name:'Gigantic Catastrophe',type:'BEAM',kiCost:6,damage:16000,cinematic:true},
                {name:'Omega Blaster',type:'BALL',kiCost:7,damage:19000,cinematic:true}]},
    CELL:{blast1:[{name:'Perfect Barrier',type:'BARRIER',kiCost:2,duration:5,reflects:true}],
      blast2:[{name:'Perfect Kamehameha',type:'BEAM',kiCost:4,damage:5800,clashable:true}],
      ultimate:[{name:'Solar Kamehameha',type:'BEAM',kiCost:6,damage:15000,cinematic:true},
                {name:'Self Destruction',type:'AOE',kiCost:7,damage:25000,cinematic:true,sacrificial:true}]},
    BUU:{blast1:[{name:'Candy Beam',type:'DEBUFF',kiCost:2,duration:3},
                 {name:'Healing',type:'HEAL',kiCost:3,heal:5000}],
      blast2:[{name:'Vanishing Ball',type:'BALL',kiCost:3,damage:5000},
              {name:'Assault Rain',type:'BARRAGE',kiCost:4,damage:6500}],
      ultimate:[{name:'Planet Burst',type:'BALL',kiCost:7,damage:18000,cinematic:true},
                {name:'Human Extinction Attack',type:'BARRAGE',kiCost:6,damage:14000,cinematic:true}]}
  }
};

// ============ TAG TEAM SYSTEM ============
SZ.TagTeam = {
  MODES:{SINGLE:{size:1,dp:10},TAG:{size:3,dp:15},FIVE_V_FIVE:{size:5,dp:25}},
  SWITCH:{NORMAL:{time:1.0,vuln:true},QUICK:{staCost:100,time:0.3,iFrames:0.3,cd:300},
          EMERGENCY:{staCost:200,kiCost:1,breaksCombo:true,cd:600},
          ATTACK:{kiCost:1,dmg:1200,superArmor:true,cd:300}},
  ASSIST:{ATTACK:{kiCost:1,dmg:1000,cd:480},DEFEND:{kiCost:2,cd:900}},
  DRAMATIC_FINISHES:[
    {atk:'Goku',def:'Frieza',stage:'Namek',move:'Angry Kamehameha'},
    {atk:'Gohan',def:'Cell',stage:'Cell Games Arena',move:'Father-Son Kamehameha'},
    {atk:'Trunks',def:'Frieza',stage:'Wasteland',move:'Burning Attack'},
    {atk:'Goku',def:'Jiren',stage:'Tournament of Power',move:'Ultra Instinct'},
    {atk:'Vegeta',def:'Toppo',stage:'Tournament of Power',move:'Final Explosion'}
  ]
};

// ============ ENVIRONMENT SYSTEM ============
SZ.Environment = {
  CRATERS:{small:{r:3,depth:1,dmg:200},medium:{r:8,depth:3,dmg:500},large:{r:15,depth:5,dmg:1000},massive:{r:30,depth:10,dmg:2000}},
  STAGES:{
    WORLD_TOURNAMENT:{name:'World Tournament',type:'arena',ringOut:true},
    NAMEK:{name:'Planet Namek',type:'open',weather:'green_sky'},
    CELL_GAMES:{name:'Cell Games Arena',type:'arena'},
    ROCKY_WASTELAND:{name:'Rocky Wasteland',type:'open'},
    WEST_CITY:{name:'West City',type:'urban'},
    TIME_CHAMBER:{name:'Hyperbolic Time Chamber',type:'infinite',gravity:10},
    TOP:{name:'Tournament of Power',type:'arena',ringOut:true,floating:true},
    SPACE:{name:'Outer Space',type:'open',gravity:0},
    DESTROYED_NAMEK:{name:'Namek (Destroying)',lava:true,lavaDmg:100}
  },
  HAZARDS:{LAVA:{dps:100},ELECTRICITY:{dps:50,stunChance:0.2},VOID:{instantKO:true}}
};

// ============ SPARKING SYSTEM ============
SZ.Sparking = {
  GAUGE_RATES:{onDmgTaken:0.8,onDmgDealt:0.3,onBlock:0.2,onPartnerKO:25,onLowHP:2.0,passive:0.1},
  MODE:{duration:20,benefits:{atkMul:1.3,defMul:1.2,spdMul:1.2,kiPowMul:1.5,
    infKiCharge:true,kiChargeX3:true,staRegenX2:true,hpRegenPS:100,vanishCostHalf:true,
    superArmorHeavy:true,maxCombo:20,sparkUlt:true},
    durationBonus:{above70:0,above40:5,below40:10,below20:15}},
  Z_ITEMS:{maxSlots:3,
    items:[{name:'Attack+1',stat:'attack',boost:1},{name:'Attack+2',stat:'attack',boost:2},
      {name:'Defense+1',stat:'defense',boost:1},{name:'Speed+1',stat:'speed',boost:1},
      {name:'Sparking Boost',extra:'gauge+20%'},{name:'Berserker',extra:'atk+20%@30%hp'},
      {name:'Last Stand',extra:'def+50%last'},{name:'Ki Absorb',extra:'absorbKi'}]},
  BATTLE_DAMAGE:{
    PRISTINE:{threshold:1.0,clothing:'intact'},
    LIGHT:{threshold:0.7,clothing:'slightly_torn',fx:['dust','small_cuts']},
    MODERATE:{threshold:0.4,clothing:'torn',fx:['torn_shirt','blood_face']},
    HEAVY:{threshold:0.2,clothing:'heavily_torn',fx:['shirtless','blood_dripping']},
    CRITICAL:{threshold:0.05,clothing:'destroyed',fx:['barely_standing','heartbeat']}
  }
};

// ============ VFX UTILITIES ============
function _flash(color,dur,op){
  var d=document.createElement('div');
  d.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:'+color+';opacity:'+(op||0.3)+';transition:opacity '+(dur||0.15)+'s';
  document.body.appendChild(d);setTimeout(function(){d.style.opacity='0';},50);setTimeout(function(){d.remove();},(dur||0.15)*1000+200);
}
function _shake(intensity,count){
  var c=0,i=setInterval(function(){c++;document.body.style.transform='translate('+(Math.random()*intensity-intensity/2)+'px,'+(Math.random()*intensity-intensity/2)+'px)';if(c>=count){clearInterval(i);document.body.style.transform='';}},35);
}
function _hud(id,css){
  if(document.getElementById(id))return document.getElementById(id);
  var d=document.createElement('div');d.id=id;d.style.cssText=css;document.body.appendChild(d);return d;
}

// ============ MONKEY-PATCH doHit ============
setTimeout(function(){
  if(typeof doHit!=='function')return;
  if(doHit._szPatched)return;
  var _origDoHit=doHit;
  window.doHit=function(atk,def,isP1,type,charged){
    // Just Guard check
    if(isP1&&justGuardWindow2>0){
      justGuardWindow2=0;
      guardStamina2=Math.min(maxGuardStamina,guardStamina2+SZ.Defense.JUST_GUARD.staRecover);
      _flash('rgba(0,100,255,0.3)',0.2);if(typeof sfx==='function')sfx('combo');
      return;
    }
    if(!isP1&&justGuardWindow1>0){
      justGuardWindow1=0;
      guardStamina1=Math.min(maxGuardStamina,guardStamina1+SZ.Defense.JUST_GUARD.staRecover);
      _flash('rgba(0,100,255,0.3)',0.2);if(typeof sfx==='function')sfx('combo');
      return;
    }

    // Guard check (block state)
    var defSt=isP1?st2:st1;
    if(defSt==='block'){
      var gs=isP1?guardStamina2:guardStamina1;
      if(gs>0){
        var baseDmg=type==='heavyPunch'?416:type==='heavyKick'?520:type==='lightPunch'?156:260;
        var chip=Math.floor(baseDmg*SZ.Defense.GUARD.standing.chipPct);
        if(isP1){hp2=Math.max(1,hp2-chip);guardStamina2=Math.max(0,guardStamina2-SZ.Defense.GUARD.standing.staDrain);}
        else{hp1=Math.max(1,hp1-chip);guardStamina1=Math.max(0,guardStamina1-SZ.Defense.GUARD.standing.staDrain);}
        if(isP1)sparkingGauge2=Math.min(100,sparkingGauge2+SZ.Sparking.GAUGE_RATES.onBlock);
        else sparkingGauge1=Math.min(100,sparkingGauge1+SZ.Sparking.GAUGE_RATES.onBlock);
        if(typeof sfx==='function')sfx('hit');
        return;
      }else{
        // Guard break
        if(isP1){st2='hit';at2=0;guardStamina2=-100;}
        else{st1='hit';at1=0;guardStamina1=-100;}
        _flash('rgba(255,255,0,0.4)',0.3);_shake(6,8);
        if(typeof sfx==='function')sfx('chargeRelease');
      }
    }

    // Perception auto-dodge
    if(isP1&&perceptionActive2&&Math.random()<0.7)return;
    if(!isP1&&perceptionActive1&&Math.random()<0.7)return;

    // Call original
    _origDoHit(atk,def,isP1,type,charged);

    // Update sparking gauges
    var dmgEst=type==='heavyPunch'?416:type==='heavyKick'?520:type==='lightPunch'?156:260;
    if(charged)dmgEst*=1.5;
    if(isP1){
      sparkingGauge1=Math.min(100,sparkingGauge1+(dmgEst/1000)*SZ.Sparking.GAUGE_RATES.onDmgDealt);
      sparkingGauge2=Math.min(100,sparkingGauge2+(dmgEst/1000)*SZ.Sparking.GAUGE_RATES.onDmgTaken);
    }else{
      sparkingGauge2=Math.min(100,sparkingGauge2+(dmgEst/1000)*SZ.Sparking.GAUGE_RATES.onDmgDealt);
      sparkingGauge1=Math.min(100,sparkingGauge1+(dmgEst/1000)*SZ.Sparking.GAUGE_RATES.onDmgTaken);
    }

    // Battle damage state
    var hp1pct=stats1?hp1/stats1.hp:1, hp2pct=stats2?hp2/stats2.hp:1;
    battleDamageState1=hp1pct<=0.05?'CRITICAL':hp1pct<=0.2?'HEAVY':hp1pct<=0.4?'MODERATE':hp1pct<=0.7?'LIGHT':'PRISTINE';
    battleDamageState2=hp2pct<=0.05?'CRITICAL':hp2pct<=0.2?'HEAVY':hp2pct<=0.4?'MODERATE':hp2pct<=0.7?'LIGHT':'PRISTINE';

    // Max power gauge from hits
    if(isP1)maxPowerGauge1=Math.min(100,maxPowerGauge1+(dmgEst/200));
    else maxPowerGauge2=Math.min(100,maxPowerGauge2+(dmgEst/200));

    // Crater VFX on heavy charged hits
    if((type==='heavyKick'||type==='heavyPunch')&&charged){
      var cr=document.createElement('div');
      cr.style.cssText='position:fixed;left:50%;top:70%;width:80px;height:20px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(80,40,0,0.6),transparent);pointer-events:none;z-index:50;animation:szCrater 2s forwards';
      document.body.appendChild(cr);setTimeout(function(){cr.remove();},2000);
    }

    // Hit spark
    var sz=charged?40:20;
    var sp=document.createElement('div');
    sp.style.cssText='position:fixed;left:50%;top:50%;width:'+sz+'px;height:'+sz+'px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,'+(charged?'rgba(255,200,0,0.8)':'rgba(255,255,255,0.6)')+',transparent);pointer-events:none;z-index:97;animation:szSpark 0.2s forwards';
    document.body.appendChild(sp);setTimeout(function(){sp.remove();},200);
  };
  doHit._szPatched=true;
},3000);

// ============ ENHANCED SPARKING (override) ============
setTimeout(function(){
  if(typeof useSparkingBlast!=='function')return;
  if(useSparkingBlast._szPatched)return;
  var _orig=useSparkingBlast;
  window.useSparkingBlast=function(){
    if(sparkingGauge1<100){
      var g=document.getElementById('szSpkG1');
      if(g){g.style.animation='szFlash 0.3s 2';setTimeout(function(){g.style.animation='';},600);}
      return;
    }
    sparkingGauge1=0;
    _orig();
    // SZ duration based on HP
    var hpPct=stats1?hp1/stats1.hp:1;
    var dur=SZ.Sparking.MODE.duration;
    if(hpPct<0.2)dur+=SZ.Sparking.MODE.durationBonus.below20;
    else if(hpPct<0.4)dur+=SZ.Sparking.MODE.durationBonus.below40;
    else if(hpPct<0.7)dur+=SZ.Sparking.MODE.durationBonus.above40;
    sparkingTimer1=dur*60;
    // Activation knockback
    if(p1&&p2&&p1.position.distanceTo(p2.position)<5){
      var push=new THREE.Vector3().subVectors(p2.position,p1.position).normalize().multiplyScalar(5);
      p2.position.add(push);
    }
    _flash('radial-gradient(circle,rgba(255,215,0,0.4),transparent 60%)',0.5,0.5);
    _shake(4,12);
  };
  useSparkingBlast._szPatched=true;
},3500);

// ============ NEW MECHANICS - KEYBOARD ============
setTimeout(function(){
  document.addEventListener('keydown',function(e){
    if(typeof gameOver!=='undefined'&&gameOver)return;
    if(typeof gamePaused!=='undefined'&&gamePaused)return;
    var k=e.key.toLowerCase();

    // Z = Just Guard
    if(k==='z'){
      e.preventDefault();st1='block';at1=0;justGuardWindow1=6;
      _flash('rgba(100,150,255,0.15)',0.1,0.2);
    }

    // C = Z-Counter (while blocking)
    if(k==='c'&&st1==='block'){
      e.preventDefault();
      if(guardStamina1>=SZ.Defense.Z_COUNTER.staCost){
        guardStamina1-=SZ.Defense.Z_COUNTER.staCost;
        st1='counter';at1=0;cd1=30;
        if(p1&&p2){
          var zDmg=SZ.Defense.Z_COUNTER.dmg*(stats1?stats1.dmgMul:1);
          hp2=Math.max(0,hp2-zDmg);
          document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';
          st2='hit';at2=0;
          var push=new THREE.Vector3().subVectors(p2.position,p1.position).normalize().multiplyScalar(3);
          p2.position.add(push);
          _flash('rgba(0,200,255,0.3)',0.2);_shake(3,5);
          if(typeof sfx==='function')sfx('chargeRelease');
          if(typeof playVoiceClip==='function')playVoiceClip('counter');
          if(typeof checkKO==='function')checkKO();
        }
      }
    }

    // B = Revenge Counter (while in hitstun)
    if(k==='b'&&(st1==='hit'||st1==='knockback')&&revengeCounterCD1<=0){
      e.preventDefault();
      var rcKiCost=SZ.Defense.REVENGE_COUNTER.kiCost*(stats1?stats1.kiMax/7:1);
      if(ki1>=rcKiCost){
        ki1-=rcKiCost;
        st1='counter';at1=0;
        if(p1&&p2){
          var rcDmg=SZ.Defense.REVENGE_COUNTER.dmg*(stats1?stats1.dmgMul:1);
          hp2=Math.max(0,hp2-rcDmg);
          document.getElementById('hp2').style.width=(hp2/(stats2?stats2.hp:100)*100)+'%';
          st2='knockback';at2=0;
          var push=new THREE.Vector3().subVectors(p2.position,p1.position).normalize().multiplyScalar(10);
          p2.position.add(push);
          _flash('radial-gradient(circle,rgba(255,100,0,0.5),transparent 60%)',0.4,0.5);
          _shake(8,15);
          if(typeof sfx==='function')sfx('supercharge');
          if(typeof playVoiceClip==='function')playVoiceClip('revenge');
          if(typeof checkKO==='function')checkKO();
        }
        revengeCounterCD1=SZ.Defense.REVENGE_COUNTER.cooldown;
      }
    }

    // N = Perception
    if(k==='n'&&!perceptionActive1&&perceptionCD1<=0){
      e.preventDefault();
      if(guardStamina1>=SZ.Defense.PERCEPTION.staCost){
        guardStamina1-=SZ.Defense.PERCEPTION.staCost;
        perceptionActive1=true;
        perceptionTimer1=SZ.Defense.PERCEPTION.duration*60;
        perceptionCD1=SZ.Defense.PERCEPTION.cooldown;
        var perc=_hud('szPerc','position:fixed;top:0;left:0;width:100%;height:100%;z-index:80;pointer-events:none;background:radial-gradient(circle,rgba(192,192,255,0.1),transparent 50%);border:2px solid rgba(192,192,255,0.2);transition:opacity 0.3s');
        perc.style.opacity='1';
        if(typeof sfx==='function')sfx('teleport');
      }
    }

    // T = Transform
    if(k==='t'){e.preventDefault();_doTransform();}

    // Y = Max Power Mode
    if(k==='y'&&!maxPowerActive1&&maxPowerGauge1>=100){
      e.preventDefault();maxPowerActive1=true;
      _flash('radial-gradient(circle,rgba(255,255,0,0.4),transparent 60%)',0.4,0.4);
      _shake(5,10);
      if(typeof sfx==='function')sfx('supercharge');
    }

    // U = Dragon Dash
    if(k==='u'){
      e.preventDefault();
      if(guardStamina1>=SZ.Movement.DRAGON_DASH.staminaCost){
        guardStamina1-=SZ.Movement.DRAGON_DASH.staminaCost;
        if(p1&&p2){
          var dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
          var d=Math.min(p1.position.distanceTo(p2.position)-2,20);
          p1.position.add(dir.multiplyScalar(d));
          st1='run';at1=0;
          _flash('radial-gradient(circle at 30% 50%,rgba(0,200,255,0.2),transparent 50%)',0.3);
          if(typeof sfx==='function')sfx('charge');
        }
      }
    }

    // Shift+V = Z-Vanish
    if(k==='v'&&e.shiftKey&&(st1==='hit'||st1==='knockback')){
      e.preventDefault();
      if(guardStamina1>=SZ.Movement.Z_VANISH.staminaCost){
        guardStamina1-=SZ.Movement.Z_VANISH.staminaCost;
        st1='teleport';at1=0;
        if(p1&&p2){
          var d=new THREE.Vector3().subVectors(p1.position,p2.position).normalize();
          p1.position.copy(p2.position).add(d.multiplyScalar(-3));
          p1.position.y=GY;
          _flash('rgba(0,0,30,0.4)',0.2);
          if(typeof sfx==='function')sfx('teleport');
        }
      }
    }

    // H = Step-In Attack
    if(k==='h'&&cd1<=0){
      e.preventDefault();
      if(guardStamina1>=SZ.Movement.STEP_IN.staminaCost&&p1&&p2){
        guardStamina1-=SZ.Movement.STEP_IN.staminaCost;
        var d=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
        p1.position.add(d.multiplyScalar(Math.min(3,p1.position.distanceTo(p2.position)-1.5)));
        st1='lightPunch';at1=0;cd1=15;
        setTimeout(function(){if(!gameOver&&typeof doHit==='function')doHit(p1,p2,true,'lightPunch',false);},100);
        setTimeout(function(){if(!gameOver){st1='heavyPunch';at1=0;if(typeof doHit==='function')doHit(p1,p2,true,'heavyPunch',false);}},300);
      }
    }

    // J = Sway Dodge
    if(k==='j'){
      e.preventDefault();
      if(guardStamina1>=SZ.Movement.SWAY.staminaCost&&p1){
        guardStamina1-=SZ.Movement.SWAY.staminaCost;
        st1='dodge';at1=0;
        var side=(Math.random()>0.5?1:-1);
        p1.position.z+=side*3;
        setTimeout(function(){if(p1)p1.position.z-=side*3;},200);
      }
    }
  });
},300);

// ============ TRANSFORM ============
function _doTransform(){
  if(!stats1||typeof ki1==='undefined')return;
  var formOrder=['Base','SUPER_SAIYAN','SUPER_SAIYAN_2','SUPER_SAIYAN_3','SUPER_SAIYAN_GOD','SUPER_SAIYAN_BLUE','ULTRA_INSTINCT'];
  var curIdx=formOrder.indexOf(currentForm1);
  if(curIdx<0)curIdx=0;
  var nextIdx=(curIdx+1)%formOrder.length;
  var nextForm=formOrder[nextIdx];
  if(nextForm==='Base'){currentForm1='Base';if(stats1){stats1._szAtkBoost=1;stats1._szSpdBoost=1;stats1._szDefBoost=1;}
    var fd=document.getElementById('szFormDisp');if(fd)fd.textContent='Base';return;}
  var formData=SZ.Transform.FORMS[nextForm];
  if(!formData)return;
  var kiCost=(formData.kiCost||3)*(stats1?stats1.kiMax/7:10000);
  if(ki1<kiCost)return;
  ki1-=kiCost;currentForm1=nextForm;
  if(stats1&&formData.boost){
    stats1._szAtkBoost=formData.boost.atk||1;
    stats1._szSpdBoost=formData.boost.spd||1;
    stats1._szDefBoost=formData.boost.def||1;
  }
  st1='transform';at1=0;
  _flash('rgba(255,255,200,0.6)',0.8,0.6);_shake(6,20);
  var fd=document.getElementById('szFormDisp');
  if(fd)fd.textContent=formData.name||nextForm;
  var ai=document.getElementById('szAuraInd');
  if(ai){
    var col=formData.aura==='golden'||formData.aura==='golden_intense'||formData.aura==='golden_massive'?'#ffd700':
            formData.aura==='blue_flame'||formData.aura==='deep_blue'?'#00bfff':
            formData.aura==='fiery_red'||formData.aura==='red_kaioken'?'#ff4500':
            formData.aura==='silver_white'||formData.aura==='silver_divine'?'#c0c0ff':
            formData.aura==='purple_destructive'?'#8b00ff':
            formData.aura==='green'||formData.aura==='green_golden'?'#00ff00':'#fff';
    ai.style.boxShadow='0 0 15px '+col+', 0 0 30px '+col;ai.style.borderColor=col;
  }
  if(typeof sfx==='function')sfx('supercharge');
  if(typeof playVoiceClip==='function')playVoiceClip('transform');
}

// ============ HUD ============
setTimeout(function(){
  // Sparking Gauge P1
  var c1=_hud('szSpkC1','position:fixed;bottom:85px;left:10px;width:180px;height:8px;background:rgba(0,0,0,0.5);border:1px solid #555;border-radius:4px;z-index:200;overflow:hidden');
  var g1=document.createElement('div');g1.id='szSpkG1';g1.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#ff6b00,#ffd700);border-radius:4px;transition:width 0.3s';c1.appendChild(g1);
  var l1=document.createElement('div');l1.style.cssText='position:absolute;top:-12px;left:0;font-size:8px;color:#ffd700;font-family:Arial Black';l1.textContent='SPARKING';c1.appendChild(l1);

  // Sparking Gauge P2
  var c2=_hud('szSpkC2','position:fixed;bottom:85px;right:10px;width:180px;height:8px;background:rgba(0,0,0,0.5);border:1px solid #555;border-radius:4px;z-index:200;overflow:hidden');
  var g2=document.createElement('div');g2.id='szSpkG2';g2.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#ffd700,#ff6b00);border-radius:4px;transition:width 0.3s';c2.appendChild(g2);

  // Guard Stamina P1
  var gs1=_hud('szGsC1','position:fixed;top:52px;left:10px;width:180px;height:5px;background:rgba(0,0,0,0.4);border:1px solid #444;border-radius:3px;z-index:200;overflow:hidden');
  var gsb1=document.createElement('div');gsb1.id='szGs1';gsb1.style.cssText='width:100%;height:100%;background:linear-gradient(90deg,#00cc88,#00ffaa);border-radius:3px;transition:width 0.2s';gs1.appendChild(gsb1);
  var gsl1=document.createElement('div');gsl1.style.cssText='position:absolute;top:-11px;left:0;font-size:7px;color:#00ffaa;font-family:Arial Black';gsl1.textContent='GUARD';gs1.appendChild(gsl1);

  // Guard Stamina P2
  var gs2=_hud('szGsC2','position:fixed;top:52px;right:10px;width:180px;height:5px;background:rgba(0,0,0,0.4);border:1px solid #444;border-radius:3px;z-index:200;overflow:hidden');
  var gsb2=document.createElement('div');gsb2.id='szGs2';gsb2.style.cssText='width:100%;height:100%;background:linear-gradient(90deg,#00ffaa,#00cc88);border-radius:3px;transition:width 0.2s';gs2.appendChild(gsb2);

  // Max Power P1
  var mp=_hud('szMpC1','position:fixed;bottom:100px;left:10px;width:180px;height:6px;background:rgba(0,0,0,0.4);border:1px solid #444;border-radius:3px;z-index:200;overflow:hidden');
  var mpb=document.createElement('div');mpb.id='szMp1';mpb.style.cssText='width:0%;height:100%;background:linear-gradient(90deg,#ff0,#f80);border-radius:3px;transition:width 0.3s';mp.appendChild(mpb);
  var mpl=document.createElement('div');mpl.style.cssText='position:absolute;top:-11px;left:0;font-size:7px;color:#ff0;font-family:Arial Black';mpl.textContent='MAX POWER';mp.appendChild(mpl);

  // Form Display
  _hud('szFormDisp','position:fixed;top:60px;left:10px;font-size:10px;color:#ffd700;font-family:Arial Black;z-index:200;text-shadow:0 0 5px rgba(255,215,0,0.5)').textContent='Base';

  // Aura Indicator
  _hud('szAuraInd','position:fixed;top:5px;left:5px;width:190px;height:55px;border:2px solid transparent;border-radius:8px;z-index:199;pointer-events:none;transition:all 0.5s');

  // Battle Damage
  _hud('szBdmg1','position:fixed;top:65px;left:195px;font-size:7px;color:#f44;font-family:Arial;z-index:200;opacity:0;transition:opacity 0.5s');
},500);

// ============ HUD UPDATE LOOP ============
setInterval(function(){
  if(typeof gameOver!=='undefined'&&gameOver)return;
  // Sparking gauges
  var g1=document.getElementById('szSpkG1'),g2=document.getElementById('szSpkG2');
  if(g1){g1.style.width=sparkingGauge1+'%';g1.style.boxShadow=sparkingGauge1>=100?'0 0 8px #ffd700':'';}
  if(g2)g2.style.width=sparkingGauge2+'%';
  // Guard
  var gs1=document.getElementById('szGs1'),gs2=document.getElementById('szGs2');
  if(gs1)gs1.style.width=Math.max(0,guardStamina1/maxGuardStamina*100)+'%';
  if(gs2)gs2.style.width=Math.max(0,guardStamina2/maxGuardStamina*100)+'%';
  // Max Power
  var mp=document.getElementById('szMp1');if(mp)mp.style.width=maxPowerGauge1+'%';
  // Regen guard
  if(guardStamina1<maxGuardStamina&&st1!=='block')guardStamina1=Math.min(maxGuardStamina,guardStamina1+0.5);
  if(guardStamina2<maxGuardStamina&&st2!=='block')guardStamina2=Math.min(maxGuardStamina,guardStamina2+0.5);
  // Passive sparking
  sparkingGauge1=Math.min(100,sparkingGauge1+SZ.Sparking.GAUGE_RATES.passive*0.016);
  sparkingGauge2=Math.min(100,sparkingGauge2+SZ.Sparking.GAUGE_RATES.passive*0.016);
  // Low HP sparking boost
  if(stats1&&hp1/stats1.hp<0.2)sparkingGauge1=Math.min(100,sparkingGauge1+SZ.Sparking.GAUGE_RATES.onLowHP*0.016);
  if(stats2&&hp2/stats2.hp<0.2)sparkingGauge2=Math.min(100,sparkingGauge2+SZ.Sparking.GAUGE_RATES.onLowHP*0.016);
  // Max Power passive
  maxPowerGauge1=Math.min(100,maxPowerGauge1+0.03);maxPowerGauge2=Math.min(100,maxPowerGauge2+0.03);
  // Max Power timer
  if(maxPowerActive1){window._mpt1=(window._mpt1||0)+0.05;if(window._mpt1>=15){maxPowerActive1=false;maxPowerGauge1=0;window._mpt1=0;}}
  // Perception timer
  if(perceptionActive1){perceptionTimer1--;if(perceptionTimer1<=0){perceptionActive1=false;var p=document.getElementById('szPerc');if(p)p.style.opacity='0';}}
  if(perceptionCD1>0)perceptionCD1--;
  if(revengeCounterCD1>0)revengeCounterCD1--;
  if(justGuardWindow1>0)justGuardWindow1--;
  if(justGuardWindow2>0)justGuardWindow2--;
  // Battle Damage display
  var bd=document.getElementById('szBdmg1');
  if(bd){if(battleDamageState1!=='PRISTINE'){bd.textContent=battleDamageState1;bd.style.opacity='1';}else bd.style.opacity='0';}
},50);

// ============ CSS ============
var s=document.createElement('style');
s.textContent='@keyframes szFlash{0%,100%{opacity:1}50%{opacity:0.3;filter:brightness(2)}}@keyframes szCrater{0%{opacity:1;transform:translate(-50%,-50%) scale(0.5)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.5)}}@keyframes szSpark{0%{opacity:1;transform:translate(-50%,-50%) scale(0.3)}100%{opacity:0;transform:translate(-50%,-50%) scale(2)}}';
document.head.appendChild(s);

console.log('[SZ] Dragon Ball Sparking Zero - All 11 Systems Loaded');
console.log('[SZ] Keys: Z=JustGuard C=ZCounter B=RevengeCounter N=Perception T=Transform Y=MaxPower U=DragonDash Shift+V=ZVanish H=StepIn J=Sway');
})();
