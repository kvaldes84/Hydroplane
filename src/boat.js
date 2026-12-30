import * as THREE from 'three';
import { getWaveHeight } from './ocean.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createBoat(color = 0xffcc00, player = false) {
  const root = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color, metalness: 0.28, roughness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x17242b, metalness: 0.45, roughness: 0.3 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x163d50, metalness: 0.5, roughness: 0.18 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f4ed, roughness: 0.35 });
  const add = (geometry, material, x, y, z, rx = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z); mesh.rotation.x = rx; mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh); return mesh;
  };
  add(new THREE.BoxGeometry(2, 0.65, 5.2), hullMat, 0, 0.15, 0);
  add(new THREE.ConeGeometry(1, 2.1, 4), hullMat, 0, 0.18, -3.25, Math.PI / 2);
  add(new THREE.BoxGeometry(1.45, 0.18, 2.1), white, 0, 0.55, -0.1);
  const canopy = add(new THREE.SphereGeometry(0.62, 12, 8), glass, 0, 0.82, 0.55);
  canopy.scale.set(1, 0.52, 1.35);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.62, z = 1.25 + i * 0.75;
    add(new THREE.CylinderGeometry(0.34, 0.42, 0.95, 12), dark, x, 0.52, z, Math.PI / 2);
    const rim = add(new THREE.TorusGeometry(0.32, 0.07, 8, 14), white, x, 0.52, z - 0.49);
  }
  for (const side of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.18, 0.24, 3, 8), hullMat, side * 1.65, -0.03, -0.1, Math.PI / 2);
    add(new THREE.BoxGeometry(0.95, 0.12, 0.14), dark, side * 1.12, 0.08, -0.1);
  }
  add(new THREE.BoxGeometry(0.1, 0.55, 0.8), hullMat, 0, 0.62, 2.65);
  root.scale.setScalar(player ? 1 : 0.92);
  return {
    root, speed: 0, heading: 0, verticalVelocity: 0, airborne: false,
    lap: 0, checkpoint: 0, finished: false, rampCooldown: 0,
    hullPoints: [[-1.15, -2], [1.15, -2], [-1.15, 2], [1.15, 2]],
    update(dt, time, controls = {}) {
      const throttle = controls.throttle || 0, steer = controls.steer || 0;
      this.rampCooldown = Math.max(0, this.rampCooldown - dt);
      this.speed = clamp(this.speed + throttle * 25 * dt - (0.8 + this.speed * this.speed * 0.0022) * dt, 0, player ? 52 : 46);
      this.heading += steer * (0.65 + this.speed * 0.012) * dt;
      this.root.position.x -= Math.sin(this.heading) * this.speed * dt;
      this.root.position.z -= Math.cos(this.heading) * this.speed * dt;
      let sum = 0, front = 0, back = 0, left = 0, right = 0;
      const ch = Math.cos(this.heading), sh = Math.sin(this.heading);
      for (const [lx, lz] of this.hullPoints) {
        const wx = this.root.position.x + lx * ch - lz * sh;
        const wz = this.root.position.z + lx * sh + lz * ch;
        const h = getWaveHeight(wx, wz, time);
        sum += h; if (lz < 0) front += h; else back += h; if (lx < 0) left += h; else right += h;
      }
      const planing = clamp((this.speed - 10) / 32, 0, 1);
      const targetY = sum * 0.25 + 0.38 + planing * 0.22;
      if (!this.airborne) {
        this.root.position.y += (targetY - this.root.position.y) * Math.min(1, dt * (5.5 + planing * 4));
        this.root.rotation.x += (clamp((back - front) * 0.13, -0.2, 0.2) - this.root.rotation.x) * dt * 3;
        this.root.rotation.z += (clamp((left - right) * 0.13 - steer * 0.06, -0.22, 0.22) - this.root.rotation.z) * dt * 3;
      } else {
        this.verticalVelocity -= 18 * dt; this.root.position.y += this.verticalVelocity * dt;
        if (this.root.position.y <= targetY) { this.root.position.y = targetY; this.airborne = false; this.verticalVelocity = 0; }
      }
      this.root.rotation.y = this.heading;
      return { speed: this.speed, throttle };
    },
    launch(power = 11) { if (!this.airborne) { this.airborne = true; this.verticalVelocity = power; } }
  };
}
