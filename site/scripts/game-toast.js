const DEFAULT_DURATION = 4200;

export class GameToastFramework {
  #region;
  #active = new Set();

  constructor(region) {
    if (!region) throw new Error("GameToastFramework requires a notification region.");
    this.#region = region;
  }

  show({ title = "NOTICE", message, kind = "info", duration = DEFAULT_DURATION, dismissible = true } = {}) {
    if (!message) throw new TypeError("A toast message is required.");
    const toast = document.createElement("article");
    toast.className = "game-toast";
    toast.dataset.kind = kind;
    toast.setAttribute("role", kind === "error" ? "alert" : "status");

    const accent = document.createElement("span");
    accent.className = "toast-accent";
    const body = document.createElement("div");
    const heading = document.createElement("h3");
    heading.className = "toast-title";
    heading.textContent = title;
    const copy = document.createElement("p");
    copy.className = "toast-message";
    copy.textContent = message;
    body.append(heading, copy);
    toast.append(accent, body);

    let timer;
    const dismiss = () => {
      if (!this.#active.has(toast)) return;
      clearTimeout(timer);
      this.#active.delete(toast);
      toast.remove();
    };

    if (dismissible) {
      const close = document.createElement("button");
      close.className = "toast-dismiss";
      close.type = "button";
      close.setAttribute("aria-label", "Dismiss notification");
      close.textContent = "×";
      close.addEventListener("click", dismiss, { once: true });
      toast.append(close);
    } else {
      toast.append(document.createElement("span"));
    }

    this.#region.append(toast);
    this.#active.add(toast);
    if (Number.isFinite(duration) && duration > 0) timer = setTimeout(dismiss, duration);
    return Object.freeze({ dismiss });
  }

  info(message, options = {}) { return this.show({ ...options, message, kind: "info" }); }
  success(message, options = {}) { return this.show({ ...options, message, kind: "success" }); }
  warning(message, options = {}) { return this.show({ ...options, message, kind: "warning" }); }
  error(message, options = {}) { return this.show({ ...options, message, kind: "error" }); }
}

export const gameToasts = new GameToastFramework(document.querySelector("#toast-region"));
window.GameToastFramework = GameToastFramework;
window.gameToasts = gameToasts;
