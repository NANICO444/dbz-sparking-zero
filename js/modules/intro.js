// Intro Cinematic
// ======== INTRO CINEMATICA ESTILO SPARKING ZERO ========
function startIntro(){
    introPlaying=true;introTimer=0;gameOver=true;
    const s1=stats1||{introLine:'...'};
    const s2=stats2||{introLine:'...'};

    // Overlay cinematic
    const overlay=document.createElement('div');
    overlay.id='introOverlay';
    overlay.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;z-index:500;pointer-events:none';

    // Barras cinematicas (letterbox)
    const barTop=document.createElement('div');
    barTop.style.cssText='position:absolute;top:0;left:0;width:100%;height:12%;background:#000;transition:height .5s';
    const barBot=document.createElement('div');
    barBot.style.cssText='position:absolute;bottom:0;left:0;width:100%;height:12%;background:#000;transition:height .5s';
    overlay.appendChild(barTop);overlay.appendChild(barBot);

    // Nome do personagem (grande, estilo anime)
    const nameBox=document.createElement('div');
    nameBox.style.cssText='position:absolute;bottom:14%;left:5%;opacity:0;transition:opacity .3s,transform .3s;transform:translateX(-30px)';
    overlay.appendChild(nameBox);

    // Caixa de dialogo
    const dialogBox=document.createElement('div');
    dialogBox.style.cssText='position:absolute;bottom:14%;right:5%;max-width:45%;opacity:0;transition:opacity .4s;background:rgba(0,0,0,.7);border-left:3px solid #ffd700;padding:10px 15px;border-radius:0 8px 8px 0';
    overlay.appendChild(dialogBox);

    // VS text
    const vsText=document.createElement('div');
    vsText.style.cssText='position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(0);font-size:4em;font-weight:bold;color:#fff;text-shadow:0 0 30px #f00,0 0 60px #ff6600;transition:transform .3s;font-family:Arial Black';
    overlay.appendChild(vsText);

    // Speed lines overlay
    const speedLines=document.createElement('div');
    speedLines.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;transition:opacity .3s;background:repeating-linear-gradient(90deg,transparent,transparent 48%,rgba(255,255,255,.03) 49%,transparent 50%);pointer-events:none';
    overlay.appendChild(speedLines);

    document.body.appendChild(overlay);

    // Aura effects para intro
    let introAura1=null,introAura2=null;
    function makeIntroAura(target,color){
        const g=new THREE.SphereGeometry(2.5,16,12);
        const m=new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:.12,side:THREE.DoubleSide});
        const a=new THREE.Mesh(g,m);
        a.position.copy(target.position);a.position.y+=1.5;
        scene.add(a);return a;
    }

    // Ground crack effect
    let groundCrack=null;
    function makeGroundCrack(pos){
        const g=new THREE.RingGeometry(.5,3,8);
        const m=new THREE.MeshBasicMaterial({color:0xffd700,transparent:true,opacity:.4,side:THREE.DoubleSide});
        groundCrack=new THREE.Mesh(g,m);
        groundCrack.rotation.x=-Math.PI/2;groundCrack.position.set(pos.x,.05,pos.z);
        scene.add(groundCrack);
    }

    /* FASES DA INTRO:
       0-30:   Panorâmica da arena (câmera alta, gira)
       30-50:  Zoom rápido no P1 de baixo pra cima (ângulo heroico)
       50-100: Close-up P1 + nome + fala + pose power-up + aura
       100-110: Corte rápido (flash branco)
       110-130: Zoom no P2 de baixo pra cima
       130-180: Close-up P2 + nome + fala + pose + aura
       180-200: Câmera afasta mostrando os dois + "VS"
       200-230: "FIGHT!" com impacto
       230-260: Transição pra gameplay
    */

    const introAnim=()=>{
        introTimer++;
        const T=introTimer;

        // Reset bones cada frame
        if(p1)animB(p1.userData.bones,'idle',T*.016);
        if(p2)animB(p2.userData.bones,'idle',T*.016);

        // FASE 1: Panorâmica da arena
        if(T<=30){
            const ang=T*.03;
            const cx=(p1.position.x+p2.position.x)/2;
            const cz=(p1.position.z+p2.position.z)/2;
            camera.position.set(cx+Math.sin(ang)*25,20,cz+Math.cos(ang)*25);
            camera.lookAt(cx,0,cz);
            speedLines.style.opacity='0.5';
        }

        // FASE 2: Zoom rápido no P1
        else if(T<=50){
            const p=(T-30)/20;
            if(p1){
                // Camera sobe de baixo (ângulo heroico)
                const tx=p1.position.x+1.5;
                const ty=.5+p*2.5; // começa baixo, sobe
                const tz=p1.position.z+4-p*1;
                camera.position.x+=(tx-camera.position.x)*.2;
                camera.position.y+=(ty-camera.position.y)*.2;
                camera.position.z+=(tz-camera.position.z)*.2;
                camera.lookAt(p1.position.x,1.5+p,p1.position.z);
            }
            speedLines.style.opacity=String(.3*(1-p));
        }

        // FASE 3: Close-up P1 + nome + fala + power-up
        else if(T<=100){
            const p=(T-50)/50;
            if(p1){
                // Camera close-up levemente lateral
                camera.position.x+=(p1.position.x+2-camera.position.x)*.06;
                camera.position.y+=(2.5-camera.position.y)*.06;
                camera.position.z+=(p1.position.z+4-camera.position.z)*.06;
                camera.lookAt(p1.position.x,2,p1.position.z);

                // Power-up pose
                animB(p1.userData.bones,'chargeKi',T*.025);

                // Aura
                if(!introAura1)introAura1=makeIntroAura(p1,0xff4400);
                introAura1.position.copy(p1.position);introAura1.position.y+=1.5;
                introAura1.scale.set(1+Math.sin(T*.15)*.3,1.2+Math.sin(T*.2)*.2,1+Math.sin(T*.15)*.3);
                introAura1.material.opacity=.08+p*.12;

                // Ground crack at power up
                if(T===65)makeGroundCrack(p1.position);
            }

            // Mostrar nome (aparece com slide)
            if(T===55){
                nameBox.innerHTML='<div style="font-size:2.2em;font-weight:bold;color:#ff4444;text-shadow:0 0 15px #f00,2px 2px 0 #000;letter-spacing:2px">'+sP1+'</div>';
                nameBox.style.opacity='1';nameBox.style.transform='translateX(0)';
                sfx('supercharge');
            }
            if(T===65){
                dialogBox.innerHTML='<div style="color:#ffd700;font-size:.8em;margin-bottom:3px">'+sP1+'</div><div style="color:#fff;font-size:1.05em;font-style:italic">"'+s1.introLine+'"</div>';
                dialogBox.style.opacity='1';
            }
            speedLines.style.opacity='0';
        }

        // FASE 4: Corte rápido (flash)
        else if(T<=110){
            if(T===101){
                nameBox.style.opacity='0';nameBox.style.transform='translateX(-30px)';
                dialogBox.style.opacity='0';
                // Flash branco
                const flash=document.createElement('div');
                flash.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;background:#fff;opacity:1;transition:opacity .2s';
                overlay.appendChild(flash);
                setTimeout(()=>flash.style.opacity='0',50);
                setTimeout(()=>{if(flash.parentNode)flash.parentNode.removeChild(flash)},300);
                // Limpar aura P1
                if(introAura1){scene.remove(introAura1);introAura1=null}
                if(groundCrack){scene.remove(groundCrack);groundCrack=null}
                sfx('dash');
            }
            // Zoom rápido no P2 de baixo
            if(p2){
                const p=(T-101)/9;
                const tx=p2.position.x-1.5;
                const ty=.5+p*2.5;
                const tz=p2.position.z+4-p*1;
                camera.position.x+=(tx-camera.position.x)*.25;
                camera.position.y+=(ty-camera.position.y)*.25;
                camera.position.z+=(tz-camera.position.z)*.25;
                camera.lookAt(p2.position.x,1.5+p,p2.position.z);
            }
            speedLines.style.opacity=String(.4*(1-(T-101)/9));
        }

        // FASE 5: Close-up P2 + nome + fala + power-up
        else if(T<=180){
            const p=(T-110)/70;
            if(p2){
                camera.position.x+=(p2.position.x-2-camera.position.x)*.06;
                camera.position.y+=(2.5-camera.position.y)*.06;
                camera.position.z+=(p2.position.z+4-camera.position.z)*.06;
                camera.lookAt(p2.position.x,2,p2.position.z);

                animB(p2.userData.bones,'chargeKi',T*.025);

                if(!introAura2)introAura2=makeIntroAura(p2,0x0066ff);
                introAura2.position.copy(p2.position);introAura2.position.y+=1.5;
                introAura2.scale.set(1+Math.sin(T*.15)*.3,1.2+Math.sin(T*.2)*.2,1+Math.sin(T*.15)*.3);
                introAura2.material.opacity=.08+p*.12;

                if(T===130)makeGroundCrack(p2.position);
            }

            if(T===115){
                nameBox.innerHTML='<div style="font-size:2.2em;font-weight:bold;color:#4488ff;text-shadow:0 0 15px #06f,2px 2px 0 #000;letter-spacing:2px">'+sP2+'</div>';
                nameBox.style.opacity='1';nameBox.style.transform='translateX(0)';
                sfx('supercharge');
            }
            if(T===130){
                dialogBox.innerHTML='<div style="color:#ffd700;font-size:.8em;margin-bottom:3px">'+sP2+'</div><div style="color:#fff;font-size:1.05em;font-style:italic">"'+s2.introLine+'"</div>';
                dialogBox.style.opacity='1';
            }
        }

        // FASE 6: Câmera afasta + VS
        else if(T<=210){
            const p=(T-180)/30;
            if(T===181){
                nameBox.style.opacity='0';dialogBox.style.opacity='0';
                if(introAura2){scene.remove(introAura2);introAura2=null}
                if(groundCrack){scene.remove(groundCrack);groundCrack=null}
            }
            // Câmera lateral mostrando os dois
            const cx=(p1.position.x+p2.position.x)/2;
            const cz=(p1.position.z+p2.position.z)/2;
            const ddist=p1.position.distanceTo(p2.position);
            camera.position.x+=(cx-camera.position.x)*.08;
            camera.position.y+=(4-camera.position.y)*.08;
            camera.position.z+=(cz+ddist+8-camera.position.z)*.08;
            camera.lookAt(cx,2,cz);

            // VS aparece
            if(T===190){
                vsText.textContent='VS';
                vsText.style.transform='translate(-50%,-50%) scale(1)';
                sfx('chargeRelease');
            }
            if(T===205){
                vsText.style.transform='translate(-50%,-50%) scale(0)';
            }

            // Personagens em idle olhando um pro outro
            if(p1)animB(p1.userData.bones,'idle',T*.016);
            if(p2)animB(p2.userData.bones,'idle',T*.016);
        }

        // FASE 7: FIGHT!
        else if(T<=250){
            if(T===211){
                vsText.textContent='FIGHT!';
                vsText.style.color='#ffd700';
                vsText.style.textShadow='0 0 40px #ff0,0 0 80px #f00,0 0 120px #ff6600';
                vsText.style.transform='translate(-50%,-50%) scale(1.3)';
                sfx('ko');
                // Screen shake
                document.body.style.transform='translateX(3px)';
                setTimeout(()=>document.body.style.transform='translateX(-3px)',50);
                setTimeout(()=>document.body.style.transform='translateX(2px)',100);
                setTimeout(()=>document.body.style.transform='',150);
            }
            if(T===235){
                vsText.style.opacity='0';
                // Barras cinematicas recolhem
                barTop.style.height='0';barBot.style.height='0';
            }

            // Câmera transiciona pra gameplay (atrás do P1)
            if(T>220&&p1&&p2){
                const dir=new THREE.Vector3().subVectors(p2.position,p1.position).normalize();
                const cd=Math.max(5,p1.position.distanceTo(p2.position)*.4);
                camera.position.x+=(p1.position.x-dir.x*cd+dir.z*1.5-camera.position.x)*.06;
                camera.position.z+=(p1.position.z-dir.z*cd-dir.x*1.5-camera.position.z)*.06;
                camera.position.y+=(3.5-camera.position.y)*.06;
                const lx=p1.position.x+dir.x*p1.position.distanceTo(p2.position)*.6;
                const lz=p1.position.z+dir.z*p1.position.distanceTo(p2.position)*.6;
                camera.lookAt(lx,2,lz);
            }
        }

        // FIM
        else{
            introPlaying=false;gameOver=false;
            if(!sbMesh)loadSpringBonnie();
            if(overlay.parentNode)document.body.removeChild(overlay);
            startBGM();
            return;
        }

        renderer.render(scene,camera);
        if(introPlaying)requestAnimationFrame(introAnim);
    };
    introAnim();
}
