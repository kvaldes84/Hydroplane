import * as THREE from 'three';

export function createEffects(scene, capacity = 360) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(capacity * 3);
  const velocities = new Float32Array(capacity * 3);
  const life = new Float32Array(capacity);
  for (let i = 0; i < capacity; i++) positions[i * 3 + 1] = -10000;
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  scene.add(new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xd9f7ff, size: 0.7, transparent: true, opacity: 0.72, depthWrite: false })));

  const wakePositions = new Float32Array(240 * 3);
  const wakeGeometry = new THREE.BufferGeometry();
  wakeGeometry.setAttribute('position', new THREE.BufferAttribute(wakePositions, 3));
  const wake = new THREE.Line(wakeGeometry, new THREE.LineBasicMaterial({ color: 0xc4f4fa, transparent: true, opacity: 0.45 }));
  scene.add(wake);
  let cursor = 0, wakeCursor = 0, wakeCount = 0;

  function emit(x, y, z, count, power) {
    for (let n = 0; n < count; n++) {
      const i = cursor++ % capacity;
      positions[i * 3] = x + (Math.random() - 0.5) * 1.5;
      positions[i * 3 + 1] = y + (Math.random() - 0.5) * 0.5;
      positions[i * 3 + 2] = z + (Math.random() - 0.5) * 1.5;
      velocities[i * 3] = (Math.random() - 0.5) * 4;
      velocities[i * 3 + 1] = Math.random() * 3 * power;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 4;
      life[i] = 0.45 + Math.random() * 0.65;
    }
  }

  return {
    spray(boat, dt) {
      const rearX = boat.root.position.x + Math.sin(boat.heading) * 2;
      const rearZ = boat.root.position.z + Math.cos(boat.heading) * 2;
      if (boat.speed > 4) emit(rearX, boat.root.position.y, rearZ, Math.min(8, Math.floor(boat.speed / 7)), boat.speed / 30);
      for (let i = 0; i < capacity; i++) {
        if (life[i] <= 0) continue;
        life[i] -= dt;
        if (life[i] <= 0) { positions[i * 3 + 1] = -10000; continue; }
        positions[i * 3] += velocities[i * 3] * dt;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * dt;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * dt;
        velocities[i * 3 + 1] -= 4 * dt;
      }
      geometry.attributes.position.needsUpdate = true;
      wakePositions[wakeCursor * 3] = rearX;
      wakePositions[wakeCursor * 3 + 1] = boat.root.position.y - 0.12;
      wakePositions[wakeCursor * 3 + 2] = rearZ;
      wakeCursor = (wakeCursor + 1) % 240;
      wakeCount = Math.min(240, wakeCount + 1);
      wakeGeometry.setDrawRange(0, wakeCount);
      wakeGeometry.attributes.position.needsUpdate = true;
    },
    splash(boat) { emit(boat.root.position.x, boat.root.position.y, boat.root.position.z, 85, 2.8); }
  };
}
