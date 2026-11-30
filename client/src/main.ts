import './style.css';
import Phaser from 'phaser';
import { SERVER_URL, type App } from './app';
import { WorldScene } from './scene';
import { loadProfile, saveProfile, loadSettings, saveSettings, loadSafety } from './storage';
import { runOnboarding } from './onboarding';
import { initUI } from './ui';
import { setUiLang } from './i18n';
import { Net } from './net';
import { Voice } from './voice';

async function start() {
  // Wait (briefly) for the Thai-friendly font so names render nicely.
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);

  let profile = loadProfile();
  const settings = loadSettings();
  if (!profile) {
    profile = await runOnboarding();
    saveProfile(profile);
    settings.uiLang = profile.native;
    saveSettings(settings);
  }
  setUiLang(settings.uiLang);

  const net = new Net(SERVER_URL);
  const app: App = {
    profile,
    settings,
    learning: profile.native === 'th' ? 'en' : 'th',
    net,
    voice: new Voice(net),
    joy: { x: 0, y: 0 },
    modalOpen: false,
    nameOf: () => '?',
    seatName: () => null,
    chess: new Map(),
    safety: loadSafety(),
    player: () => undefined,
  };
  initUI(app);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#3a7d98',
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    input: { activePointers: 3 },
    scene: [new WorldScene(app)],
  });
  // Handy for debugging in the browser console during development only.
  if (import.meta.env.DEV) Object.assign(window, { mp: { game, app } });
}

void start();
