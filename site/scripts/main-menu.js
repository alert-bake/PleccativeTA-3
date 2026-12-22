import { gameToasts } from "./game-toast.js";

const $ = (selector) => document.querySelector(selector);
const settings = { experimentalSkyExistence: false, killRendering: false, showFps: false };
const PROFILE_KEY = "pleccative.device-profile.v1";
const CONTROL_KEY = "pleccative.control-overrides.v1";
const profiles = {
  phone: { orientation: "landscape", input: "touch", scale: "compact", buttonLayout: { moveLeft: "12px", moveBottom: "14px", heightRight: "12px", heightBottom: "14px" } },
  tablet: { orientation: "landscape", input: "touch", scale: "expanded", buttonLayout: { moveLeft: "24px", moveBottom: "24px", heightRight: "24px", heightBottom: "24px" } },
  computer: { orientation: "landscape", input: "keyboard", scale: "desktop", buttonLayout: null }
};
const menuShell = $("#menu-shell");
const settingsOverlay = $("#settings-overlay");
const fpsCounter = $("#fps-counter");
const fpsValue = $("#fps-value");
const touchControls = $("#touch-controls");
let activeProfile = "phone";
let controlOverrides = {};

try {
  const stored = localStorage.getItem(PROFILE_KEY);
  if (Object.hasOwn(profiles, stored)) activeProfile = stored;
  controlOverrides = JSON.parse(localStorage.getItem(CONTROL_KEY) || "{}") || {};
} catch { /* Storage can be unavailable; in-memory defaults remain usable. */ }

function publishSetting(name, value) {
  window.dispatchEvent(new CustomEvent("pleccative:setting-change", {
    detail: { name, value, settings: { ...settings } }
  }));
}

function setTab(tab) {
  for (const name of ["graphics", "device", "debug"]) {
    const selected = name === tab;
    $(`#${name}-tab`).classList.toggle("active", selected);
    $(`#${name}-tab`).setAttribute("aria-selected", String(selected));
    $(`#${name}-panel`).hidden = !selected;
  }
}

function resolveControls(profile) {
  const defaults = profiles[profile];
  return Object.freeze({ ...defaults, ...(controlOverrides[profile] || {}) });
}

