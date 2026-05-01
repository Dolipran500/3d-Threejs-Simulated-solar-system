// proper-interstellar-blackhole.js
import * as THREE from 'three';

export function createBlackHole() {
    const group = new THREE.Group();
    
    // 1. BLACK HOLE CORE - Pure black sphere
    const coreGeometry = new THREE.SphereGeometry(1, 64, 64);
    const coreMaterial = new THREE.MeshBasicMaterial({
        color: 0x000000
    });
    const blackHoleCore = new THREE.Mesh(coreGeometry, coreMaterial);
    
    // 2. ACCRETION DISK - Interstellar style (orange/yellow hot)
    const diskGeometry = new THREE.RingGeometry(1.8, 8, 128);
    
    // Create orange/yellow accretion disk material
    const diskMaterial = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 },
            innerRadius: { value: 1.8 },
            outerRadius: { value: 8.0 }
        },
        vertexShader: `
            varying vec2 vUv;
            varying vec3 vPosition;
            void main() {
                vUv = uv;
                vPosition = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float time;
            uniform float innerRadius;
            uniform float outerRadius;
            varying vec2 vUv;
            varying vec3 vPosition;
            
            void main() {
                // Calculate distance from center
                float dist = length(vPosition);
                float normalizedDist = (dist - innerRadius) / (outerRadius - innerRadius);
                
                // Interstellar color scheme - orange/yellow/red
                vec3 innerColor = vec3(1.0, 1.0, 0.8);    // Bright yellow-white (hottest)
                vec3 middleColor = vec3(1.0, 0.6, 0.2);   // Orange
                vec3 outerColor = vec3(0.8, 0.2, 0.1);    // Deep red
                
                vec3 diskColor;
                if (normalizedDist < 0.3) {
                    diskColor = mix(innerColor, middleColor, normalizedDist / 0.3);
                } else {
                    diskColor = mix(middleColor, outerColor, (normalizedDist - 0.3) / 0.7);
                }
                
                // Add spiral arms and turbulence
                float angle = atan(vPosition.y, vPosition.x);
                float spiral = sin(angle * 3.0 + time * 2.0 - dist * 2.0) * 0.3 + 0.7;
                
                // Hot spots
                float hotspots = sin(angle * 8.0 + time * 4.0) * 0.2 + 0.8;
                
                // Final color with variations
                vec3 finalColor = diskColor * spiral * hotspots;
                
                // Fade edges
                float edgeFade = 1.0 - smoothstep(0.7, 1.0, normalizedDist);
                
                gl_FragColor = vec4(finalColor, edgeFade);
            }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
    });
    
    const accretionDisk = new THREE.Mesh(diskGeometry, diskMaterial);
    accretionDisk.rotation.x = Math.PI / 2 + 0.2; // Slight tilt for drama
    
    // 3. GRAVITATIONAL LENSING - Warped background
    const lensingGeometry = new THREE.SphereGeometry(12, 128, 128);
    const lensingMaterial = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 },
            blackHolePos: { value: new THREE.Vector3() }
        },
        vertexShader: `
            uniform float time;
            varying vec3 vWorldPosition;
            void main() {
                vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
                
                // Gravitational lensing distortion
                vec3 distortedPosition = position;
                float distFromCenter = length(position);
                if (distFromCenter > 2.0) {
                    // Warp vertices based on gravity
                    float warp = 4.0 / (distFromCenter * distFromCenter);
                    distortedPosition += normalize(position) * warp * sin(time + distFromCenter);
                }
                
                gl_Position = projectionMatrix * modelViewMatrix * vec4(distortedPosition, 1.0);
            }
        `,
        fragmentShader: `
            uniform float time;
            varying vec3 vWorldPosition;
            
            void main() {
                // Create distorted starfield
                vec2 uv = normalize(vWorldPosition.xz) * 2.0;
                uv += sin(time * 0.5) * 0.1;
                
                // Simple star pattern
                float stars = 0.0;
                for (int i = 0; i < 6; i++) {
                    vec2 starPos = vec2(
                        float(i) * 0.8 + 0.1,
                        float(i) * 0.6 + 0.2
                    );
                    float star = 1.0 - smoothstep(0.0, 0.05, length(uv - starPos));
                    stars += star * (0.3 + 0.7 * sin(time * 2.0 + float(i)));
                }
                
                vec3 color = vec3(0.05, 0.08, 0.15) + stars * 0.3;
                gl_FragColor = vec4(color, 0.4);
            }
        `,
        transparent: true,
        side: THREE.BackSide,
        wireframe: false
    });
    
    const lensingSphere = new THREE.Mesh(lensingGeometry, lensingMaterial);
    
    // 4. ENERGY CORONA - Subtle glow around black hole
    const coronaGeometry = new THREE.RingGeometry(1.5, 2.5, 64);
    const coronaMaterial = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0 }
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float time;
            varying vec2 vUv;
            
            void main() {
                float dist = length(vUv - vec2(0.5, 0.5));
                float innerEdge = 0.3;
                float outerEdge = 0.45;
                
                // Bright orange corona
                float intensity = 1.0 - smoothstep(innerEdge, outerEdge, dist);
                intensity *= 0.8 + 0.2 * sin(time * 3.0);
                
                vec3 coronaColor = vec3(1.0, 0.7, 0.3); // Golden orange
                gl_FragColor = vec4(coronaColor, intensity * 0.6);
            }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
    });
    
    const energyCorona = new THREE.Mesh(coronaGeometry, coronaMaterial);
    energyCorona.rotation.x = Math.PI / 2;
    
    // Assemble the black hole
    group.add(blackHoleCore);
    group.add(accretionDisk);
    group.add(lensingSphere);
    group.add(energyCorona);
    
    // Scale to impressive size
    group.scale.set(150, 150, 150);
    
    // Animation and data
    group.userData = {
        time: 0,
        diskMaterial: diskMaterial,
        lensingMaterial: lensingMaterial,
        coronaMaterial: coronaMaterial,
        
        update: function(deltaTime) {
            this.time += deltaTime;
            
            // Rotate accretion disk
            accretionDisk.rotation.z += 0.015;
            
            // Inner corona rotates faster
            energyCorona.rotation.z += 0.03;
            
            // Update shader uniforms
            this.diskMaterial.uniforms.time.value = this.time;
            this.lensingMaterial.uniforms.time.value = this.time;
            this.coronaMaterial.uniforms.time.value = this.time;
            
            // Subtle pulsing
            const pulse = 1.0 + 0.05 * Math.sin(this.time);
            energyCorona.scale.set(pulse, pulse, pulse);
        }
    };
    
    return group;
}
