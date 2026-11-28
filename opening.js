const opening = document.getElementById("opening");
const product = document.getElementById("product");
const invitation = document.getElementById("invitation");
const ship = document.getElementById("ship");
const dialogue = document.getElementById("dialogue");
const narration = document.getElementById("narration");
const nextLine = document.getElementById("next-line");
const canvas = document.getElementById("ocean");
const sea = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const lines = [
  ["行至陆地的尽头，", "人为什么还想往前一步？"],
  ["风从岸上吹来。", "有人抬头辨星，有人解开缆绳。", "郑和的船队，也曾这样", "告别熟悉的港湾。"],
  ["可海从不许诺归期。", "有时，抬头不见月，", "唯有一道骇人的闪电，", "照见四下漫无涯际的空茫。"],
  ["风浪过去，", "仍有人把见过的海岸画进图里，", "把没找到的答案", "留给下一次远航。"],
  ["这一回，握舵的人是你。", "逐光舸，等你启航。"]
];

const englishLines = [
  ["At the land’s edge,", "what draws us one step further?"],
  ["Wind blows from the shore.", "One sailor reads the stars; another casts off.", "Zheng He’s fleet, too,", "once left a familiar harbour."],
  ["The sea promises no return.", "Sometimes the moon is lost.", "A single bolt of lightning", "reveals a vast and empty sea."],
  ["When the storm passes,", "someone still draws the coast on a chart", "and leaves the unanswered questions", "for another voyage."],
  ["This time, the helm is yours.", "Chasing Light awaits."]
];
const art = document.getElementById("scene-art");
art.innerHTML = `
<svg class="star-reader" viewBox="0 0 120 120"><path d="M89 12v20m-10-10h20M58 40q-13-7-18 4t8 15q12 1 13-11l5-4-8-4Zm-9 19-7 25-21 20m22-19 22 19M45 68l18 5 17-13M45 68l-18 18"/></svg>
<svg class="rope-handler" viewBox="0 0 120 120"><path d="M47 35q13-9 20 4t-7 16q-11 1-13-11l-5-5 5-4Zm12 21 14 25 19 22M72 82l-27 21M64 65l-21 8-17-9M67 70l-19 13-20-13M28 63q-18 16-12 33t23 5q8-10-12-12m-16 15h96"/></svg>
<svg class="storm-boat" viewBox="0 0 150 90"><path d="M15 57q53 14 124-8l-25 25H38L15 57Zm54 4V15l36 38H69m0-35L45 53h24"/><path d="M0 82q18-12 36 0t36 0 36 0 36 0"/></svg>
<svg class="coastlines" viewBox="0 0 660 300"><path d="M23 83 44 56 81 49 97 28 156 28 184 49 218 42 227 61 191 88 178 114 153 122 141 156 162 176 155 184 121 163 110 140 79 126 59 99ZM198 24l43-16 42 12-15 39-31 14-17-28ZM158 178l27-13 35 10 34 26-17 29-15 9-14 36-20 15-8-29-13-28-7-29ZM277 99l31-12 19 11 24-4 12 13-12 12 20 13 26-7 21 22-22 15-8 36-27 34-20-4-12-40-39-18-18-37ZM309 88l19-24 39-5 20-30 53-8 33 13 37-8 37 13 24-3 56 24-17 26-31 5-26 27-24 14-4 27-23-7-15 20-16 1-12-28-23 15-13 28-25-41-30 1-17-20-22-10-9-18ZM508 179l25 11 21 1 17 16-32-4-15-13ZM522 229l35-16 27 10 15 29-10 16-35-5-27 10-19-13ZM618 262l12-15m-5 29 15-8M411 221l-4 19-11 8"/></svg>`;
art.insertAdjacentHTML("beforeend", `<svg class="chart-detail" viewBox="0 0 660 300" aria-hidden="true">
  <defs><pattern id="chart-grid" width="44" height="30" patternUnits="userSpaceOnUse"><path d="M44 0H0V30" stroke-width=".5"/></pattern></defs>
  <rect x="15" y="10" width="630" height="280" fill="url(#chart-grid)" stroke-width=".65"/>
  <g transform="translate(534 207)"><circle r="32"/><circle r="23"/><path d="M0-42 6-6 42 0 6 6 0 42-6 6-42 0-6-6Z M0-32V32M-32 0H32M-19-19l38 38m0-38-38 38"/></g>
  <path class="chart-course" d="M551 137Q553 162 527 179T477 192Q443 187 423 151T389 125Q366 109 313 110T279 57Q220 64 164 105"/>
  <g fill="currentColor"><circle cx="551" cy="137" r="3"/><circle cx="527" cy="179" r="3"/><circle cx="389" cy="125" r="3"/><circle cx="313" cy="110" r="3"/><circle cx="279" cy="57" r="3"/><circle cx="164" cy="105" r="3"/></g>
</svg>`);
const burst = document.getElementById("starburst");
for (let index = 0; index < 18; index++) {
  const ray = document.createElement("i");
  ray.style.setProperty("--angle", index * 20 + "deg");
  ray.style.setProperty("--reach", (15 + index % 4 * 7) + "vmin");
  burst.append(ray);
}
const wake = [];
let lastWake = 0;
const nightStars = Array.from({length: 92}, (_, index) => [
  ((index * 367) % 997) / 997,
  ((index * 271) % 991) / 991,
  ((index * 97) % 139) / 139
]);

