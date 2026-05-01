import * as THREE from 'three';
export function createjupiter(){ 
    const textloader = new THREE.TextureLoader();
    const jupitext = textloader.load('./textures/8k_jupiter.jpg');
    const jupigeo = new THREE.SphereGeometry(100, 256 , 256);
    const jupimat = new THREE.MeshPhongMaterial({ 
        map : jupitext, 
        roughness : 1,
        metalness : 0,
        emissive: 0,
        opacity: 1
    });
    const jupiter = new THREE.Mesh(jupigeo , jupimat);
    jupiter.receiveShadow = true;
    jupiter.castShadow = true;
    jupiter.userData = { 
        mass : 40000,
        spinspeed : 0.004,
        radius : 71
    };
    return jupiter;
};
