import * as THREE from 'three';
import { PhysicsEngine , CelestialBody } from './physics.js'; // simplified physics engine
import { EffectComposer, GLTFLoader, RenderPass } from 'three/examples/jsm/Addons.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { createEarth } from './earth.js';
import {OrbitLineManager} from './orbitline.js';
import {createmercury} from './mercury.js';
import {createsaturn} from './saturn.js';
import {createSunLensflare} from './lensflare.js';
import {createmars} from './mars.js';
import {createjupiter} from './jupiter.js';
import {createneptune} from './neptune.js';
import {createuranus} from './uranus.js';
import {createvenus} from './venus.js';
import {PlanetSelector} from './labels.js';

const TIME_SCALE = 0.00001;
// Emergency orbit reset function
function resetPlanetOrbit(planetBody, centerBody) {
    // Make sure initialOrbitRadius is set
    if (!planetBody.initialOrbitRadius) {
        const rVec = new THREE.Vector3().subVectors(planetBody.position, centerBody.position);
        planetBody.initialOrbitRadius = rVec.length();
        return;
    }
    
    const rVec = new THREE.Vector3().subVectors(planetBody.position, centerBody.position);
    const currentDistance = rVec.length();
    const initialDistance = planetBody.initialOrbitRadius;
    
    // If orbit has drifted too much, reset it (20% threshold)
    const drift = Math.abs(currentDistance - initialDistance) / initialDistance;
    if (drift > 0.2) {
        console.warn(`Resetting ${planetBody.mesh?.userData?.name || 'planet'} orbit! Drift: ${(drift * 100).toFixed(1)}%`);
        
        // Reset position to initial orbit radius
        const direction = rVec.normalize();
        planetBody.position.copy(centerBody.position).add(direction.multiplyScalar(initialDistance));
        
        // Reset velocity
        const tangent = new THREE.Vector3().crossVectors(direction, new THREE.Vector3(0, 1, 0)).normalize();
        const orbitalVelocity = Math.sqrt(engine.G * centerBody.mass / initialDistance);
        planetBody.velocity = tangent.multiplyScalar(orbitalVelocity);
        
        console.log(`Reset ${planetBody.mesh?.userData?.name || 'planet'} to distance: ${initialDistance}`);
    }
}


function setStableOrbit(body, centerBody) {
    const rVec = new THREE.Vector3().subVectors(body.position, centerBody.position);
    const r = rVec.length();
    
    if (r === 0) {
        console.error("Body is at center!");
        return;
    }

    // Use consistent up vector
    const tangent = new THREE.Vector3().crossVectors(rVec, new THREE.Vector3(0, 1, 0)).normalize();
    
    // Calculate orbital velocity
    const orbitalVelocity = Math.sqrt(engine.G * centerBody.mass / r);
    
    // Set initial conditions
    body.velocity = tangent.multiplyScalar(orbitalVelocity);
    body.primaryBody = centerBody; // Critical for stabilization
    body.initialOrbitRadius = r; // Store for stabilization
    
    console.log(`${body.mesh?.userData?.name || 'Planet'}:`);
    console.log(`  Orbit radius: ${r.toFixed(2)}`);
    console.log(`  Orbital velocity: ${orbitalVelocity.toFixed(2)}`);
    console.log(`  Stabilization: ON`);
}


const engine = new PhysicsEngine();

// scene
const scene = new THREE.Scene();
const orbitLineManager = new OrbitLineManager(scene);

