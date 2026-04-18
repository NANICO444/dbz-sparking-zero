// Arena Setup and Maps
    // ======== MAP SELECTION ========
// ======== ARENA SETUP BY MAP ========
function setupArenaByMap(mapName){
    if(mapName==='namek') setupNamek();
    else if(mapName==='desert') setupDesert();
    else if(mapName==='space') setupSpace();
    else if(mapName==='cell') setupCell();
    else if(mapName==='hyperbolic') setupHyperbolic();
    else setupDekuDark(); // default
}

// ======== NAMEK ========
function setupNamek(){
    scene.background=new THREE.Color(0x1a4a2a);
    scene.fog=new THREE.FogExp2(0x1a4a2a,.001);
    // Green sky
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.MeshBasicMaterial({color:0x2a6a3a,side:THREE.BackSide});
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    // Lighting
    scene.add(new THREE.AmbientLight(0x4a8a5a,.6));
    const sun=new THREE.DirectionalLight(0xaaffaa,.7);sun.position.set(20,40,10);sun.castShadow=true;
    sun.shadow.mapSize.width=2048;sun.shadow.mapSize.height=2048;scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x4a8a4a,0x2a4a2a,.4));
    // Ground - blue-green grass
    const gndGeo=new THREE.PlaneGeometry(3000,3000,40,40);
    const gVerts=gndGeo.attributes.position;
    for(let i=0;i<gVerts.count;i++){const x=gVerts.getX(i),y=gVerts.getY(i);const d=Math.sqrt(x*x+y*y);if(d>50)gVerts.setZ(i,Math.sin(x*.03)*Math.cos(y*.03)*3);}
    gndGeo.computeVertexNormals();
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0x2a6a3a,roughness:.8,flatShading:true}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    // Platform
    const plt=new THREE.Mesh(new THREE.CylinderGeometry(35,38,2,64),new THREE.MeshStandardMaterial({color:0x3a7a4a,roughness:.5}));
    plt.position.y=0;plt.receiveShadow=true;scene.add(plt);
    // Namek trees (tall mushroom-like)
    for(let t=0;t<15;t++){const a=Math.random()*Math.PI*2,d=60+Math.random()*100;
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.5,1,15+Math.random()*20,6),new THREE.MeshStandardMaterial({color:0x3a5a3a,flatShading:true}));
    trunk.position.set(Math.cos(a)*d,8,Math.sin(a)*d);scene.add(trunk);
    const top=new THREE.Mesh(new THREE.SphereGeometry(5+Math.random()*4,8,6),new THREE.MeshStandardMaterial({color:0x2a8a4a,flatShading:true}));
    top.position.set(Math.cos(a)*d,18+Math.random()*5,Math.sin(a)*d);scene.add(top);}
    // Water puddles
    for(let w=0;w<6;w++){const wa=Math.random()*Math.PI*2,wd=50+Math.random()*80;
    const water=new THREE.Mesh(new THREE.CircleGeometry(8+Math.random()*15,16),new THREE.MeshStandardMaterial({color:0x2a5a7a,roughness:.05,metalness:.8,transparent:true,opacity:.6}));
    water.rotation.x=-Math.PI/2;water.position.set(Math.cos(wa)*wd,.05,Math.sin(wa)*wd);scene.add(water);}
    // 3 suns
    for(let s=0;s<3;s++){const sg=new THREE.Mesh(new THREE.SphereGeometry(15,16,16),new THREE.MeshBasicMaterial({color:0xffff88}));
    sg.position.set(-200+s*200,300+s*50,-500);scene.add(sg);}
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.2) contrast(1.05) brightness(1.05)';
}

// ======== DESERT SAIYAN ========
function setupDesert(){
    scene.background=new THREE.Color(0x4a3520);
    scene.fog=new THREE.FogExp2(0x4a3520,.0008);
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.ShaderMaterial({vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vWP;void main(){float h=normalize(vWP).y;vec3 col=mix(vec3(0.8,0.4,0.1),vec3(0.2,0.1,0.3),smoothstep(0.0,0.6,h));gl_FragColor=vec4(col,1.0);}',side:THREE.BackSide});
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    scene.add(new THREE.AmbientLight(0x8a6a4a,.5));
    const sun=new THREE.DirectionalLight(0xffaa44,.8);sun.position.set(30,30,-20);sun.castShadow=true;sun.shadow.mapSize.width=2048;sun.shadow.mapSize.height=2048;scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x8a6a4a,0x4a3a2a,.3));
    // Sand ground
    const gndGeo=new THREE.PlaneGeometry(3000,3000,60,60);
    const gVerts=gndGeo.attributes.position;
    for(let i=0;i<gVerts.count;i++){const x=gVerts.getX(i),y=gVerts.getY(i);gVerts.setZ(i,Math.sin(x*.02)*Math.cos(y*.02)*4+Math.sin(x*.05)*2);}
    gndGeo.computeVertexNormals();
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0x8a7a5a,roughness:.9,flatShading:true}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    // Platform - stone
    const plt=new THREE.Mesh(new THREE.CylinderGeometry(35,38,2,64),new THREE.MeshStandardMaterial({color:0x6a5a4a,roughness:.7}));
    plt.position.y=0;plt.receiveShadow=true;scene.add(plt);
    // Rock formations
    for(let r=0;r<20;r++){const a=Math.random()*Math.PI*2,d=50+Math.random()*120;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(3+Math.random()*8,1),new THREE.MeshStandardMaterial({color:0x6a5a4a,roughness:.9,flatShading:true}));
    rock.position.set(Math.cos(a)*d,rock.geometry.parameters.radius*.5,Math.sin(a)*d);scene.add(rock);}
    // Big sun
    const sunMesh=new THREE.Mesh(new THREE.SphereGeometry(40,16,16),new THREE.MeshBasicMaterial({color:0xff6600}));
    sunMesh.position.set(-100,200,-400);scene.add(sunMesh);
    // Dust particles
    const dustGeo=new THREE.BufferGeometry();const dc=300;const dp=new Float32Array(dc*3);
    for(let i=0;i<dc;i++){dp[i*3]=Math.random()*200-100;dp[i*3+1]=Math.random()*20;dp[i*3+2]=Math.random()*200-100;}
    dustGeo.setAttribute('position',new THREE.BufferAttribute(dp,3));
    scene.add(new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xaa9a7a,size:.4,transparent:true,opacity:.3})));
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.1) contrast(1.1) brightness(1.05) sepia(0.1)';
}

