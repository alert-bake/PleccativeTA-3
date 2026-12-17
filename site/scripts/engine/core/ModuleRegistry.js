export class ModuleRegistry {
  #modules = new Map();
  #initialized = [];
  #ordered = [];
  #locked = false;

  register(module) {
    if (this.#locked) throw new Error("Modules cannot be registered after runtime initialization.");
    if (!module || typeof module.id !== "string" || !module.id.trim()) {
      throw new TypeError("Every module needs a non-empty string id.");
    }
    if (this.#modules.has(module.id)) throw new Error(`Duplicate module id: ${module.id}`);
    this.#modules.set(module.id, Object.freeze({
      id: module.id,
      dependencies: [...(module.dependencies ?? [])],
      initialize: module.initialize ?? (() => {}),
      update: module.update ?? (() => {}),
      dispose: module.dispose ?? (() => {})
    }));
    return this;
  }

  #resolveOrder() {
    const ordered = [];
    const visiting = new Set();
    const visited = new Set();

    const visit = (id) => {
      if (visited.has(id)) return;
      if (visiting.has(id)) throw new Error(`Module dependency cycle detected at "${id}".`);
      const module = this.#modules.get(id);
      if (!module) throw new Error(`Missing module dependency: "${id}".`);
      visiting.add(id);
      for (const dependency of module.dependencies) visit(dependency);
      visiting.delete(id);
      visited.add(id);
      ordered.push(module);
    };

    for (const id of this.#modules.keys()) visit(id);
    return ordered;
  }

  async initializeAll(context) {
    this.#locked = true;
    this.#ordered = this.#resolveOrder();
    try {
      for (const module of this.#ordered) {
        await module.initialize(context);
        this.#initialized.push(module);
        context.events.emit("module:initialized", { id: module.id });
      }
    } catch (error) {
      await this.disposeAll(context);
      throw error;
    }
  }

  updateAll(deltaSeconds, context) {
    for (const module of this.#initialized) module.update(deltaSeconds, context);
  }

  async disposeAll(context) {
    for (const module of [...this.#initialized].reverse()) {
      try {
        await module.dispose(context);
      } finally {
        context.events.emit("module:disposed", { id: module.id });
      }
    }
    this.#initialized.length = 0;
    this.#locked = false;
  }

  get moduleIds() {
    return this.#ordered.map((module) => module.id);
  }
}
