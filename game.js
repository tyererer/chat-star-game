import * as THREE from "https://unpkg.com/three@0.165.0/build/three.module.js";

const canvas = document.querySelector("#game");
const scoreEl = document.querySelector("#score");
const streakEl = document.querySelector("#streak");
const accuracyEl = document.querySelector("#accuracy");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05050a);
scene.fog = new THREE.Fog(0x090912, 18, 95);

const camera = new THREE.PerspectiveCamera(
  72,
  window.innerWidth / window.innerHeight,
  0.1,
  220,
);

const ambient = new THREE.HemisphereLight(0x7788ff, 0x0a080f, 0.4);
scene.add(ambient);

const frontSpot = new THREE.SpotLight(0xd7e2ff, 2.8, 100, Math.PI / 6, 0.35, 1.5);
frontSpot.position.set(0, 18, -2);
frontSpot.target.position.set(0, 1.6, -22);
frontSpot.castShadow = true;
scene.add(frontSpot, frontSpot.target);

const sideMagenta = new THREE.SpotLight(0xff69c8, 1.4, 80, Math.PI / 5, 0.5);
sideMagenta.position.set(-16, 11, -12);
sideMagenta.target.position.set(4, 1, -18);
scene.add(sideMagenta, sideMagenta.target);

const sideBlue = new THREE.SpotLight(0x67b8ff, 1.3, 80, Math.PI / 5, 0.5);
sideBlue.position.set(16, 11, -12);
sideBlue.target.position.set(-4, 1, -18);
scene.add(sideBlue, sideBlue.target);

const stage = new THREE.Mesh(
  new THREE.BoxGeometry(18, 1.2, 11),
  new THREE.MeshStandardMaterial({ color: 0x221533, roughness: 0.6, metalness: 0.2 }),
);
stage.position.set(0, -0.6, -4.5);
stage.receiveShadow = true;
scene.add(stage);

const stageTrim = new THREE.Mesh(
  new THREE.BoxGeometry(18.3, 0.2, 11.3),
  new THREE.MeshStandardMaterial({ color: 0x8f4fd1, emissive: 0x2e114e, roughness: 0.35 }),
);
stageTrim.position.set(0, -0.02, -4.5);
scene.add(stageTrim);

const hallFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 90),
  new THREE.MeshStandardMaterial({ color: 0x111018, roughness: 0.95 }),
);
hallFloor.rotation.x = -Math.PI / 2;
hallFloor.position.y = -1.2;
hallFloor.receiveShadow = true;
scene.add(hallFloor);

const backWall = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 20),
  new THREE.MeshStandardMaterial({ color: 0x0b0d16, roughness: 0.85 }),
);
backWall.position.set(0, 7, -34);
scene.add(backWall);

const sideWallMat = new THREE.MeshStandardMaterial({ color: 0x12111d, roughness: 0.85 });
const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(70, 18), sideWallMat);
leftWall.position.set(-29.5, 6, -8);
leftWall.rotation.y = Math.PI / 2;
scene.add(leftWall);

const rightWall = leftWall.clone();
rightWall.position.x = 29.5;
rightWall.rotation.y = -Math.PI / 2;
scene.add(rightWall);

const ceiling = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 70),
  new THREE.MeshStandardMaterial({ color: 0x06070d, roughness: 0.9 }),
);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.set(0, 15.5, -10);
scene.add(ceiling);

const trussMaterial = new THREE.MeshStandardMaterial({
  color: 0x2b2f43,
  metalness: 0.7,
  roughness: 0.3,
});
for (let i = -1; i <= 1; i += 1) {
  const truss = new THREE.Mesh(new THREE.BoxGeometry(28, 0.25, 0.25), trussMaterial);
  truss.position.set(0, 12.8 + i * 1.35, -8);
  scene.add(truss);
}

