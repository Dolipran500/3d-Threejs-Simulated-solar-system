import * as THREE from 'three';
import { roughness } from 'three/tsl';
import { Group } from 'three/webgpu';

export function createEarth(){
    const earthgeo = new THREE.SphereGeometry(35,124,124);
    const textloader = new THREE.TextureLoader();
    const bumpearth = textloader.load('./textures/8081_earthbump10k.jpg');
    const nighttext = textloader.load('/textures/8k_earth_nightmap.jpg');
    const spectext = textloader.load('/textures/8k_earth_specular_map.jpg');
    const trans = textloader.load('./textures/05_earthcloudmaptrans.jpg');
    const cloudtext = textloader.load('./textures/8k_earth_clouds.jpg');
    const earthtext = textloader.load('/textures/8081_earthmap10K.jpg');
    const earthmat = new THREE.MeshPhongMaterial({
        map: earthtext,
        roughness : 1,
        metalness : 0,
        bumpMap : bumpearth
    });
    const earth = new THREE.Mesh(earthgeo, earthmat);
    earth.userData.rotationSpeed = 0.0005;
    const nightmat = new THREE.MeshStandardMaterial({
        map : nighttext,
        opacity: 1.0,
        blending: THREE.AdditiveBlending,
        specularMap : spectext,
        bumpMap : bumpearth
    });
    const cloudmat = new THREE.MeshStandardMaterial({
        map : cloudtext,
        opacity: 0.3,
        transparent : true,
        alphaMap: trans ,
        blending: THREE.AdditiveBlending
    });
    const cloudmesh = new THREE.Mesh(earthgeo,cloudmat);
    const nightmesh = new THREE.Mesh(earthgeo,nightmat);
    nightmesh.scale.setScalar(1.002);
    cloudmesh.scale.setScalar(1.003);
    cloudmesh.userData.rotation = 0.0005;
    nightmesh.userData.rotation = 0.0005;
    const earthgroup = new THREE.Group();
    earthgroup.add(earth);
    earthgroup.add(nightmesh);
    earthgroup.add(cloudmesh);
    earthgroup.rotation.z = -23.4 * Math.PI / 180;
    return earthgroup;
};
