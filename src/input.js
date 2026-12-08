export class Input {
  constructor(actions, blocked) {
    this.keys = new Set();
    this.actions = actions;
    this.blocked = blocked;
    this.started = 0;
    this.evadeAt = -Infinity;
    this.dartConsumed = false;
    window.addEventListener("keydown", (e) => {
      if (this.blocked()) return;
      if (
        [
          "Space",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Tab",
        ].includes(e.code)
      )
        e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      const now = performance.now();
      if (e.code === 'KeyF') {
        this.started=now;
        this.dartConsumed=now-this.evadeAt<=100&&!!actions.dart?.();
      } else if (e.code === 'Space') {
        actions.evade();
        this.evadeAt=now;
        if(this.keys.has('KeyF')&&!this.dartConsumed&&now-this.started<=100)
          this.dartConsumed=!!actions.dart?.();
      } else this.press(e.code);
    });
    window.addEventListener("keyup", (e) => {
      const had = this.keys.delete(e.code);
      if (e.code === "KeyF" && had && !this.blocked() && !this.dartConsumed)
        actions.strike(performance.now() - this.started >= 420);
    });
    window.addEventListener("blur", () => {
      this.clear();
      actions.pause();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.clear();
        actions.pause();
      }
    });
  }
  press(code) {
    const map = {
      Space: "evade",
      KeyQ: "active",
      KeyE: "interact",
      Enter: "interact",
      Escape: "pause",
      KeyI: "pause",
      KeyR: "lock",
      KeyM: "map",
    };
    if (map[code]) this.actions[map[code]]();
  }
  clear() {
    this.keys.clear();
    this.started = 0;
    this.evadeAt = -Infinity;
    this.dartConsumed = false;
  }
  sample() {
    const k = this.keys;
    return {
      x:
        (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) -
        (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0),
      y:
        (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) -
        (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0),
      guard: k.has("KeyG"),
      sprint: k.has("ShiftLeft") || k.has("ShiftRight"),
    };
  }
}
