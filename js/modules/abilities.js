// Ki Blast, Kamehameha, Teleport, Rush, Barrier, Aura, Animation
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
    ki1-=cost;document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:100)*100)+'%';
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
    // Restore fog/sky
    if(scene&&scene.fog){
        scene.fog.color.set(0x1a1a1f);
        scene.background=new THREE.Color(0x1a1a1f);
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
        scene.fog.color.set(0x1a1a1f);
        scene.background=new THREE.Color(0x1a1a1f);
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
    ki1-=cost;document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:100)*100)+'%';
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
    ki1-=cost;document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:100)*100)+'%';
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
    ki1-=cost;document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:100)*100)+'%';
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
        if(ki2<kiMax2)ki2=Math.min(kiMax2,ki2+8*(stats2?stats2.kiRegen:1));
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
        document.getElementById('ki1').style.width=(ki1/(stats1?stats1.kiMax:100)*100)+'%';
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
