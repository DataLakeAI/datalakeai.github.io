const languageButtons = [...document.querySelectorAll("[data-language]")];
const translatedText = [...document.querySelectorAll("[data-en]")].map(element => ({
  element, zh: element.textContent, en: element.dataset.en,
}));
const translatedLabels = [...document.querySelectorAll("[data-en-label]")].map(element => ({
  element, zh: element.getAttribute("aria-label"), en: element.dataset.enLabel,
}));
const description = document.querySelector('meta[name="description"]');
const chineseDescription = description.content;
const languageKey = "datalakeai.ui-lab.language";
let language = "zh-CN";
const localize = (zh, en) => language === "en" ? en : zh;

const components = [...document.querySelectorAll("[data-category]")];
const filters = [...document.querySelectorAll("[data-filter]")];
const filterStatus = document.querySelector("#filter-status");
let filterUsed = false;
function syncFilterFeedback() {
  if (!filterUsed) return;
  const count = components.filter(component => !component.hidden).length;
  filterStatus.textContent = localize(`显示 ${count} 个组件`, `Showing ${count} ${count === 1 ? "component" : "components"}`);
}
for (const filter of filters) {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;
    for (const option of filters) option.setAttribute("aria-pressed", String(option === filter));
    for (const component of components) {
      component.hidden = category !== "all" && component.dataset.category !== category;
    }
    filterUsed = true;
    syncFilterFeedback();
  });
}

const pressButton = document.querySelector("[data-press]");
const pressStatus = document.querySelector("[data-press-status]");
let presses = 0;
function syncPressFeedback() {
  pressStatus.textContent = presses
    ? localize(`已点击 ${presses} 次`, `Pressed ${presses} ${presses === 1 ? "time" : "times"}`)
    : localize("等待操作", "Ready to try");
}
pressButton.addEventListener("click", () => {
  presses += 1;
  syncPressFeedback();
});

const liveSwitch = document.querySelector("#live-switch");
const switchState = document.querySelector("#switch-state");
function syncSwitch() {
  switchState.textContent = liveSwitch.checked ? localize("预览已开启", "Preview on") : localize("预览已关闭", "Preview off");
}
liveSwitch.addEventListener("change", syncSwitch);
window.addEventListener("pageshow", syncSwitch);

const loader = document.querySelector("#gallery-loader");
const loaderControl = document.querySelector("#loader-control");
function syncLoader() {
  loaderControl.textContent = loader.hasAttribute("data-paused")
    ? localize("播放动效", "Resume animation")
    : localize("暂停动效", "Pause animation");
}
loaderControl.addEventListener("click", () => {
  loader.toggleAttribute("data-paused");
  syncLoader();
});

const flipCard = document.querySelector("#flip-demo");
const flipState = document.querySelector("#flip-state");
function syncFlip() {
  flipState.textContent = flipCard.getAttribute("aria-pressed") === "true"
    ? localize("背面", "Back")
    : localize("正面", "Front");
}
flipCard.addEventListener("click", () => {
  flipCard.setAttribute("aria-pressed", String(flipCard.getAttribute("aria-pressed") !== "true"));
  syncFlip();
});

const viewport = document.querySelector("#viewport");
const model = document.querySelector("#model");
const cube = model.querySelector(".cube");
const layers = model.querySelector(".layers");
const angles = document.querySelector("#view-angles");
const sceneButtons = [...document.querySelectorAll("[data-scene]")];
let scene = "cube";
let pitch;
let yaw;
let drag;
function updateRotation(nextPitch, nextYaw) {
  pitch = Math.max(-75, Math.min(75, nextPitch));
  yaw = ((nextYaw + 180) % 360 + 360) % 360 - 180;
  model.style.setProperty("--pitch", `${pitch}deg`);
  model.style.setProperty("--yaw", `${yaw}deg`);
  angles.textContent = `X ${Math.round(pitch)}° / Y ${Math.round(yaw)}°`;
}
function resetView() {
  if (scene === "cube") updateRotation(-24, 34);
  else updateRotation(-32, -28);
}
for (const button of sceneButtons) {
  button.addEventListener("click", () => {
    if (scene === button.dataset.scene) return;
    scene = button.dataset.scene;
    for (const option of sceneButtons) option.setAttribute("aria-pressed", String(option === button));
    cube.hidden = scene !== "cube";
    layers.hidden = scene !== "layers";
    resetView();
  });
}
document.querySelector("#reset-view").addEventListener("click", resetView);
resetView();