let line = -1;
let storm = false;
let timer;
let frame;
let sceneStart = performance.now();

function showLine(index) {
  clearTimeout(timer);
  if (index === lines.length) {
    startBurst();
    return;
  }
  line = index;
  storm = index === 2;
  opening.dataset.scene = String(index);
  sceneStart = performance.now();
  narration.classList.remove("arrive");
  const english = document.documentElement.lang === "en";
  narration.replaceChildren(...(english ? englishLines : lines)[index].map((phrase, position) => {
    const row = document.createElement("span");
    row.className = "narration-row";
    row.style.setProperty("--line-delay", Math.min(position, 3) * 130 + "ms");
    const accent = (index === 0 && position === 1) ? "人" :
      (index === 4 && position === 0) ? "你" : "";
    if (accent && !english) {
      const at = phrase.indexOf(accent);
      const initial = document.createElement("span");
      initial.className = "narration-initial";
      initial.textContent = accent;
      row.append(phrase.slice(0, at), initial, phrase.slice(at + 1));
    } else {
      row.textContent = phrase;
    }
    return row;
  }));
  void narration.offsetWidth;
  narration.classList.add("arrive");
  const label = index === lines.length - 1 ? "进入航线" : "继续下一幕";
  const nextLabel = english ? englishCopy[label] : label;
  nextLine.setAttribute("aria-label", nextLabel);
  nextLine.title = nextLabel;
  if (!reducedMotion.matches || index === lines.length - 1) {
    timer = setTimeout(() => showLine(index + 1), index === lines.length - 1 ? 2000 : storm ? 9200 : 7400);
  }
}

function startBurst() {
  clearTimeout(timer);
  if (burst.classList.contains("active")) return;
  if (reducedMotion.matches) {
    showProduct();
    return;
  }
  burst.classList.add("active");
  timer = setTimeout(showProduct, 960);
}

