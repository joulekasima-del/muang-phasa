// The 🏮 emoji is a round Chinese lantern. Sanuk Lands' lanterns are Lanna (Chiang Mai) ones,
// so wherever the game writes 🏮 on the page it shows our own pixel lantern instead
// (lannaLanternSmall in pixelkit.ts). The text keeps the emoji, so copy and paste still work.

import { lannaLanternSmall } from './pixelkit';

const KHOM = '🏮';
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'OPTION', 'TITLE', 'INPUT']);

function swap(node: Text) {
  const parent = node.parentElement;
  if (!parent || SKIP.has(parent.tagName) || parent.isContentEditable || parent.closest('.khom')) return;
  const parts = (node.data ?? '').split(KHOM);
  if (parts.length < 2) return;
  const frag = document.createDocumentFragment();
  parts.forEach((p, i) => {
    if (i) {
      const s = document.createElement('span');
      s.className = 'khom';
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', KHOM);
      s.dataset.e = KHOM; // copy-and-paste still gives the emoji
      frag.append(s);
    }
    if (p) frag.append(p);
  });
  node.replaceWith(frag);
}

function sweep(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return swap(root as Text);
  if (!(root instanceof Element) || SKIP.has(root.tagName)) return;
  if (!root.textContent?.includes(KHOM)) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => ((n as Text).data.includes(KHOM) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
  const found: Text[] = [];
  while (walk.nextNode()) found.push(walk.currentNode as Text);
  found.forEach(swap);
}

/** Show our Lanna lantern for every 🏮 on the page, now and whenever the page changes. */
export function watchKhom() {
  document.documentElement.style.setProperty('--khom', `url(${lannaLanternSmall(0).toDataURL()})`);
  sweep(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') swap(m.target as Text);
      else m.addedNodes.forEach(sweep);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