// ======== TORNEIO DO PODER (SPACE) ========
var topArenaRadius=50; // raio grande como no anime
var topNoFly=true; // sem voar no torneio do poder
function setupSpace(){
    scene.background=new THREE.Color(0x0a0a2a);
    scene.fog=new THREE.FogExp2(0x0a0a2a,.0003);
    // Dark cosmic sky with nebula colors
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.ShaderMaterial({vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vWP;void main(){float h=normalize(vWP).y;vec3 col=mix(vec3(0.05,0.0,0.15),vec3(0.0,0.02,0.1),smoothstep(0.0,0.5,h));col+=vec3(0.15,0.0,0.1)*smoothstep(0.2,0.6,sin(vWP.x*0.005)*cos(vWP.z*0.005));col+=vec3(0.0,0.05,0.2)*smoothstep(0.3,0.7,cos(vWP.x*0.003+vWP.z*0.004));gl_FragColor=vec4(col,1.0);}',side:THREE.BackSide});
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    // Stars
    const starGeo=new THREE.BufferGeometry();const sc2=3000;const sp=new Float32Array(sc2*3);
    for(let i=0;i<sc2;i++){const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI;const r=600+Math.random()*800;sp[i*3]=r*Math.sin(b)*Math.cos(a);sp[i*3+1]=r*Math.cos(b);sp[i*3+2]=r*Math.sin(b)*Math.sin(a);}
    starGeo.setAttribute('position',new THREE.BufferAttribute(sp,3));
    scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:1.2,transparent:true,opacity:.9})));
    // Colored nebula stars
    const nebGeo=new THREE.BufferGeometry();const nc=500;const np2=new Float32Array(nc*3);
    for(let i=0;i<nc;i++){const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI;const r=500+Math.random()*600;np2[i*3]=r*Math.sin(b)*Math.cos(a);np2[i*3+1]=r*Math.cos(b);np2[i*3+2]=r*Math.sin(b)*Math.sin(a);}
    nebGeo.setAttribute('position',new THREE.BufferAttribute(np2,3));
    scene.add(new THREE.Points(nebGeo,new THREE.PointsMaterial({color:0xff44aa,size:2,transparent:true,opacity:.4})));
    // Lighting - dramatic
    scene.add(new THREE.AmbientLight(0x4a4a8a,.6));
    const sun=new THREE.DirectionalLight(0xaaaaff,.7);sun.position.set(0,60,20);sun.castShadow=true;sun.shadow.mapSize.width=4096;sun.shadow.mapSize.height=4096;scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x4a4a8a,0x2a1a4a,.4));
    // Arena grande como no anime - multi-layer
    // Base layer (huge rocky platform)
    const baseGeo=new THREE.CylinderGeometry(topArenaRadius,topArenaRadius+10,8,64);
    const baseMat=new THREE.MeshStandardMaterial({color:0x5a5a6a,roughness:.6,metalness:.2,flatShading:true});
    const base=new THREE.Mesh(baseGeo,baseMat);base.position.y=-4;base.receiveShadow=true;scene.add(base);
    // Top fighting surface
    const topGeo=new THREE.CylinderGeometry(topArenaRadius-5,topArenaRadius,3,64);
    const topMat=new THREE.MeshStandardMaterial({color:0x7a7a8a,roughness:.4,metalness:.3});
    const topPlat=new THREE.Mesh(topGeo,topMat);topPlat.position.y=0;topPlat.receiveShadow=true;scene.add(topPlat);
    // PILAR CENTRAL (aquele do meio do anime!)
    const pillarGeo=new THREE.CylinderGeometry(8,10,25,8);
    const pillarMat=new THREE.MeshStandardMaterial({color:0x6a5a8a,roughness:.3,metalness:.4});
    const centralPillar=new THREE.Mesh(pillarGeo,pillarMat);centralPillar.position.y=12.5;scene.add(centralPillar);
    // Topo do pilar (plataforma)
    const pilTop=new THREE.Mesh(new THREE.CylinderGeometry(12,10,2,8),new THREE.MeshStandardMaterial({color:0x8a7aaa,roughness:.3,metalness:.5}));
    pilTop.position.y=26;scene.add(pilTop);
    // Orb de energia no topo
    const orb=new THREE.Mesh(new THREE.SphereGeometry(3,16,16),new THREE.MeshBasicMaterial({color:0xaa88ff,transparent:true,opacity:.4}));
    orb.position.y=30;scene.add(orb);
    const orbLight=new THREE.PointLight(0x8844ff,2,80);orbLight.position.y=30;scene.add(orbLight);
    // Rochas quebradas na arena
    for(let r=0;r<30;r++){const ra=Math.random()*Math.PI*2,rd=Math.random()*topArenaRadius*0.8;
    const rs=.5+Math.random()*2;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(rs,0),new THREE.MeshStandardMaterial({color:0x5a5a65,roughness:.8,flatShading:true}));
    rock.position.set(Math.cos(ra)*rd,1+rs*.3,Math.sin(ra)*rd);rock.rotation.set(Math.random(),Math.random(),0);scene.add(rock);}
    // Bordas com pilares de luz (como no anime)
    for(let ep=0;ep<12;ep++){const ea=ep/12*Math.PI*2;
    const pil=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,40,6),new THREE.MeshBasicMaterial({color:0x6644cc,transparent:true,opacity:.15}));
    pil.position.set(Math.cos(ea)*(topArenaRadius-3),20,Math.sin(ea)*(topArenaRadius-3));scene.add(pil);
    const pilLight=new THREE.PointLight(0x6644cc,.3,30);pilLight.position.set(Math.cos(ea)*(topArenaRadius-3),5,Math.sin(ea)*(topArenaRadius-3));scene.add(pilLight);}
    // Bancos dos universos (8 bancadas flutuantes ao redor)
    for(let u=0;u<8;u++){const ua=u/8*Math.PI*2;const ud=topArenaRadius+60;
    const bench=new THREE.Mesh(new THREE.BoxGeometry(15,2,5),new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(u/8,0.5,0.3),roughness:.4}));
    bench.position.set(Math.cos(ua)*ud,15,Math.sin(ua)*ud);bench.lookAt(0,15,0);scene.add(bench);}
    // Distant galaxies
    for(let g=0;g<10;g++){const ga=Math.random()*Math.PI*2,gd=400+Math.random()*400;
    const gal=new THREE.Mesh(new THREE.SphereGeometry(15+Math.random()*25,8,8),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(Math.random(),0.7,0.2),transparent:true,opacity:.25}));
    gal.position.set(Math.cos(ga)*gd,Math.random()*200-100,Math.sin(ga)*gd);scene.add(gal);}
    // Floating energy particles
    const enGeo=new THREE.BufferGeometry();const enc=400;const enp=new Float32Array(enc*3);
    for(let i=0;i<enc;i++){const a=Math.random()*Math.PI*2,d=Math.random()*topArenaRadius;enp[i*3]=Math.cos(a)*d;enp[i*3+1]=1+Math.random()*15;enp[i*3+2]=Math.sin(a)*d;}
    enGeo.setAttribute('position',new THREE.BufferAttribute(enp,3));
    const enPts=new THREE.Points(enGeo,new THREE.PointsMaterial({color:0xaa88ff,size:.5,transparent:true,opacity:.4}));
    scene.add(enPts);
    setInterval(function(){const ep=enPts.geometry.attributes.position;for(let i=0;i<ep.count;i++){ep.setY(i,ep.getY(i)+Math.sin(Date.now()*.001+i)*.02);}ep.needsUpdate=true;},30);
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.3) contrast(1.1) brightness(1.0)';
}

