import * as THREE from 'three';

export function createmars(){
    const textloader = new THREE.TextureLoader();
    const marsbump = textloader.load('./textures/mars_1k_normal.jpg');
    const marstext = textloader.load('./textures/5672_mars_12k_color.jpg');
    const marsmat= new THREE.MeshPhongMaterial({ 
        map : marstext,
        roughness : 1,
        metalness : 0,
        emissive : 0,
        opacity : 1,
        normalMap : marsbump
    });
    const marsgeo = new THREE.SphereGeometry(20,256,256);
    const mars = new THREE.Mesh(marsgeo, marsmat);
    mars.userData = { 
        mass : 350 , 
        spinspeed : 0.006,
        radius : 3.4
    };
    return mars;

}
