// VFX System - Aura, Impact, Shockwave, Speed Lines, Afterimage, etc.

// ============================================================
//  DBZ VFX SYSTEM - Visual Effects, Blood, Speed Lines, Auras
// ============================================================
var VFX = (function(){

// ---- KI AURA ------------------------------------------------
var _auras = {};
function _kiAura(target, isP1, charColor){
    var id = isP1 ? 'p1' : 'p2';
    if(_auras[id]) { scene.remove(_auras[id].pts); }
    var N=80, pos=new Float32Array(N*3);
    var geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    var col = charColor || (isP1 ? 0x00aaff : 0xff4400);
    var mat=new THREE.PointsMaterial({color:col,size:.18,transparent:true,opacity:.75,depthWrite:false});
    var pts=new THREE.Points(geo,mat);
    var t0=Date.now();
    scene.add(pts);
    _auras[id]={pts:pts,N:N,t0:t0,color:col,active:true};
}
function _updateAuras(){
    var t=Date.now();
    var tgts={p1:p1,p2:p2};
    for(var id in _auras){
        var a=_auras[id];
        if(!a.active||!a.pts)continue;
        var tgt=tgts[id];
        if(!tgt){continue;}
        var dt=(t-a.t0)*0.001;
        var pos=a.pts.geometry.attributes.position;
        var N=a.N;
        for(var i=0;i<N;i++){
            var angle=i/N*Math.PI*2 + dt*(1.5+i*.01);
            var radius=.8+Math.sin(dt*3+i*.4)*.3;
            var vy=Math.sin(dt*2+i*.3)*2.5;
            pos.setXYZ(i,
                tgt.position.x + radius*Math.cos(angle),
                tgt.position.y + 1.5 + (i/N)*3.5 + (vy%3.5),
                tgt.position.z + radius*Math.sin(angle)
            );
        }
        pos.needsUpdate=true;
        // Pulse opacity
        a.pts.material.opacity = .55 + Math.sin(dt*6)*.2;
    }
}
function _removeAura(id){
    if(_auras[id]){scene.remove(_auras[id].pts);_auras[id].active=false;}
}

// ---- HIT IMPACT (shockwave ring) ----------------------------
function _hitImpact(pos, heavy){
    if(!scene||!pos)return;
    var size=heavy?4:2;
    var geo=new THREE.RingGeometry(.1,size*.05,24);
    var mat=new THREE.MeshBasicMaterial({color:heavy?0xffaa00:0xffffff,transparent:true,opacity:.9,side:THREE.DoubleSide});
    var ring=new THREE.Mesh(geo,mat);
    ring.position.copy(pos);ring.position.y+=1.5;
    ring.rotation.x=Math.PI/2;
    scene.add(ring);
    // Shockwave 2 (outer)
    var geo2=new THREE.RingGeometry(.05,size*.03,20);
    var mat2=new THREE.MeshBasicMaterial({color:0xffd700,transparent:true,opacity:.6,side:THREE.DoubleSide});
    var ring2=new THREE.Mesh(geo2,mat2);ring2.position.copy(pos);ring2.position.y+=1.5;ring2.rotation.x=Math.PI/2;
    scene.add(ring2);
    var f=0; var ti=setInterval(function(){
        f++;
        var s=1+f*.18; ring.scale.set(s,s,s); ring.material.opacity=.9-f*.065;
        var s2=1+f*.28; ring2.scale.set(s2,s2,s2); ring2.material.opacity=.6-f*.045;
        if(f>=13){clearInterval(ti);scene.remove(ring);scene.remove(ring2);}
    },15);
    // Screen flash
    if(heavy){
        var fl=document.createElement('div');
        fl.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:94;pointer-events:none;background:rgba(255,220,100,0.18);transition:opacity .07s';
        document.body.appendChild(fl);setTimeout(function(){fl.style.opacity='0';},40);setTimeout(function(){fl.remove();},200);
    }
}

// ---- SHOCKWAVE RING (larger, ground) -------------------------
function _shockwaveRing(pos, color, size){
    if(!scene||!pos)return;
    color=color||0xffffff; size=size||8;
    var geo=new THREE.RingGeometry(size*.05,.4,32);
    var mat=new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:.8,side:THREE.DoubleSide});
    var ring=new THREE.Mesh(geo,mat);
    ring.position.copy(pos);ring.position.y=.15;ring.rotation.x=-Math.PI/2;
    scene.add(ring);
    var f=0; var ti=setInterval(function(){
        f++;
        var s=1+f*.35; ring.scale.set(s,s,s); ring.material.opacity=.8-f*.055;
        if(f>=14){clearInterval(ti);scene.remove(ring);}
    },18);
}

