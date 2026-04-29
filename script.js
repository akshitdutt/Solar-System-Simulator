let isPaused = false;

const planetData = {
  Mercury: "Closest planet to the Sun. A year lasts just 88 Earth days.",
  Venus: "Rotates backwards! A day is longer than its year.",
  Earth: "Only known planet with life.",
  Mars: "Home to Olympus Mons, the tallest volcano in the solar system.",
  Jupiter: "Largest planet. Could fit 1300 Earths inside.",
  Saturn: "Famous for its rings made of ice and rock.",
  Uranus: "Rotates on its side — almost 90 degrees tilt.",
  Neptune: "Has the fastest winds in the solar system (2000+ km/h).",
  Sun: "Contains 99.86% of the solar system’s mass."
};

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function getCenter() {
  return {
    x: canvas.width / 2,
    y: canvas.height / 2
  };
}

const G = 0.1;
const SCALE = 0.5;
const TILT = 0.5; // 🔥 tilt factor

// 🚀 CAMERA
let cameraOffset = { x: 0, y: 0 };

// 🌌 RESIZE
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const center = getCenter();
  cameraOffset.x = center.x - sun.x;
  cameraOffset.y = center.y - (sun.y * TILT);
}

window.addEventListener("resize", resizeCanvas);

// 🧱 BODY
class Body {
  constructor(x, y, mass, vx, vy, radius, color, name) {
    this.x = x;
    this.y = y;
    this.mass = mass;
    this.vx = vx;
    this.vy = vy;
    this.radius = radius;
    this.color = color;
    this.trail = [];
    this.name = name;
  }

  draw() {
    // ✨ TRAIL
    ctx.beginPath();
    for (let i = 0; i < this.trail.length; i++) {
      ctx.lineTo(
        this.trail[i].x + cameraOffset.x,
        (this.trail[i].y * TILT) + cameraOffset.y
      );
    }
    ctx.strokeStyle = this.color;
    ctx.stroke();

    // 🪐 PLANET
    ctx.beginPath();
    ctx.arc(
      this.x + cameraOffset.x,
      (this.y * TILT) + cameraOffset.y,
      this.radius,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = this.color;
    ctx.fill();
  }

  updateTrail() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 120) this.trail.shift();
  }
}

// 🌌 INIT
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// 🌞 SUN
const center = getCenter();
let sun = new Body(center.x, center.y, 10000, 0, 0, 20, "yellow", "Sun");

// 🧠 PLANETS
function createPlanet(distance, mass, radius, color, name) {
  let scaledDistance = distance * SCALE;

  let x = sun.x;
  let y = sun.y - scaledDistance;

  let v = Math.sqrt((G * sun.mass) / scaledDistance);

  return new Body(x, y, mass, v, 0, radius, color, name);
}

const mercury = createPlanet(60, 2, 3, "gray", "Mercury");
const venus   = createPlanet(100, 5, 5, "orange", "Venus");
const earth   = createPlanet(150, 6, 6, "blue", "Earth");
const mars    = createPlanet(200, 4, 5, "red", "Mars");
const jupiter = createPlanet(280, 20, 10, "brown", "Jupiter");
const saturn  = createPlanet(350, 18, 9, "gold", "Saturn");
const uranus  = createPlanet(420, 15, 8, "lightblue", "Uranus");
const neptune = createPlanet(480, 15, 8, "darkblue", "Neptune");

const bodies = [
  sun,
  mercury, venus, earth, mars, jupiter,
  saturn, uranus, neptune
];

// 🔥 INITIAL CAMERA
resizeCanvas();

// 🔄 PHYSICS
function update() {
  for (let i = 0; i < bodies.length; i++) {
    for (let j = 0; j < bodies.length; j++) {
      if (i !== j) {
        let dx = bodies[j].x - bodies[i].x;
        let dy = bodies[j].y - bodies[i].y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        let force = (G * bodies[i].mass * bodies[j].mass) / (dist * dist);

        let ax = (force * dx / dist) / bodies[i].mass;
        let ay = (force * dy / dist) / bodies[i].mass;

        bodies[i].vx += ax;
        bodies[i].vy += ay;
      }
    }
  }

  bodies.forEach(body => {
    body.x += body.vx;
    body.y += body.vy;
    body.updateTrail();
  });
}

// 🎬 LOOP
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!isPaused) update();

  bodies.forEach(body => body.draw());

  requestAnimationFrame(animate);
}
animate();

// 🖱️ CLICK
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  for (let body of bodies) {
    let dx = mouseX - (body.x + cameraOffset.x);
    let dy = mouseY - ((body.y * TILT) + cameraOffset.y);
    let distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < body.radius + 20) {
      showPlanetInfo(body);
      isPaused = true;
      break;
    }
  }
});

// ⌨️ SPACE
window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    isPaused = !isPaused;
  }
});

// 📦 MODAL
const overlay = document.getElementById("overlay");
const closeBtn = document.getElementById("closeBtn");

function showPlanetInfo(body) {
  const title = document.getElementById("modalTitle");
  const text = document.getElementById("modalText");

  title.textContent = body.name.toUpperCase();
  text.textContent = planetData[body.name] || "No data available.";

  overlay.classList.add("active");
  isPaused = true;
}

// ❌ CLOSE
closeBtn.onclick = (e) => {
  e.stopPropagation();
  overlay.classList.remove("active");
  isPaused = false;
};

// 🌌 OUTSIDE CLICK
overlay.onclick = (e) => {
  if (e.target.id === "overlay") {
    overlay.classList.remove("active");
    isPaused = false;
  }
};