for (let i = 0; i < 5; i += 1) {
  const chandelier = new THREE.Group();
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 2.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x555971, metalness: 0.8, roughness: 0.3 }),
  );
  chain.position.y = 1.3;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.8, 0.05, 8, 24),
    new THREE.MeshStandardMaterial({ color: 0xd7d1ff, emissive: 0x2a2253, roughness: 0.2 }),
  );
  ring.rotation.x = Math.PI / 2;

  chandelier.add(chain, ring);
  chandelier.position.set((i - 2) * 6.5, 11.8, -18);
  scene.add(chandelier);
}

const crowdArea = new THREE.Mesh(
  new THREE.PlaneGeometry(70, 45),
  new THREE.MeshStandardMaterial({ color: 0x09080f, roughness: 0.95 }),
);
crowdArea.rotation.x = -Math.PI / 2;
crowdArea.position.set(0, -1.19, -23);
scene.add(crowdArea);

function makeHumanoid(colors) {
  const npc = new THREE.Group();
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.22, 0.42, 4, 10),
    new THREE.MeshStandardMaterial({ color: colors.shirt, roughness: 0.58 }),
  );
  torso.castShadow = true;
  torso.position.y = 0.54;

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 16, 16),
    new THREE.MeshStandardMaterial({ color: colors.skin, roughness: 0.8 }),
  );
  head.position.y = 1.02;
  head.castShadow = true;

  const leftArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.06, 0.28, 4, 8),
    new THREE.MeshStandardMaterial({ color: colors.skin, roughness: 0.75 }),
  );
  leftArm.position.set(-0.23, 0.58, 0);
  leftArm.rotation.z = 0.3;

  const rightArm = leftArm.clone();
  rightArm.position.x = 0.23;
  rightArm.rotation.z = -0.3;

  const leftLeg = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.075, 0.34, 4, 8),
    new THREE.MeshStandardMaterial({ color: colors.pants, roughness: 0.62 }),
  );
  leftLeg.position.set(-0.1, 0.15, 0);

  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.1;

  npc.add(torso, head, leftArm, rightArm, leftLeg, rightLeg);
  return { npc, leftArm, rightArm, head };
}

function addGuitar(group, color) {
  const neck = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.6, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xdfc78c, roughness: 0.45 }),
  );
  neck.rotation.z = -0.56;
  neck.position.set(0.2, 0.45, 0.14);

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 18, 16),
    new THREE.MeshStandardMaterial({ color, metalness: 0.2, roughness: 0.28 }),
  );
  body.scale.set(1.6, 1.1, 0.7);
  body.position.set(0.07, 0.25, 0.17);

  group.add(neck, body);
}

function createDrumKit() {
  const kit = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0x5bc6ff, roughness: 0.35, metalness: 0.2 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xd8dcf0, roughness: 0.22, metalness: 0.86 });

  const kick = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.6, 28), shell);
  kick.rotation.x = Math.PI / 2;
  kick.position.set(0, 0.14, 0.45);

  const snare = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 24), shell);
  snare.position.set(-0.32, 0.28, 0.25);

  const tomA = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.2, 24), shell);
  tomA.position.set(-0.24, 0.46, 0.08);

  const tomB = tomA.clone();
  tomB.position.x = 0;

  const tomC = tomA.clone();
  tomC.position.x = 0.24;

  const floorTom = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.3, 24), shell);
  floorTom.position.set(0.55, 0.24, 0.33);

  const hiHatStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.58, 8), metal);
  hiHatStand.position.set(-0.6, 0.26, 0.32);
  const hiHatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.03, 24), metal);
  hiHatTop.position.set(-0.6, 0.56, 0.32);

  const crashStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), metal);
  crashStand.position.set(0.68, 0.36, -0.05);
  const crash = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.1, 0.03, 32), metal);
  crash.position.set(0.68, 0.72, -0.05);

  const rideStand = crashStand.clone();
  rideStand.position.set(0.1, 0.36, -0.25);
  const ride = crash.clone();
  ride.scale.set(1.1, 1, 1.1);
  ride.position.set(0.1, 0.78, -0.25);

  kit.add(
    kick,
    snare,
    tomA,
    tomB,
    tomC,
    floorTom,
    hiHatStand,
    hiHatTop,
    crashStand,
    crash,
    rideStand,
    ride,
  );

  return { kit, hiHatTop, crash, ride, snare, tomA, tomB, tomC };
}

