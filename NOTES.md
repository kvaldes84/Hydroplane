# Engineering notes and exported API
All modules are ES modules; Three.js 0.160.0 is resolved through the import map.

## Exported signatures
- ocean.js: getWaveHeight(x: number, z: number, t: number): number
- ocean.js: createOcean(scene: THREE.Scene): { mesh: THREE.Mesh, update(time: number): void }
- ocean.js: WAVE_COMPONENTS: readonly number[][]
- boat.js: createBoat(color?: number, player?: boolean): Boat
- Boat.update(dt: number, time: number, controls?: { throttle?: number, steer?: number }): { speed: number, throttle: number }
- Boat.launch(power?: number): void
- world.js: createWorld(scene: THREE.Scene): World
- world.js: updateCheckpoint(boat: Boat, world: World): boolean
- world.js: checkWorldCollision(boat: Boat, world: World): 'impact' | 'launch' | null
- world.js: COURSE_COUNT: number; COURSE_RADIUS: number
- ai.js: createRivals(scene: THREE.Scene, world: World): Rival[]
- ai.js: updateRivals(rivals: Rival[], world: World, dt: number, time: number): void
- ai.js: raceOrder(player: Boat, rivals: Rival[], world: World): { position: number, total: number }
- fx.js: createEffects(scene: THREE.Scene, capacity?: number): { spray(boat: Boat, dt: number): void, splash(boat: Boat): void }
- audio.js: createAudio(): { start(): void, update(speed: number, throttle: number): void, impact(): void, splash(): void, toggleMute(): boolean, muted: boolean }
- hud.js: createHUD(): { onStart(fn: Function): void, onRestart(fn: Function): void, onMute(fn: Function): void, showRace(): void, showStart(): void, showFinish(position: number): void, setCountdown(value: number): void, update(data: { speed: number, position: number, lap: number }): void, setMuted(muted: boolean): void }

## Wave consistency
Five components are used by JS getWaveHeight and duplicated algebraically in the GLSL vertex shader. Update both definitions together. Four hull samples drive buoyancy, pitch and roll.

## Known limitations
Checkpoint detection is radial proximity rather than oriented gate-plane crossing. Island collision uses circular bounds and ramp activation is proximity based. AI does not avoid obstacles. Wake is a rolling line and spray uses a fixed-capacity pool. Water is a finite displaced plane, not volumetric simulation. Keyboard is primary; touch/gamepad are absent. A 60 fps device matrix has not yet been measured; quality tiers may be needed.

## Next improvements
1. Directional checkpoint crossing and cooldown.
2. AI look-ahead, obstacle avoidance and overtaking.
3. Touch/gamepad input and accessibility.
4. Measured performance presets.
5. Persistent records if requested.
