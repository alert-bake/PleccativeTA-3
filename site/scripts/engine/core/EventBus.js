export class EventBus {
  #listeners = new Map();

  on(type, listener) {
    if (typeof listener !== "function") throw new TypeError("Event listener must be a function.");
    const listeners = this.#listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.#listeners.set(type, listeners);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) this.#listeners.delete(type);
    };
  }

  emit(type, detail = {}) {
    for (const listener of this.#listeners.get(type) ?? []) listener(detail);
  }

  clear() {
    this.#listeners.clear();
  }
}
