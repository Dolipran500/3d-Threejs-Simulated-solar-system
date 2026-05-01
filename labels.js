// SimplePlanetSelector.js
import * as THREE from 'three';

// Local planet stats
const PLANET_STATS = {
    Sun: { englishName: "Sun", meanRadius: 696340, mass: { massValue: 1.989, massExponent: 30 }, gravity: 274, avgTemp: 5778, moons: [] },
    Mercury: { englishName: "Mercury", meanRadius: 2439.7, mass: { massValue: 3.301, massExponent: 23 }, gravity: 3.7, avgTemp: 440, moons: [], semimajorAxis: 57909227, eccentricity: 0.2056, sideralOrbit: 88 },
    Venus: { englishName: "Venus", meanRadius: 6051.8, mass: { massValue: 4.867, massExponent: 24 }, gravity: 8.87, avgTemp: 737, moons: [], semimajorAxis: 108209475, eccentricity: 0.0067, sideralOrbit: 225 },
    Earth: { englishName: "Earth", meanRadius: 6371, mass: { massValue: 5.972, massExponent: 24 }, gravity: 9.807, avgTemp: 288, moons: [{}], semimajorAxis: 149598262, eccentricity: 0.0167, sideralOrbit: 365 },
    Mars: { englishName: "Mars", meanRadius: 3389.5, mass: { massValue: 6.417, massExponent: 23 }, gravity: 3.721, avgTemp: 210, moons: [{}, {}], semimajorAxis: 227943824, eccentricity: 0.0934, sideralOrbit: 687 },
    Jupiter: { englishName: "Jupiter", meanRadius: 69911, mass: { massValue: 1.898, massExponent: 27 }, gravity: 24.79, avgTemp: 165, moons: new Array(79), semimajorAxis: 778340821, eccentricity: 0.0489, sideralOrbit: 4333 },
    Saturn: { englishName: "Saturn", meanRadius: 58232, mass: { massValue: 5.683, massExponent: 26 }, gravity: 10.44, avgTemp: 134, moons: new Array(83), semimajorAxis: 1426666422, eccentricity: 0.0565, sideralOrbit: 10759 },
    Uranus: { englishName: "Uranus", meanRadius: 25362, mass: { massValue: 8.681, massExponent: 25 }, gravity: 8.69, avgTemp: 76, moons: new Array(27), semimajorAxis: 2870658186, eccentricity: 0.0457, sideralOrbit: 30687 },
    Neptune: { englishName: "Neptune", meanRadius: 24622, mass: { massValue: 1.024, massExponent: 26 }, gravity: 11.15, avgTemp: 72, moons: new Array(14), semimajorAxis: 4498396441, eccentricity: 0.0113, sideralOrbit: 60190 }
};

export class PlanetSelector {
    constructor(camera, controls, scene) {
        this.camera = camera;
        this.controls = controls;
        this.scene = scene;
        this.planets = new Map();
        this.currentTarget = null;
        this.planetData = PLANET_STATS;
        this.currentPlanetData = null;
        this.createUI();
    }

    createUI() {
        try {
            this.container = document.createElement('div');
            this.container.style.cssText = `
                position: absolute;
                top: 20px;
                left: 20px;
                z-index: 1000;
                background: rgba(0,0,0,0.8);
                padding: 10px;
                border-radius: 8px;
                color: white;
                font-family: Arial;
            `;

            this.select = document.createElement('select');
            this.select.innerHTML = `<option value="">Select Planet...</option><option value="Sun">☀️ Sun</option>`;
            this.select.style.cssText = `
                padding: 8px;
                background: #333;
                color: white;
                border: 1px solid #666;
                border-radius: 4px;
            `;
            this.select.onchange = (e) => this.handleSelect(e.target.value);
            this.container.appendChild(this.select);

            this.statsPanel = document.createElement('div');
            this.statsPanel.style.cssText = `
                margin-top: 10px;
                background: rgba(50,50,50,0.7);
                padding: 8px;
                border-radius: 4px;
                font-size: 14px;
                max-width: 250px;
                white-space: pre-wrap;
            `;
            this.statsPanel.innerHTML = `Select a planet to see stats...`;
            this.container.appendChild(this.statsPanel);

            document.body.appendChild(this.container);
        } catch (e) {
            console.error("Error creating UI:", e);
        }
    }

