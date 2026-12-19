// Keyboard + mouse steering. Arrows / A,D bank and pitch, W,S throttle,
// mouse position steers toward the cursor, P pause, H help, M mute.
export class FlightInput {
  constructor(canvas, onAction) {
    this.keys = new Set(); this.mouse = null; this.onAction = onAction;
    addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.onAction(e.key);
      this.keys.add(e.key.toLowerCase());
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse = { x: (e.clientX - r.left) / r.width * 2 - 1, y: -((e.clientY - r.top) / r.height * 2 - 1) };
    });
    canvas.addEventListener('pointerdown', () => this.onAction('Enter'));
  }
  steer() {
    let x = 0, y = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) x += 1;
    if (this.keys.has('arrowup')) y += 1;
    if (this.keys.has('arrowdown')) y -= 1;
    return { x, y, throttleUp: this.keys.has('w'), throttleDown: this.keys.has('s') };
  }
}
