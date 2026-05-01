import * as THREE from 'three';
import { MeshStandardNodeMaterial, TextureLoader } from 'three/webgpu';
export function createvenus(){ 
    const vengeo = new THREE.SphereGeometry(30, 264 , 264);
    const text = new TextureLoader();
    const venusbump = text.load('./textures/venusbump.jpg');
    const ventext = text.load('./textures/8k_venus_surface.jpg');
    const venmat = new THREE.MeshPhongMaterial({ 
        map : ventext,
        roughness : 1,
        emissive : 0,
        opacity : 1,
        bumpMap : venusbump
    });
    const venus = new THREE.Mesh(vengeo , venmat);
    venus.userData = {
        mass : 300,
        spinspeed : 0.02,
        radius : 6.05
    };
    venus.receiveShadow  = true;
    venus.castShadow = true;
    return venus;
};
