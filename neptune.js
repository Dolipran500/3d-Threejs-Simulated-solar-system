import * as THREE from 'three';
import { MeshStandardNodeMaterial, TextureLoader } from 'three/webgpu';
export function createneptune(){ 
    const neptgeo = new THREE.SphereGeometry(200, 264 , 264);
    const text = new TextureLoader();
    const nepttext = text.load('./textures/swirling-azure-paint.jpg');
    const neptmat = new THREE.MeshPhongMaterial({ 
        map : nepttext,
        roughness : 1,
        emissive : 0,
        opacity : 1
    });
    const neptune = new THREE.Mesh(neptgeo , neptmat);
    neptune.userData = {
        mass : 5900,
        spinspeed : 0.01,
        radius : 3.45
    };
    neptune.receiveShadow  = true;
    neptune.castShadow = true;
    return neptune;
};