// ---- SPEED LINES --------------------------------------------
var _slDiv=null,_slTimer=0;
function _speedLines(duration){
    if(!_slDiv){
        _slDiv=document.createElement('canvas');
        _slDiv.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:91;pointer-events:none;';
        document.body.appendChild(_slDiv);
    }
    _slDiv.width=window.innerWidth;_slDiv.height=window.innerHeight;
    var ctx=_slDiv.getContext('2d');
    ctx.clearRect(0,0,_slDiv.width,_slDiv.height);
    var cx=_slDiv.width/2,cy=_slDiv.height/2;
    for(var i=0;i<40;i++){
        var angle=Math.random()*Math.PI*2;
        var len=Math.random()*200+80;
        var dist=Math.random()*300+100;
        ctx.strokeStyle='rgba(200,220,255,'+(Math.random()*.4+.1)+')';
        ctx.lineWidth=Math.random()*2+.5;
        ctx.beginPath();
        ctx.moveTo(cx+Math.cos(angle)*dist,cy+Math.sin(angle)*dist);
        ctx.lineTo(cx+Math.cos(angle)*(dist+len),cy+Math.sin(angle)*(dist+len));
        ctx.stroke();
    }
    _slTimer=duration||8;
}
function _tickSpeedLines(){
    if(_slTimer>0){_slTimer--;if(_slTimer===0&&_slDiv){var ctx=_slDiv.getContext('2d');ctx.clearRect(0,0,_slDiv.width,_slDiv.height);}}
}

// ---- AFTERIMAGE TRAIL ---------------------------------------
function _afterimageTrail(mesh, count, color){
    if(!scene||!mesh)return;
    count=count||4;
    for(var i=0;i<count;i++){
        (function(idx){
            setTimeout(function(){
                // Clone all mesh children as ghost
                var ghost=new THREE.Group();
                ghost.position.copy(mesh.position);
                ghost.rotation.copy(mesh.rotation);
                ghost.scale.copy(mesh.scale);
                mesh.children.forEach(function(child){
                    try{
                        var geoC=child.geometry?child.geometry.clone():null;
                        if(!geoC)return;
                        var ghostChild=new THREE.Mesh(geoC,new THREE.MeshBasicMaterial({color:color||0x44aaff,transparent:true,opacity:.4-idx*.07,depthWrite:false,wireframe:false}));
                        ghostChild.position.copy(child.position);
                        ghostChild.rotation.copy(child.rotation);
                        ghostChild.scale.copy(child.scale);
                        ghost.add(ghostChild);
                    }catch(e){}
                });
                scene.add(ghost);
                var ft=0,ti2=setInterval(function(){ft++;ghost.children.forEach(function(c){if(c.material)c.material.opacity-=.04;});if(ft>=12||!ghost.children.length){clearInterval(ti2);scene.remove(ghost);}},25);
            },idx*60);
        })(i);
    }
}

// ---- TRANSFORMATION FLASH -----------------------------------
function _transformFlash(color){
    color=color||'255,220,0';
    // Screen burst
    var fl=document.createElement('div');
    fl.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:98;pointer-events:none;background:rgb('+color+');transition:opacity .4s';
    document.body.appendChild(fl);
    setTimeout(function(){fl.style.opacity='0';},50);setTimeout(function(){fl.remove();},500);
    // 3D burst sphere
    if(scene&&p1){
        var geo=new THREE.SphereGeometry(1,12,12);
        var mat=new THREE.MeshBasicMaterial({color:parseInt('0x'+color.replace(/,/g,'').replace(/ /g,'')),transparent:true,opacity:.8,side:THREE.DoubleSide});
        var burst=new THREE.Mesh(geo,mat);burst.position.copy(p1.position);burst.position.y+=2;scene.add(burst);
        var fb=0,tib=setInterval(function(){fb++;burst.scale.set(1+fb*.7,1+fb*.7,1+fb*.7);burst.material.opacity=.8-fb*.09;if(fb>=9){clearInterval(tib);scene.remove(burst);}},20);
    }
    // Screen shake
    var sk=0,ski=setInterval(function(){sk++;document.body.style.transform='translate('+(Math.random()*12-6)+'px,'+(Math.random()*12-6)+'px)';if(sk>=12){clearInterval(ski);document.body.style.transform='';}},40);
}

