import * as THREE from 'three';
import { getWaveHeight } from './ocean.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createBoat(color = 0xffcc00, player = false) {
  const root = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color, metalness: 0.28, roughness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x17242b, metalness: 0.45, roughness: 0.3 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x163d50, metalness: 0.5, roughness: 0.18 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f4ed, roughness: 0.35 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.65, 5.2), hullMat);
  hull.position.y = 0.15; root.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.1, 4), hullMat);
  bow.rotation.x = Math.PI / 2; bow.position.set(0, 0.18, -3.25); root.add(bow);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 2.1), white);
  deck.position.set(0, 0.55, -0.1); root.add(deck);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8), glass);
  canopy.scale.set(1, 0.52, 1.35); canopy.position.set(0, 0.82, 0.55); root.add(canopy);
  for (let i = 0; i < 3; i++) {
    const z = 1.25 + i * 0.75;
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.95, 12), dark);
    engine.rotation.x = Math.PI / 2; engine.position.set((i - 1) * 0.62, 0.52, z); root.add(engine);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 8, 14), white);
    rim.position.set((i - 1) * 0.62, 0.52, z - 0.49); root.add(rim);
  }
  for (const side of [-1, 1]) {
    const outrigger = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.0, 8), hullMat);
    outrigger.rotation.x = Math.PI / 2; outrigger.position.set(side * 1.65, -0.03, -0.1); root.add(outrigger);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.14), dark);
    strut.position.set(side * 1.12, 0.08, -0.1); root.add(strut);
  }
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.8), hullMat);
  fin.position.set(0, 0.62, 2.65); root.add(fin);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.scale.setScalar(player ? 1 : 0.92);
  return {
    root, speed: 0, heading: 0, verticalVelocity: 0, airborne: false,
    groundedY: 0, lap: 0, checkpoint: 0, progress: 0, finished: false,
    hullPoints: [[-1.15,-2.0],[1.15,-2.0],[-1.15,2.0],[1.15,2.0]],
    update(dt, time, controls = {}) {
      const throttle = controls.throttle || 0;
      const steer = controls.steer || 0;
      const maxSpeed = player ? 52 : 46;
      this.speed += throttle * 25 * dt;
      this.speed -= (0.8 + this.speed * this.speed * 0.0022) * dt;
      this.speed = clamp(this.speed, 0, maxSpeed);
      this.heading += steer * (0.65 + this.speed * 0.012) * dt;
      const forwardX = -Math.sin(this.heading), forwardZ = -Math.cos(this.heading);
      this.root.position.x += forwardX * this.speed * dt;
      this.root.position.z += forwardZ * this.speed * dt;
      let sum = 0, front = 0, back = 0, left = 0, right = 0;
      for (const p of this.hullPoints) {
        const h = getWaveHeight(this.root.position.x + p[0], this.root.position.z + p[1], time);
        sum += h;
        if (p[1] < 0) front += h; else back += h;
        if (p[0] < 0) left += h; else right += h;
      }
      const wave = sum * 0.25;
      const planing = clamp((this.speed - 10) / 32, 0, 1);
      const targetY = wave + 0.38 + planing * 0.22;
      if (!this.airborne) {
        this.root.position.y += (targetY - this.root.position.y) * Math.min(1, dt * (5.5 + planing * 4));
        this.root.rotation.x += (clamp((back-front)*0.13, -0.2, 0.2)-this.root.rotation.x)*dt*3;
        this.root.rotation.z += (clamp((left-right)*0.13-steer*0.06,-0.22,0.22)-this.root.rotation.z)*dt*3;
      } else {
        this.verticalVelocity -= 18 * dt;
        this.root.position.y += this.verticalVelocity * dt;
        if (this.root.position.y <= targetY) {
          this.root.position.y = targetY; this.airborne = false; this.verticalVelocity = 0;
        }
      }
      this.root.rotation.y = this.heading;
      return { speed: this.speed, throttle };
    },
    launch(power = 11) { if (!this.airborne) { this.airborne = true; this.verticalVelocity = power; } }
  };
}
