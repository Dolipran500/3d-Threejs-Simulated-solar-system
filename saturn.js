// saturn.js - GLTF Saturn loader
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function createsaturn() {
    return new Promise((resolve, reject) => {
        const loader = new GLTFLoader();
        loader.load(
            './module/realistic_saturn_8k.glb', // Your Saturn model path
            (gltf) => {
                const saturn = gltf.scene;
                
                // Scale and position
                saturn.scale.set(20, 20, 20); // Saturn is larger than Earth
                // Enable shadows
                saturn.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                    if (child.material){
                        child.material.color.setHex(0xfae5bf);
                    }
                });
                
                // Add user data for physics
                saturn.userData = {
                    name: "Saturn",
                    mass: 28600, // Earth mass = 1, Saturn = 95.2
                    radius: 9.45, // Relative to Earth radius
                    spinSpeed: 0.038, // Faster spin than Earth
                    isPlanet: true
                };
                
                resolve(saturn);
            },
            undefined,
            (error) => {
                console.error('Error loading Saturn model:', error);
                reject(error);
            }
        );
    });
}