// ======== ARENA DO CELL ========
function setupCell(){
    scene.background=new THREE.Color(0x3a5a8a);
    scene.fog=new THREE.FogExp2(0x3a5a8a,.0005);
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.ShaderMaterial({vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vWP;void main(){float h=normalize(vWP).y;vec3 col=mix(vec3(0.2,0.5,0.2),vec3(0.3,0.5,0.9),smoothstep(0.0,0.5,h));gl_FragColor=vec4(col,1.0);}',side:THREE.BackSide});
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    scene.add(new THREE.AmbientLight(0x6a8a6a,.6));
    const sun=new THREE.DirectionalLight(0xffffcc,.8);sun.position.set(20,50,20);sun.castShadow=true;sun.shadow.mapSize.width=2048;sun.shadow.mapSize.height=2048;scene.add(sun);
    scene.add(new THREE.HemisphereLight(0x8aaa8a,0x4a6a4a,.4));
    // Green grass ground
    const gndGeo=new THREE.PlaneGeometry(3000,3000,40,40);
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0x4a8a3a,roughness:.8}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    // Square tile arena (Cell Games style)
    const plt=new THREE.Mesh(new THREE.BoxGeometry(70,2,70),new THREE.MeshStandardMaterial({color:0xccbb88,roughness:.6}));
    plt.position.y=0;plt.receiveShadow=true;scene.add(plt);
    // Tile lines
    for(let i=-5;i<=5;i++){
    const lineH=new THREE.Mesh(new THREE.BoxGeometry(70,.1,.15),new THREE.MeshBasicMaterial({color:0xaa9968}));lineH.position.set(0,1.05,i*7);scene.add(lineH);
    const lineV=new THREE.Mesh(new THREE.BoxGeometry(.15,.1,70),new THREE.MeshBasicMaterial({color:0xaa9968}));lineV.position.set(i*7,1.05,0);scene.add(lineV);}
    // Mountains in background
    for(let m=0;m<10;m++){const ma=Math.random()*Math.PI*2,md=200+Math.random()*200;
    const mt=new THREE.Mesh(new THREE.ConeGeometry(20+Math.random()*30,40+Math.random()*60,5),new THREE.MeshStandardMaterial({color:0x5a7a5a,flatShading:true}));
    mt.position.set(Math.cos(ma)*md,15,Math.sin(ma)*md);scene.add(mt);}
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.3) contrast(1.05) brightness(1.1)';
}

// ======== SALA DO TEMPO (HYPERBOLIC) ========
function setupHyperbolic(){
    scene.background=new THREE.Color(0xffffff);
    scene.fog=new THREE.FogExp2(0xffffff,.003);
    // White void sky
    const skyGeo=new THREE.SphereGeometry(1500,16,16);
    scene.add(new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.BackSide})));
    scene.add(new THREE.AmbientLight(0xffffff,.8));
    const sun=new THREE.DirectionalLight(0xffffff,.5);sun.position.set(0,40,0);sun.castShadow=true;scene.add(sun);
    // White floor with subtle grid
    const gndGeo=new THREE.PlaneGeometry(3000,3000,1,1);
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0xf8f8f8,roughness:.5}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    // Platform (subtle)
    const plt=new THREE.Mesh(new THREE.CylinderGeometry(35,35,1,64),new THREE.MeshStandardMaterial({color:0xeeeeee,roughness:.4}));
    plt.position.y=0;plt.receiveShadow=true;scene.add(plt);
    // Grid lines
    for(let g=-20;g<=20;g++){
    const lh=new THREE.Mesh(new THREE.BoxGeometry(300,.05,.05),new THREE.MeshBasicMaterial({color:0xdddddd}));lh.position.set(0,.01,g*5);scene.add(lh);
    const lv=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,300),new THREE.MeshBasicMaterial({color:0xdddddd}));lv.position.set(g*5,.01,0);scene.add(lv);}
    // Small temple building
    const temple=new THREE.Mesh(new THREE.BoxGeometry(8,5,8),new THREE.MeshStandardMaterial({color:0xe0d8c8,roughness:.7}));
    temple.position.set(-40,2.5,0);scene.add(temple);
    const roof=new THREE.Mesh(new THREE.ConeGeometry(7,3,4),new THREE.MeshStandardMaterial({color:0x8a4a2a,roughness:.8}));
    roof.position.set(-40,6.5,0);roof.rotation.y=Math.PI/4;scene.add(roof);
    const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(1.0) contrast(1.0) brightness(1.15)';
}

