// Kebun Musim — input: keyboard and mouse, translated into game intents.
// This module only reads events; main.js decides what each intent does.

/** Wire the canvas and window to the callbacks in `hooks`. */
export function bindInput(canvas, hooks) {
  const keyMap = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (keyMap[event.code]) {
      event.preventDefault();
      hooks.onMove(keyMap[event.code]);
      return;
    }
    if (event.code >= 'Digit1' && event.code <= 'Digit6') {
      hooks.onSelectSeed(Number(event.code.slice(-1)) - 1);
      return;
    }
    if (event.code === 'KeyN') { hooks.onEndDay(); return; }
    if (event.code === 'KeyR') { hooks.onRefill(); return; }
    if (event.code === 'KeyB') { hooks.onBuy(); return; }
    if (event.code === 'KeyM') { hooks.onMute(); return; }
    if (event.code === 'Space') { event.preventDefault(); hooks.onAction(); }
  });

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    hooks.onClick(x, y);
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    hooks.onHover(x, y);
  });
}

/** Arrow-key step: how far one key press walks the gardener. */
export const KEY_STEP = 90;