    addPlanet(planetMesh, name) {
        try {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            this.select.appendChild(option);
            this.planets.set(name, planetMesh);
        } catch (e) {
            console.error("Error adding planet:", e);
        }
    }

    handleSelect(selection) {
        try {
            if (!selection) return;
            if (selection === "Sun") { this.focusOnSun(); return; }
            if (!this.planets.has(selection)) return;

            this.currentTarget = this.planets.get(selection);
            const planetPos = this.currentTarget.position.clone();
            const distance = this.getSafeDistance(selection);
            const cameraPos = planetPos.clone().add(new THREE.Vector3(0, distance * 0.3, distance));
            this.camera.position.copy(cameraPos);
            this.controls.target.copy(planetPos);
            this.controls.update();

            const data = this.planetData[selection];
            this.currentPlanetData = data;
            this.statsPanel.innerHTML = this.formatStats(data);
        } catch (e) {
            console.error("Error handling select:", e);
        }
    }

    focusOnSun() {
        try {
            this.currentTarget = null;
            this.camera.position.set(0, 10000, 30000);
            this.controls.target.set(0, 0, 0);
            this.controls.update();

            const data = this.planetData['Sun'];
            this.currentPlanetData = data;
            this.statsPanel.innerHTML = this.formatStats(data);
        } catch (e) {
            console.error("Error focusing on Sun:", e);
        }
    }

    getSafeDistance(planetName) {
        const distances = { 'Mercury': 800, 'Earth': 1200, 'Saturn': 3000 };
        return distances[planetName] || 1000;
    }

    update() {
        try {
            if (this.currentTarget) {
                const planetPos = this.currentTarget.position.clone();
                this.controls.target.copy(planetPos);
                this.controls.update();
            }
            if (this.currentPlanetData) {
                this.statsPanel.innerHTML = this.formatStats(this.currentPlanetData);
            }
        } catch (e) {
            console.error("Update error:", e);
        }
    }

    formatStats(data) {
        try {
            if (!data) return "No data available.";
            const radius = data.meanRadius ?? "N/A";
            const mass = data.mass ? `${data.mass.massValue} × 10^${data.mass.massExponent} kg` : "N/A";
            const gravity = data.gravity ?? "N/A";
            const avgTemp = data.avgTemp ?? "N/A";
            const moons = data.moons ? data.moons.length : 0;

            let orbitCoords = '';
            if (data.semimajorAxis && data.eccentricity && data.sideralOrbit) {
                const a = data.semimajorAxis;
                const e = data.eccentricity;
                const orbitDays = data.sideralOrbit;
                const now = new Date();
                const startOfYear = new Date(now.getFullYear(), 0, 0);
                const dayOfYear = (now - startOfYear) / 1000 / 60 / 60 / 24;
                const theta = 2 * Math.PI * (dayOfYear % orbitDays) / orbitDays;

                const x = Math.round((a * (Math.cos(theta) - e)) / 1000);
                const y = Math.round((a * Math.sin(theta) * Math.sqrt(1 - e * e)) / 1000);
                const z = 0;
                orbitCoords = `Orbit Coordinates (approx, live):\nX: ${x} Mm\nY: ${y} Mm\nZ: ${z} Mm`;
            }

            return `
Name: ${data.englishName ?? "N/A"}
Radius: ${radius} km
Mass: ${mass}
Gravity: ${gravity} m/s²
Average Temp: ${avgTemp} K
Moons: ${moons}

${orbitCoords}
            `;
        } catch (e) {
            console.error("Format stats error:", e);
            return "Error computing stats.";
        }
    }

    dispose() {
        try {
            if (this.container.parentElement) this.container.remove();
        } catch (e) {
            console.error("Dispose error:", e);
        }
    }
}