viewport.addEventListener("pointerdown", event => {
  if (event.button !== 0 || !event.isPrimary) return;
  viewport.setPointerCapture(event.pointerId);
  viewport.dataset.dragging = "";
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pitch, yaw };
});
viewport.addEventListener("pointermove", event => {
  if (drag?.id !== event.pointerId) return;
  const deltaX = event.clientX - drag.x;
  const deltaY = event.clientY - drag.y;
  updateRotation(drag.pitch - deltaY * .65, drag.yaw + deltaX * .75);
});
viewport.addEventListener("lostpointercapture", event => {
  if (drag?.id !== event.pointerId) return;
  drag = undefined;
  delete viewport.dataset.dragging;
});
const directions = { ArrowUp: [8, 0], ArrowDown: [-8, 0], ArrowLeft: [0, -8], ArrowRight: [0, 8] };
viewport.addEventListener("keydown", event => {
  const direction = directions[event.key];
  if (!direction) return;
  event.preventDefault();
  updateRotation(pitch + direction[0], yaw + direction[1]);
});

const profileForm = document.querySelector("#profile-form");
const nameInput = document.querySelector("#display-name");
const saveButton = document.querySelector("#save-button");
const status = document.querySelector("#form-status");
const outcomes = document.querySelector(".outcomes");
let formState = "idle";
let retryPending = false;
let savedName = "";

function syncFormFeedback() {
  status.dataset.state = formState;
  const labels = {
    idle: localize("保存资料", "Save profile"),
    loading: localize("保存中…", "Saving…"),
    error: localize("重试保存", "Retry save"),
  };
  const messages = {
    idle: "",
    loading: localize("正在模拟保存，约需一秒。", "Simulating a save. This takes about one second."),
    error: localize("模拟保存失败。已保留输入，可以重试。", "The simulated save failed. Your input is still here. Try again."),
    success: localize(`模拟保存成功。显示名称为「${savedName}」。`, `Simulated save complete. Display name: ${savedName}.`),
  };
  saveButton.textContent = labels[formState] ?? labels.idle;
  status.textContent = messages[formState];
}
function resetResult() {
  retryPending = false;
  formState = "idle";
  syncFormFeedback();
}
const missingName = () => localize("请输入显示名称。", "Enter a display name.");

outcomes.addEventListener("change", resetResult);
nameInput.addEventListener("input", () => {
  nameInput.setCustomValidity("");
  if (formState === "success") resetResult();
});

profileForm.addEventListener("submit", event => {
  event.preventDefault();
  if (formState === "loading") return;

  const displayName = nameInput.value.trim();
  if (!displayName) {
    nameInput.setCustomValidity(missingName());
    nameInput.reportValidity();
    return;
  }

  const shouldFail = outcomes.querySelector(":checked").value === "error" && !retryPending;
  outcomes.disabled = true;
  nameInput.readOnly = true;
  saveButton.setAttribute("aria-disabled", "true");
  formState = "loading";
  syncFormFeedback();

  window.setTimeout(() => {
    outcomes.disabled = false;
    nameInput.readOnly = false;
    saveButton.removeAttribute("aria-disabled");
    retryPending = shouldFail;
    formState = shouldFail ? "error" : "success";
    savedName = shouldFail ? "" : displayName;
    syncFormFeedback();
  }, 950);
});

function applyLanguage(nextLanguage) {
  language = nextLanguage === "en" ? "en" : "zh-CN";
  document.documentElement.lang = language;
  document.title = localize("UI/UX 实验室 · DataLakeAI", "Interface Lab · DataLakeAI");
  description.content = localize(chineseDescription, "An interactive lab for exploring CSS 3D, UI components and page feedback.");
  for (const item of translatedText) item.element.textContent = localize(item.zh, item.en);
  for (const item of translatedLabels) item.element.setAttribute("aria-label", localize(item.zh, item.en));
  for (const button of languageButtons) button.setAttribute("aria-pressed", String(button.dataset.language === language));
  if (nameInput.validity.customError) nameInput.setCustomValidity(missingName());
  syncFilterFeedback();
  syncPressFeedback();
  syncSwitch();
  syncLoader();
  syncFlip();
  syncFormFeedback();
}
for (const button of languageButtons) {
  button.addEventListener("click", () => {
    applyLanguage(button.dataset.language);
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // The selected language still applies to the current page.
    }
  });
}
try {
  applyLanguage(localStorage.getItem(languageKey));
} catch {
  applyLanguage(language);
}
