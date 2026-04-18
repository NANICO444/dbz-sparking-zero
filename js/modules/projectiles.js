// Ki Blast Projectiles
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
        document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:100)*100)+'%';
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