// ---- POWER UP VFX -------------------------------------------
function _powerUpVFX(target, color){
    if(!scene||!target)return;
    color=color||0xffcc00;
    var N=30;
    for(var i=0;i<N;i++){
        (function(){
            var geo=new THREE.SphereGeometry(.08+Math.random()*.1,4,4);
            var mat=new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:.9});
            var p=new THREE.Mesh(geo,mat);
            p.position.copy(target.position);
            p.position.x+=( Math.random()-.5)*2;
            p.position.y+=Math.random()*1.5;
            p.position.z+=(Math.random()-.5)*2;
            var vy=.08+Math.random()*.15,vx=(Math.random()-.5)*.04,vz=(Math.random()-.5)*.04;
            scene.add(p);
            var f=0,ti=setInterval(function(){f++;p.position.x+=vx;p.position.y+=vy;p.position.z+=vz;vy-=.002;p.material.opacity-=.035;if(f>=24||p.material.opacity<=0){clearInterval(ti);scene.remove(p);}},18);
        })();
    }
    _shockwaveRing(target.position, color, 3);
}

// ---- BLOOD EFFECTS ------------------------------------------
function _blood(pos, count, heavy){
    if(!scene||!pos)return;
    count=heavy?18:8;
    for(var i=0;i<count;i++){
        (function(){
            var size=.06+Math.random()*.1;
            var geo=new THREE.SphereGeometry(size,4,4);
            var mat=new THREE.MeshBasicMaterial({color:0xcc0000,transparent:true,opacity:.95});
            var drop=new THREE.Mesh(geo,mat);
            drop.position.copy(pos);
            drop.position.y+=1.5+Math.random();
            var vx=(Math.random()-.5)*.4,vy=Math.random()*.35+.1,vz=(Math.random()-.5)*.4;
            scene.add(drop);
            var f=0,ti=setInterval(function(){
                f++;drop.position.x+=vx;drop.position.y+=vy;drop.position.z+=vz;
                vy-=.025;drop.material.opacity-=.04;
                if(f>=22||drop.material.opacity<=0){clearInterval(ti);scene.remove(drop);}
            },16);
        })();
    }
    // Blood spit (heavy hit - arc forward)
    if(heavy){
        for(var j=0;j<5;j++){
            (function(){
                var geo2=new THREE.SphereGeometry(.05,4,4);
                var mat2=new THREE.MeshBasicMaterial({color:0xdd0000,transparent:true,opacity:.9});
                var spit=new THREE.Mesh(geo2,mat2);
                spit.position.copy(pos);spit.position.y+=2.2;
                var vx2=(Math.random()-.5)*.6,vy2=.15+Math.random()*.2,vz2=.3+Math.random()*.4;
                scene.add(spit);
                var f2=0,ti2=setInterval(function(){
                    f2++;spit.position.x+=vx2;spit.position.y+=vy2;spit.position.z+=vz2;
                    vy2-=.028;spit.material.opacity-=.05;
                    if(f2>=18||spit.material.opacity<=0){clearInterval(ti2);scene.remove(spit);}
                },16);
            })();
        }
    }
}

// ---- INSTANT TRANSMISSION -----------------------------------
function _instantTransmission(target){
    if(!target)return;
    _afterimageTrail(target,5,0x44ffcc);
    var fl=document.createElement('div');
    fl.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:96;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.4),transparent 60%);transition:opacity .15s';
    document.body.appendChild(fl);setTimeout(function(){fl.style.opacity='0';},80);setTimeout(function(){fl.remove();},300);
}

// ---- CLOTHING DAMAGE ----------------------------------------
var _clothingDamage=[0,0]; // 0=none, 1=torn, 2=shredded
function _clothingDmg(target, isP1){
    var idx=isP1?0:1;
    _clothingDamage[idx]=Math.min(2,_clothingDamage[idx]+1);
    // Apply tint to character mesh
    if(target&&target.children){
        var tint=_clothingDamage[idx]===1?0.85:0.65;
        target.children.forEach(function(child){
            if(child.material&&child.material.color){
                child.material.color.multiplyScalar(tint);
            }
        });
    }
}

// ---- GROUND CRACK -------------------------------------------
function _groundCrack(pos){
    if(!scene||!pos)return;
    var geo=new THREE.PlaneGeometry(4,4,4,4);
    var mat=new THREE.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.7,side:THREE.DoubleSide,wireframe:true});
    var crack=new THREE.Mesh(geo,mat);
    crack.position.set(pos.x,.05,pos.z);crack.rotation.x=-Math.PI/2;
    // Distort vertices
    var verts=crack.geometry.attributes.position;
    for(var i=0;i<verts.count;i++){verts.setY(i,verts.getY(i)+(Math.random()-.5)*.3);}
    verts.needsUpdate=true;crack.geometry.computeVertexNormals();
    scene.add(crack);
    setTimeout(function(){
        var fv=0,tiv=setInterval(function(){fv++;crack.material.opacity-=.07;if(fv>=10){clearInterval(tiv);scene.remove(crack);}},60);
    },800);
}