const drummerData = makeHumanoid({ shirt: 0xff8d72, pants: 0x2e3f77, skin: 0xf1d2ba });
const drummer = drummerData.npc;
drummer.position.set(-2.1, 0, -6.2);
drummer.rotation.y = 0.25;
scene.add(drummer);

const drumKitData = createDrumKit();
const drumKit = drumKitData.kit;
drumKit.position.set(-2.2, 0, -5.3);
drumKit.rotation.y = 0.25;
scene.add(drumKit);

const bassistData = makeHumanoid({ shirt: 0x78d999, pants: 0x2d2e5b, skin: 0xf5d8c8 });
const bassist = bassistData.npc;
bassist.position.set(2.4, 0, -6.8);
bassist.rotation.y = -0.22;
addGuitar(bassist, 0x8f73ff);
scene.add(bassist);

const ampMat = new THREE.MeshStandardMaterial({ color: 0x202437, roughness: 0.7 });
for (const [x, z] of [[-5.8, -7.4], [5.8, -7.2], [-4.8, -5.9], [4.8, -5.8]]) {
  const amp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 0.8), ampMat);
  amp.position.set(x, -0.2, z);
  amp.castShadow = true;
  amp.receiveShadow = true;
  scene.add(amp);
}

const crowd = [];
const crowdGroup = new THREE.Group();
for (let row = 0; row < 11; row += 1) {
  const rowCount = 28 + row * 3;
  for (let i = 0; i < rowCount; i += 1) {
    const spread = (i / (rowCount - 1) - 0.5) * 56;
    const z = -12.5 - row * 2.1 + (Math.random() - 0.5) * 0.8;

    const fanData = makeHumanoid({
      shirt: new THREE.Color().setHSL(Math.random(), 0.45, 0.45).getHex(),
      pants: new THREE.Color().setHSL(Math.random(), 0.35, 0.3).getHex(),
      skin: [0xf3d4c3, 0xe6b9a1, 0xd59b7e, 0x9a6646][Math.floor(Math.random() * 4)],
    });
    const fan = fanData.npc;
    fan.scale.setScalar(0.8 + Math.random() * 0.28);
    fan.position.set(spread + (Math.random() - 0.5) * 0.9, -0.98, z);
    fan.rotation.y = (Math.random() - 0.5) * 0.4;
    crowdGroup.add(fan);

    crowd.push({
      mesh: fan,
      leftArm: fanData.leftArm,
      rightArm: fanData.rightArm,
      head: fanData.head,
      baseY: fan.position.y,
      jumpAmp: 0.06 + Math.random() * 0.38,
      speed: 1.8 + Math.random() * 3.2,
      phase: Math.random() * Math.PI * 2,
      wave: 0.7 + Math.random() * 0.8,
    });
  }
}
scene.add(crowdGroup);

const beatLane = new THREE.Group();
scene.add(beatLane);

function makeBeatMesh(type) {
  const color = type === "left" ? 0x67ccff : 0xff7dc8;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.022, 10, 42),
    new THREE.MeshBasicMaterial({ color: 0x4f5b75, transparent: true, opacity: 0.72 }),
  );

  const core = new THREE.Mesh(
    new THREE.CircleGeometry(0.09, 28),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.18 }),
  );
  ring.add(core);
  return { ring, core, type };
}

const bpm = 112;
const beatDuration = 60 / bpm;
const travelTime = beatDuration * 4.7;
const hitWindow = 0.17;
const laneLength = 6;
const approachZ = -laneLength;
const hitZ = -0.75;

let songStart = 0;
let nextBeatAt = 0;
const activeBeats = [];
let started = false;

let score = 0;
let streak = 0;
let hits = 0;
let attempts = 0;

const keys = new Set();
const player = {
  x: 0,
  y: 0,
  z: -1.9,
  velocityY: 0,
};

const viewPivot = new THREE.Object3D();
viewPivot.position.set(0, 1.7, -2.5);
scene.add(viewPivot);
viewPivot.add(camera);
camera.position.set(0, 0, 0);

