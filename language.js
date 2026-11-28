const companyGuide = document.getElementById("company");
const companyButton = document.getElementById("open-company");
companyButton.addEventListener("click", () => {
  companyGuide.hidden = false;
  companyButton.setAttribute("aria-expanded", "true");
  document.getElementById("company-title").focus({preventScroll:true});
  companyGuide.scrollIntoView({block:"start"});
});
document.getElementById("hide-company").addEventListener("click", () => {
  companyGuide.hidden = true;
  companyButton.setAttribute("aria-expanded", "false");
  companyButton.focus();
});

// Capture the original rendered text once so switching preserves open panels and scroll targets.
const translatedNodes = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode;
  if (node.parentElement.closest("[data-bilingual], #map-stop, #narration, script, style")) continue;
  const original = node.data;
  const key = original.trim();
  if (Object.hasOwn(englishCopy, key)) {
    translatedNodes.push([node, original, original.replace(key, englishCopy[key])]);
  }
}
const translatedLabels = [];
for (const element of document.querySelectorAll("[title], [aria-label]")) {
  if (element.id === "next-line") continue;
  for (const attribute of ["title", "aria-label"]) {
    const value = element.getAttribute(attribute);
    if (value && Object.hasOwn(englishCopy, value)) translatedLabels.push([element, attribute, value, englishCopy[value]]);
  }
}
function setLanguage(language) {
  const english = language === "en";
  document.documentElement.lang = language;
  document.title = english ? "Chasing Light · Legends at Sea" : "逐光舸 · 海上传奇";
  for (const [node, zh, en] of translatedNodes) node.data = english ? en : zh;
  for (const [element, attr, zh, en] of translatedLabels) element.setAttribute(attr, english ? en : zh);
  document.querySelectorAll("[data-lang]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.lang === language)));
  const selected = document.querySelector(".ports [aria-pressed='true']");
  if (selected) {
    const port = portNames[Number(selected.dataset.port)];
    document.getElementById("map-stop").textContent = english ? englishCopy[port] : port;
  }
  if (!opening.hidden && !dialogue.hidden && line >= 0 && line < lines.length && !burst.classList.contains("active")) showLine(line);
  paintStory();
  try { localStorage.setItem("chasing-light-language", language); } catch {}
}
document.querySelectorAll("[data-lang]").forEach(button => button.addEventListener("click", () => setLanguage(button.dataset.lang)));
try { if (localStorage.getItem("chasing-light-language") === "en") setLanguage("en"); } catch {}

function openSharedSection() {
  const id = location.hash.slice(1);
  if (!/^(stops|voyage|deck-guide|station-\d+|passage-\d+|voyage-day-\d+)$/.test(id)) return;
  const target = document.getElementById(id);
  if (!target) return;
  if (product.hidden) showProduct();
  for (let section = target; section && section !== product; section = section.parentElement) {
    if (section instanceof HTMLDetailsElement) section.open = true;
  }
  requestAnimationFrame(() => {
    if (target.id !== location.hash.slice(1)) return;
    target.scrollIntoView({block: "start"});
  });
}
if (document.readyState === "complete") openSharedSection();
else window.addEventListener("load", openSharedSection, {once: true});
window.addEventListener("hashchange", openSharedSection);
