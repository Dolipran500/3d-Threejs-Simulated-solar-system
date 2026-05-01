import * as THREE from 'three';

export function createuranus(){
    const text = new THREE.TextureLoader();
    const uranustext = text.load('./textures/beautiful-abstract-space-nebula.jpg');
    const uranusgeo = new THREE.SphereGeometry(190 , 264,264);
    const uranusmat = new THREE.MeshPhongMaterial({ 
        map : uranustext , 
        emissive : 0,
        roughness : 1,
        opacity : 1
    });
    const uranus = new THREE.Mesh(uranusgeo , uranusmat);
    uranus.userData = { 
        mass : 5000 , 
        spinspeed : 0.009,
        radius : 3
    };
    uranus.castShadow = true;
    uranus.receiveShadow = true;
    return uranus;
};
