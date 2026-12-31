const components = [...document.querySelectorAll("[data-category]")];
const filters = [...document.querySelectorAll("[data-filter]")];
const filterStatus = document.querySelector("#filter-status");

for (const filter of filters) {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;
    for (const option of filters) {
      option.setAttribute("aria-pressed", String(option === filter));
    }
    let visibleCount = 0;
    for (const component of components) {
      const matches = category === "all" || component.dataset.category === category;
      component.hidden = !matches;
      if (matches) visibleCount += 1;
    }
    filterStatus.textContent = `显示 ${visibleCount} 个组件`;
  });
}

for (const button of document.querySelectorAll("[data-press]")) {
  const status = button.parentElement.querySelector("[data-press-status]");
  let presses = 0;
  button.addEventListener("click", () => {
    presses += 1;
    status.textContent = `已点击 ${presses} 次`;
  });
}

const liveSwitch = document.querySelector("#live-switch");
const switchState = document.querySelector("#switch-state");
function syncSwitch() {
  switchState.textContent = liveSwitch.checked ? "预览已开启" : "预览已关闭";
}
liveSwitch.addEventListener("change", syncSwitch);
window.addEventListener("pageshow", syncSwitch);

const loader = document.querySelector("#gallery-loader");
const loaderControl = document.querySelector("#loader-control");
loaderControl.addEventListener("click", () => {
  const paused = loader.toggleAttribute("data-paused");
  loaderControl.textContent = paused ? "播放动效" : "暂停动效";
});

const profileForm = document.querySelector("#profile-form");
const nameInput = document.querySelector("#display-name");
const saveButton = document.querySelector("#save-button");
const status = document.querySelector("#form-status");
const outcomes = document.querySelector(".outcomes");
let saving = false;
let retryPending = false;

function setStatus(state, message) {
  status.dataset.state = state;
  status.textContent = message;
}

function resetResult() {
  retryPending = false;
  saveButton.textContent = "保存资料";
  setStatus("idle", "");
}

outcomes.addEventListener("change", resetResult);
nameInput.addEventListener("input", () => {
  nameInput.setCustomValidity("");
  if (status.dataset.state === "success") resetResult();
});

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (saving) return;

  const displayName = nameInput.value.trim();
  if (!displayName) {
    nameInput.setCustomValidity("请输入显示名称。");
    nameInput.reportValidity();
    return;
  }

  const shouldFail = outcomes.querySelector(":checked").value === "error" && !retryPending;
  saving = true;
  outcomes.disabled = true;
  nameInput.readOnly = true;
  saveButton.setAttribute("aria-disabled", "true");
  saveButton.textContent = "保存中…";
  setStatus("loading", "正在模拟保存，约需一秒。");

  window.setTimeout(() => {
    saving = false;
    outcomes.disabled = false;
    nameInput.readOnly = false;
    saveButton.removeAttribute("aria-disabled");
    retryPending = shouldFail;

    if (shouldFail) {
      saveButton.textContent = "重试保存";
      setStatus("error", "模拟保存失败。已保留输入，可以重试。");
      return;
    }

    saveButton.textContent = "保存资料";
    setStatus("success", `模拟保存成功。显示名称为「${displayName}」。`);
  }, 950);
});
