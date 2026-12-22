export const DebugBirdPlayerController = {
  id: "pleccative.debug-bird-player-controller",
  dependencies: ["pleccative.world-map"],

  initialize({ camera }) {
    this.camera = camera;
    this.active = document.body.classList.contains("is-playing");
    this.keys = new Set();
    this.buttons = new Set();
    this.pointer = null;
    this.pointerTarget = null;
    camera.rotation.order = "YXZ";
    this.yaw = camera.rotation.y;
    this.pitch = camera.rotation.x;
    this.speed = 18;
    this.lookSensitivity = 0.004;
    this.forward = new camera.position.constructor();
    this.right = new camera.position.constructor();
    this.movement = new camera.position.constructor();
    this.worldUp = new camera.position.constructor(0, 1, 0);
    this.canvas = document.querySelector("#render-host");

    this.onStart = () => { this.active = true; };
    this.onStop = () => {
      this.active = false;
      this.keys.clear();
      this.buttons.clear();
      this.pointer = null;
      this.pointerTarget = null;
    };
    this.onKeyDown = (event) => {
      if (!this.active) return;
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "q", "e", "arrowup", "arrowdown", "arrowleft", "arrowright", " ", "shift"].includes(key)) {
        event.preventDefault();
        this.keys.add(key);
      }
    };
    this.onKeyUp = (event) => this.keys.delete(event.key.toLowerCase());
    this.onBlur = () => { this.keys.clear(); this.buttons.clear(); this.pointer = null; this.pointerTarget = null; };
    this.onPointerDown = (event) => {
      if (!this.active || event.target.closest?.("button")) return;
      this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      this.pointerTarget = event.target;
      this.pointerTarget.setPointerCapture?.(event.pointerId);
    };
    this.onPointerMove = (event) => {
      if (!this.active || !this.pointer || event.pointerId !== this.pointer.id) return;
      const dx = event.clientX - this.pointer.x;
      const dy = event.clientY - this.pointer.y;
      this.pointer.x = event.clientX;
      this.pointer.y = event.clientY;
      this.yaw -= dx * this.lookSensitivity;
      this.pitch = Math.max(-1.52, Math.min(1.52, this.pitch - dy * this.lookSensitivity));
      this.applyRotation();
    };
    this.onPointerUp = (event) => {
      if (this.pointer?.id === event.pointerId) { this.pointer = null; this.pointerTarget = null; }
    };
    this.onTouchDown = (event) => {
      const button = event.target.closest?.("[data-move]");
      if (!button || !this.active) return;
      event.preventDefault();
      button.setPointerCapture?.(event.pointerId);
      this.buttons.add(button.dataset.move);
    };
    this.onTouchUp = (event) => {
      const button = event.target.closest?.("[data-move]");
      if (button) this.buttons.delete(button.dataset.move);
    };

    window.addEventListener("pleccative:game-start", this.onStart);
    window.addEventListener("pleccative:game-stop", this.onStop);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
    this.canvas.addEventListener("pointercancel", this.onPointerUp);
    document.querySelector("#touch-controls")?.addEventListener("pointerdown", this.onTouchDown);
    document.querySelector("#touch-controls")?.addEventListener("pointerup", this.onTouchUp);
    document.querySelector("#touch-controls")?.addEventListener("pointercancel", this.onTouchUp);
    document.querySelector("#touch-controls")?.addEventListener("lostpointercapture", this.onTouchUp);
    this.applyRotation();
  },

  applyRotation() {
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
  },

  update(deltaSeconds) {
    if (!this.active || !this.camera) return;
    const pressed = (key, touch) => this.keys.has(key) || this.buttons.has(touch);
    const forward = Number(pressed("w", "forward") || pressed("arrowup", "forward")) -
      Number(pressed("s", "back") || pressed("arrowdown", "back"));
    const strafe = Number(pressed("d", "right") || pressed("arrowright", "right")) -
      Number(pressed("a", "left") || pressed("arrowleft", "left"));
    const vertical = Number(pressed("e", "up") || pressed(" ")) -
      Number(pressed("q", "down"));
    if (!forward && !strafe && !vertical) return;

    this.forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    this.movement.set(0, 0, 0)
      .addScaledVector(this.forward, forward)
      .addScaledVector(this.right, strafe)
      .addScaledVector(this.worldUp, vertical);
    if (this.movement.lengthSq() > 1) this.movement.normalize();
    const boost = this.keys.has("shift") ? 2.5 : 1;
    this.camera.position.addScaledVector(this.movement, this.speed * boost * deltaSeconds);
  },

  dispose() {
    window.removeEventListener("pleccative:game-start", this.onStart);
    window.removeEventListener("pleccative:game-stop", this.onStop);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    this.canvas?.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas?.removeEventListener("pointermove", this.onPointerMove);
    this.canvas?.removeEventListener("pointerup", this.onPointerUp);
    this.canvas?.removeEventListener("pointercancel", this.onPointerUp);
    const controls = document.querySelector("#touch-controls");
    controls?.removeEventListener("pointerdown", this.onTouchDown);
    controls?.removeEventListener("pointerup", this.onTouchUp);
    controls?.removeEventListener("pointercancel", this.onTouchUp);
    controls?.removeEventListener("lostpointercapture", this.onTouchUp);
    this.camera = null;
    this.active = false;
    this.keys.clear();
    this.buttons.clear();
  }
};