// HDR environment
const hdrload = new RGBELoader();
hdrload.load('/textures/moonless_golf_4k.hdr', (hdrtexture) => {
    hdrtexture.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = hdrtexture;
});
hdrload.load('/textures/HDR_multi_nebulae.hdr', (spacemap) => {
    spacemap.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = spacemap;
});
//venus
const venus = createvenus();;
venus.position.set(8000,0,0);
const venbody = new CelestialBody(venus.userData.mass , venus.position.clone());
//uranus
const uranus = createuranus();
uranus.position.set(100000,0,0);
const urabody = new CelestialBody(uranus.userData.mass , uranus.position.clone());
//neptune
const neptune = createneptune();
neptune.position.set(204000);
const neptbody = new CelestialBody(neptune.userData.mass , neptune.position.clone());
neptbody.mesh = neptune;
//jupiter
const jupiter = createjupiter();
jupiter.position.set(34000,0,0);
const jupibody = new CelestialBody(jupiter.userData.mass , jupiter.position.clone());
jupibody.mesh = jupiter;
//mars
const mars = createmars();
mars.position.set(13680,0,0);
const marsbody = new CelestialBody(mars.userData.mass , mars.position.clone());
marsbody.mesh = mars;
//mercury
const mercury = createmercury();
mercury.position.set(4000,0,0);
mercury.userData.mass = 100;
mercury.userData.radius = 3;
mercury.userData.spinSpeed = 0.001;
const mercbody = new CelestialBody(mercury.userData.mass,mercury.position.clone());
mercbody.mesh = mercury;
// Earth
const earth = createEarth();
earth.position.set(9000, 0,0);
earth.userData.spinSpeed = 0.0008;
earth.userData.radius = 6.371;
earth.userData.mass = 350;
const earthBody = new CelestialBody(earth.userData.mass, earth.position.clone());
earthBody.mesh = earth;
// camera
const camera = new THREE.PerspectiveCamera(100, window.innerWidth / window.innerHeight, 0.1, 100000000);
camera.position.set(0, 0, 2000);
camera.lookAt(0, 0, 0);

// renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// stars
const stargeo = new THREE.BufferGeometry();
const numstars = 3000;
const posstars = new Float32Array(numstars * 3);
for (let i = 0; i < numstars * 3; i++) posstars[i] = (Math.random() - 0.5) * 5000000;
stargeo.setAttribute('position', new THREE.BufferAttribute(posstars, 3));
const starmat = new THREE.PointsMaterial({
    size: 0.7,
    color: 0xffffee,
    transparent: true,
    opacity: 1,
    sizeAttenuation: true,
    emissiveIntensity : 0
});
scene.add(new THREE.Points(stargeo, starmat));

// light & helpers
const light = new THREE.PointLight(0xFFFFE0, 1.6,0,2);
light.decay = 0;
light.intensity = 0.55;
scene.add(light);
scene.add(new THREE.AxesHelper(5));
const ambientLight = new THREE.AmbientLight(0x404040, 0.2);
scene.add(ambientLight);

// controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enableZoom = true;
controls.enablePan = true;
controls.dampingFactor = 0.05;

//labels
const PlanetSelect = new PlanetSelector(camera, controls, scene);
// postprocessing
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1, 0.1, 0.4));

