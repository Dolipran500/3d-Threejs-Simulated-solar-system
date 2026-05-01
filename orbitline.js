// OrbitLineManager.js - FIXED HORIZONTAL ORBIT LINES
import * as THREE from 'three';

export class OrbitLineManager {
    constructor(scene) {
        this.scene = scene;
        this.orbitLines = new Map();
    }

    // Add a static orbit line for a planet (FIXED VERSION)
    addPlanet(planetBody, centerBody, color = 0x4488ff, segments = 64) {
        // Calculate orbital parameters
        const rVec = new THREE.Vector3().subVectors(planetBody.position, centerBody.position);
        const radius = rVec.length();
        
        // Create a circle geometry for the orbit IN THE XZ PLANE (horizontal)
        const geometry = new THREE.BufferGeometry();
        const points = [];
        
        for (let i = 0; i <= segments; i++) {
            const theta = (i / segments) * Math.PI * 2;
            const x = Math.cos(theta) * radius;
            const z = Math.sin(theta) * radius;
            // Y is 0 to keep it horizontal in XZ plane
            points.push(new THREE.Vector3(x, 0, z));
        }
        
        geometry.setFromPoints(points);
        
        const material = new THREE.LineBasicMaterial({ 
            color: color,
            linewidth: 2,
            transparent: true,
            opacity: 0.3
        });
        
        const orbitLine = new THREE.Line(geometry, material);
        
        // Position the orbit line at the center body (sun)
        orbitLine.position.copy(centerBody.position);
        
        // REMOVED the rotation code - just keep it horizontal!
        // The orbit line is already in the XZ plane, so no rotation needed
        
        this.scene.add(orbitLine);

        this.orbitLines.set(planetBody, {
            line: orbitLine,
            geometry: geometry,
            material: material,
            centerBody: centerBody,
            radius: radius
        });

        console.log(`Added horizontal orbit line for planet, radius: ${radius.toFixed(2)}`);
        
        // Debug: Check if Earth is on the orbit line
        const earthDistance = planetBody.position.distanceTo(centerBody.position);
        console.log(`Earth distance from Sun: ${earthDistance.toFixed(2)}, Orbit radius: ${radius.toFixed(2)}`);
    }

    // Verify that a planet is on its orbit line (debug function)
    verifyOrbit(planetBody) {
        const data = this.orbitLines.get(planetBody);
        if (data) {
            const planetPos = planetBody.position;
            const centerPos = data.centerBody.position;
            const distance = planetPos.distanceTo(centerPos);
            const difference = Math.abs(distance - data.radius);
            
            console.log(`Orbit verification - Distance: ${distance.toFixed(2)}, Expected: ${data.radius.toFixed(2)}, Difference: ${difference.toFixed(2)}`);
            
            if (difference > 0.1) {
                console.warn("Planet is not on its orbit line!");
            }
        }
    }

    // Remove a planet's orbit line
    removePlanet(planetBody) {
        const data = this.orbitLines.get(planetBody);
        if (data) {
            this.scene.remove(data.line);
            data.geometry.dispose();
            data.material.dispose();
            this.orbitLines.delete(planetBody);
        }
    }

    // Set properties for a specific planet's orbit line
    setPlanetProperties(planetBody, properties) {
        const data = this.orbitLines.get(planetBody);
        if (data && properties) {
            if (properties.color) data.material.color.set(properties.color);
            if (properties.opacity !== undefined) data.material.opacity = properties.opacity;
            if (properties.visible !== undefined) data.line.visible = properties.visible;
        }
    }

    // Show/hide all orbit lines
    setAllVisible(visible) {
        this.orbitLines.forEach((data) => {
            data.line.visible = visible;
        });
    }

    // Clear all orbit lines
    clearAll() {
        this.orbitLines.forEach((data, planetBody) => {
            this.removePlanet(planetBody);
        });
    }
}

export default OrbitLineManager;
