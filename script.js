const canvas = document.getElementById("neonHeart");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 1);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 40;

// Particle setup
const particleCount = 5000;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const material = new THREE.PointsMaterial({
  size: 0.12,
  transparent: true,
  blending: THREE.AdditiveBlending,
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

// ===== Shape Functions =====
function shapeHeart(t) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [x, y];
}

function shapeCircle(t) {
  return [10 * Math.cos(t), 10 * Math.sin(t)];
}

function shapeStar(t) {
  const spikes = 5;
  const outerRadius = 10;
  const innerRadius = 5;
  const angle = t * spikes;
  const radius = (Math.sin(angle * 2) > 0 ? outerRadius : innerRadius);
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}

// ===== Animate =====
let currentShape = "heart";
let shapeTimer = 0;
let pulse = 0;
let hue = 0;

function updateParticles() {
  const positions = geometry.attributes.position.array;
  const total = particleCount;
  for (let i = 0; i < total; i++) {
    const t = (i / total) * Math.PI * 2;
    let x, y;
    if (currentShape === "heart") [x, y] = shapeHeart(t);
    else if (currentShape === "circle") [x, y] = shapeCircle(t);
    else [x, y] = shapeStar(t);

    const jitter = 0.8;
    positions[i * 3] = x * 2 + (Math.random() - 0.5) * jitter;
    positions[i * 3 + 1] = y * 2 + (Math.random() - 0.5) * jitter;
    positions[i * 3 + 2] = (Math.random() - 0.5) * jitter;
  }
  geometry.attributes.position.needsUpdate = true;
}

updateParticles();

function animate() {
  requestAnimationFrame(animate);

  // Rotate and pulse
  particles.rotation.y += 0.015;
  particles.rotation.x += 0.007;
  pulse += 0.1;
  const scale = 1 + Math.sin(pulse) * 0.05;
  particles.scale.set(scale, scale, scale);

  // Color changing effect
  hue = (hue + 1) % 360;
  material.color.setHSL(hue / 360, 1, 0.5);

  // Change shape every few seconds
  shapeTimer += 1;
  if (shapeTimer % 400 === 0) {
    if (currentShape === "heart") currentShape = "circle";
    else if (currentShape === "circle") currentShape = "star";
    else currentShape = "heart";
    updateParticles();

    // Change CSS glow
    document.body.className = `color${(shapeTimer / 400) % 3 + 1}`;
  }

  renderer.render(scene, camera);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