const guitarView = new THREE.Group();
const guitarNeck = new THREE.Mesh(
  new THREE.BoxGeometry(0.12, 0.72, 0.1),
  new THREE.MeshStandardMaterial({ color: 0xe2c78d, roughness: 0.45 }),
);
guitarNeck.position.set(0.35, -0.28, -0.45);
guitarNeck.rotation.x = 0.18;
guitarNeck.rotation.z = -0.2;

const guitarBody = new THREE.Mesh(
  new THREE.SphereGeometry(0.24, 24, 18),
  new THREE.MeshStandardMaterial({ color: 0xff5ca1, metalness: 0.2, roughness: 0.3 }),
);
guitarBody.scale.set(1.55, 1, 0.7);
guitarBody.position.set(0.52, -0.62, -0.38);

const arm = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.07, 0.34, 4, 8),
  new THREE.MeshStandardMaterial({ color: 0xf1ceb8, roughness: 0.8 }),
);
arm.position.set(0.25, -0.56, -0.22);
arm.rotation.z = -0.65;

guitarView.add(guitarNeck, guitarBody, arm);
camera.add(guitarView);

let audioCtx;
let masterGain;
let leadGain;
let nextAudioBeat = 0;
let audioInterval;

function makeNoiseBuffer(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function playKick(time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(130, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.12);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(1.1, time + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);
  osc.connect(gain).connect(masterGain);
  osc.start(time);
  osc.stop(time + 0.16);
}

function playSnare(time, noiseBuffer) {
  const noise = audioCtx.createBufferSource();
  noise.buffer = noiseBuffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1800;
  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.7, time + 0.005);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);

  const tone = audioCtx.createOscillator();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(220, time);
  const toneGain = audioCtx.createGain();
  toneGain.gain.setValueAtTime(0.26, time);
  toneGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

  noise.connect(filter).connect(noiseGain).connect(masterGain);
  tone.connect(toneGain).connect(masterGain);
  noise.start(time);
  noise.stop(time + 0.12);
  tone.start(time);
  tone.stop(time + 0.12);
}

function playHiHat(time, noiseBuffer, open = false) {
  const noise = audioCtx.createBufferSource();
  noise.buffer = noiseBuffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 8200;
  filter.Q.value = 0.9;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(0.2, time + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + (open ? 0.17 : 0.055));

  noise.connect(filter).connect(gain).connect(masterGain);
  noise.start(time);
  noise.stop(time + (open ? 0.18 : 0.06));
}

function playBass(time, note) {
  const osc = audioCtx.createOscillator();
  const sub = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();

  osc.type = "sawtooth";
  sub.type = "sine";
  osc.frequency.value = note;
  sub.frequency.value = note / 2;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(250, time);
  filter.frequency.exponentialRampToValueAtTime(700, time + 0.05);
  filter.frequency.exponentialRampToValueAtTime(200, time + 0.26);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(0.22, time + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain).connect(masterGain);

  osc.start(time);
  sub.start(time);
  osc.stop(time + 0.3);
  sub.stop(time + 0.3);
}

function playLead(time, note) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  osc.type = "square";
  osc.frequency.value = note;
  filter.type = "bandpass";
  filter.frequency.value = 1500;
  filter.Q.value = 0.65;

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(0.08, time + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.2);

  osc.connect(filter).connect(gain).connect(leadGain);
  osc.start(time);
  osc.stop(time + 0.22);
}