// ======== DEKU DARK (ORIGINAL) ========
function setupDekuDark(){
// ======== ARENA V25 - DARK RAIN (MHA STYLE) ========
    
    // === DARK GREY SKY ===
    scene.background=new THREE.Color(0x1a1a1f);
    scene.fog=new THREE.FogExp2(0x1a1a1f,.0015);
    
    // Grey overcast sky dome
    const skyGeo=new THREE.SphereGeometry(1500,32,15);
    const skyMat=new THREE.ShaderMaterial({
        uniforms:{topColor:{value:new THREE.Color(0x0a0a0f)},midColor:{value:new THREE.Color(0x2a2a30)},botColor:{value:new THREE.Color(0x3a3a40)},offset:{value:20},exponent:{value:.5}},
        vertexShader:'varying vec3 vWP;void main(){vWP=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader:'uniform vec3 topColor;uniform vec3 midColor;uniform vec3 botColor;uniform float offset;uniform float exponent;varying vec3 vWP;void main(){float h=normalize(vWP+offset).y;float t=max(pow(max(h,0.0),exponent),0.0);vec3 col=mix(botColor,mix(midColor,topColor,smoothstep(0.2,0.8,t)),smoothstep(0.0,0.35,t));float clouds=sin(vWP.x*0.008)*cos(vWP.z*0.006)*0.15+sin(vWP.x*0.02+vWP.z*0.015)*0.08;col+=vec3(clouds*0.12,clouds*0.1,clouds*0.15)*smoothstep(0.1,0.5,t);float lightning=smoothstep(0.85,1.0,sin(vWP.x*0.1)*sin(vWP.z*0.1))*0.03;col+=vec3(0.3,0.3,0.5)*lightning;gl_FragColor=vec4(col,1.0);}',
        side:THREE.BackSide
    });
    scene.add(new THREE.Mesh(skyGeo,skyMat));
    
    // === LIGHTING - DARK OVERCAST ===
    scene.add(new THREE.AmbientLight(0x3a3a40,.4));
    
    const moonLight=new THREE.DirectionalLight(0x8888aa,.5);
    moonLight.position.set(-20,40,10);moonLight.castShadow=true;
    moonLight.shadow.mapSize.width=4096;moonLight.shadow.mapSize.height=4096;moonLight.shadow.bias=-0.0001;
    moonLight.shadow.camera.near=0.5;moonLight.shadow.camera.far=300;
    moonLight.shadow.camera.left=-200;moonLight.shadow.camera.right=200;
    moonLight.shadow.camera.top=200;moonLight.shadow.camera.bottom=-200;
    scene.add(moonLight);
    
    scene.add(new THREE.HemisphereLight(0x2a2a3a,0x1a1a20,.3));
    
    // Occasional lightning flash light (hidden, activated by interval)
    const lightningLight=new THREE.PointLight(0xccccff,0,500);
    lightningLight.position.set(0,100,0);scene.add(lightningLight);
    setInterval(()=>{
        if(Math.random()<.04){
            lightningLight.intensity=5+Math.random()*8;lightningLight.color.setHex(Math.random()<.5?0xccccff:0xaaaaee);
            const gc=document.getElementById('game');if(gc)gc.style.filter='saturate(0.2) contrast(1.15) brightness(1.8)';
            setTimeout(()=>{lightningLight.intensity=0;if(gc)gc.style.filter=getMapFilter();},60+Math.random()*80);
            setTimeout(()=>{if(Math.random()<.6){lightningLight.intensity=3+Math.random()*3;if(gc)gc.style.filter='saturate(0.2) contrast(1.15) brightness(1.3)';setTimeout(()=>{lightningLight.intensity=0;if(gc)gc.style.filter=getMapFilter();},40);}},150+Math.random()*100);
        }
    },80);
    
    // === GROUND - DARK WET ===
    const gndGeo=new THREE.PlaneGeometry(3000,3000,80,80);
    const gVerts=gndGeo.attributes.position;
    for(let i=0;i<gVerts.count;i++){
        const x=gVerts.getX(i),y=gVerts.getY(i);
        const d=Math.sqrt(x*x+y*y);
        if(d>45)gVerts.setZ(i,(Math.sin(x*.05)*Math.cos(y*.05)*2+Math.sin(x*.02+y*.03)*3)*(d-45)/100);
    }
    gndGeo.computeVertexNormals();
    const gnd=new THREE.Mesh(gndGeo,new THREE.MeshStandardMaterial({color:0x252525,roughness:.15,metalness:.35,flatShading:true,envMapIntensity:1.5}));
    gnd.rotation.x=-Math.PI/2;gnd.position.y=-.1;gnd.receiveShadow=true;scene.add(gnd);
    
    // === TOURNAMENT PLATFORM - DARK STONE ===
    const plt=new THREE.Mesh(new THREE.CylinderGeometry(175,200,3,64),new THREE.MeshStandardMaterial({color:0x383838,roughness:.25,metalness:.3,envMapIntensity:1.2}));
    plt.position.y=-.5;plt.receiveShadow=true;plt.castShadow=true;scene.add(plt);
    
    const pltTop=new THREE.Mesh(new THREE.CylinderGeometry(33,35,1,64),new THREE.MeshStandardMaterial({color:0x4a4a45,roughness:.2,metalness:.35}));
    pltTop.position.y=1;pltTop.receiveShadow=true;scene.add(pltTop);
    
    // Platform steps
    for(let s=0;s<3;s++){
        const step=new THREE.Mesh(new THREE.CylinderGeometry(37+s*2,38+s*2,.5,64),new THREE.MeshStandardMaterial({color:0x333330,roughness:.5}));
        step.position.y=-1-s*.5;step.receiveShadow=true;scene.add(step);
    }
    
    // Platform edge markings
    for(let m=0;m<32;m++){
        const mAng=m/32*Math.PI*2;
        const mark=new THREE.Mesh(new THREE.BoxGeometry(.3,.15,2),new THREE.MeshStandardMaterial({color:0x555550,roughness:.6}));
        mark.position.set(Math.cos(mAng)*33,1.55,Math.sin(mAng)*33);
        mark.rotation.y=mAng;scene.add(mark);
    }
    
    // === DESTROYED BUILDINGS (silhouettes) ===
    for(let b=0;b<20;b++){
        const bAng=Math.random()*Math.PI*2;
        const bDist=80+Math.random()*120;
        const bH=15+Math.random()*40;
        const bW=5+Math.random()*10;
        const bD=5+Math.random()*8;
        const building=new THREE.Mesh(
            new THREE.BoxGeometry(bW,bH,bD),
            new THREE.MeshStandardMaterial({color:0x1a1a1e+Math.floor(Math.random()*0x101015),roughness:.9,flatShading:true})
        );
        building.position.set(Math.cos(bAng)*bDist,bH/2-2,Math.sin(bAng)*bDist);
        building.rotation.y=Math.random()*Math.PI;
        // Some buildings damaged (tilted)
        if(Math.random()<.3)building.rotation.z=(Math.random()-.5)*.15;
        scene.add(building);
        
        // Dark windows
        for(let wi=0;wi<Math.floor(bH/4);wi++){
            for(let wj=0;wj<Math.floor(bW/3);wj++){
                if(Math.random()<.3){
                    const win=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.2),new THREE.MeshBasicMaterial({color:0x222228}));
                    win.position.set(building.position.x+(-bW/2+1.5+wj*3)*Math.cos(bAng),2+wi*4,building.position.z+(-bW/2+1.5+wj*3)*Math.sin(bAng));
                    win.rotation.y=bAng;scene.add(win);
                }
            }
        }
    }
    
    // === RAIN SYSTEM ===
    const rainCount=15000;
    const rainGeo=new THREE.BufferGeometry();
    const rainPositions=new Float32Array(rainCount*3);
    for(let i=0;i<rainCount;i++){
        rainPositions[i*3]=Math.random()*300-150;
        rainPositions[i*3+1]=Math.random()*150;
        rainPositions[i*3+2]=Math.random()*300-150;
    }
    rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
    const rainMat=new THREE.PointsMaterial({color:0x9999bb,size:.18,transparent:true,opacity:.6,sizeAttenuation:true});
    const rain=new THREE.Points(rainGeo,rainMat);
    scene.add(rain);
    window._rain=rain;
    
    // Rain animation
    setInterval(()=>{
        if(!window._rain)return;
        const pp=window._rain.geometry.attributes.position;
        for(let i=0;i<pp.count;i++){
            pp.setY(i,pp.getY(i)-1.5-Math.random()*.5);
            pp.setX(i,pp.getX(i)-.1); // slight wind
            if(pp.getY(i)<0){
                pp.setY(i,120+Math.random()*30);
                pp.setX(i,Math.random()*300-150);
                pp.setZ(i,Math.random()*300-150);
            }
        }
        pp.needsUpdate=true;
    },16);
    
    // === PUDDLES on platform (reflective) ===
    for(let pu=0;pu<8;pu++){
        const pAng=Math.random()*Math.PI*2;
        const pDist=Math.random()*25;
        const puddle=new THREE.Mesh(
            new THREE.CircleGeometry(1+Math.random()*3,16),
            new THREE.MeshStandardMaterial({color:0x2a2a4a,roughness:.02,metalness:.95,transparent:true,opacity:.55})
        );
        puddle.rotation.x=-Math.PI/2;
        puddle.position.set(Math.cos(pAng)*pDist,1.52,Math.sin(pAng)*pDist);
        scene.add(puddle);
    }
    
    // === DEBRIS / BATTLE DAMAGE ===
    for(let di=0;di<20;di++){
        const dAng=Math.random()*Math.PI*2,dDist=Math.random()*30;
        const debris=new THREE.Mesh(
            new THREE.BoxGeometry(.3+Math.random()*.5,.15,.3+Math.random()*.5),
            new THREE.MeshStandardMaterial({color:0x3a3a35,roughness:.8})
        );
        debris.position.set(Math.cos(dAng)*dDist,1.52,Math.sin(dAng)*dDist);
        debris.rotation.y=Math.random()*Math.PI;scene.add(debris);
    }
    
    // === DARK ROCKS ===
    for(let r=0;r<12;r++){
        const rAng=Math.random()*Math.PI*2;
        const rDist=42+Math.random()*60;
        const rSize=1+Math.random()*3;
        const rock=new THREE.Mesh(
            new THREE.DodecahedronGeometry(rSize,0),
            new THREE.MeshStandardMaterial({color:0x2a2a28,roughness:.9,flatShading:true})
        );
        rock.position.set(Math.cos(rAng)*rDist,rSize*.3,Math.sin(rAng)*rDist);
        rock.rotation.set(Math.random(),Math.random(),Math.random());
        scene.add(rock);
    }
    
    // === VOLUMETRIC FOG PARTICLES ===
    const fogGeo=new THREE.BufferGeometry();const fogCount=500;const fogPos=new Float32Array(fogCount*3);
    for(let i=0;i<fogCount;i++){const a=Math.random()*Math.PI*2,d=Math.random()*80;fogPos[i*3]=Math.cos(a)*d;fogPos[i*3+1]=.5+Math.random()*6;fogPos[i*3+2]=Math.sin(a)*d;}
    fogGeo.setAttribute('position',new THREE.BufferAttribute(fogPos,3));
    const fogPts=new THREE.Points(fogGeo,new THREE.PointsMaterial({color:0x4a4a5a,size:3,transparent:true,opacity:.15,sizeAttenuation:true}));
    scene.add(fogPts);window._fogPts=fogPts;
    setInterval(()=>{if(!window._fogPts)return;const fp=window._fogPts.geometry.attributes.position;for(let i=0;i<fp.count;i++){fp.setX(i,fp.getX(i)+Math.sin(Date.now()*.0003+i)*.02);fp.setZ(i,fp.getZ(i)+Math.cos(Date.now()*.0004+i)*.02);fp.setY(i,fp.getY(i)+Math.sin(Date.now()*.001+i*.5)*.01);}fp.needsUpdate=true;},30);
    
    // === DUST MOTES (small bright particles floating) ===
    const dustGeo=new THREE.BufferGeometry();const dustCount=200;const dustPos=new Float32Array(dustCount*3);
    for(let i=0;i<dustCount;i++){const a=Math.random()*Math.PI*2,d=Math.random()*40;dustPos[i*3]=Math.cos(a)*d;dustPos[i*3+1]=2+Math.random()*8;dustPos[i*3+2]=Math.sin(a)*d;}
    dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
    const dustPts=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xaaaacc,size:.25,transparent:true,opacity:.4,sizeAttenuation:true}));
    scene.add(dustPts);window._dustPts=dustPts;
    setInterval(()=>{if(!window._dustPts)return;const dp=window._dustPts.geometry.attributes.position;for(let i=0;i<dp.count;i++){dp.setY(i,dp.getY(i)+Math.sin(Date.now()*.0008+i*2)*.015);dp.setX(i,dp.getX(i)+Math.sin(Date.now()*.0005+i)*.01);}dp.needsUpdate=true;},40);
    
    // === GROUND CRACKS (battle damage lines) ===
    for(let cr=0;cr<10;cr++){const ca=Math.random()*Math.PI*2,cd=Math.random()*25;
    const crackPts=[];const segs=5+Math.floor(Math.random()*5);let cx=Math.cos(ca)*cd,cz=Math.sin(ca)*cd;
    for(let s=0;s<=segs;s++){crackPts.push(new THREE.Vector3(cx,1.53,cz));cx+=Math.cos(ca+Math.random()-.5)*(1+Math.random());cz+=Math.sin(ca+Math.random()-.5)*(1+Math.random());}
    const crackGeo2=new THREE.BufferGeometry().setFromPoints(crackPts);
    const crackLine=new THREE.Line(crackGeo2,new THREE.LineBasicMaterial({color:0x1a1a15,linewidth:1,transparent:true,opacity:.6}));
    scene.add(crackLine);}
    
    // === AMBIENT POINT LIGHTS (colored, subtle) ===
    const ambPt1=new THREE.PointLight(0x4444aa,.15,50);ambPt1.position.set(-15,8,-10);scene.add(ambPt1);
    const ambPt2=new THREE.PointLight(0xaa4444,.12,50);ambPt2.position.set(15,6,10);scene.add(ambPt2);
    const ambPt3=new THREE.PointLight(0x44aa44,.08,40);ambPt3.position.set(0,10,-20);scene.add(ambPt3);
    
    // === DISTANT FIRE GLOW (destruction ambience) ===
    const fireGlow=new THREE.PointLight(0xff4400,.2,200);fireGlow.position.set(-60,10,80);scene.add(fireGlow);
    const fireGlow2=new THREE.PointLight(0xff6600,.15,150);fireGlow2.position.set(70,8,-60);scene.add(fireGlow2);
    setInterval(()=>{fireGlow.intensity=.15+Math.random()*.15;fireGlow2.intensity=.1+Math.random()*.12;},100);
    
    // === ENERGY PILLARS (distant dramatic effect) ===
    for(let ep=0;ep<4;ep++){const eAng=ep/4*Math.PI*2+Math.PI/8;const eDist=120+Math.random()*30;
    const pillarGeo=new THREE.CylinderGeometry(.3,.8,60,6);
    const pillarMat=new THREE.MeshBasicMaterial({color:ep%2===0?0x4444ff:0xff4400,transparent:true,opacity:.04});
    const pillar=new THREE.Mesh(pillarGeo,pillarMat);
    pillar.position.set(Math.cos(eAng)*eDist,30,Math.sin(eAng)*eDist);scene.add(pillar);}
    
    // === DESATURATION FILTER (CSS) - makes characters mostly grey with hint of color ===
    // Apply to the game canvas
    const gameCanvas=document.getElementById('game');
    if(gameCanvas)gameCanvas.style.filter=getMapFilter();
    
    const sun2=new THREE.DirectionalLight(0x6644aa,.4);sun2.position.set(30,50,-30);sun2.castShadow=true;scene.add(sun2);


} // end setupDekuDark

    // Call map setup
    setupArenaByMap(selectedMap);

    const loadingDiv=document.createElement('div');loadingDiv.id='loadingInd';
    loadingDiv.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);color:#ffd700;font-size:2em;font-weight:bold;z-index:600;text-shadow:0 0 20px #f80;font-family:Arial Black,sans-serif;text-align:center';
    loadingDiv.textContent='CARREGANDO...';document.body.appendChild(loadingDiv);
    let loadDots=0;const loadInt=setInterval(()=>{loadDots=(loadDots+1)%4;
        const s1=loaded1?'P1 OK':'P1...';const s2=loaded2?'P2 OK':'P2...';
        loadingDiv.innerHTML='CARREGANDO'+'.'.repeat(loadDots)+'<br><span style="font-size:.5em;color:#fff">'+s1+' | '+s2+'</span>';
    },400);
    const loadTimeout=setTimeout(()=>{
        if(!loaded1||!loaded2){
            loadingDiv.innerHTML='<span style="color:#f00">Timeout!</span><br><span style="font-size:.5em;color:#fff">Clique para continuar sem modelo</span>';
            loadingDiv.style.cursor='pointer';loadingDiv.onclick=()=>{loadingDiv.remove();clearInterval(loadInt);
                if(!p1){const fb=new THREE.Group();fb.position.set(-8,GY,0);fb.add(new THREE.Mesh(new THREE.BoxGeometry(1.5,3,1),new THREE.MeshStandardMaterial({color:0xff4444})));fb.userData.bones=null;fb.userData.charName=sP1;scene.add(fb);p1=fb;loaded1=true;}
                if(!p2){const fb=new THREE.Group();fb.position.set(8,GY,0);fb.add(new THREE.Mesh(new THREE.BoxGeometry(1.5,3,1),new THREE.MeshStandardMaterial({color:0x4488ff})));fb.userData.bones=null;fb.userData.charName=sP2;scene.add(fb);p2=fb;loaded2=true;}
                gameOver=false;startBGM();};
        }
    },20000);
    const origStartIntro=startIntro;
    startIntro=function(){const li=document.getElementById('loadingInd');if(li)li.remove();clearInterval(loadInt);clearTimeout(loadTimeout);origStartIntro();};
    loadChar(sP1,-8,GY,0,true);
    loadChar(sP2,8,GY,0,false);

    addEventListener('keydown',e=>{
        if(document.activeElement&&document.activeElement.tagName==='INPUT')return;
        const k=e.key.toLowerCase();keys[k]=true;
        if(['f','g','h','j','r',' ','1','2','3','4','q'].includes(k))e.preventDefault();
        // Dash com double-tap
        const now=Date.now();const dirs={a:'left',d:'right',w:'up',s:'down'};
        /* dash removido */
        // Especiais
        if(k==='1'&&spCd[1]<=0&&ki1>=(stats1?stats1.sp1Cost:50)&&!gameOver){useKamehameha();}
        if(k==='2'&&spCd[2]<=0&&ki1>=(stats1?stats1.sp2Cost:30)&&!gameOver){useTeleport();}
        if(k==='3'&&spCd[3]<=0&&ki1>=(stats1?stats1.sp3Cost:40)&&!gameOver){useDragonRush();}
        if(k==='4'&&spCd[4]<=0&&ki1>=(stats1?stats1.sp4Cost:2250)&&!gameOver){useBarrier();}
    });
    addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
    addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
    
    // MOUSE CONTROLS
    document.getElementById('game').addEventListener('mousedown',e=>{
        e.preventDefault();
        mouseDown=true;mouseBtn=e.button;mouseDownTime=Date.now();chargeAmount=0;
        if(e.button===0){leftDown=true;}
        if(e.button===2){rightDown=true;rightDownTime=Date.now();rightChargeAmt=0;}
        bothBtns=(leftDown&&rightDown);
        if(e.button===0&&!bothBtns){document.getElementById('charge').style.display='block';sfx('charge');}
        if(bothBtns){document.getElementById('charge').style.display='none';document.getElementById('rightCharge').style.display='none';sfx('kiCharge');}
        if(e.button===2&&!bothBtns){document.getElementById('rightCharge').style.display='block';}
    });
    document.getElementById('game').addEventListener('mouseup',e=>{
        e.preventDefault();
        const wasBoth=bothBtns;
        if(e.button===0){leftDown=false;}
        if(e.button===2){rightDown=false;}
        bothBtns=(leftDown&&rightDown);
        if(wasBoth){mouseDown=false;return;}
        if(!mouseDown)return;
        mouseDown=false;
        const held=(Date.now()-mouseDownTime)/1000;
        document.getElementById('charge').style.display='none';
        document.getElementById('chargeFill').style.width='0%';
        document.getElementById('rightCharge').style.display='none';
        document.getElementById('rightChargeFill').style.width='0%';
        const kiMax1=stats1?stats1.kiMax:100;
        if(e.button===0){
            if(cd1>0||gameOver)return;
            if(held>0.8){
                const atk=Math.random()<.5?'heavyPunch':'heavyKick';
                st1=atk;at1=0;cd1=35;doHit(p1,p2,true,atk,true);sfx('chargeRelease');
            } else {
                const atk=Math.random()<.5?'lightPunch':'lightKick';
                st1=atk;at1=0;cd1=15;doHit(p1,p2,true,atk,false);sfx(atk==='lightPunch'?'lpunch':'lkick');
            }
        }
        if(e.button===2){
            if(cd1>0||gameOver)return;
            const rh=(Date.now()-rightDownTime)/1000;
            if(rh>1.0&&ki1>=3600){ki1-=3600;document.getElementById('ki1').style.width=(ki1/kiMax1*100)+'%';st1='ki';at1=0;cd1=60;createBigBlast(p1,true,Math.min(5,1+rh*1.5));sfx('bigki');playVoiceClip('bigki');}
            else if(ki1>=1800){ki1-=1800;document.getElementById('ki1').style.width=(ki1/kiMax1*100)+'%';st1='ki';at1=0;cd1=40;createBlast(p1,true);sfx('ki');}
        }
    });
    document.getElementById('game').addEventListener('contextmenu',e=>e.preventDefault());
    
    animate();
}

