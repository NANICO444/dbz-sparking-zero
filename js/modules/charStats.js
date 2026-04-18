// Character Stats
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