function scheduleAudio() {
  if (!audioCtx) return;
  const lookAhead = 0.22;
  const noiseBuffer = scheduleAudio.noiseBuffer;
  const bassPattern = [73.4, 73.4, 82.4, 98.0, 73.4, 65.4, 73.4, 82.4];
  const leadPattern = [146.8, 164.8, 196, 220, 196, 164.8, 146.8, 164.8];

  while (nextAudioBeat < audioCtx.currentTime + lookAhead) {
    const beatIndex = Math.floor((nextAudioBeat - scheduleAudio.startTime) / beatDuration);
    const step = ((beatIndex % 8) + 8) % 8;

    if (step === 0 || step === 4 || step === 6) playKick(nextAudioBeat);
    if (step === 2 || step === 4) playSnare(nextAudioBeat, noiseBuffer);
    playHiHat(nextAudioBeat, noiseBuffer, step === 7);

    if (step % 2 === 0) {
      playBass(nextAudioBeat, bassPattern[step]);
    }

    if (step === 1 || step === 3 || step === 5 || step === 7) {
      playLead(nextAudioBeat, leadPattern[step]);
    }

    nextAudioBeat += beatDuration;
  }
}

function startAudioAndSong() {
  if (started) return;
  started = true;
  songStart = performance.now() / 1000;
  nextBeatAt = 0;

  audioCtx = new window.AudioContext();
  masterGain = audioCtx.createGain();
  leadGain = audioCtx.createGain();
  masterGain.gain.value = 0.33;
  leadGain.gain.value = 0.35;
  leadGain.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  scheduleAudio.noiseBuffer = makeNoiseBuffer(audioCtx);
  scheduleAudio.startTime = audioCtx.currentTime + 0.08;
  nextAudioBeat = scheduleAudio.startTime;
  audioInterval = window.setInterval(scheduleAudio, 25);
}

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (["w", "a", "s", "d", " "].includes(key)) {
    e.preventDefault();
    startAudioAndSong();
  }
  keys.add(key);

  if (key === " " && player.y <= 0.001) {
    player.velocityY = 5.8;
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.key.toLowerCase());
});

function registerHit(type) {
  startAudioAndSong();
  attempts += 1;
  const now = performance.now() / 1000 - songStart;
  let target = null;
  let bestDistance = Infinity;

  for (const beat of activeBeats) {
    if (beat.type !== type) continue;
    const distance = Math.abs(beat.spawnAt + travelTime - now);
    if (distance < bestDistance) {
      bestDistance = distance;
      target = beat;
    }
  }

  if (target && bestDistance <= hitWindow) {
    const quality = 1 - bestDistance / hitWindow;
    score += Math.round(100 + quality * 150 + streak * 2.4);
    streak += 1;
    hits += 1;
    target.hit = true;
    target.mesh.core.material.opacity = 0.9;
    target.mesh.ring.material.color.setHex(0xffdd87);
    target.mesh.ring.scale.setScalar(1.25);
  } else {
    streak = 0;
  }

  updateHud();
}

window.addEventListener("mousedown", (e) => {
  if (e.button === 0) registerHit("left");
  if (e.button === 2) registerHit("right");
});

window.addEventListener("contextmenu", (e) => e.preventDefault());

function spawnBeat(nowSongTime) {
  const type = Math.random() > 0.5 ? "left" : "right";
  const mesh = makeBeatMesh(type);
  mesh.ring.position.set(type === "left" ? -0.3 : 0.3, -0.08, approachZ);
  camera.add(mesh.ring);

  activeBeats.push({
    type,
    mesh,
    spawnAt: nowSongTime,
    hit: false,
  });
}

