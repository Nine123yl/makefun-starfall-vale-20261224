// Keyboard, mouse and touch input, kept separate from game rules.

export class InputController {
  constructor(canvas, onFirstGesture) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.mouse = { x: 0, y: 0, down: false, inside: false };
    this.touch = { active: false, startX: 0, startY: 0, x: 0, y: 0, vectorX: 0, vectorY: 0 };
    this.onFirstGesture = onFirstGesture;
    this.gestureSeen = false;
    this.bindKeyboard();
    this.bindPointer();
  }

  noteGesture() {
    if (!this.gestureSeen) {
      this.gestureSeen = true;
      this.onFirstGesture?.();
    }
  }

  bindKeyboard() {
    window.addEventListener("keydown", (event) => {
      const gameKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"];
      if (gameKeys.includes(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.keys.add(event.code);
      this.noteGesture();
    });
    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });
    window.addEventListener("blur", () => {
      this.keys.clear();
      this.mouse.down = false;
      this.touch.active = false;
    });
  }

  canvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  bindPointer() {
    this.canvas.addEventListener("pointermove", (event) => {
      const point = this.canvasPoint(event);
      this.mouse.x = point.x;
      this.mouse.y = point.y;
      this.mouse.inside = true;
      if (this.touch.active && event.pointerType === "touch") {
        this.touch.x = point.x;
        this.touch.y = point.y;
        const dx = point.x - this.touch.startX;
        const dy = point.y - this.touch.startY;
        const length = Math.hypot(dx, dy);
        const scale = length > 58 ? 58 / length : 1;
        this.touch.vectorX = (dx * scale) / 58;
        this.touch.vectorY = (dy * scale) / 58;
      }
    });
    this.canvas.addEventListener("pointerdown", (event) => {
      const point = this.canvasPoint(event);
      this.mouse = { ...point, down: true, inside: true };
      this.noteGesture();
      this.canvas.setPointerCapture?.(event.pointerId);
      if (event.pointerType === "touch") {
        this.touch = {
          active: true, startX: point.x, startY: point.y,
          x: point.x, y: point.y, vectorX: 0, vectorY: 0,
        };
      } else {
        this.clicks.push({ ...point, button: event.button, pointerType: event.pointerType });
      }
    });
    const release = (event) => {
      const point = this.canvasPoint(event);
      this.mouse.down = false;
      if (event.pointerType === "touch" && this.touch.active) {
        const travel = Math.hypot(point.x - this.touch.startX, point.y - this.touch.startY);
        if (travel < 18) this.clicks.push({ ...point, button: 0, pointerType: "touch" });
        this.touch.active = false;
        this.touch.vectorX = 0;
        this.touch.vectorY = 0;
      }
    };
    this.canvas.addEventListener("pointerup", release);
    this.canvas.addEventListener("pointercancel", release);
    this.canvas.addEventListener("pointerleave", () => {
      this.mouse.inside = false;
    });
    this.canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  }

  isDown(...codes) {
    return codes.some((code) => this.keys.has(code));
  }

  consumePressed(code) {
    if (!this.pressed.has(code)) return false;
    this.pressed.delete(code);
    return true;
  }

  consumeClicks() {
    const clicks = this.clicks;
    this.clicks = [];
    return clicks;
  }

  movementVector() {
    let x = 0;
    let y = 0;
    if (this.isDown("KeyA", "ArrowLeft")) x -= 1;
    if (this.isDown("KeyD", "ArrowRight")) x += 1;
    if (this.isDown("KeyW", "ArrowUp")) y -= 1;
    if (this.isDown("KeyS", "ArrowDown")) y += 1;
    if (this.touch.active) {
      x += this.touch.vectorX;
      y += this.touch.vectorY;
    }
    const length = Math.hypot(x, y);
    if (length > 1) {
      x /= length;
      y /= length;
    }
    return { x, y, magnitude: Math.min(1, length) };
  }

  endFrame() {
    this.pressed.clear();
  }
}