function showProduct() {
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  opening.hidden = true;
  opening.classList.remove("lightning");
  burst.classList.remove("active");
  product.hidden = false;
  product.classList.add("reveal");
  document.getElementById("product-title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function startDialogue() {
  if (opening.hidden || ship.hidden) return;
  ship.hidden = true;
  invitation.hidden = true;
  dialogue.hidden = false;
  showLine(0);
  nextLine.focus({ preventScroll: true });
}

ship.addEventListener("click", startDialogue);
ship.addEventListener("animationend", (event) => {
  if (event.animationName === "north") startDialogue();
});
nextLine.addEventListener("click", () => showLine(line + 1));
document.getElementById("skip").addEventListener("click", showProduct);
document.getElementById("replay").addEventListener("click", () => {
  if (location.hash) history.replaceState(history.state, "", location.href.split("#")[0]);
  product.hidden = true;
  opening.hidden = false;
  ship.hidden = false;
  invitation.hidden = false;
  dialogue.hidden = true;
  storm = false;
  delete opening.dataset.scene;
  wake.length = 0;
  lastWake = 0;
  window.scrollTo(0, 0);
  ship.focus({ preventScroll: true });
  frame = requestAnimationFrame(drawSea);
});

function drawNightSky(width, time, horizon, chartScene) {
  const halo = sea.createRadialGradient(width / 2, horizon, 0, width / 2, horizon, width * .66);
  halo.addColorStop(0, chartScene ? "#f4c78e2d" : "#7bd3ce25");
  halo.addColorStop(.4, "#509cb524");
  halo.addColorStop(1, "#14233100");
  sea.fillStyle = halo;
  sea.fillRect(0, 0, width, horizon);
  sea.fillStyle = "#e0ecdf";
  for (const [x, y, brightness] of nightStars) {
    sea.globalAlpha = (.15 + brightness * .47) * (.83 + .17 * Math.sin(time * .7 + x * 29));
    sea.beginPath();
    sea.arc(x * width, y * horizon * .95, .4 + brightness * .65, 0, Math.PI * 2);
    sea.fill();
  }
  sea.globalAlpha = 1;
}

function drawStarReflection(width, height, time, horizon, chartScene) {
  const color = chartScene ? "#ffe0a6" : "#cceee5";
  sea.strokeStyle = color;
  for (let index = 0; index < 40; index++) {
    const depth = (index / 40) ** 1.55;
    const x = width / 2 + Math.sin(index * 2.27 + time * .72) * (7 + depth * width * .095);
    const y = horizon + depth * (height - horizon);
    const shimmer = .5 + .5 * Math.sin(index * 3.4 - time * 1.3);
    const length = (4 + depth * width * .12) * (.2 + shimmer * .8);
    sea.globalAlpha = (.045 + shimmer * .23) * (1 - depth * .55);
    sea.lineWidth = .65 + depth * 1.1;
    sea.beginPath();
    sea.moveTo(x - length / 2, y);
    sea.quadraticCurveTo(x, y + 2 * depth, x + length / 2, y);
    sea.stroke();
  }
  sea.globalAlpha = 1;
}

function drawSea(now) {
  if (opening.hidden) return;
  const {clientWidth: width, clientHeight: height} = canvas;
  const dpi = Math.min(devicePixelRatio, 2);
  if (canvas.width !== Math.round(width * dpi) || canvas.height !== Math.round(height * dpi)) {
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
  }
  sea.setTransform(dpi, 0, 0, dpi, 0, 0);
  const t = reducedMotion.matches ? 0 : now / 1000;
  const sky = sea.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, storm ? "#000000" : "#04070d");
  sky.addColorStop(.4, storm ? "#020305" : "#0a1821");
  sky.addColorStop(1, storm ? "#030509" : "#10343e");
  sea.fillStyle = sky;
  sea.fillRect(0, 0, width, height);

  const horizon = height * .43;
  const chartScene = opening.dataset.scene === "3";
  if (!storm) {
    drawNightSky(width, t, horizon, chartScene);
    const x = width / 2;
    const y = height * .145;
    const glow = sea.createRadialGradient(x, y, 0, x, y, 26);
    glow.addColorStop(0, "#fff1b699");
    glow.addColorStop(1, "#fff1b600");
    sea.fillStyle = glow;
    sea.fillRect(x - 26, y - 26, 52, 52);
    sea.fillStyle = "#fff1ce";
    sea.fillRect(x - .65, y - 4, 1.3, 8);
    sea.fillRect(x - 3, y - .5, 6, 1);
    sea.font = "11px system-ui";
    sea.textAlign = "center";
    sea.fillStyle = "#d9c9a0";
    sea.fillText(document.documentElement.lang === "en" ? "Polaris" : "北极星", x, y + 21);
  }

  const elapsed = now - sceneStart;
  const impact = storm && !reducedMotion.matches
    ? Math.exp(-(((elapsed - 690) / 310) ** 2)) : 0;
  sea.save();
  if (storm) {
    const cornerWidth = Math.min(width * .48, 460);
    sea.beginPath();
    sea.rect(0, height * .71, cornerWidth, height * .29);
    sea.clip();
    sea.translate(0, height * .71);
    sea.scale(cornerWidth / width, .29);
  }
  for (let row = 0; row < 32; row++) {
    const depth = (row / 31) ** 1.6;
    const base = height * (.43 + depth * .59);
    const speed = storm ? 3.3 : .8;
    sea.beginPath();
    for (let x = 0; x <= width + 12; x += 12) {
      const swell = Math.sin(x / (55 + depth * 60) + row * .58 - t * speed);
      const ripple = Math.sin(x / 34 - row * .25 + t * speed * .7);
      const cross = Math.sin(x / (28 + depth * 77) - row * .83 + t * speed * .6);
      const envelope = .56 + .44 * Math.sin(x / 155 + row * .19 + t * .45);
      const surge = Math.sin(row * .78 - t * speed + x / 230) * depth;
      const y = base + (swell * envelope + ripple * .26 + cross * .4 + surge * .75)
        * (storm ? (12 + depth * 102) * (1 + impact * 1.7) : 3 + depth * 18);
      if (x === 0) sea.moveTo(x, y);
      else sea.lineTo(x, y);
    }
    sea.strokeStyle = storm ? "rgba(194,211,224," + (.11 + depth * .33) + ")" : "rgba(121,185,190," + (.08 + depth * .29) + ")";
    sea.lineWidth = .6 + depth * .95;
    sea.stroke();
  }

  for (let column = -4; column <= 4; column++) {
    sea.beginPath();
    for (let step = 0; step <= 30; step++) {
      const depth = step / 30;
      const lateral = column * width * (.032 + depth * .16);
      const drift = Math.sin(depth * 18 + column * 1.5 - t * (storm ? 3 : 1.1));
      const x = width / 2 + lateral + drift * depth * (storm ? 48 : 27);
      const y = height * (.49 + depth * .54);
      if (step === 0) sea.moveTo(x, y);
      else sea.lineTo(x, y);
    }
    sea.strokeStyle = storm ? "rgba(158,189,209," + (.17 + impact * .25) + ")" : "#7dbbbe23";
    sea.lineWidth = 1;
    sea.stroke();
  }

  sea.restore();
  if (!storm) drawStarReflection(width, height, t, horizon, chartScene);

  if (!ship.hidden && !reducedMotion.matches && now - lastWake > 135) {
    const box = ship.getBoundingClientRect();
    const surface = canvas.getBoundingClientRect();
    wake.push({ x: box.left - surface.left + box.width / 2,
      y: box.top - surface.top + box.height * .66, size: box.width, born: now });
    lastWake = now;
  }
  while (wake.length && now - wake[0].born > 3100) wake.shift();
  wake.forEach(({ x, y, size, born }) => {
    const age = (now - born) / 3100;
    sea.strokeStyle = "rgba(198,243,245," + (.55 * (1 - age) ** 2) + ")";
    sea.lineWidth = 1.25;
    for (const side of [-1, 1]) {
      const spread = size * (.23 + age * .37);
      sea.beginPath();
      sea.moveTo(x + side * spread, y);
      sea.quadraticCurveTo(x + side * (spread + 8), y + 5, x + side * (spread + 18), y + 9);
      sea.stroke();
      for (let fleck = 1; fleck <= 3; fleck++) {
        const scatter = size * age * (.35 + fleck * .11);
        sea.fillStyle = "rgba(210,246,244," + (.42 * (1 - age) ** 2) + ")";
        sea.beginPath();
        sea.arc(x + side * (spread + scatter + fleck * 2), y + age * 13 + fleck * 2, 1.55 - age, 0, Math.PI * 2);
        sea.fill();
      }
    }
  });

  const flash = (elapsed > 520 && elapsed < 730) || (elapsed > 3600 && elapsed < 3810);
  const lightning = storm && flash && !reducedMotion.matches;
  opening.classList.toggle("lightning", lightning);
  if (lightning) {
    sea.fillStyle = "#adc7ff26";
    sea.fillRect(0, 0, width, height);
    const x = width * .77;
    sea.strokeStyle = "#ebefff";
    sea.shadowColor = "#d4e3ff";
    sea.shadowBlur = 32;
    sea.lineWidth = 3.5;
    sea.beginPath();
    sea.moveTo(x + 28, -5);
    sea.lineTo(x - 24, height * .15);
    sea.lineTo(x + 2, height * .145);
    sea.lineTo(x - 52, height * .31);
    sea.lineTo(x - 21, height * .26);
    sea.lineTo(x - 64, height * .41);
    sea.stroke();
    sea.lineWidth = 1.4;
    sea.beginPath();
    sea.moveTo(x - 24, height * .15);
    sea.lineTo(x - 89, height * .20);
    sea.lineTo(x - 76, height * .26);
    sea.lineTo(x - 130, height * .33);
    sea.moveTo(x - 52, height * .31);
    sea.lineTo(x - 12, height * .39);
    sea.lineTo(x - 43, height * .46);
    sea.moveTo(x - 21, height * .26);
    sea.lineTo(x + 52, height * .31);
    sea.lineTo(x + 67, height * .39);
    sea.stroke();
    sea.shadowBlur = 0;
  }
  frame = requestAnimationFrame(drawSea);
}

frame = requestAnimationFrame(drawSea);