function applyDeviceProfile(profile, { requestLock = false } = {}) {
  if (!Object.hasOwn(profiles, profile)) return;
  activeProfile = profile;
  document.documentElement.dataset.deviceProfile = profile;
  const controls = resolveControls(profile);
  document.documentElement.dataset.inputMode = controls.input;
  document.documentElement.dataset.controlScale = controls.scale;
  touchControls.hidden = controls.input !== "touch" || !document.body.classList.contains("is-playing");
  const layout = controls.buttonLayout || {};
  for (const [key, value] of Object.entries(layout)) {
    touchControls.style.setProperty(`--touch-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, value);
  }
  for (const button of document.querySelectorAll("[data-device-profile]")) {
    button.setAttribute("aria-pressed", String(button.dataset.deviceProfile === profile));
  }
  $("#device-status").textContent = `${profile.toUpperCase()} PROFILE · ${controls.orientation.toUpperCase()} · ${controls.input.toUpperCase()} CONTROLS`;
  try { localStorage.setItem(PROFILE_KEY, profile); } catch { /* Profile still applies for this session. */ }

  if (requestLock) {
    try {
      if (typeof screen.orientation?.lock === "function") {
        Promise.resolve(screen.orientation.lock(controls.orientation)).catch(() => {
          gameToasts.info("This browser rejected orientation locking. Rotate the device manually; the game remains usable.", { title: "ORIENTATION FALLBACK" });
        });
      } else {
        gameToasts.info("This browser does not support orientation locking. Rotate the device manually; the game remains usable.", { title: "ORIENTATION FALLBACK" });
      }
    } catch {
      gameToasts.info("Orientation locking is unavailable here. Rotate the device manually; the game remains usable.", { title: "ORIENTATION FALLBACK" });
    }
  }
  window.dispatchEvent(new CustomEvent("pleccative:device-profile-change", {
    detail: { profile, controls, overrides: { ...(controlOverrides[profile] || {}) } }
  }));
}

function setControlOverride(profile, patch) {
  if (!Object.hasOwn(profiles, profile) || !patch || typeof patch !== "object") return false;
  const previous = controlOverrides[profile] || {};
  controlOverrides[profile] = {
    ...previous,
    ...patch,
    ...(patch.buttonLayout ? {
      buttonLayout: {
        ...(profiles[profile].buttonLayout || {}),
        ...(previous.buttonLayout || {}),
        ...patch.buttonLayout
      }
    } : {})
  };
  try { localStorage.setItem(CONTROL_KEY, JSON.stringify(controlOverrides)); } catch { /* In-memory override remains active. */ }
  if (profile === activeProfile) applyDeviceProfile(profile);
  return true;
}

$("#play-button").addEventListener("click", () => {
  applyDeviceProfile(activeProfile, { requestLock: true });
  settingsOverlay.hidden = true;
  menuShell.hidden = true;
  $("#exit-game-button").hidden = false;
  touchControls.hidden = resolveControls(activeProfile).input !== "touch";
  document.body.classList.add("is-playing");
  window.dispatchEvent(new CustomEvent("pleccative:game-start"));
});
$("#exit-game-button").addEventListener("click", () => {
  window.dispatchEvent(new CustomEvent("pleccative:game-stop"));
  document.body.classList.remove("is-playing");
  menuShell.hidden = false;
  $("#exit-game-button").hidden = true;
  touchControls.hidden = true;
});
$("#settings-button").addEventListener("click", () => {
  settingsOverlay.hidden = false;
  setTab("graphics");
  $("#graphics-tab").focus();
});
$("#close-settings").addEventListener("click", () => { settingsOverlay.hidden = true; });
settingsOverlay.addEventListener("click", (event) => {
  if (event.target === settingsOverlay) settingsOverlay.hidden = true;
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !settingsOverlay.hidden) settingsOverlay.hidden = true;
  else if (event.key === "Escape" && document.body.classList.contains("is-playing")) $("#exit-game-button").click();
});

for (const tab of ["graphics", "device", "debug"]) {
  $(`#${tab}-tab`).addEventListener("click", () => setTab(tab));
}
for (const button of document.querySelectorAll("[data-device-profile]")) {
  button.addEventListener("click", () => applyDeviceProfile(button.dataset.deviceProfile, { requestLock: true }));
}

const controls = [
  ["#sky-toggle", "experimentalSkyExistence"],
  ["#kill-rendering-toggle", "killRendering"],
  ["#fps-toggle", "showFps"]
];
for (const [selector, key] of controls) {
  $(selector).addEventListener("change", (event) => {
    settings[key] = event.currentTarget.checked;
    publishSetting(key, settings[key]);
    if (key === "showFps") fpsCounter.hidden = !settings.showFps;
    if (key === "killRendering") gameToasts.warning(settings.killRendering
      ? "Scene rendering has been paused. The interface remains active."
      : "Scene rendering has been resumed.", { title: "RENDER STATE" });
    if (key === "experimentalSkyExistence") gameToasts.info(settings.experimentalSkyExistence
      ? "Experimental sky background and fog enabled."
      : "Experimental sky background and fog disabled.", { title: "GRAPHICS SETTING" });
  });
}

window.addEventListener("pleccative:fps", (event) => {
  const value = Number(event.detail?.fps);
  fpsValue.textContent = Number.isFinite(value) && value >= 0 ? String(Math.round(value)) : "--";
});

window.PleccativeMenu = Object.freeze({
  getSettings: () => ({ ...settings }),
  isRenderingPaused: () => settings.killRendering,
  getDeviceProfile: () => activeProfile,
  getControls: () => resolveControls(activeProfile),
  setControlOverride,
  clearControlOverride: (profile) => {
    if (!Object.hasOwn(profiles, profile)) return false;
    delete controlOverrides[profile];
    try { localStorage.setItem(CONTROL_KEY, JSON.stringify(controlOverrides)); } catch {}
    if (profile === activeProfile) applyDeviceProfile(profile);
    return true;
  }
});

applyDeviceProfile(activeProfile);
setTab("graphics");