const clock = new THREE.Clock();
const loader = new GLTFLoader();
// GLTF Sun
loader.load('/module/the_star_sun.glb', (gltf) => {
    const sunmodel = gltf.scene;
    sunmodel.scale.set(25, 25, 25);
    sunmodel.position.set(0, 0, 0);
    sunmodel.traverse((child) => {
        if (child.isMesh) {
            child.material.color.set(0x8B0000);
            child.material.emissiveIntensity = 1;
            child.material.needsUpdate = true;
        }
    });
    const lensflare = createSunLensflare(sunmodel, scene);
    console.log("Creating physics bodies...");
    // Create physics bodies
    const sunBody = new CelestialBody(1000000, sunmodel.position.clone());
    sunBody.staticBody = true;
    sunBody.mesh = sunmodel;
    earthBody.primaryBody = sunBody;
    mercbody.primaryBody = sunBody;
    marsbody.primaryBody = sunBody;
    jupibody.primaryBody = sunBody;
    neptbody.primaryBody = sunBody;
    urabody.primaryBody = sunBody;
    venbody.primaryBody = sunBody;
    engine.addBody(sunBody);
    engine.addBody(earthBody);
    engine.addBody(mercbody);
    engine.addBody(marsbody);
    engine.addBody(jupibody);
    engine.addBody(neptbody);
    engine.addBody(urabody);
    engine.addBody(venbody);
    createsaturn().then((saturn) => {
    if (!saturn) {
        console.error("Saturn is undefined! Check createSaturn function.");
        return;
    }
    
    console.log("Saturn loaded successfully:", saturn);
    saturn.position.set(68000, 0, 0);
    
    const saturnBody = new CelestialBody(
        saturn.userData.mass, 
        saturn.position.clone()
    );
    saturnBody.mesh = saturn;
    saturnBody.primaryBody = sunBody;
    engine.addBody(saturnBody);
    setStableOrbit(saturnBody, sunBody);
    orbitLineManager.addPlanet(saturnBody, sunBody, 0xffd700, 128);
    scene.add(saturn);
    window.saturnBody = saturnBody;
    PlanetSelect.addPlanet(mercury , "Mercury",mercbody);
    PlanetSelect.addPlanet(earth , "Earth",earthBody);
    PlanetSelect.addPlanet(venus , "Venus",venbody);
    PlanetSelect.addPlanet(jupiter , "Jupiter",jupibody);
    PlanetSelect.addPlanet(uranus , "Uranus",urabody);
    PlanetSelect.addPlanet(neptune , "Neptune",neptbody);
    PlanetSelect.addPlanet(mars, 'Mars',marsbody);
    if (saturn) PlanetSelect.addPlanet(saturn,"Saturn",saturnBody);
    console.log("Saturn fully integrated into solar system!");
}).catch((error) => {
    console.error("Failed to create Saturn:", error);
});
    console.log("Bodies in engine:", engine.bodies.length);
    console.log("Sun mass:", sunBody.mass, "Earth mass:", earthBody.mass);
    orbitLineManager.addPlanet(earthBody, sunBody, 0x2233ff, 128);
    orbitLineManager.addPlanet(mercbody, sunBody , 0x63666A, 128); 
    orbitLineManager.addPlanet(marsbody , sunBody , 0XEE4B2B , 128);
    orbitLineManager.addPlanet(jupibody , sunBody , 0xb5651d , 128);
    orbitLineManager.addPlanet(neptbody , sunBody , 0x0981D1 , 128);
    orbitLineManager.addPlanet(urabody , sunBody , 0x008080 , 128);
    orbitLineManager.addPlanet(venbody , sunBody , 0xFFA500 , 128);
    console.log("Earth position:", earthBody.position);
    console.log("Sun position:", sunBody.position);
    setStableOrbit(earthBody, sunBody);
    setStableOrbit(mercbody,sunBody);
    setStableOrbit(marsbody , sunBody);
    setStableOrbit(jupibody , sunBody);
    setStableOrbit(neptbody , sunBody);
    setStableOrbit(urabody , sunBody);
    setStableOrbit(venbody , sunBody);
    console.log("Earth velocity after orbit setup:", earthBody.velocity);
    scene.add(sunmodel);
    scene.add(earth);
    scene.add(mercury);
    scene.add(mars);
    scene.add(jupiter);
    scene.add(neptune);
    scene.add(uranus);
    scene.add(venus);
    let frameCount = 0;
    // animation loop
    function animate() {
        requestAnimationFrame(animate);
        const dt = clock.getDelta();
        engine.update(dt * TIME_SCALE);
        PlanetSelect.update();
        setTimeout(() => {
        orbitLineManager.verifyOrbit(earthBody);
        orbitLineManager.verifyOrbit(mercbody);
        orbitLineManager.verifyOrbit(marsbody);
        orbitLineManager.verifyOrbit(jupibody);
        orbitLineManager.verifyOrbit(neptbody);
        orbitLineManager.verifyOrbit(urabody);
        orbitLineManager.verifyOrbit(venbody);}, 1000);
        // rotations
        sunmodel.rotation.y += 0.002;
        earth.rotation.y += earth.userData.spinSpeed;
        earth.children[1].rotation.y += 0.00005;
        earth.children[2].rotation.y += 0.00005;
        mercury.rotation.y +=mercury.userData.spinSpeed;
        mars.rotation.y += mars.userData.spinspeed / 10;
        jupiter.rotation.y +=jupiter.userData.spinspeed / 10;
        neptune.rotation.y += neptune.userData.spinspeed / 10;
        uranus.rotation.y += uranus.userData.spinspeed / 10;
        venus.rotation.y += venus.userData.spinspeed / 10;
        stargeo.rotateY(0.000002);
        if ( frameCount% 120 === 0) { // Every 3 seconds at 60fps
        resetPlanetOrbit(mercbody, sunBody);
        resetPlanetOrbit(earthBody, sunBody);
        resetPlanetOrbit(marsbody , sunBody);
        resetPlanetOrbit(jupibody , sunBody);
        resetPlanetOrbit(neptbody, sunBody);
        resetPlanetOrbit(urabody , sunBody);
        resetPlanetOrbit(venbody , sunBody);
        if (window.saturnBody){
        resetPlanetOrbit(saturnBody , sunBody);};
    }
        frameCount++;
        sunmodel.traverse((child) => {
            if (child.isMesh) child.material.emissiveIntensity = 3 + Math.sin(Date.now() * 0.0001);
        });
        if (lensflare && lensflare.userData.update){
          lensflare.userData.update();
        }
        controls.update();
        composer.render();
    }

    animate();
}, undefined, (err) => console.error('Error loading GLTF:', err));
