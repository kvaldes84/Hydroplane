import * as THREE from 'three';

export const WAVE_COMPONENTS = Object.freeze([
  [0.72, 0.055, 0.82, 0.3],
  [0.38, 0.12, 1.31, 1.7],
  [0.22, 0.21, 1.87, 3.1],
  [0.13, 0.34, 2.43, 4.4],
  [0.08, 0.51, 3.02, 5.2]
]);

export function getWaveHeight(x, z, t) {
  let h = 0;
  for (let i = 0; i < WAVE_COMPONENTS.length; i++) {
    const [a, k, speed, dir] = WAVE_COMPONENTS[i];
    h += a * Math.sin(k * (x * Math.cos(dir) + z * Math.sin(dir)) + speed * t);
  }
  return h;
}

export function createOcean(scene) {
  const geometry = new THREE.PlaneGeometry(5000, 5000, 180, 180);
  const material = new THREE.MeshStandardMaterial({
    color: 0x087c9e, roughness: 0.34, metalness: 0.12,
    flatShading: false
  });
  material.onBeforeCompile = shader => {
    shader.uniforms.uTime = { value: 0 };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
uniform float uTime;
float waveHeight(vec2 p, float t) {
  return 0.72*sin(0.055*(p.x*cos(0.3)+p.y*sin(0.3))+0.82*t)
       + 0.38*sin(0.12*(p.x*cos(1.7)+p.y*sin(1.7))+1.31*t)
       + 0.22*sin(0.21*(p.x*cos(3.1)+p.y*sin(3.1))+1.87*t)
       + 0.13*sin(0.34*(p.x*cos(4.4)+p.y*sin(4.4))+2.43*t)
       + 0.08*sin(0.51*(p.x*cos(5.2)+p.y*sin(5.2))+3.02*t);
}`);
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
transformed.z += waveHeight(position.xy, uTime);`);
    material.userData.shader = shader;
  };
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.35;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return {
    mesh,
    update(time) {
      if (material.userData.shader) material.userData.shader.uniforms.uTime.value = time;
    }
  };
}
