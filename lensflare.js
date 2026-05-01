// lensflare.js - Three.js built-in lensflare
import * as THREE from 'three';
import { Lensflare, LensflareElement } from 'three/examples/jsm/objects/Lensflare.js';

export function createSunLensflare(sunModel, scene) {
    // Create lensflare
    const lensflare = new Lensflare();
    
    // Load lensflare textures
    const textureLoader = new THREE.TextureLoader();
    
    // Lensflare texture URLs (you'll need to add these files to your project)
    const textures = {
        flare1: './textures/lensflare2.jpg', 
        flare2: './textures/lensflare1.jpg',
        flare3 : './textures/lensflare.jpg'
     };
    
    // Add lensflare elements (you can adjust these values)
    textureLoader.load(textures.flare1, (texture) => {
        lensflare.addElement(new LensflareElement(texture, 30, 0.6, new THREE.Color(0xffffee)));
    });  
    textureLoader.load(textures.flare2, (texture) =>{ 
        lensflare.addElement(new LensflareElement(texture, 60 , 0.6, new THREE.Color(0xffffee)));
    });
    lensflare.position.copy(sunModel.position);
    
    // Add to scene
    scene.add(lensflare);
    
    return lensflare;
}
