// The fresh town (docs/open-town-vision.md): a new, open town for learning Thai or English,
// built from Sanuk Lands' own art, voices and Thai text rules. Open /fresh.html.

import './fresh.css';
import Phaser from 'phaser';
import { FreshScene, ev } from './scene';
import { load, begin, forget, S } from './lang';
import { setup, initUI } from './ui';
import { setMyVoice } from '../speech';
import { watchThaiSpacing } from '../thai';
import { Sound } from '../sound';

async function start() {
  watchThaiSpacing(); // Thai text always gets room for its stacked marks
  if (new URLSearchParams(location.search).has('new')) {
    forget();
    history.replaceState(null, '', location.pathname); // so a reload doesn't start over again
  }
  if (!load()) begin(await setup());
  document.documentElement.lang = S!.track === 'th' ? 'en' : 'th';
  setMyVoice(S!.g);
  const sound = new Sound();
  const scene = new FreshScene();
  ev.once('ready', () => initUI(scene, sound));
  new Phaser.Game({
    type: Phaser.WEBGL,
    parent: 'game',
    pixelArt: true,
    backgroundColor: '#7fc1d6',
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    scene: [scene],
  });
  (window as unknown as { __fresh: unknown }).__fresh = scene; // for looking around while testing
}

void start();
