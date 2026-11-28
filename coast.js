// Each coastal vignette plays in three frames.
const coastStories = [
  [
    ["渔舟离岸，妻子站在石阶上送行。", "A fisher sets out as his wife waves from the steps."],
    ["渔网沉入浪间，岸上的灯亮了。", "The net sinks. A lantern glows on shore."],
    ["他收网归来，两人一起把鱼篓提上岸。", "Home again, they lift the catch ashore together."]
  ],
  [
    ["济州海女系好网兜，身旁漂着浮球。", "A Jeju haenyeo ties her net bag beside her float."],
    ["她屏息下潜，从岩缝间采集贝类。", "Holding her breath, she dives for shellfish among the rocks."],
    ["她浮出水面换气，把收获装进网兜。", "She surfaces for air and slips her catch into the net."]
  ],
  [
    ["南洋清晨，岛民划着一船水果出发。", "At first light, an island vendor paddles out with fruit."],
    ["两船靠拢，旅人挑中一串香蕉。", "The boats draw alongside. A traveller chooses bananas."],
    ["果篮递过船舷，小舟掉头驶回岛湾。", "The basket changes hands. The little boat turns for home."]
  ],
  [
    ["雾起了，守塔人提灯上楼。", "Fog rolls in and the keeper climbs the lighthouse steps."],
    ["灯塔亮起，远处的小船看见了航标。", "The beacon lights and a distant boat finds its bearing."],
    ["小船驶进港湾，守塔人在窗边挥手。", "The boat enters harbour and the keeper waves from the window."]
  ],
  [
    ["潮水退去，一只幼龟爬出沙窝。", "At low tide, a hatchling crawls out of the sand."],
    ["一道浪涌到脚边，把它托离沙滩。", "A wave reaches its flippers and lifts it off the beach."],
    ["幼龟划过浪尖，游进开阔海面。", "The hatchling paddles over the waves and into open water."]
  ],
  [
    ["清晨见潮，船匠推出刚修好的木船。", "With the morning tide, a shipwright launches a repaired boat."],
    ["船帆迎风鼓起，木船绕过湾口。", "The sail fills and the boat rounds the headland."],
    ["试航顺利，木船载着船匠回到码头。", "Sea trial complete, the boat carries the shipwright back to the pier."]
  ]
];
const storyFigure = document.getElementById("coastal-story");
const drawing = storyFigure.querySelector(".story-drawing");
const captions = storyFigure.querySelector("figcaption");
const waves = '<path class="sketch-wave" d="M-8 65q9-4 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0M-6 75q8-3 16 0t16 0m12 0q8-3 16 0t16 0m10 0q8-3 16 0t16 0"/>';
const hull = '<path d="M-17 0q17 5 35-2l-7 8h-18Z"/>';
const human = '<circle cy="-14" r="3"/><path d="M0-10v8m0-6 6 4m-6 2-4 5m4-5 4 5"/>';
const basket = '<path d="M-5 0h10l-2 6h-6Zm1 0q4-9 8 0"/>';
const at = (x,y,art)=>'<g transform="translate('+x+' '+y+')">'+art+'</g>';
const boat = (x,art)=>at(x,59,'<g class="sketch-boat">'+hull+at(0,-1,human)+art+'</g>');
function drawCoast(scene, beat) {
  if (scene === 0) {
    const steps = '<path d="M0 51h17v3h9v4h8v4h8M1 45V32l9-8 10 8v14M6 42v-8h6v8"/>';
    const lamp = beat === 0 ? '' : '<circle cx="24" cy="33" r="3" fill="#d89433"/>';
    const net = beat === 1 ? '<path class="sketch-net" d="m5-5 12 12 10 14-14-4-6-11m8 4 8 8m-12-3 9 1"/>' : '';
    return steps + at(20,49,human) + lamp + (beat===2 ? at(37,52,human)+at(28,52,basket)+at(58,59,hull) : boat(beat===0?54:101,net));
  }
  if (scene === 1) {
    const shoreline = '<path d="M0 48q12-6 20 1l13 10M0 85q26-14 41-5t35 3 27-3 34 0 23 1"/>';
    const float = '<ellipse cx="78" cy="52" rx="6" ry="4" fill="#d89433"/><path d="m74 55 1 10q5 6 10-1l-3-10m-6 5 7 3"/>';
    const diver = beat === 1 ? '<g class="sketch-dive"><circle cx="106" cy="69" r="3"/><path d="m102 68-10-6-6 2-6-4m12 2-7-6-5 1m21 12 6 5 5 1"/></g>' : at(beat===0?61:86,60,human);
    return shoreline+float+diver+(beat===2?'<path d="M80 60q3-5 5 0l-3 2Z"/>':'');
  }
  if (scene === 3) {
    const tower = '<path d="M0 62h38M9 62l5-36h13l5 36M12 26h17v-8l-8-6-9 6Zm8 1v-5"/>';
    const beam = '<path class="sketch-wave" d="m28 22 99-14m-99 14 107 16" stroke="#ce8d36"/>';
    return tower + (beat ? beam : at(23,54,human)) + (beat ? boat(beat===1?126:57,"") : "");
  }
  if (scene === 4) {
    const beach = '<path d="M0 56q18-7 28 2l22 22H0M7 51l3-3m6 3 4-2"/>';
    const turtle = '<g class="sketch-boat"><ellipse rx="9" ry="5"/><circle cx="12" r="2.8"/><path d="m2-4 5-6m-5 14 5 5m-12-12-5-4m5 10-6 3"/></g>';
    return beach+at([22,68,116][beat],[56,66,63][beat],turtle);
  }
  if (scene === 5) {
    const pier = '<path d="M0 54h34v12M4 54v16m22-16v17M3 52v-9l10-8 12 8v9"/>';
    const sail = '<path d="M4 0v-24l12 19H4m-2-15-10 15H2" fill="#e7cd9f"/>';
    return pier+boat([48,105,43][beat],beat?sail:"");
  }
  const island = '<path d="M0 54q14-10 31 0M12 49l4-17m-8 2q6-7 9-2 6-6 11 1m-11-1q5 0 7 7m-7-7q-6 0-10 6"/>';
  const launch = '<path d="m96 53 52-4-8 13h-32Zm9 0V41h25l9 9m-27-9v-5h12v5"/>';
  const fruit = '<path d="M-12-4q4 3 8-2-1 9-8 5Z" fill="#d9aa46"/>';
  return island+launch+boat([42,82,49][beat],beat===2?'':fruit)+(beat===0?'':at(104,48,human))+(beat===2?at(111,47,basket):'');
}
let panel = 0;
let storyVisible = false;
let storyTimer;
function paintStory() {
  const english = document.documentElement.lang === "en";
  const scene = Math.floor(panel/3);
  const beat = panel%3;
  drawing.innerHTML = '<svg viewBox="0 0 150 90" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+waves+drawCoast(scene,beat)+'</svg>';
  captions.textContent = coastStories[scene][beat][english?1:0];
  storyFigure.classList.toggle("playing", !reducedMotion.matches && storyVisible);
}
function advanceStory() { moveStory(1); }
function moveStory(step) {
  const frameCount = coastStories.length * 3;
  panel = (panel + step + frameCount) % frameCount;
  paintStory();
}
function runStory() {
  clearInterval(storyTimer);
  if (!reducedMotion.matches && storyVisible && !document.hidden) storyTimer = setInterval(advanceStory,4500);
  paintStory();
}
document.getElementById("next-story").addEventListener("click", () => {
  advanceStory();
  runStory();
});
document.getElementById("previous-story").addEventListener("click", () => {
  moveStory(-1);
  runStory();
});
new IntersectionObserver(([entry])=>{storyVisible=entry.isIntersecting;runStory();}).observe(storyFigure);
reducedMotion.addEventListener("change",runStory);
document.addEventListener("visibilitychange",runStory);
paintStory();
document.getElementById("book").onclick = () => document.getElementById("booking").showModal();
