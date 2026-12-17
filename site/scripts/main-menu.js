import { gameToasts } from "./game-toast.js";

const $ = (selector) => document.querySelector(selector);
const settings = {
  experimentalSkyExistence: false,
  killRendering: false,
  showFps: false
};

const settingsOverlay = $("#settings-overlay");
const fpsCounter = $("#fps-counter");
const fpsValue = $("#fps-value");

function publishSetting(name, value) {
  window.dispatchEvent(new CustomEvent("pleccative:setting-change", {
    detail: { name, value, settings: { ...settings } }
  }));
}

function setTab(tab) {
  const graphics = tab === "graphics";
  $("#graphics-tab").classList.toggle("active", graphics);
  $("#debug-tab").classList.toggle("active", !graphics);
  $("#graphics-tab").setAttribute("aria-selected", String(graphics));
  $("#debug-tab").setAttribute("aria-selected", String(!graphics));
  $("#graphics-panel").hidden = !graphics;
  $("#debug-panel").hidden = graphics;
}

$("#play-button").addEventListener("click", () => {
  gameToasts.info("The game is not playable yet. The foundation prototype is still being built.", {
    title: "NOT AVAILABLE"
  });
});

$("#settings-button").addEventListener("click", () => {
  settingsOverlay.hidden = false;
  $("#graphics-tab").focus();
});
$("#close-settings").addEventListener("click", () => { settingsOverlay.hidden = true; });
settingsOverlay.addEventListener("click", (event) => {
  if (event.target === settingsOverlay) settingsOverlay.hidden = true;
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !settingsOverlay.hidden) settingsOverlay.hidden = true;
});

$("#graphics-tab").addEventListener("click", () => setTab("graphics"));
$("#debug-tab").addEventListener("click", () => setTab("debug"));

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
    if (key === "killRendering") {
      gameToasts.warning(settings.killRendering
        ? "Scene rendering has been paused. The interface remains active."
        : "Scene rendering has been resumed.", { title: "RENDER STATE" });
    }
    if (key === "experimentalSkyExistence") {
      gameToasts.info(settings.experimentalSkyExistence
        ? "Experimental sky existence enabled. It will take effect when a scene renderer is connected."
        : "Experimental sky existence disabled.", { title: "GRAPHICS SETTING" });
    }
  });
}

// Runtime integration contract: the renderer listens for setting-change events.
// It reports measured FPS through pleccative:fps. No fake FPS value is displayed.
window.addEventListener("pleccative:fps", (event) => {
  const value = Number(event.detail?.fps);
  fpsValue.textContent = Number.isFinite(value) && value >= 0 ? String(Math.round(value)) : "--";
});

window.PleccativeMenu = Object.freeze({
  getSettings: () => ({ ...settings }),
  isRenderingPaused: () => settings.killRendering
});

setTab("graphics");
