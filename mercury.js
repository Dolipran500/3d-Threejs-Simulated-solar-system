import * as THREE from 'three';
export function createmercury(){
    const textloader = new THREE.TextureLoader();
    const mercbump = textloader.load('./textures/mercury_bump_map.jpg');
    const merctext = textloader.load('./textures/8k_mercury.jpg');
    const mercgeo = new THREE.SphereGeometry(20,128,128);
    const mercmat = new THREE.MeshPhongMaterial({
        map : merctext,
        roughness : 1,
        metalness : 0,
        emissive : 0.1,
        bumpMap : mercbump
    });
    const mercury = new THREE.Mesh(mercgeo,mercmat);
    return mercury;
};