function updateHud() {
  scoreEl.textContent = score.toString();
  streakEl.textContent = streak.toString();
  const accuracy = attempts === 0 ? 0 : Math.round((hits / attempts) * 100);
  accuracyEl.textContent = `${accuracy}%`;
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.033);
  const now = performance.now() / 1000;
  const songTime = started ? now - songStart : 0;

  if (started) {
    while (nextBeatAt <= songTime + 0.001) {
      spawnBeat(nextBeatAt);
      nextBeatAt += beatDuration;
    }
  }

  for (let i = activeBeats.length - 1; i >= 0; i -= 1) {
    const beat = activeBeats[i];
    const t = (songTime - beat.spawnAt) / travelTime;
    beat.mesh.ring.position.z = THREE.MathUtils.lerp(approachZ, hitZ, t);
    const pulse = 0.88 + Math.sin(songTime * 11 + i) * 0.06;
    beat.mesh.ring.scale.setScalar(beat.hit ? 1.2 : pulse + t * 0.15);

    const closeness = 1 - Math.min(Math.abs(1 - t), 1);
    beat.mesh.ring.material.opacity = beat.hit ? 0.86 : 0.25 + closeness * 0.68;
    beat.mesh.core.material.opacity = beat.hit ? 0.9 : 0.08 + closeness * 0.35;

    if (beat.hit && t > 1.1) {
      camera.remove(beat.mesh.ring);
      activeBeats.splice(i, 1);
      continue;
    }

    if (!beat.hit && t > 1 + hitWindow / travelTime) {
      streak = 0;
      updateHud();
      camera.remove(beat.mesh.ring);
      activeBeats.splice(i, 1);
    }
  }

  let moveX = 0;
  let moveZ = 0;
  if (keys.has("a")) moveX -= 1;
  if (keys.has("d")) moveX += 1;
  if (keys.has("w")) moveZ -= 1;
  if (keys.has("s")) moveZ += 1;

  const speed = 5.4;
  const len = Math.hypot(moveX, moveZ) || 1;
  player.x = THREE.MathUtils.clamp(player.x + (moveX / len) * speed * dt, -6.6, 6.6);
  player.z = THREE.MathUtils.clamp(player.z + (moveZ / len) * speed * dt, -9.2, -0.8);

  player.velocityY -= 13 * dt;
  player.y = Math.max(0, player.y + player.velocityY * dt);
  if (player.y === 0) {
    player.velocityY = Math.max(player.velocityY, 0);
  }

  const camBob = Math.sin(songTime * 5.4) * 0.025;
  viewPivot.position.x += (player.x - viewPivot.position.x) * 10 * dt;
  viewPivot.position.z += (player.z - viewPivot.position.z) * 10 * dt;
  viewPivot.position.y += (1.7 + player.y + camBob - viewPivot.position.y) * 8 * dt;
  viewPivot.rotation.y += ((-player.x * 0.035) - viewPivot.rotation.y) * 6 * dt;

  const strum = Math.sin(songTime * (bpm / 60) * Math.PI * 2) * 0.03;
  guitarView.rotation.y = strum;
  guitarView.rotation.x = Math.cos(songTime * 4.2) * 0.015;

  const drummerGroove = Math.sin(songTime * 6.8) * 0.07;
  drummer.rotation.y = 0.25 + drummerGroove;
  drummerData.leftArm.rotation.x = -1.1 + Math.sin(songTime * 9.5) * 0.6;
  drummerData.rightArm.rotation.x = -1 + Math.sin(songTime * 10.1 + 0.6) * 0.6;
  drumKitData.hiHatTop.rotation.z = Math.sin(songTime * 12) * 0.05;
  drumKitData.crash.rotation.z = Math.sin(songTime * 8.2) * 0.08;
  drumKitData.ride.rotation.z = Math.sin(songTime * 7.6 + 0.6) * 0.06;

  bassist.rotation.y = -0.22 + Math.sin(songTime * 3.6) * 0.25;
  bassistData.leftArm.rotation.x = -0.45 + Math.sin(songTime * 8.6) * 0.4;
  bassistData.rightArm.rotation.x = -0.5 + Math.sin(songTime * 6.4 + 1.2) * 0.3;

  crowd.forEach((fan, i) => {
    const jump = Math.max(0, Math.sin(songTime * fan.speed + fan.phase));
    const bounce = Math.sin(songTime * fan.wave + i * 0.1) * 0.02;
    fan.mesh.position.y = fan.baseY + jump * fan.jumpAmp + bounce;
    fan.leftArm.rotation.x = -0.9 + jump * 1.2;
    fan.rightArm.rotation.x = -0.8 + jump * 1.15;
    fan.head.rotation.y = Math.sin(songTime * fan.wave + fan.phase) * 0.25;
  });

  renderer.render(scene, camera);
}

updateHud();
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener("beforeunload", () => {
  if (audioInterval) {
    window.clearInterval(audioInterval);
  }
  if (audioCtx) {
    audioCtx.close();
  }
});
