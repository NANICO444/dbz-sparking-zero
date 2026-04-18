/**
 * ultraGraphics.js - Plugin de Graficos Ultra (estilo Unreal Engine)
 *
 * Carrega DEPOIS de game.js e enhancedRendering.js
 * Usa globais: THREE, scene, camera, renderer, qualityLevel
 * Compativel com Three.js r128 (sem ES6 modules)
 * Fallback graceful se postprocessing.js nao estiver carregado
 */

(function() {
    'use strict';

    // =========================================================================
    // VERIFICACAO DE DEPENDENCIAS
    // =========================================================================

    if (typeof THREE === 'undefined') {
        console.error('[UltraGraphics] THREE.js nao encontrado. Abortando.');
        return;
    }

    // =========================================================================
    // ESTADO INTERNO DO PLUGIN
    // =========================================================================

    var _ultraState = {
        enabled: false,
        composer: null,
        passes: {},
        dustParticles: null,
        godRaysMesh: null,
        envCubeMap: null,
        clock: new THREE.Clock(),
        aberrationIntensity: 0.0,
        aberrationTarget: 0.0,
        dofFocusDistance: 5.0,
        dofStrength: 0.0,
        dofTargetStrength: 0.002,
        originalShadowMapSize: null,
        animationMixins: [],
        _prevRender: null
    };

    // =========================================================================
    // SHADERS GLSL
    // =========================================================================

    // --- COLOR GRADING cinematico (Lift/Gamma/Gain) ---
    var ColorGradingShader = {
        uniforms: {
            tDiffuse: { value: null },
            lift: { value: new THREE.Vector3(-0.02, -0.01, 0.03) },
            gamma: { value: new THREE.Vector3(1.0, 0.98, 0.95) },
            gain: { value: new THREE.Vector3(1.05, 1.0, 0.95) },
            saturation: { value: 1.15 },
            contrast: { value: 1.08 }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform vec3 lift;',
            'uniform vec3 gamma;',
            'uniform vec3 gain;',
            'uniform float saturation;',
            'uniform float contrast;',
            'varying vec2 vUv;',
            '',
            'vec3 liftGammaGain(vec3 color, vec3 l, vec3 g, vec3 ga) {',
            '    // Lift: afeta sombras',
            '    vec3 liftedColor = color + l * (1.0 - color);',
            '    // Gain: afeta highlights',
            '    vec3 gainedColor = liftedColor * ga;',
            '    // Gamma: afeta midtones',
            '    vec3 gammaColor = pow(max(gainedColor, vec3(0.0)), 1.0 / g);',
            '    return gammaColor;',
            '}',
            '',
            'void main() {',
            '    vec4 texel = texture2D(tDiffuse, vUv);',
            '    vec3 color = texel.rgb;',
            '',
            '    // Aplicar lift/gamma/gain',
            '    color = liftGammaGain(color, lift, gamma, gain);',
            '',
            '    // Contraste',
            '    color = (color - 0.5) * contrast + 0.5;',
            '',
            '    // Saturacao',
            '    float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));',
            '    color = mix(vec3(luma), color, saturation);',
            '',
            '    gl_FragColor = vec4(clamp(color, 0.0, 1.0), texel.a);',
            '}'
        ].join('\n')
    };

    // --- VIGNETTE forte ---
    var VignetteShader = {
        uniforms: {
            tDiffuse: { value: null },
            intensity: { value: 0.85 },
            smoothness: { value: 0.4 }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform float intensity;',
            'uniform float smoothness;',
            'varying vec2 vUv;',
            '',
            'void main() {',
            '    vec4 texel = texture2D(tDiffuse, vUv);',
            '    vec2 uv = vUv;',
            '    float dist = length(uv - 0.5);',
            '    float vignette = smoothstep(0.8, 0.3, dist);',
            '    vignette = mix(1.0, vignette, intensity);',
            '    texel.rgb *= vignette;',
            '    gl_FragColor = texel;',
            '}'
        ].join('\n')
    };

    // --- FILM GRAIN sutil ---
    var FilmGrainShader = {
        uniforms: {
            tDiffuse: { value: null },
            time: { value: 0.0 },
            intensity: { value: 0.03 }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform float time;',
            'uniform float intensity;',
            'varying vec2 vUv;',
            '',
            'float random(vec2 co) {',
            '    return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);',
            '}',
            '',
            'void main() {',
            '    vec4 texel = texture2D(tDiffuse, vUv);',
            '    float grain = (random(vUv * time) - 0.5) * intensity;',
            '    texel.rgb += vec3(grain);',
            '    gl_FragColor = texel;',
            '}'
        ].join('\n')
    };

    // --- CHROMATIC ABERRATION dinamica ---
    var ChromaticAberrationShader = {
        uniforms: {
            tDiffuse: { value: null },
            aberration: { value: 0.0 },
            direction: { value: new THREE.Vector2(1.0, 0.0) }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform float aberration;',
            'uniform vec2 direction;',
            'varying vec2 vUv;',
            '',
            'void main() {',
            '    vec2 offset = direction * aberration;',
            '    float r = texture2D(tDiffuse, vUv + offset).r;',
            '    float g = texture2D(tDiffuse, vUv).g;',
            '    float b = texture2D(tDiffuse, vUv - offset).b;',
            '    float a = texture2D(tDiffuse, vUv).a;',
            '    gl_FragColor = vec4(r, g, b, a);',
            '}'
        ].join('\n')
    };

    // --- AMBIENT OCCLUSION simulado (screen-space approx) ---
    var SSAOApproxShader = {
        uniforms: {
            tDiffuse: { value: null },
            resolution: { value: new THREE.Vector2(1, 1) },
            intensity: { value: 0.5 }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform vec2 resolution;',
            'uniform float intensity;',
            'varying vec2 vUv;',
            '',
            'void main() {',
            '    vec4 texel = texture2D(tDiffuse, vUv);',
            '    vec2 texelSize = 1.0 / resolution;',
            '',
            '    // Amostra vizinhos para estimar oclusao',
            '    float center = dot(texel.rgb, vec3(0.299, 0.587, 0.114));',
            '    float sum = 0.0;',
            '    float count = 0.0;',
            '',
            '    for (int x = -2; x <= 2; x++) {',
            '        for (int y = -2; y <= 2; y++) {',
            '            if (x == 0 && y == 0) continue;',
            '            vec2 sampleUV = vUv + vec2(float(x), float(y)) * texelSize * 2.0;',
            '            vec3 sampleColor = texture2D(tDiffuse, sampleUV).rgb;',
            '            float sampleLuma = dot(sampleColor, vec3(0.299, 0.587, 0.114));',
            '            sum += sampleLuma;',
            '            count += 1.0;',
            '        }',
            '    }',
            '',
            '    float avgLuma = sum / count;',
            '    float ao = 1.0 - clamp((avgLuma - center) * intensity, 0.0, 0.3);',
            '',
            '    // Escurecer cantos (vignette-based AO)',
            '    vec2 cornerDist = abs(vUv - 0.5) * 2.0;',
            '    float cornerAO = 1.0 - (cornerDist.x * cornerDist.y) * intensity * 0.3;',
            '',
            '    texel.rgb *= ao * cornerAO;',
            '    gl_FragColor = texel;',
            '}'
        ].join('\n')
    };

    // --- DEPTH OF FIELD leve ---
    var DepthOfFieldShader = {
        uniforms: {
            tDiffuse: { value: null },
            resolution: { value: new THREE.Vector2(1, 1) },
            focusCenter: { value: 0.5 },
            blurStrength: { value: 0.002 },
            focusRange: { value: 0.3 }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform vec2 resolution;',
            'uniform float focusCenter;',
            'uniform float blurStrength;',
            'uniform float focusRange;',
            'varying vec2 vUv;',
            '',
            'void main() {',
            '    // Distancia do ponto focal (centro vertical da tela = personagens)',
            '    float dist = abs(vUv.y - focusCenter);',
            '    float blur = smoothstep(focusRange, focusRange + 0.3, dist) * blurStrength;',
            '',
            '    vec4 color = vec4(0.0);',
            '    float total = 0.0;',
            '',
            '    // Blur gaussiano simples',
            '    for (int i = -3; i <= 3; i++) {',
            '        for (int j = -3; j <= 3; j++) {',
            '            vec2 offset = vec2(float(i), float(j)) * blur;',
            '            float weight = 1.0 - length(vec2(float(i), float(j))) / 4.24;',
            '            weight = max(weight, 0.0);',
            '            color += texture2D(tDiffuse, vUv + offset) * weight;',
            '            total += weight;',
            '        }',
            '    }',
            '',
            '    gl_FragColor = color / total;',
            '}'
        ].join('\n')
    };

    // --- GOD RAYS / LIGHT SHAFTS ---
    var GodRaysShader = {
        uniforms: {
            tDiffuse: { value: null },
            lightPosition: { value: new THREE.Vector2(0.5, 0.0) },
            exposure: { value: 0.3 },
            decay: { value: 0.96 },
            density: { value: 0.8 },
            weight: { value: 0.4 },
            samples: { value: 60 },
            enabled: { value: 1.0 }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform vec2 lightPosition;',
            'uniform float exposure;',
            'uniform float decay;',
            'uniform float density;',
            'uniform float weight;',
            'uniform int samples;',
            'uniform float enabled;',
            'varying vec2 vUv;',
            '',
            'void main() {',
            '    vec4 texel = texture2D(tDiffuse, vUv);',
            '',
            '    if (enabled < 0.5) {',
            '        gl_FragColor = texel;',
            '        return;',
            '    }',
            '',
            '    vec2 deltaTextCoord = vUv - lightPosition;',
            '    deltaTextCoord *= 1.0 / float(60) * density;',
            '    vec2 coord = vUv;',
            '    float illuminationDecay = 1.0;',
            '    vec3 godRayColor = vec3(0.0);',
            '',
            '    for (int i = 0; i < 60; i++) {',
            '        coord -= deltaTextCoord;',
            '        vec3 sampleColor = texture2D(tDiffuse, clamp(coord, 0.0, 1.0)).rgb;',
            '        // Apenas pixels brilhantes contribuem',
            '        float brightness = dot(sampleColor, vec3(0.2126, 0.7152, 0.0722));',
            '        sampleColor *= smoothstep(0.5, 1.0, brightness);',
            '        sampleColor *= illuminationDecay * weight;',
            '        godRayColor += sampleColor;',
            '        illuminationDecay *= decay;',
            '    }',
            '',
            '    godRayColor *= exposure;',
            '    gl_FragColor = vec4(texel.rgb + godRayColor, texel.a);',
            '}'
        ].join('\n')
    };

    // --- VOLUMETRIC FOG ---
    var VolumetricFogShader = {
        uniforms: {
            tDiffuse: { value: null },
            fogColor: { value: new THREE.Vector3(0.6, 0.65, 0.8) },
            fogDensity: { value: 0.15 },
            fogHeight: { value: 0.7 },
            time: { value: 0.0 }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform vec3 fogColor;',
            'uniform float fogDensity;',
            'uniform float fogHeight;',
            'uniform float time;',
            'varying vec2 vUv;',
            '',
            'float hash(vec2 p) {',
            '    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);',
            '}',
            '',
            'float noise(vec2 p) {',
            '    vec2 i = floor(p);',
            '    vec2 f = fract(p);',
            '    f = f * f * (3.0 - 2.0 * f);',
            '    float a = hash(i);',
            '    float b = hash(i + vec2(1.0, 0.0));',
            '    float c = hash(i + vec2(0.0, 1.0));',
            '    float d = hash(i + vec2(1.0, 1.0));',
            '    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
            '}',
            '',
            'void main() {',
            '    vec4 texel = texture2D(tDiffuse, vUv);',
            '',
            '    // Fog mais denso embaixo (vUv.y alto = parte de baixo da tela em coord invertida)',
            '    float heightFactor = smoothstep(fogHeight, 1.0, vUv.y);',
            '',
            '    // Noise para fog nao-uniforme',
            '    float n = noise(vUv * 8.0 + time * 0.1);',
            '    n = n * 0.5 + 0.5;',
            '',
            '    float fogAmount = heightFactor * fogDensity * n;',
            '    fogAmount = clamp(fogAmount, 0.0, 0.35);',
            '',
            '    texel.rgb = mix(texel.rgb, fogColor, fogAmount);',
            '    gl_FragColor = texel;',
            '}'
        ].join('\n')
    };

    // --- SCREEN SPACE REFLECTIONS simplificadas ---
    var SSRShader = {
        uniforms: {
            tDiffuse: { value: null },
            resolution: { value: new THREE.Vector2(1, 1) },
            reflectionStrength: { value: 0.15 },
            groundLevel: { value: 0.85 }
        },
        vertexShader: [
            'varying vec2 vUv;',
            'void main() {',
            '    vUv = uv;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform sampler2D tDiffuse;',
            'uniform vec2 resolution;',
            'uniform float reflectionStrength;',
            'uniform float groundLevel;',
            'varying vec2 vUv;',
            '',
            'void main() {',
            '    vec4 texel = texture2D(tDiffuse, vUv);',
            '',
            '    // Reflexo simples: espelhar verticalmente na area do chao',
            '    if (vUv.y > groundLevel) {',
            '        float reflectY = groundLevel - (vUv.y - groundLevel);',
            '        if (reflectY > 0.0 && reflectY < 1.0) {',
            '            vec4 reflected = texture2D(tDiffuse, vec2(vUv.x, reflectY));',
            '            // Distorcer levemente o reflexo',
            '            float distortion = sin(vUv.x * 30.0) * 0.002;',
            '            reflected = texture2D(tDiffuse, vec2(vUv.x + distortion, reflectY));',
            '            // Fade baseado na distancia do chao',
            '            float fade = 1.0 - smoothstep(groundLevel, 1.0, vUv.y);',
            '            texel.rgb = mix(texel.rgb, reflected.rgb, reflectionStrength * fade);',
            '        }',
            '    }',
            '',
            '    gl_FragColor = texel;',
            '}'
        ].join('\n')
    };

    // =========================================================================
    // EFFECT COMPOSER FALLBACK (se postprocessing.js nao estiver carregado)
    // =========================================================================

    function ensureEffectComposer() {
        // Se EffectComposer ja existe como global, usar
        if (typeof THREE.EffectComposer !== 'undefined') {
            return true;
        }

        // Fallback: criar EffectComposer minimo
        console.warn('[UltraGraphics] EffectComposer nao encontrado, criando fallback.');

        // --- RenderPass fallback ---
        THREE.RenderPass = function(scn, cam) {
            this.scene = scn;
            this.camera = cam;
            this.enabled = true;
            this.clear = true;
            this.renderToScreen = false;
            this.needsSwap = false;
        };
        THREE.RenderPass.prototype.setSize = function() {};
        THREE.RenderPass.prototype.render = function(rndr, writeBuffer, readBuffer) {
            rndr.setRenderTarget(this.renderToScreen ? null : readBuffer);
            if (this.clear) rndr.clear();
            rndr.render(this.scene, this.camera);
        };

        // --- ShaderPass fallback ---
        THREE.ShaderPass = function(shader, textureID) {
            this.textureID = textureID || 'tDiffuse';
            this.uniforms = THREE.UniformsUtils.clone(shader.uniforms);
            this.material = new THREE.ShaderMaterial({
                defines: shader.defines || {},
                uniforms: this.uniforms,
                vertexShader: shader.vertexShader,
                fragmentShader: shader.fragmentShader
            });
            this.fsQuad = new FullScreenQuad(this.material);
            this.enabled = true;
            this.renderToScreen = false;
            this.needsSwap = true;
        };
        THREE.ShaderPass.prototype.setSize = function() {};
        THREE.ShaderPass.prototype.render = function(rndr, writeBuffer, readBuffer) {
            this.uniforms[this.textureID].value = readBuffer.texture;
            if (this.renderToScreen) {
                rndr.setRenderTarget(null);
            } else {
                rndr.setRenderTarget(writeBuffer);
                rndr.clear();
            }
            this.fsQuad.render(rndr);
        };

        // --- UnrealBloomPass fallback simplificado ---
        if (typeof THREE.UnrealBloomPass === 'undefined') {
            THREE.UnrealBloomPass = function(resolution, strength, radius, threshold) {
                this.resolution = resolution || new THREE.Vector2(256, 256);
                this.strength = strength !== undefined ? strength : 1.0;
                this.radius = radius !== undefined ? radius : 0.5;
                this.threshold = threshold !== undefined ? threshold : 0.6;
                this.enabled = true;
                this.renderToScreen = false;
                this.needsSwap = true;

                // Bloom simplificado via blur multi-pass
                var bloomShader = {
                    uniforms: {
                        tDiffuse: { value: null },
                        threshold: { value: this.threshold },
                        strength: { value: this.strength },
                        resolution: { value: new THREE.Vector2(1.0 / this.resolution.x, 1.0 / this.resolution.y) }
                    },
                    vertexShader: [
                        'varying vec2 vUv;',
                        'void main() {',
                        '    vUv = uv;',
                        '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
                        '}'
                    ].join('\n'),
                    fragmentShader: [
                        'uniform sampler2D tDiffuse;',
                        'uniform float threshold;',
                        'uniform float strength;',
                        'uniform vec2 resolution;',
                        'varying vec2 vUv;',
                        '',
                        'void main() {',
                        '    vec4 texel = texture2D(tDiffuse, vUv);',
                        '    vec3 bloom = vec3(0.0);',
                        '    float total = 0.0;',
                        '',
                        '    for (int x = -4; x <= 4; x++) {',
                        '        for (int y = -4; y <= 4; y++) {',
                        '            vec2 offset = vec2(float(x), float(y)) * resolution * 2.0;',
                        '            vec3 samp = texture2D(tDiffuse, vUv + offset).rgb;',
                        '            float brightness = dot(samp, vec3(0.2126, 0.7152, 0.0722));',
                        '            if (brightness > threshold) {',
                        '                float weight = 1.0 - length(vec2(float(x), float(y))) / 5.66;',
                        '                weight = max(weight, 0.0);',
                        '                bloom += samp * weight;',
                        '                total += weight;',
                        '            }',
                        '        }',
                        '    }',
                        '',
                        '    if (total > 0.0) bloom /= total;',
                        '    gl_FragColor = vec4(texel.rgb + bloom * strength, texel.a);',
                        '}'
                    ].join('\n')
                };

                this.uniforms = THREE.UniformsUtils.clone(bloomShader.uniforms);
                this.material = new THREE.ShaderMaterial({
                    uniforms: this.uniforms,
                    vertexShader: bloomShader.vertexShader,
                    fragmentShader: bloomShader.fragmentShader
                });
                this.fsQuad = new FullScreenQuad(this.material);
            };
            THREE.UnrealBloomPass.prototype.setSize = function(w, h) {
                this.uniforms.resolution.value.set(1.0 / w, 1.0 / h);
            };
            THREE.UnrealBloomPass.prototype.render = function(rndr, writeBuffer, readBuffer) {
                this.uniforms.tDiffuse.value = readBuffer.texture;
                this.uniforms.threshold.value = this.threshold;
                this.uniforms.strength.value = this.strength;
                if (this.renderToScreen) {
                    rndr.setRenderTarget(null);
                } else {
                    rndr.setRenderTarget(writeBuffer);
                    rndr.clear();
                }
                this.fsQuad.render(rndr);
            };
        }

        // --- FullScreenQuad helper ---
        function FullScreenQuad(material) {
            var geom = new THREE.PlaneGeometry(2, 2);
            this.mesh = new THREE.Mesh(geom, material);
            this.mesh.frustumCulled = false;
            this._camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            this._scene = new THREE.Scene();
            this._scene.add(this.mesh);
        }
        FullScreenQuad.prototype.render = function(rndr) {
            rndr.render(this._scene, this._camera);
        };
        FullScreenQuad.prototype.dispose = function() {
            this.mesh.geometry.dispose();
        };

        // Tornar FullScreenQuad acessivel
        THREE.Pass = THREE.Pass || {};
        THREE.Pass.FullScreenQuad = FullScreenQuad;

        // --- EffectComposer fallback ---
        THREE.EffectComposer = function(rndr, renderTarget) {
            this.renderer = rndr;
            var size = rndr.getSize(new THREE.Vector2());
            var params = {
                minFilter: THREE.LinearFilter,
                magFilter: THREE.LinearFilter,
                format: THREE.RGBAFormat
            };
            this.renderTarget1 = renderTarget || new THREE.WebGLRenderTarget(size.x, size.y, params);
            this.renderTarget2 = this.renderTarget1.clone();
            this.writeBuffer = this.renderTarget1;
            this.readBuffer = this.renderTarget2;
            this.passes = [];
        };
        THREE.EffectComposer.prototype.addPass = function(pass) {
            this.passes.push(pass);
            var size = this.renderer.getSize(new THREE.Vector2());
            if (pass.setSize) pass.setSize(size.x, size.y);
        };
        THREE.EffectComposer.prototype.setSize = function(w, h) {
            this.renderTarget1.setSize(w, h);
            this.renderTarget2.setSize(w, h);
            for (var i = 0; i < this.passes.length; i++) {
                if (this.passes[i].setSize) this.passes[i].setSize(w, h);
            }
        };
        THREE.EffectComposer.prototype.render = function(deltaTime) {
            var maskActive = false;
            for (var i = 0; i < this.passes.length; i++) {
                var pass = this.passes[i];
                if (!pass.enabled) continue;
                pass.renderToScreen = (i === this.passes.length - 1) || this._isLastEnabled(i);
                pass.render(this.renderer, this.writeBuffer, this.readBuffer, deltaTime, maskActive);
                if (pass.needsSwap) {
                    var tmp = this.readBuffer;
                    this.readBuffer = this.writeBuffer;
                    this.writeBuffer = tmp;
                }
            }
        };
        THREE.EffectComposer.prototype._isLastEnabled = function(index) {
            for (var i = index + 1; i < this.passes.length; i++) {
                if (this.passes[i].enabled) return false;
            }
            return true;
        };

        return true;
    }

    // =========================================================================
    // PARTICULAS DE POEIRA
    // =========================================================================

    function createDustParticles() {
        if (typeof scene === 'undefined') return null;

        var particleCount = 200;
        var geometry = new THREE.BufferGeometry();
        var positions = new Float32Array(particleCount * 3);
        var velocities = [];

        for (var i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 40;
            positions[i * 3 + 1] = Math.random() * 15;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
            velocities.push({
                x: (Math.random() - 0.5) * 0.01,
                y: (Math.random() - 0.5) * 0.005,
                z: (Math.random() - 0.5) * 0.01
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        var material = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.05,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });

        var points = new THREE.Points(geometry, material);
        points.name = 'ultraDustParticles';
        points.userData.velocities = velocities;
        scene.add(points);

        return points;
    }

    function updateDustParticles(particles, dt) {
        if (!particles || !particles.geometry) return;

        var positions = particles.geometry.attributes.position.array;
        var velocities = particles.userData.velocities;

        for (var i = 0; i < velocities.length; i++) {
            positions[i * 3] += velocities[i].x;
            positions[i * 3 + 1] += velocities[i].y;
            positions[i * 3 + 2] += velocities[i].z;

            // Wrap around
            if (positions[i * 3] > 20) positions[i * 3] = -20;
            if (positions[i * 3] < -20) positions[i * 3] = 20;
            if (positions[i * 3 + 1] > 15) positions[i * 3 + 1] = 0;
            if (positions[i * 3 + 1] < 0) positions[i * 3 + 1] = 15;
            if (positions[i * 3 + 2] > 20) positions[i * 3 + 2] = -20;
            if (positions[i * 3 + 2] < -20) positions[i * 3 + 2] = 20;
        }

        particles.geometry.attributes.position.needsUpdate = true;
    }

    // =========================================================================
    // SETUP DO PIPELINE COMPLETO
    // =========================================================================

    function setupUltraPipeline() {
        if (typeof renderer === 'undefined' || typeof scene === 'undefined' || typeof camera === 'undefined') {
            console.error('[UltraGraphics] renderer, scene ou camera nao encontrados.');
            return false;
        }

        // ----- TONE MAPPING CINEMATICO -----
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.1;
        renderer.outputEncoding = THREE.sRGBEncoding;

        // ----- SOMBRAS PREMIUM -----
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Salvar tamanho original e aplicar 4096
        _ultraState.originalShadowMapSize = {};
        scene.traverse(function(obj) {
            if (obj.isLight && obj.shadow) {
                _ultraState.originalShadowMapSize[obj.uuid] = {
                    width: obj.shadow.mapSize.width,
                    height: obj.shadow.mapSize.height,
                    bias: obj.shadow.bias
                };
                obj.shadow.mapSize.width = 4096;
                obj.shadow.mapSize.height = 4096;
                obj.shadow.bias = -0.0002;
                obj.shadow.normalBias = 0.02;
                // Forcar recriacao do shadow map
                if (obj.shadow.map) {
                    obj.shadow.map.dispose();
                    obj.shadow.map = null;
                }
                obj.castShadow = true;
            }
            if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
            }
        });

        // ----- EFFECT COMPOSER -----
        ensureEffectComposer();

        var size = renderer.getSize(new THREE.Vector2());
        var composer = new THREE.EffectComposer(renderer);

        // Render pass
        var renderPass = new THREE.RenderPass(scene, camera);
        composer.addPass(renderPass);
        _ultraState.passes.renderPass = renderPass;

        // Bloom (Unreal style)
        var bloomPass = new THREE.UnrealBloomPass(
            new THREE.Vector2(size.x, size.y),
            1.2,   // strength
            0.5,   // radius
            0.6    // threshold
        );
        composer.addPass(bloomPass);
        _ultraState.passes.bloom = bloomPass;

        // SSAO Approximation
        var ssaoPass = new THREE.ShaderPass(SSAOApproxShader);
        ssaoPass.uniforms.resolution.value.set(size.x, size.y);
        ssaoPass.uniforms.intensity.value = 0.5;
        composer.addPass(ssaoPass);
        _ultraState.passes.ssao = ssaoPass;

        // SSR - Screen Space Reflections
        var ssrPass = new THREE.ShaderPass(SSRShader);
        ssrPass.uniforms.resolution.value.set(size.x, size.y);
        ssrPass.uniforms.reflectionStrength.value = 0.15;
        composer.addPass(ssrPass);
        _ultraState.passes.ssr = ssrPass;

        // God Rays
        var godRaysPass = new THREE.ShaderPass(GodRaysShader);
        godRaysPass.uniforms.enabled.value = 1.0;
        composer.addPass(godRaysPass);
        _ultraState.passes.godRays = godRaysPass;

        // Volumetric Fog
        var fogPass = new THREE.ShaderPass(VolumetricFogShader);
        composer.addPass(fogPass);
        _ultraState.passes.volumetricFog = fogPass;

        // DOF
        var dofPass = new THREE.ShaderPass(DepthOfFieldShader);
        dofPass.uniforms.resolution.value.set(size.x, size.y);
        dofPass.uniforms.blurStrength.value = 0.002;
        composer.addPass(dofPass);
        _ultraState.passes.dof = dofPass;

        // Color Grading
        var colorGradingPass = new THREE.ShaderPass(ColorGradingShader);
        composer.addPass(colorGradingPass);
        _ultraState.passes.colorGrading = colorGradingPass;

        // Chromatic Aberration
        var chromaticPass = new THREE.ShaderPass(ChromaticAberrationShader);
        chromaticPass.uniforms.aberration.value = 0.0;
        composer.addPass(chromaticPass);
        _ultraState.passes.chromatic = chromaticPass;

        // Vignette
        var vignettePass = new THREE.ShaderPass(VignetteShader);
        composer.addPass(vignettePass);
        _ultraState.passes.vignette = vignettePass;

        // Film Grain (ultimo antes de renderizar)
        var grainPass = new THREE.ShaderPass(FilmGrainShader);
        composer.addPass(grainPass);
        _ultraState.passes.grain = grainPass;

        _ultraState.composer = composer;

        // ----- PARTICULAS DE POEIRA -----
        _ultraState.dustParticles = createDustParticles();

        // ----- GOD RAYS: calcular posicao da luz direcional -----
        updateGodRaysLightPosition();

        return true;
    }

    // =========================================================================
    // ATUALIZACAO DA POSICAO DOS GOD RAYS
    // =========================================================================

    function updateGodRaysLightPosition() {
        if (!_ultraState.passes.godRays) return;
        if (typeof scene === 'undefined' || typeof camera === 'undefined') return;

        var dirLight = null;
        scene.traverse(function(obj) {
            if (obj.isDirectionalLight && !dirLight) {
                dirLight = obj;
            }
        });

        if (dirLight) {
            // Projetar posicao da luz para coordenadas de tela
            var lightPos = dirLight.position.clone();
            lightPos.project(camera);
            var screenPos = new THREE.Vector2(
                (lightPos.x + 1.0) * 0.5,
                (lightPos.y + 1.0) * 0.5
            );
            _ultraState.passes.godRays.uniforms.lightPosition.value.copy(screenPos);

            // Intensidade dos god rays baseada na intensidade da luz
            var intensity = dirLight.intensity || 1.0;
            _ultraState.passes.godRays.uniforms.exposure.value = Math.min(intensity * 0.15, 0.5);
        }
    }

    // =========================================================================
    // LOOP DE ATUALIZACAO
    // =========================================================================

    function ultraUpdate(dt) {
        if (!_ultraState.enabled) return;

        var elapsed = _ultraState.clock.getElapsedTime();

        // Atualizar film grain time
        if (_ultraState.passes.grain) {
            _ultraState.passes.grain.uniforms.time.value = elapsed;
        }

        // Atualizar volumetric fog time
        if (_ultraState.passes.volumetricFog) {
            _ultraState.passes.volumetricFog.uniforms.time.value = elapsed;
        }

        // Chromatic aberration - interpolar para o target
        _ultraState.aberrationIntensity += (_ultraState.aberrationTarget - _ultraState.aberrationIntensity) * 0.05;
        if (_ultraState.passes.chromatic) {
            _ultraState.passes.chromatic.uniforms.aberration.value = _ultraState.aberrationIntensity;
        }
        // Decair aberracao naturalmente
        _ultraState.aberrationTarget *= 0.95;
        if (_ultraState.aberrationTarget < 0.0001) {
            _ultraState.aberrationTarget = 0.0;
        }

        // DOF - interpolar forca
        if (_ultraState.passes.dof) {
            var currentDof = _ultraState.passes.dof.uniforms.blurStrength.value;
            currentDof += (_ultraState.dofTargetStrength - currentDof) * 0.05;
            _ultraState.passes.dof.uniforms.blurStrength.value = currentDof;
        }

        // Atualizar particulas de poeira
        updateDustParticles(_ultraState.dustParticles, dt);

        // Atualizar god rays com posicao da luz
        updateGodRaysLightPosition();
    }

    // =========================================================================
    // RENDER OVERRIDE
    // =========================================================================

    function hookRenderLoop() {
        if (typeof renderer === 'undefined') return;

        // Guardar referencia ao render original
        var originalRenderFn = renderer.render.bind(renderer);

        // Marcar se ja hookamos
        if (renderer.__ultraHooked) return;
        renderer.__ultraHooked = true;

        // Override do render - quando ultra esta ativo, usar composer
        var origAnimate = window.requestAnimationFrame;

        // Inserir atualizacao no game loop existente
        // Procurar por funcoes de update conhecidas
        var _origUpdate = window.gameUpdate || window.update || null;

        // Criar funcao de tick que roda a cada frame
        function ultraTick() {
            if (!_ultraState.enabled) return;
            var dt = _ultraState.clock.getDelta();
            ultraUpdate(dt);
        }

        // Hook via interval para garantir que roda independente do game loop
        _ultraState._tickInterval = setInterval(function() {
            if (_ultraState.enabled) {
                ultraTick();
            }
        }, 16); // ~60fps

        // Override renderer.render para usar composer quando ultra ativo
        var _origRender = renderer.render;
        renderer.render = function(scn, cam) {
            if (_ultraState.enabled && _ultraState.composer && scn === scene && cam === camera) {
                // Usar o composer em vez do render direto
                _ultraState.composer.render();
            } else {
                _origRender.call(renderer, scn, cam);
            }
        };

        _ultraState._prevRender = _origRender;
    }

    // =========================================================================
    // FUNCAO PRINCIPAL: ATIVAR ULTRA
    // =========================================================================

    function setQualityUltra() {
        console.log('[UltraGraphics] Ativando modo Ultra...');

        if (_ultraState.enabled) {
            console.log('[UltraGraphics] Modo Ultra ja esta ativo.');
            return;
        }

        var success = setupUltraPipeline();
        if (!success) {
            console.error('[UltraGraphics] Falha ao configurar pipeline Ultra.');
            return;
        }

        hookRenderLoop();

        _ultraState.enabled = true;
        _ultraState.clock.start();

        // Setar qualityLevel global
        if (typeof window !== 'undefined') {
            window.qualityLevel = 'ultra';
        }

        console.log('[UltraGraphics] Modo Ultra ativado com sucesso!');
        console.log('[UltraGraphics] Pipeline: Bloom -> SSAO -> SSR -> GodRays -> VolumetricFog -> DOF -> ColorGrading -> ChromaticAberration -> Vignette -> FilmGrain');
    }

    // =========================================================================
    // FUNCAO: DESATIVAR ULTRA (volta para qualidade anterior)
    // =========================================================================

    function disableUltra() {
        if (!_ultraState.enabled) return;

        console.log('[UltraGraphics] Desativando modo Ultra...');

        _ultraState.enabled = false;

        // Restaurar tone mapping
        if (typeof renderer !== 'undefined') {
            renderer.toneMapping = THREE.NoToneMapping;
            renderer.toneMappingExposure = 1.0;

            // Restaurar render original
            if (_ultraState._prevRender) {
                renderer.render = _ultraState._prevRender;
                renderer.__ultraHooked = false;
                _ultraState._prevRender = null;
            }
        }

        // Restaurar sombras
        if (_ultraState.originalShadowMapSize && typeof scene !== 'undefined') {
            scene.traverse(function(obj) {
                if (obj.isLight && obj.shadow && _ultraState.originalShadowMapSize[obj.uuid]) {
                    var orig = _ultraState.originalShadowMapSize[obj.uuid];
                    obj.shadow.mapSize.width = orig.width;
                    obj.shadow.mapSize.height = orig.height;
                    obj.shadow.bias = orig.bias;
                    if (obj.shadow.map) {
                        obj.shadow.map.dispose();
                        obj.shadow.map = null;
                    }
                }
            });
        }

        // Remover particulas
        if (_ultraState.dustParticles && typeof scene !== 'undefined') {
            scene.remove(_ultraState.dustParticles);
            _ultraState.dustParticles.geometry.dispose();
            _ultraState.dustParticles.material.dispose();
            _ultraState.dustParticles = null;
        }

        // Limpar interval
        if (_ultraState._tickInterval) {
            clearInterval(_ultraState._tickInterval);
            _ultraState._tickInterval = null;
        }

        // Disposar composer
        if (_ultraState.composer) {
            if (_ultraState.composer.renderTarget1) _ultraState.composer.renderTarget1.dispose();
            if (_ultraState.composer.renderTarget2) _ultraState.composer.renderTarget2.dispose();
            _ultraState.composer = null;
        }

        _ultraState.passes = {};

        console.log('[UltraGraphics] Modo Ultra desativado.');
    }

    // =========================================================================
    // API PUBLICA: CONTROLE DE EFEITOS INDIVIDUAIS
    // =========================================================================

    function triggerImpactAberration(intensity) {
        // Chamar durante impactos para aberracao cromatica dinamica
        _ultraState.aberrationTarget = Math.min((intensity || 0.005), 0.02);
    }

    function setDOFStrength(strength) {
        // Ajustar DOF - mais forte durante ataques especiais
        _ultraState.dofTargetStrength = Math.max(0.0, Math.min(strength, 0.01));
    }

    function setGodRaysEnabled(enabled) {
        if (_ultraState.passes.godRays) {
            _ultraState.passes.godRays.uniforms.enabled.value = enabled ? 1.0 : 0.0;
        }
    }

    function setBloomParams(threshold, strength, radius) {
        if (_ultraState.passes.bloom) {
            if (threshold !== undefined) _ultraState.passes.bloom.threshold = threshold;
            if (strength !== undefined) _ultraState.passes.bloom.strength = strength;
            if (radius !== undefined) _ultraState.passes.bloom.radius = radius;
        }
    }

    function setFogParams(color, density, height) {
        if (_ultraState.passes.volumetricFog) {
            if (color) _ultraState.passes.volumetricFog.uniforms.fogColor.value.set(color.r, color.g, color.b);
            if (density !== undefined) _ultraState.passes.volumetricFog.uniforms.fogDensity.value = density;
            if (height !== undefined) _ultraState.passes.volumetricFog.uniforms.fogHeight.value = height;
        }
    }

    function setColorGrading(lift, gamma, gain) {
        if (_ultraState.passes.colorGrading) {
            if (lift) _ultraState.passes.colorGrading.uniforms.lift.value.set(lift.x, lift.y, lift.z);
            if (gamma) _ultraState.passes.colorGrading.uniforms.gamma.value.set(gamma.x, gamma.y, gamma.z);
            if (gain) _ultraState.passes.colorGrading.uniforms.gain.value.set(gain.x, gain.y, gain.z);
        }
    }

    function setSSRParams(strength, groundLevel) {
        if (_ultraState.passes.ssr) {
            if (strength !== undefined) _ultraState.passes.ssr.uniforms.reflectionStrength.value = strength;
            if (groundLevel !== undefined) _ultraState.passes.ssr.uniforms.groundLevel.value = groundLevel;
        }
    }

    function onResize() {
        if (!_ultraState.enabled || !_ultraState.composer) return;
        if (typeof renderer === 'undefined') return;

        var size = renderer.getSize(new THREE.Vector2());
        _ultraState.composer.setSize(size.x, size.y);

        // Atualizar resolutions dos passes que precisam
        if (_ultraState.passes.ssao) {
            _ultraState.passes.ssao.uniforms.resolution.value.set(size.x, size.y);
        }
        if (_ultraState.passes.ssr) {
            _ultraState.passes.ssr.uniforms.resolution.value.set(size.x, size.y);
        }
        if (_ultraState.passes.dof) {
            _ultraState.passes.dof.uniforms.resolution.value.set(size.x, size.y);
        }
    }

    // =========================================================================
    // TRANSICAO DE QUALIDADE EM TEMPO REAL
    // =========================================================================

    function transitionToQuality(level) {
        level = (level || '').toLowerCase();

        switch (level) {
            case 'ultra':
                setQualityUltra();
                break;

            case 'high':
                disableUltra();
                if (typeof renderer !== 'undefined') {
                    renderer.shadowMap.enabled = true;
                    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
                    renderer.toneMapping = THREE.ACESFilmicToneMapping;
                    renderer.toneMappingExposure = 1.0;
                }
                if (typeof window !== 'undefined') window.qualityLevel = 'high';
                break;

            case 'medium':
                disableUltra();
                if (typeof renderer !== 'undefined') {
                    renderer.shadowMap.enabled = true;
                    renderer.shadowMap.type = THREE.PCFShadowMap;
                    renderer.toneMapping = THREE.NoToneMapping;
                }
                if (typeof window !== 'undefined') window.qualityLevel = 'medium';
                break;

            case 'low':
                disableUltra();
                if (typeof renderer !== 'undefined') {
                    renderer.shadowMap.enabled = false;
                    renderer.toneMapping = THREE.NoToneMapping;
                }
                if (typeof window !== 'undefined') window.qualityLevel = 'low';
                break;

            default:
                console.warn('[UltraGraphics] Nivel de qualidade desconhecido: ' + level);
                break;
        }

        console.log('[UltraGraphics] Qualidade alterada para: ' + level);
    }

    // =========================================================================
    // PRESETS DE MAPA (configuracoes otimizadas por cenario)
    // =========================================================================

    var mapPresets = {
        'DekuDark': {
            fogColor: { r: 0.15, g: 0.1, b: 0.25 },
            fogDensity: 0.25,
            fogHeight: 0.6,
            godRaysExposure: 0.5,
            bloomStrength: 1.5,
            bloomThreshold: 0.4,
            vignetteIntensity: 1.0,
            liftColor: { x: -0.03, y: -0.02, z: 0.05 }
        },
        'default': {
            fogColor: { r: 0.6, g: 0.65, b: 0.8 },
            fogDensity: 0.15,
            fogHeight: 0.7,
            godRaysExposure: 0.3,
            bloomStrength: 1.2,
            bloomThreshold: 0.6,
            vignetteIntensity: 0.85,
            liftColor: { x: -0.02, y: -0.01, z: 0.03 }
        }
    };

    function applyMapPreset(mapName) {
        var preset = mapPresets[mapName] || mapPresets['default'];

        setFogParams(preset.fogColor, preset.fogDensity, preset.fogHeight);
        setBloomParams(preset.bloomThreshold, preset.bloomStrength);
        setColorGrading(preset.liftColor);

        if (_ultraState.passes.godRays) {
            _ultraState.passes.godRays.uniforms.exposure.value = preset.godRaysExposure;
        }
        if (_ultraState.passes.vignette) {
            _ultraState.passes.vignette.uniforms.intensity.value = preset.vignetteIntensity;
        }

        console.log('[UltraGraphics] Preset aplicado para mapa: ' + mapName);
    }

    // =========================================================================
    // LISTENER DE RESIZE
    // =========================================================================

    window.addEventListener('resize', onResize);

    // =========================================================================
    // EXPORTAR API PUBLICA
    // =========================================================================

    window.setQualityUltra = setQualityUltra;
    window.disableUltra = disableUltra;
    window.transitionToQuality = transitionToQuality;

    // API detalhada para controle fino
    window.UltraGraphics = {
        enable: setQualityUltra,
        disable: disableUltra,
        transition: transitionToQuality,
        triggerImpactAberration: triggerImpactAberration,
        setDOFStrength: setDOFStrength,
        setGodRaysEnabled: setGodRaysEnabled,
        setBloomParams: setBloomParams,
        setFogParams: setFogParams,
        setColorGrading: setColorGrading,
        setSSRParams: setSSRParams,
        applyMapPreset: applyMapPreset,
        getState: function() { return _ultraState; },
        isEnabled: function() { return _ultraState.enabled; }
    };

    console.log('[UltraGraphics] Plugin carregado. Use setQualityUltra() ou UltraGraphics.enable() para ativar.');

})();
