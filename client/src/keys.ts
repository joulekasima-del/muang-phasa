// Playing with a keyboard: arrow keys move between the choices or buttons on screen, Enter
// (or Space) picks one, and Escape closes a window. Walking with the arrows still works
// whenever nothing is open.
//
// - Story box (arrival and chapters): Enter / Space / → shows the next line; when there are
//   answers to choose from, ↑ ↓ (or ← →) move between them and Enter picks one.
// - Windows (the modal): ↑ ↓ ← → move between its buttons, Enter presses the highlighted
//   one (or the main button when nothing is highlighted yet), Escape closes the window.
// - The title screen: ↑ ↓ move between its buttons, Enter presses.

/** On screen (getClientRects also counts position: fixed screens, unlike offsetParent). */
const visible = (el: Element | null): el is HTMLElement => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
const usable = (b: HTMLButtonElement) => visible(b) && !b.disabled && !b.hidden;

function typing(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
}

/** Moves the keyboard highlight among `buttons` by `step`, starting from the main one. */
function move(buttons: HTMLButtonElement[], step: number) {
  if (!buttons.length) return;
  const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
  const start = at >= 0 ? at + step : Math.max(0, buttons.findIndex((b) => b.classList.contains('primary')));
  const next = buttons[(start + buttons.length) % buttons.length];
  next.focus();
  next.scrollIntoView({ block: 'nearest' });
}

const ARROWS: Record<string, number> = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };

function onKey(e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey || typing(e.target)) return;
  const k = e.key;
  const pick = k === 'Enter' || k === ' ';
  const handled = () => {
    e.preventDefault();
    e.stopPropagation(); // the game must not also walk or act
  };

  // 1. The story box: answers to choose from, or the next line
  const boxes = [...document.querySelectorAll('.arr-box')].filter(visible);
  const box = boxes[boxes.length - 1];
  if (box) {
    const choices = [...box.querySelectorAll<HTMLButtonElement>('.arr-choices button[data-i]')].filter(usable);
    if (choices.length) {
      if (k in ARROWS) {
        handled();
        if (!choices.includes(document.activeElement as HTMLButtonElement)) return void choices[0].focus();
        return move(choices, ARROWS[k]);
      }
      if (pick) {
        handled();
        const on = choices.includes(document.activeElement as HTMLButtonElement) ? (document.activeElement as HTMLButtonElement) : choices[0];
        return on.click();
      }
      return;
    }
    if (pick || k === 'ArrowRight' || k === 'ArrowDown') {
      handled();
      box.click();
    }
    return;
  }

  // 2. A window
  const modal = document.getElementById('modal');
  if (modal && !modal.hidden) {
    if (k === 'Escape') {
      handled();
      return modal.querySelector<HTMLButtonElement>('.x')?.click();
    }
    const buttons = [...modal.querySelectorAll<HTMLButtonElement>('.modal-body button')].filter(usable);
    if (k in ARROWS) {
      handled();
      return move(buttons, ARROWS[k]);
    }
    if (pick) {
      const focused = document.activeElement as HTMLElement | null;
      if (focused && modal.contains(focused) && focused.tagName === 'BUTTON') {
        handled();
        return focused.click();
      }
      const main = buttons.find((b) => b.classList.contains('primary'));
      if (main) {
        handled();
        main.click();
      }
    }
    return;
  }

  // 3. The title screen and other full-screen arrival steps
  const arrival = [...document.querySelectorAll('.arrival')].filter(visible).pop();
  if (arrival) {
    const buttons = [...arrival.querySelectorAll<HTMLButtonElement>('button')].filter((b) => usable(b) && !b.classList.contains('arr-music'));
    if (k in ARROWS && buttons.length) {
      handled();
      return move(buttons, ARROWS[k]);
    }
    if (pick) {
      handled();
      const focused = document.activeElement;
      if (focused?.tagName === 'BUTTON' && arrival.contains(focused)) return void (focused as HTMLButtonElement).click();
      if (buttons.length) return void buttons[0].click(); // e.g. "Continue as …"
      arrival.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); // "Tap to begin"
    }
  }
}

let installed = false;
export function installKeys() {
  if (installed) return;
  installed = true;
  window.addEventListener('keydown', onKey, true);
}
