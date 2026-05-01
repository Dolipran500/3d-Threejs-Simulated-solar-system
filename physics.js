// physics.js - RUNGE-KUTTA 4TH ORDER (RK4) PHYSICS
import * as THREE from 'three';

export class PhysicsEngine {
    constructor() {
        this.bodies = [];
        this.G = 1000; // Gravitational constant
        this.timeStep = 0.01;
    }

    addBody(body) {
        this.bodies.push(body);
    }

    update(dt) {
        // Use RK4 integration for maximum stability
        this.updateRK4(dt);
    }

    updateRK4(dt) {
        // Store initial state
        const initialState = this.getState();
        
        // RK4 Step 1
        const k1 = this.getDerivative(initialState, 0);
        
        // RK4 Step 2  
        const state2 = this.addStates(initialState, k1, dt * 0.5);
        const k2 = this.getDerivative(state2, dt * 0.5);
        
        // RK4 Step 3
        const state3 = this.addStates(initialState, k2, dt * 0.5);
        const k3 = this.getDerivative(state3, dt * 0.5);
        
        // RK4 Step 4
        const state4 = this.addStates(initialState, k3, dt);
        const k4 = this.getDerivative(state4, dt);
        
        // Combine all steps: final = initial + (k1 + 2*k2 + 2*k3 + k4) * dt/6
        const finalDerivative = this.combineDerivatives(k1, k2, k3, k4);
        const finalState = this.addStates(initialState, finalDerivative, dt / 6);
        
        // Apply final state
        this.setState(finalState);
    }

    // Get current state (positions and velocities of all bodies)
    getState() {
        return this.bodies.map(body => ({
            position: body.position.clone(),
            velocity: body.velocity.clone(),
            mass: body.mass,
            staticBody: body.staticBody
        }));
    }

    // Set state (apply new positions and velocities)
    setState(state) {
        for (let i = 0; i < this.bodies.length; i++) {
            if (!this.bodies[i].staticBody) {
                this.bodies[i].position.copy(state[i].position);
                this.bodies[i].velocity.copy(state[i].velocity);
                
                // Update mesh position
                if (this.bodies[i].mesh) {
                    this.bodies[i].mesh.position.copy(state[i].position);
                }
            }
        }
    }

    // Calculate derivative (velocity and acceleration) for current state
    getDerivative(state, dt) {
        // First, calculate all forces
        const forces = this.calculateAllForces(state);
        
        // Then calculate derivatives (velocity and acceleration)
        return state.map((bodyState, i) => {
            if (bodyState.staticBody) {
                return {
                    position: new THREE.Vector3(0, 0, 0),
                    velocity: new THREE.Vector3(0, 0, 0)
                };
            }
            
            // Derivative of position is velocity
            const positionDeriv = bodyState.velocity.clone();
            
            // Derivative of velocity is acceleration (F/m)
            const acceleration = forces[i].clone().divideScalar(bodyState.mass);
            const velocityDeriv = acceleration;
            
            return {
                position: positionDeriv,
                velocity: velocityDeriv
            };
        });
    }

    // Calculate gravitational forces between all bodies
    calculateAllForces(state) {
        const forces = state.map(() => new THREE.Vector3(0, 0, 0));
        
        for (let i = 0; i < state.length; i++) {
            for (let j = i + 1; j < state.length; j++) {
                const force = this.calculateGravityForce(
                    state[i].position, state[i].mass,
                    state[j].position, state[j].mass
                );
                
                forces[i].add(force);
                forces[j].sub(force); // Equal and opposite
            }
        }
        
        return forces;
    }

    calculateGravityForce(pos1, mass1, pos2, mass2) {
        const rVec = new THREE.Vector3().subVectors(pos2, pos1);
        const distanceSq = rVec.lengthSq();
        const distance = Math.sqrt(distanceSq);
        
        // Avoid division by zero and extreme forces
        if (distance < 1) return new THREE.Vector3(0, 0, 0);
        
        rVec.normalize();
        
        // Softening parameter to prevent infinite forces
        const softening = 2;
        const softenedDistanceSq = distanceSq + softening * softening;
        
        const forceMagnitude = this.G * mass1 * mass2 / softenedDistanceSq;
        return rVec.multiplyScalar(forceMagnitude);
    }

    // Add two states with scaling
    addStates(state1, state2, scale) {
        return state1.map((bodyState, i) => ({
            position: bodyState.position.clone().add(state2[i].position.clone().multiplyScalar(scale)),
            velocity: bodyState.velocity.clone().add(state2[i].velocity.clone().multiplyScalar(scale)),
            mass: bodyState.mass,
            staticBody: bodyState.staticBody
        }));
    }

    // Combine RK4 derivatives: (k1 + 2*k2 + 2*k3 + k4)
    combineDerivatives(k1, k2, k3, k4) {
        return k1.map((deriv, i) => ({
            position: deriv.position.clone()
                .add(k2[i].position.clone().multiplyScalar(2))
                .add(k3[i].position.clone().multiplyScalar(2))
                .add(k4[i].position),
            velocity: deriv.velocity.clone()
                .add(k2[i].velocity.clone().multiplyScalar(2))
                .add(k3[i].velocity.clone().multiplyScalar(2))
                .add(k4[i].velocity)
        }));
    }

    // Calculate orbital velocity for circular orbit (for initialization)
    calculateOrbitalVelocity(centralMass, distance) {
        return Math.sqrt(this.G * centralMass / distance);
    }
}

export class CelestialBody {
    constructor(mass, position, velocity = new THREE.Vector3()) {
        this.mass = mass;
        this.position = position.clone();
        this.velocity = velocity.clone();
        this.force = new THREE.Vector3();
        this.staticBody = false;
        this.mesh = null;
        this.primaryBody = null;
    }
}
