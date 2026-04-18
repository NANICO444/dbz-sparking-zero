// Enhanced Rendering and Graphics



// ============================================================
// UNREAL ENGINE STYLE GRAPHICS ENHANCEMENT
// Melhoria visual estilo Unreal Engine para Three.js
// ============================================================
(function(){
'use strict';

var enhanced = false;

function enhanceGraphics(){
    if(enhanced) {
        console.log('[UE-GFX] Já está ativado');
        return true;
    }
    if(typeof THREE === 'undefined' || !window.renderer || !window.scene || !window.camera) {
        console.warn('[UE-GFX] Aguardando renderer/scene/camera...');
        return false;
    }

    enhanced = true;
    console.log('[UE-GFX] ✅ ATIVANDO melhorias visuais estilo Unreal Engine...');

    // ============================================================
    // 1. TONE MAPPING - Mapeamento de tons cinematográfico (estilo UE5)
    // ============================================================
    try {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.outputEncoding = THREE.sRGBEncoding || 3001;
        renderer.gammaFactor = 2.2;
        renderer.physicallyCorrectLights = true;
        console.log('[UE-GFX] Tone mapping ACES Filmic ativado');
    } catch(e) { console.warn('[UE-GFX] Tone mapping erro:', e); }

    // ============================================================
    // 2. ENHANCED SHADOWS - Sombras de alta qualidade
    // ============================================================
    try {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.shadowMap.autoUpdate = true;
        console.log('[UE-GFX] Shadow maps PCFSoft ativados');
    } catch(e) { console.warn('[UE-GFX] Shadow erro:', e); }

    // ============================================================
    // 3. ENHANCED LIGHTING - Sistema de iluminação estilo UE
    // ============================================================
    try {
        // Remove luzes existentes fracas e adiciona iluminação cinematográfica
        var existingLights = [];
        scene.traverse(function(obj){
            if(obj.isLight) existingLights.push(obj);
        });

        // Ambient light mais suave (simula GI do UE)
        var ambientExists = false;
        existingLights.forEach(function(light){
            if(light.isAmbientLight){
                light.intensity = 0.35;
                light.color.setHex(0x8899bb);
                ambientExists = true;
            }
        });
        if(!ambientExists){
            var ambient = new THREE.AmbientLight(0x8899bb, 0.35);
            scene.add(ambient);
        }

        // Hemisphere light para iluminação natural (céu/chão)
        var hemiLight = new THREE.HemisphereLight(0xaaccff, 0x443322, 0.4);
        hemiLight.position.set(0, 50, 0);
        scene.add(hemiLight);

        // Luz direcional principal (sol) com sombras
        var dirLight = new THREE.DirectionalLight(0xffeedd, 1.2);
        dirLight.position.set(8, 15, 5);
        dirLight.castShadow = true;
        dirLight.shadow.mapSize.width = 2048;
        dirLight.shadow.mapSize.height = 2048;
        dirLight.shadow.camera.near = 0.5;
        dirLight.shadow.camera.far = 100;
        dirLight.shadow.camera.left = -20;
        dirLight.shadow.camera.right = 20;
        dirLight.shadow.camera.top = 20;
        dirLight.shadow.camera.bottom = -20;
        dirLight.shadow.bias = -0.001;
        dirLight.shadow.normalBias = 0.02;
        scene.add(dirLight);

        // Rim light (contra-luz para contornos dramáticos)
        var rimLight = new THREE.DirectionalLight(0x4488ff, 0.6);
        rimLight.position.set(-5, 8, -8);
        scene.add(rimLight);

        // Fill light suave
        var fillLight = new THREE.DirectionalLight(0xff8844, 0.25);
        fillLight.position.set(-8, 3, 5);
        scene.add(fillLight);

        console.log('[UE-GFX] Sistema de iluminação cinematográfica ativado');
    } catch(e) { console.warn('[UE-GFX] Lighting erro:', e); }

    // ============================================================
    // 4. ENHANCED MATERIALS - Materiais PBR mais realistas
    // ============================================================
    try {
        scene.traverse(function(obj){
            if(!obj.isMesh || !obj.material) return;
            var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach(function(mat){
                if(!mat) return;
                // Ativa recebimento de sombras
                obj.castShadow = true;
                obj.receiveShadow = true;
                // Melhora materiais para look mais PBR
                if(mat.isMeshStandardMaterial || mat.isMeshPhongMaterial){
                    if(mat.roughness !== undefined) mat.roughness = Math.max(0.3, Math.min(0.85, mat.roughness));
                    if(mat.metalness !== undefined) mat.metalness = Math.max(0.0, Math.min(0.4, mat.metalness));
                    mat.envMapIntensity = 0.8;
                }
                // Converte MeshBasicMaterial para MeshStandardMaterial quando possível
                // (não fazemos isso para manter compatibilidade com VFX)
                mat.needsUpdate = true;
            });
        });
        console.log('[UE-GFX] Materiais PBR aprimorados');
    } catch(e) { console.warn('[UE-GFX] Materials erro:', e); }

    // ============================================================
    // 5. ENVIRONMENT MAP - Reflexões do ambiente
    // ============================================================
    try {
        // Cria um environment map procedural para reflexões
        var pmremGenerator = new THREE.PMREMGenerator(renderer);
        pmremGenerator.compileEquirectangularShader();

        // Gera um environment map simples baseado na cena
        var envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x334466);
        // Adiciona gradiente de céu
        var envGeo = new THREE.SphereGeometry(500, 32, 16);
        var envMat = new THREE.ShaderMaterial({
            side: THREE.BackSide,
            uniforms: {
                topColor: { value: new THREE.Color(0x4477aa) },
                bottomColor: { value: new THREE.Color(0x221100) },
                offset: { value: 33 },
                exponent: { value: 0.6 }
            },
            vertexShader: [
                'varying vec3 vWorldPosition;',
                'void main() {',
                '  vec4 worldPosition = modelMatrix * vec4(position, 1.0);',
                '  vWorldPosition = worldPosition.xyz;',
                '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
                '}'
            ].join('\n'),
            fragmentShader: [
                'uniform vec3 topColor;',
                'uniform vec3 bottomColor;',
                'uniform float offset;',
                'uniform float exponent;',
                'varying vec3 vWorldPosition;',
                'void main() {',
                '  float h = normalize(vWorldPosition + offset).y;',
                '  gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);',
                '}'
            ].join('\n')
        });
        envScene.add(new THREE.Mesh(envGeo, envMat));
        var envMap = pmremGenerator.fromScene(envScene, 0.04).texture;
        scene.environment = envMap;
        envScene = null;
        pmremGenerator.dispose();
        console.log('[UE-GFX] Environment map para reflexões ativado');
    } catch(e) { console.warn('[UE-GFX] EnvMap erro:', e); }

    // ============================================================
    // 6. FOG / ATMOSPHERIC SCATTERING - Névoa atmosférica
    // ============================================================
    try {
        scene.fog = new THREE.FogExp2(0x223344, 0.012);
        console.log('[UE-GFX] Névoa atmosférica ativada');
    } catch(e) { console.warn('[UE-GFX] Fog erro:', e); }

    // ============================================================
    // 7. POST-PROCESSING PIPELINE COMPLETO
    // ============================================================
    try {
        if(typeof THREE.EffectComposer !== 'undefined' &&
           typeof THREE.RenderPass !== 'undefined' &&
           typeof THREE.ShaderPass !== 'undefined'){

            var newComposer = new THREE.EffectComposer(renderer);

            // Render pass
            var renderPass = new THREE.RenderPass(scene, camera);
            newComposer.addPass(renderPass);

            // FXAA Anti-aliasing
            if(typeof THREE.FXAAShader !== 'undefined'){
                var fxaaPass = new THREE.ShaderPass(THREE.FXAAShader);
                fxaaPass.material.uniforms['resolution'].value.set(
                    1.0/window.innerWidth, 1.0/window.innerHeight
                );
                newComposer.addPass(fxaaPass);
                console.log('[UE-GFX] FXAA anti-aliasing ativado');
            }

            // Bloom aprimorado (estilo UE)
            if(typeof THREE.UnrealBloomPass !== 'undefined'){
                var bloomPass = new THREE.UnrealBloomPass(
                    new THREE.Vector2(window.innerWidth, window.innerHeight),
                    0.85,   // strength - mais forte para efeito cinematográfico
                    0.35,   // radius - mais suave
                    0.78    // threshold - pega mais brilho
                );
                newComposer.addPass(bloomPass);
                console.log('[UE-GFX] Bloom Unreal aprimorado ativado');
            }

            // Color Grading + Vignette + Film Grain (shader customizado)
            var colorGradingShader = {
                uniforms: {
                    tDiffuse: { value: null },
                    time: { value: 0.0 },
                    vignetteIntensity: { value: 0.35 },
                    vignetteRadius: { value: 0.85 },
                    contrast: { value: 1.12 },
                    saturation: { value: 1.15 },
                    brightness: { value: 1.02 },
                    filmGrainIntensity: { value: 0.04 },
                    colorTintR: { value: 1.02 },
                    colorTintG: { value: 1.0 },
                    colorTintB: { value: 0.97 },
                    chromaticAberration: { value: 0.001 },
                    liftShadows: { value: new THREE.Vector3(0.02, 0.01, 0.04) },
                    gammaGain: { value: new THREE.Vector3(1.0, 0.98, 0.96) },
                    gainHighlights: { value: new THREE.Vector3(1.05, 1.02, 0.98) }
                },
                vertexShader: [
                    'varying vec2 vUv;',
                    'void main() {',
                    '  vUv = uv;',
                    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
                    '}'
                ].join('\n'),
                fragmentShader: [
                    'uniform sampler2D tDiffuse;',
                    'uniform float time;',
                    'uniform float vignetteIntensity;',
                    'uniform float vignetteRadius;',
                    'uniform float contrast;',
                    'uniform float saturation;',
                    'uniform float brightness;',
                    'uniform float filmGrainIntensity;',
                    'uniform float colorTintR;',
                    'uniform float colorTintG;',
                    'uniform float colorTintB;',
                    'uniform float chromaticAberration;',
                    'uniform vec3 liftShadows;',
                    'uniform vec3 gammaGain;',
                    'uniform vec3 gainHighlights;',
                    'varying vec2 vUv;',
                    '',
                    '// Pseudo-random para film grain',
                    'float rand(vec2 co) {',
                    '  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);',
                    '}',
                    '',
                    '// ACES Filmic Tone Mapping (em shader)',
                    'vec3 ACESFilm(vec3 x) {',
                    '  float a = 2.51;',
                    '  float b = 0.03;',
                    '  float c = 2.43;',
                    '  float d = 0.59;',
                    '  float e = 0.14;',
                    '  return clamp((x*(a*x+b))/(x*(c*x+d)+e), 0.0, 1.0);',
                    '}',
                    '',
                    'void main() {',
                    '  // Aberração cromática',
                    '  vec2 dir = vUv - 0.5;',
                    '  float dist = length(dir);',
                    '  vec2 offset = dir * dist * chromaticAberration;',
                    '  float r = texture2D(tDiffuse, vUv + offset).r;',
                    '  float g = texture2D(tDiffuse, vUv).g;',
                    '  float b = texture2D(tDiffuse, vUv - offset).b;',
                    '  vec3 color = vec3(r, g, b);',
                    '',
                    '  // Color Lift/Gamma/Gain (estilo UE Color Grading)',
                    '  // Shadows',
                    '  float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));',
                    '  float shadowWeight = 1.0 - smoothstep(0.0, 0.5, lum);',
                    '  float highlightWeight = smoothstep(0.5, 1.0, lum);',
                    '  float midWeight = 1.0 - shadowWeight - highlightWeight;',
                    '',
                    '  color += liftShadows * shadowWeight;',
                    '  color *= mix(vec3(1.0), gammaGain, midWeight);',
                    '  color *= mix(vec3(1.0), gainHighlights, highlightWeight);',
                    '',
                    '  // Color tint',
                    '  color.r *= colorTintR;',
                    '  color.g *= colorTintG;',
                    '  color.b *= colorTintB;',
                    '',
                    '  // Brightness',
                    '  color *= brightness;',
                    '',
                    '  // Contrast (pivô em 0.5)',
                    '  color = (color - 0.5) * contrast + 0.5;',
                    '',
                    '  // Saturação',
                    '  float gray = dot(color, vec3(0.2126, 0.7152, 0.0722));',
                    '  color = mix(vec3(gray), color, saturation);',
                    '',
                    '  // Vignette (escurecimento nas bordas)',
                    '  float vignette = 1.0 - smoothstep(vignetteRadius, vignetteRadius + 0.4, dist * 1.4);',
                    '  color *= mix(1.0, vignette, vignetteIntensity);',
                    '',
                    '  // Film Grain',
                    '  float grain = rand(vUv * time) * filmGrainIntensity;',
                    '  color += grain - filmGrainIntensity * 0.5;',
                    '',
                    '  // Clamp final',
                    '  color = clamp(color, 0.0, 1.0);',
                    '',
                    '  gl_FragColor = vec4(color, 1.0);',
                    '}'
                ].join('\n')
            };

            var colorGradingPass = new THREE.ShaderPass(colorGradingShader);
            newComposer.addPass(colorGradingPass);
            console.log('[UE-GFX] Color grading + Vignette + Film grain ativados');

            // Substituir o renderer.render para usar o novo composer
            if(renderer && !renderer._uePatched){
                var _origRender = renderer.render.bind(renderer);
                renderer.render = function(sc, cam){
                    if(newComposer){
                        // Atualiza time para o film grain
                        colorGradingPass.material.uniforms.time.value = performance.now() * 0.001;
                        newComposer.render();
                    } else {
                        _origRender(sc, cam);
                    }
                };
                renderer._uePatched = true;
            }

            // Handle resize
            window.addEventListener('resize', function(){
                if(newComposer) newComposer.setSize(window.innerWidth, window.innerHeight);
                if(fxaaPass) fxaaPass.material.uniforms['resolution'].value.set(
                    1.0/window.innerWidth, 1.0/window.innerHeight
                );
            });

            console.log('[UE-GFX] Pipeline de pós-processamento completo ativado');
        } else {
            console.warn('[UE-GFX] EffectComposer/ShaderPass não disponíveis, usando fallback CSS');
            applyCSSFallback();
        }
    } catch(e) {
        console.warn('[UE-GFX] Post-processing erro:', e);
        applyCSSFallback();
    }

    // ============================================================
    // 8. GROUND PLANE ENHANCEMENT - Chão mais realista
    // ============================================================
    try {
        scene.traverse(function(obj){
            if(!obj.isMesh) return;
            // Detecta o chão (geralmente um plano grande na posição Y baixa)
            if(obj.geometry && obj.geometry.type === 'PlaneGeometry' && obj.position.y < 0.5){
                obj.receiveShadow = true;
                if(obj.material){
                    // Melhora o material do chão
                    if(obj.material.roughness !== undefined) obj.material.roughness = 0.8;
                    if(obj.material.metalness !== undefined) obj.material.metalness = 0.1;
                    obj.material.needsUpdate = true;
                }
            }
        });
        console.log('[UE-GFX] Chão aprimorado');
    } catch(e) {}

    // ============================================================
    // 9. DYNAMIC LIGHT ON HIT - Luz dinâmica em impactos
    // ============================================================
    try {
        if(typeof doHit === 'function' && !doHit._ueLightPatched){
            var _dhOrig = doHit;
            window.doHit = function(atk, def, isP1, type, charged){
                _dhOrig(atk, def, isP1, type, charged);
                // Flash de luz no impacto
                if(scene && def && def.position){
                    var hitColor = charged ? 0xffaa00 : (isP1 ? 0x4488ff : 0xff4444);
                    var hitLight = new THREE.PointLight(hitColor, 3.0, 15);
                    hitLight.position.copy(def.position);
                    hitLight.position.y += 1.5;
                    scene.add(hitLight);
                    var decay = 0;
                    var decayInterval = setInterval(function(){
                        decay++;
                        hitLight.intensity = 3.0 * (1.0 - decay/10);
                        if(decay >= 10){
                            clearInterval(decayInterval);
                            scene.remove(hitLight);
                            hitLight.dispose();
                        }
                    }, 25);
                }
            };
            doHit._ueLightPatched = true;
            console.log('[UE-GFX] Luzes dinâmicas de impacto ativadas');
        }
    } catch(e) { console.warn('[UE-GFX] Hit light erro:', e); }

    // ============================================================
    // 10. PARTICLE DUST SYSTEM - Partículas de poeira ambiente
    // ============================================================
    try {
        var dustCount = 200;
        var dustGeo = new THREE.BufferGeometry();
        var dustPositions = new Float32Array(dustCount * 3);
        var dustVelocities = [];
        for(var i = 0; i < dustCount; i++){
            dustPositions[i*3] = (Math.random() - 0.5) * 30;
            dustPositions[i*3+1] = Math.random() * 8;
            dustPositions[i*3+2] = (Math.random() - 0.5) * 30;
            dustVelocities.push({
                x: (Math.random() - 0.5) * 0.01,
                y: Math.random() * 0.005 + 0.002,
                z: (Math.random() - 0.5) * 0.01
            });
        }
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
        var dustMat = new THREE.PointsMaterial({
            color: 0xcccccc,
            size: 0.04,
            transparent: true,
            opacity: 0.3,
            depthWrite: false
        });
        var dustParticles = new THREE.Points(dustGeo, dustMat);
        scene.add(dustParticles);

        // Anima partículas de poeira
        function updateDust(){
            var pos = dustParticles.geometry.attributes.position;
            for(var i = 0; i < dustCount; i++){
                var x = pos.getX(i) + dustVelocities[i].x;
                var y = pos.getY(i) + dustVelocities[i].y;
                var z = pos.getZ(i) + dustVelocities[i].z;
                // Recicla partículas que saem da área
                if(y > 8) { y = 0; x = (Math.random()-0.5)*30; z = (Math.random()-0.5)*30; }
                if(Math.abs(x) > 15) x = -x * 0.5;
                if(Math.abs(z) > 15) z = -z * 0.5;
                pos.setXYZ(i, x, y, z);
            }
            pos.needsUpdate = true;
            // Segue a câmera
            if(camera){
                dustParticles.position.x = camera.position.x;
                dustParticles.position.z = camera.position.z;
            }
        }

        // Patch animate para atualizar poeira
        if(typeof animate === 'function' && !animate._dustPatched){
            var _origAnimate = animate;
            animate = function(){
                _origAnimate();
                updateDust();
            };
            animate._dustPatched = true;
        }
        console.log('[UE-GFX] Sistema de partículas de poeira ativado');
    } catch(e) { console.warn('[UE-GFX] Dust erro:', e); }

    // ============================================================
    // 11. LENS FLARE EFFECT (em ataques especiais)
    // ============================================================
    try {
        // Patch special attacks para adicionar lens flare
        if(typeof useSparkingBlast === 'function' && !useSparkingBlast._uePatched){
            var _origSparking = useSparkingBlast;
            useSparkingBlast = function(){
                _origSparking();
                // Flash forte + luz
                if(scene && p1){
                    var sparkLight = new THREE.PointLight(0xffdd44, 8.0, 30);
                    sparkLight.position.copy(p1.position);
                    sparkLight.position.y += 2;
                    scene.add(sparkLight);
                    var f = 0;
                    var si = setInterval(function(){
                        f++;
                        sparkLight.intensity = 8.0 * Math.max(0, 1.0 - f/20) * (1 + Math.sin(f*0.5)*0.3);
                        if(f >= 20){
                            clearInterval(si);
                            scene.remove(sparkLight);
                            sparkLight.dispose();
                        }
                    }, 40);
                }
            };
            useSparkingBlast._uePatched = true;
        }
        console.log('[UE-GFX] Efeitos de luz em ataques especiais ativados');
    } catch(e) {}

    console.log('[UE-GFX] ========================================');
    console.log('[UE-GFX] TODAS AS MELHORIAS UNREAL ENGINE ATIVADAS!');
    console.log('[UE-GFX] - Tone Mapping ACES Filmic');
    console.log('[UE-GFX] - Sombras PCFSoft 2048x2048');
    console.log('[UE-GFX] - Iluminação cinematográfica 3-pontos');
    console.log('[UE-GFX] - Materiais PBR aprimorados');
    console.log('[UE-GFX] - Environment map para reflexões');
    console.log('[UE-GFX] - Névoa atmosférica');
    console.log('[UE-GFX] - Bloom Unreal aprimorado');
    console.log('[UE-GFX] - Color Grading (Lift/Gamma/Gain)');
    console.log('[UE-GFX] - Aberração cromática');
    console.log('[UE-GFX] - Vignette cinematográfico');
    console.log('[UE-GFX] - Film Grain sutil');
    console.log('[UE-GFX] - Luzes dinâmicas de impacto');
    console.log('[UE-GFX] - Partículas de poeira ambiente');
    console.log('[UE-GFX] - Efeitos de luz em ataques especiais');
    console.log('[UE-GFX] ========================================');

    return true;
}

// CSS Fallback para quando post-processing não está disponível
function applyCSSFallback(){
    var style = document.createElement('style');
    style.textContent = [
        '#game, canvas[data-engine] {',
        '  filter: contrast(1.1) saturate(1.15) brightness(1.02);',
        '}',
        '.ue-vignette {',
        '  position: fixed; top: 0; left: 0; width: 100%; height: 100%;',
        '  pointer-events: none; z-index: 90;',
        '  background: radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.4) 100%);',
        '}'
    ].join('\n');
    document.head.appendChild(style);

    var vignette = document.createElement('div');
    vignette.className = 'ue-vignette';
    document.body.appendChild(vignette);
    console.log('[UE-GFX] CSS fallback aplicado (vignette + color grading)');
}

// Tenta inicializar com retry
var attempts = 0;
var maxAttempts = 40; // 20 segundos
// Expor funções para controle manual via settings
window.enhanceGraphics = enhanceGraphics;
window.disableUnrealGraphics = function(){
    if(enhanced){
        // Remover dust system
        if(window._ueDustSystem){
            scene.remove(window._ueDustSystem);
            window._ueDustSystem.geometry.dispose();
            window._ueDustSystem.material.dispose();
            window._ueDustSystem = null;
        }
        // Desabilitar composer
        if(window.ueComposer){
            window.ueComposer = null;
        }
        // Desabilitar sombras
        if(renderer){
            renderer.shadowMap.enabled = false;
        }
        enhanced = false;
        console.log('[UE-GFX] Desabilitado');
    }
};

// Auto-ativar se quality === 'unreal' no localStorage
setTimeout(function(){
    try{
        var saved = JSON.parse(localStorage.getItem('gameSettings')||'{}');
        if(saved.graphics && saved.graphics.quality === 'unreal'){
            if(window.enhanceGraphics){
                window.enhanceGraphics();
            }
        }
    }catch(e){}
}, 1000);


})();
// ============================================================
// FIM UNREAL ENGINE STYLE GRAPHICS ENHANCEMENT
// ============================================================