let loaded1=false,loaded2=false,introPlaying=false,introTimer=0;

function loadChar(name,x,y,z,isP1){
    const data=CH[name];
    if(!data){console.error('No data for:',name);return;}
    
    const img=new Image();
    img.crossOrigin='anonymous';
    // Support both file paths and inline base64
    if(data.texture.startsWith('/assets/') || data.texture.startsWith('http')){
        img.src=data.texture;
    } else {
        img.src='data:image/png;base64,'+data.texture;
    }
    
    function buildBody(tex){
        // Build procedural humanoid with bones and texture
        const mat=tex?new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide}):
            new THREE.MeshStandardMaterial({color:isP1?0xff4444:0x4488ff});
        const jMat=tex?new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide,transparent:true,opacity:0.9}):
            new THREE.MeshStandardMaterial({color:isP1?0xcc3333:0x3366cc});
        
        function J(px,py,pz){const g=new THREE.Group();g.position.set(px,py,pz);return g;}
        function addJoint(parent,r){
            const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),jMat);
            m.castShadow=true;parent.add(m);
        }
        function box(w,h,d){
            const g=new THREE.BoxGeometry(w,h,d);
            const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;
            return m;
        }
        function cyl(rT,rB,h,seg){
            const g=new THREE.CylinderGeometry(rT,rB,h,seg||8);
            const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;
            return m;
        }
        
        const bones={};
        
        // Pelvis (root)
        const pelvis=J(0,0,0);bones.pelvis=pelvis;
        const torso=cyl(0.12,0.14,0.35,8);
        torso.position.y=0.1;pelvis.add(torso);
        
        // Chest
        const chest=J(0,0.3,0);bones.chest=chest;pelvis.add(chest);
        const chestMesh=cyl(0.14,0.12,0.3,8);
        chestMesh.position.y=0.1;chest.add(chestMesh);
        
        // Neck + Head
        const neck=J(0,0.25,0);bones.neck=neck;chest.add(neck);
        addJoint(neck,0.04);
        const head=new THREE.Mesh(new THREE.SphereGeometry(0.1,10,8),mat);
        head.position.y=0.12;head.castShadow=true;neck.add(head);
        // Eyes
        const eyeL=new THREE.Mesh(new THREE.SphereGeometry(0.02,6,4),new THREE.MeshBasicMaterial({color:0xffffff}));
        eyeL.position.set(-0.04,0.14,0.08);neck.add(eyeL);
        const pupilL=new THREE.Mesh(new THREE.SphereGeometry(0.01,4,4),new THREE.MeshBasicMaterial({color:0x000000}));
        pupilL.position.set(-0.04,0.14,0.095);neck.add(pupilL);
        const eyeR=new THREE.Mesh(new THREE.SphereGeometry(0.02,6,4),new THREE.MeshBasicMaterial({color:0xffffff}));
        eyeR.position.set(0.04,0.14,0.08);neck.add(eyeR);
        const pupilR=new THREE.Mesh(new THREE.SphereGeometry(0.01,4,4),new THREE.MeshBasicMaterial({color:0x000000}));
        pupilR.position.set(0.04,0.14,0.095);neck.add(pupilR);
        
        // Angry eyebrows (sobrancelhas serias)
        const browMatD=new THREE.MeshBasicMaterial({color:0x111111});
        const browGeoD=new THREE.BoxGeometry(0.04,0.008,0.012);
        const browL=new THREE.Mesh(browGeoD,browMatD);
        browL.position.set(-0.04,0.165,0.085);browL.rotation.z=0.35;neck.add(browL);
        const browR=new THREE.Mesh(browGeoD,browMatD);
        browR.position.set(0.04,0.165,0.085);browR.rotation.z=-0.35;neck.add(browR);
        
        // Serious mouth (boca seria/brava)
        const mouthGeo=new THREE.BoxGeometry(0.04,0.006,0.01);
        const mouthMat=new THREE.MeshBasicMaterial({color:0x331111});
        const mouth=new THREE.Mesh(mouthGeo,mouthMat);
        mouth.position.set(0,0.1,0.09);neck.add(mouth);
        
        // Left shoulder + upper arm
        const shoulderL=J(-0.18,0.2,0);bones.shoulderL=shoulderL;chest.add(shoulderL);
        addJoint(shoulderL,0.04);
        const uArmL=cyl(0.04,0.035,0.2,6);uArmL.position.y=-0.1;shoulderL.add(uArmL);
        
        // Left elbow + forearm
        const elbowL=J(0,-0.2,0);bones.elbowL=elbowL;shoulderL.add(elbowL);
        addJoint(elbowL,0.03);
        const fArmL=cyl(0.035,0.03,0.18,6);fArmL.position.y=-0.09;elbowL.add(fArmL);
        // Hand
        const handL=new THREE.Mesh(new THREE.SphereGeometry(0.035,6,5),mat);
        handL.position.y=-0.2;handL.castShadow=true;elbowL.add(handL);
        
        // Right shoulder + upper arm
        const shoulderR=J(0.18,0.2,0);bones.shoulderR=shoulderR;chest.add(shoulderR);
        addJoint(shoulderR,0.04);
        const uArmR=cyl(0.04,0.035,0.2,6);uArmR.position.y=-0.1;shoulderR.add(uArmR);
        
        // Right elbow + forearm
        const elbowR=J(0,-0.2,0);bones.elbowR=elbowR;shoulderR.add(elbowR);
        addJoint(elbowR,0.03);
        const fArmR=cyl(0.035,0.03,0.18,6);fArmR.position.y=-0.09;elbowR.add(fArmR);
        const handR=new THREE.Mesh(new THREE.SphereGeometry(0.035,6,5),mat);
        handR.position.y=-0.2;handR.castShadow=true;elbowR.add(handR);
        
        // Left hip + thigh
        const hipL=J(-0.07,-0.15,0);bones.hipL=hipL;pelvis.add(hipL);
        addJoint(hipL,0.045);
        const thighL=cyl(0.05,0.04,0.25,6);thighL.position.y=-0.12;hipL.add(thighL);
        
        // Left knee + calf
        const kneeL=J(0,-0.25,0);bones.kneeL=kneeL;hipL.add(kneeL);
        addJoint(kneeL,0.035);
        const calfL=cyl(0.04,0.03,0.22,6);calfL.position.y=-0.11;kneeL.add(calfL);
        // Foot
        const footL=box(0.05,0.025,0.09);footL.position.set(0,-0.24,0.02);kneeL.add(footL);
        
        // Right hip + thigh
        const hipR=J(0.07,-0.15,0);bones.hipR=hipR;pelvis.add(hipR);
        addJoint(hipR,0.045);
        const thighR=cyl(0.05,0.04,0.25,6);thighR.position.y=-0.12;hipR.add(thighR);
        
        // Right knee + calf
        const kneeR=J(0,-0.25,0);bones.kneeR=kneeR;hipR.add(kneeR);
        addJoint(kneeR,0.035);
        const calfR=cyl(0.04,0.03,0.22,6);calfR.position.y=-0.11;kneeR.add(calfR);
        const footR=box(0.05,0.025,0.09);footR.position.set(0,-0.24,0.02);kneeR.add(footR);
        
        // Build container
        const container=new THREE.Group();
        container.position.set(x,y,z);
        // Scale to match game world (characters should be ~3 units tall)
        container.add(pelvis);
        const sc=3.5;pelvis.scale.set(sc,sc,sc);
        pelvis.position.y=1.2; // raise to stand on ground
        
        if(!isP1){
            // P2 faces opposite direction
            container.rotation.y=Math.PI;
        }
        
        container.userData.bones=bones;
        container.userData.charName=name;
        container.userData.procedural=true;
        
        return container;
    }
    
    // Try loading texture, then build body
    img.onload=()=>{
        try{
            const tex=new THREE.Texture(img);tex.needsUpdate=true;
            
            // Try ColladaLoader for the full model
            let url;
            if(data.model && (data.model.startsWith('/assets/') || data.model.startsWith('http'))){
                url=data.model;
            } else if(data.model) {
                const blob=new Blob([data.model],{type:'text/xml'});
                url=URL.createObjectURL(blob);
            } else {
                // No model data - use procedural body directly
                const container=buildBody(tex);
                scene.add(container);
                if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
                if(loaded1&&loaded2&&!introPlaying)startIntro();
                return;
            }
            
            // Set a timeout - if ColladaLoader takes >8s, use procedural body
            let colladaLoaded=false;
            const colladaTimeout=setTimeout(()=>{
                if(!colladaLoaded){
                    console.warn('ColladaLoader timeout for:',name,'- using procedural body');
                    URL.revokeObjectURL(url);
                    const container=buildBody(tex);
                    scene.add(container);
                    if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
                    if(loaded1&&loaded2&&!introPlaying)startIntro();
                }
            },8000);
            
            new THREE.ColladaLoader().load(url,collada=>{
                colladaLoaded=true;clearTimeout(colladaTimeout);
                const mdl=collada.scene;
                mdl.updateMatrixWorld(true);
                let container;
                
                try{
                    let skinMesh=null,skeleton=null;
                    mdl.traverse(o=>{if(o.isSkinnedMesh&&!skinMesh){skinMesh=o;skeleton=o.skeleton;}});
                    
                    const colMat=new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide});
                    const jointMat=new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide,transparent:true,opacity:0.85});
                    
                    if(!skinMesh||!skeleton) throw new Error('No skeleton');
                    const geo=skinMesh.geometry;
                    const srcPos=geo.attributes.position;
                    const srcNrm=geo.attributes.normal;
                    const srcUv=geo.attributes.uv;
                    const srcSkin=geo.attributes.skinIndex;
                    if(!srcPos||!srcSkin) throw new Error('No skin data');
                    
                    const indexed=!!geo.index;
                    const triCount=indexed?(geo.index.count/3):(srcPos.count/3);
                    
                    // Map bones to groups
                    const boneByName={};
                    skeleton.bones.forEach((b,i)=>{boneByName[b.name]=i;});
                    
                    const groupMap={};
                    const grpDef={
                        torso:['G_root','G_base','G_pelvis','G_waist','G_chest','G_neck','G_clavicle_L','G_clavicle_R','G_waist_parts_L','G_waist_parts_R','G_waist_parts_F','G_waist_parts_B','G_back_parts1_','G_back_parts2_','G_shoulder_parts_L','G_shoulder_parts_R','G_tail'],
                        head:['G_head','G_head_scl','G_hair'],
                        uArmL:['G_uparm_L'],lArmL:['G_lowarm_L','G_hand_L'],
                        uArmR:['G_uparm_R'],lArmR:['G_lowarm_R','G_hand_R'],
                        thighL:['G_thigh_L'],calfL:['G_calf_L','G_foot_L'],
                        thighR:['G_thigh_R'],calfR:['G_calf_R','G_foot_R'],
                    };
                    for(const[gn,bns]of Object.entries(grpDef)){
                        bns.forEach(bn=>{const bi=boneByName[bn];if(bi!==undefined)groupMap[bi]=gn;});
                    }
                    
                    // Collect vertices per group
                    const partIdx={};
                    Object.keys(grpDef).forEach(g=>{partIdx[g]=[];});
                    for(let i=0;i<triCount;i++){
                        let v0,v1,v2;
                        if(indexed){v0=geo.index.getX(i*3);v1=geo.index.getX(i*3+1);v2=geo.index.getX(i*3+2);}
                        else{v0=i*3;v1=i*3+1;v2=i*3+2;}
                        const bi=srcSkin.getX(v0);
                        partIdx[groupMap[bi]||'torso'].push(v0,v1,v2);
                    }
                    
                    // Calculate CENTROID of each part from actual vertex positions
                    function centroid(groupName){
                        const verts=partIdx[groupName];
                        if(!verts||verts.length===0)return new THREE.Vector3();
                        let sx=0,sy=0,sz=0,seen=new Set();
                        for(const vi of verts){
                            if(!seen.has(vi)){seen.add(vi);sx+=srcPos.getX(vi);sy+=srcPos.getY(vi);sz+=srcPos.getZ(vi);}
                        }
                        const n=seen.size;
                        return new THREE.Vector3(sx/n,sy/n,sz/n);
                    }
                    
                    // Build mesh offset by its own centroid
                    function makePart(groupName){
                        const verts=partIdx[groupName];
                        if(!verts||verts.length===0)return null;
                        const pivot=centroid(groupName);
                        const vMap={};let ni=0;
                        const pos=[],nrm=[],uvs=[],idx=[];
                        for(const vi of verts){
                            if(!(vi in vMap)){
                                vMap[vi]=ni++;
                                pos.push(srcPos.getX(vi)-pivot.x,srcPos.getY(vi)-pivot.y,srcPos.getZ(vi)-pivot.z);
                                if(srcNrm)nrm.push(srcNrm.getX(vi),srcNrm.getY(vi),srcNrm.getZ(vi));
                                if(srcUv)uvs.push(srcUv.getX(vi),srcUv.getY(vi));
                            }
                            idx.push(vMap[vi]);
                        }
                        if(ni===0)return null;
                        const ng=new THREE.BufferGeometry();
                        ng.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
                        if(nrm.length)ng.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));
                        if(uvs.length)ng.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
                        ng.setIndex(idx);
                        if(!nrm.length)ng.computeVertexNormals();
                        ng.computeBoundingSphere();
                        const m=new THREE.Mesh(ng,colMat);m.castShadow=true;m.receiveShadow=true;
                        return {mesh:m,pivot:pivot};
                    }
                    
                    function addJoint(parent,r){
                        const m=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),jointMat);
                        m.castShadow=true;parent.add(m);
                    }
                    function J(px,py,pz){const g=new THREE.Group();g.position.set(px,py,pz);return g;}
                    
                    // Get centroids
                    const cTorso=centroid('torso'),cHead=centroid('head');
                    const cUAL=centroid('uArmL'),cLAL=centroid('lArmL');
                    const cUAR=centroid('uArmR'),cLAR=centroid('lArmR');
                    const cThL=centroid('thighL'),cClL=centroid('calfL');
                    const cThR=centroid('thighR'),cClR=centroid('calfR');
                    
                    const bones={};
                    
                    // Pelvis at torso centroid
                    const pelvis=J(cTorso.x,cTorso.y,cTorso.z);bones.pelvis=pelvis;
                    const tPart=makePart('torso');
                    if(tPart)pelvis.add(tPart.mesh);
                    
                    // Chest: halfway between torso and head
                    const chestOff=new THREE.Vector3().lerpVectors(cTorso,cHead,0.4).sub(cTorso);
                    const chest=J(chestOff.x,chestOff.y,chestOff.z);bones.chest=chest;pelvis.add(chest);
                    
                    // Neck at head centroid relative to chest world pos
                    const chestWorld=cTorso.clone().add(chestOff);
                    const neckOff=cHead.clone().sub(chestWorld);
                    const neck=J(neckOff.x,neckOff.y,neckOff.z);bones.neck=neck;chest.add(neck);
                    addJoint(neck,0.02);
                    const hPart=makePart('head');
                    if(hPart)neck.add(hPart.mesh);
                    
                    // Left shoulder at upper arm centroid relative to chest
                    const shLOff=cUAL.clone().sub(chestWorld);
                    const shoulderL=J(shLOff.x,shLOff.y,shLOff.z);bones.shoulderL=shoulderL;chest.add(shoulderL);
                    addJoint(shoulderL,0.025);
                    const ualPart=makePart('uArmL');
                    if(ualPart)shoulderL.add(ualPart.mesh);
                    
                    // Left elbow at lower arm centroid relative to shoulder world pos
                    const shLWorld=chestWorld.clone().add(shLOff);
                    const elLOff=cLAL.clone().sub(shLWorld);
                    const elbowL=J(elLOff.x,elLOff.y,elLOff.z);bones.elbowL=elbowL;shoulderL.add(elbowL);
                    addJoint(elbowL,0.02);
                    const lalPart=makePart('lArmL');
                    if(lalPart)elbowL.add(lalPart.mesh);
                    
                    // Right shoulder
                    const shROff=cUAR.clone().sub(chestWorld);
                    const shoulderR=J(shROff.x,shROff.y,shROff.z);bones.shoulderR=shoulderR;chest.add(shoulderR);
                    addJoint(shoulderR,0.025);
                    const uarPart=makePart('uArmR');
                    if(uarPart)shoulderR.add(uarPart.mesh);
                    
                    // Right elbow
                    const shRWorld=chestWorld.clone().add(shROff);
                    const elROff=cLAR.clone().sub(shRWorld);
                    const elbowR=J(elROff.x,elROff.y,elROff.z);bones.elbowR=elbowR;shoulderR.add(elbowR);
                    addJoint(elbowR,0.02);
                    const larPart=makePart('lArmR');
                    if(larPart)elbowR.add(larPart.mesh);
                    
                    // Left hip at thigh centroid relative to pelvis
                    const hiLOff=cThL.clone().sub(cTorso);
                    const hipL=J(hiLOff.x,hiLOff.y,hiLOff.z);bones.hipL=hipL;pelvis.add(hipL);
                    addJoint(hipL,0.03);
                    const thLPart=makePart('thighL');
                    if(thLPart)hipL.add(thLPart.mesh);
                    
                    // Left knee
                    const hiLWorld=cTorso.clone().add(hiLOff);
                    const knLOff=cClL.clone().sub(hiLWorld);
                    const kneeL=J(knLOff.x,knLOff.y,knLOff.z);bones.kneeL=kneeL;hipL.add(kneeL);
                    addJoint(kneeL,0.025);
                    const clLPart=makePart('calfL');
                    if(clLPart)kneeL.add(clLPart.mesh);
                    
                    // Right hip
                    const hiROff=cThR.clone().sub(cTorso);
                    const hipR=J(hiROff.x,hiROff.y,hiROff.z);bones.hipR=hipR;pelvis.add(hipR);
                    addJoint(hipR,0.03);
                    const thRPart=makePart('thighR');
                    if(thRPart)hipR.add(thRPart.mesh);
                    
                    // Right knee
                    const hiRWorld=cTorso.clone().add(hiROff);
                    const knROff=cClR.clone().sub(hiRWorld);
                    const kneeR=J(knROff.x,knROff.y,knROff.z);bones.kneeR=kneeR;hipR.add(kneeR);
                    addJoint(kneeR,0.025);
                    const clRPart=makePart('calfR');
                    if(clRPart)kneeR.add(clRPart.mesh);
                    
                    container=new THREE.Group();
                    container.position.set(x,y,z);
                    container.scale.set(SC,SC,SC);
                    container.rotation.x=-Math.PI/2;
                    if(!isP1)container.rotation.z=Math.PI;
                    container.add(pelvis);
                    container.userData.bones=bones;
                    container.userData.charName=name;
                }catch(e){
                    console.warn('Bone split failed:',name,e.message,'- using procedural');
                    container=buildBody(tex);
                }
                
                scene.add(container);
                if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
                URL.revokeObjectURL(url);
                if(loaded1&&loaded2&&!introPlaying)startIntro();
            },undefined,function(err){
                console.warn('ColladaLoader error:',name,'- using procedural body');
                clearTimeout(colladaTimeout);colladaLoaded=true;
                URL.revokeObjectURL(url);
                const container=buildBody(tex);
                scene.add(container);
                if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
                if(loaded1&&loaded2&&!introPlaying)startIntro();
            });
        }catch(e){
            console.error('Load error:',name,e);
            const container=buildBody(null);
            scene.add(container);
            if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
            if(loaded1&&loaded2&&!introPlaying)startIntro();
        }
    };
    
    img.onerror=()=>{
        console.warn('Texture failed:',name,'- using procedural body without texture');
        const container=buildBody(null);
        scene.add(container);
        if(isP1){p1=container;loaded1=true;}else{p2=container;loaded2=true;}
        if(loaded1&&loaded2&&!introPlaying)startIntro();
    };
}