// ---- PATCH doHit FOR VFX ------------------------------------
setTimeout(function(){
    if(typeof doHit==='function'&&!doHit._vfxPatched){
        var _dh=doHit;
        doHit=function(attacker,defender,isP1Atk,type,heavy){
            _dh(attacker,defender,isP1Atk,type,heavy);
            var pos=defender?defender.position:null;
            if(pos){
                _hitImpact(pos,heavy);
                _blood(pos,heavy?18:8,heavy);
                if(heavy){_shockwaveRing(pos,isP1Atk?0x00aaff:0xff4400,2);_groundCrack(pos);}
                // Speed lines on heavy
                if(heavy)_speedLines(6);
                // Clothing damage accumulation
                if(heavy){var hp=isP1Atk?hp2:hp1;var maxHp=isP1Atk?(stats2?stats2.hp:156000):(stats1?stats1.hp:156000);if(hp/maxHp<0.5)_clothingDmg(defender,!isP1Atk);}
            }
        };
        doHit._vfxPatched=true;
    }
},2500);

// ---- PATCH useVanish FOR AFTERIMAGE -------------------------
setTimeout(function(){
    if(typeof useVanish==='function'&&!useVanish._vfxPatched){
        var _uv=useVanish;
        useVanish=function(){
            if(p1)_instantTransmission(p1);
            _speedLines(5);
            _uv();
        };
        useVanish._vfxPatched=true;
    }
    if(typeof useSparkingBlast==='function'&&!useSparkingBlast._vfxPatched){
        var _us=useSparkingBlast;
        useSparkingBlast=function(){
            _transformFlash('255,200,0');
            _powerUpVFX(p1,0xffcc00);
            _us();
        };
        useSparkingBlast._vfxPatched=true;
    }
    if(typeof useTransformation==='function'&&!useTransformation._vfxPatched){
        var _ut=useTransformation;
        useTransformation=function(isP1){
            var col=isP1?'255,200,0':'0,200,255';
            _transformFlash(col);
            _powerUpVFX(isP1?p1:p2,isP1?0xffcc00:0x00ccff);
            _ut(isP1);
        };
        useTransformation._vfxPatched=true;
    }
},3000);

// ---- KI AURA AUTO-ACTIVATE ----------------------------------
var _auraLastState1='',_auraLastState2='';
function _tickVFX(){
    if(typeof scene==='undefined'||!scene)return;
    _updateAuras();
    _tickSpeedLines();

    // Auto aura based on game state
    if(typeof sparkingActive1!=='undefined'){
        var want1=sparkingActive1?'sparking':(typeof chargingKi!=='undefined'&&chargingKi?'charge':'');
        if(want1!==_auraLastState1){
            _auraLastState1=want1;
            if(want1==='sparking'){_kiAura(p1,true,0xffcc00);}
            else if(want1==='charge'){_kiAura(p1,true,0x4488ff);}
            else{_removeAura('p1');}
        }
    }
    if(typeof sparkingActive2!=='undefined'&&sparkingActive2&&_auraLastState2!=='sparking'){
        _auraLastState2='sparking';_kiAura(p2,false,0xff4400);
    } else if(!sparkingActive2&&_auraLastState2==='sparking'){
        _auraLastState2='';_removeAura('p2');
    }
}

// Hook into animate
(function(){
    function patch(){
        if(typeof animate==='function'&&!animate._vfxPatched){
            var old=animate;
            animate=function(){old();_tickVFX();};
            animate._vfxPatched=true;
        }
    }
    setTimeout(patch,1200);setTimeout(patch,4500);
})();

// Public API
return {
    hitImpact:_hitImpact,
    shockwave:_shockwaveRing,
    speedLines:_speedLines,
    afterimage:_afterimageTrail,
    transformFlash:_transformFlash,
    powerUp:_powerUpVFX,
    blood:_blood,
    groundCrack:_groundCrack,
    instantTransmission:_instantTransmission,
    kiAura:_kiAura,
    removeAura:_removeAura
};
})();
// ============================================================
//  FIM DBZ VFX SYSTEM
// ============================================================
