export const PLUGIN_API_VERSION = "1.0.0";

export class PluginManager {
  #modules;
  #plugins = new Map();
  #locked = false;

  constructor(moduleRegistry) {
    if (!moduleRegistry) throw new Error("PluginManager requires a ModuleRegistry.");
    this.#modules = moduleRegistry;
  }

  register(plugin) {
    if (this.#locked) throw new Error("Plugins must be registered before runtime initialization.");
    if (!plugin || typeof plugin.id !== "string" || !/^[a-z0-9][a-z0-9.-]*\.[a-z0-9][a-z0-9.-]*$/.test(plugin.id)) {
      throw new TypeError("Plugin id must be a namespaced id such as author.example.");
    }
    if (this.#plugins.has(plugin.id)) throw new Error(`Duplicate plugin id: ${plugin.id}`);
    if (typeof plugin.version !== "string" || !/^\d+\.\d+\.\d+/.test(plugin.version)) {
      throw new TypeError("Plugin version must use semantic version format, such as 1.0.0.");
    }

    const requestedMajor = String(plugin.apiVersion ?? "").split(".")[0];
    const supportedMajor = PLUGIN_API_VERSION.split(".")[0];
    if (requestedMajor !== supportedMajor) {
      throw new Error(`Plugin "${plugin.id}" targets API ${plugin.apiVersion}; this runtime supports ${PLUGIN_API_VERSION}.`);
    }
    if (!Array.isArray(plugin.modules) || plugin.modules.length === 0) {
      throw new TypeError("A plugin must provide at least one module.");
    }

    const moduleIds = new Set();
    for (const module of plugin.modules) {
      if (!module || typeof module.id !== "string" || !module.id.startsWith(`${plugin.id}.`)) {
        throw new TypeError(`Every module id must begin with "${plugin.id}."`);
      }
      if (moduleIds.has(module.id) || this.#modules.has(module.id)) {
        throw new Error(`Duplicate module id: ${module.id}`);
      }
      if (module.dependencies !== undefined && (!Array.isArray(module.dependencies) || module.dependencies.some((id) => typeof id !== "string"))) {
        throw new TypeError(`Plugin module "${module.id}" dependencies must be an array of module IDs.`);
      }
      moduleIds.add(module.id);
      for (const method of ["initialize", "update", "dispose"]) {
        if (module[method] !== undefined && typeof module[method] !== "function") {
          throw new TypeError(`Plugin module "${module.id}" has a non-function ${method} hook.`);
        }
      }
    }

    for (const module of plugin.modules) this.#modules.register(module);
    this.#plugins.set(plugin.id, Object.freeze({
      id: plugin.id,
      version: plugin.version,
      apiVersion: PLUGIN_API_VERSION,
      moduleIds: Object.freeze([...moduleIds])
    }));
    return this;
  }

  lock() {
    this.#locked = true;
  }

  get pluginIds() {
    return [...this.#plugins.keys()];
  }

  get manifests() {
    return [...this.#plugins.values()];
  }
}
