import './style.css';
import Phaser from 'phaser';
import { SERVER_URL, type App } from './app';
import { WorldScene } from './scene';
import { loadProfile, saveProfile, loadSettings, saveSettings, loadSafety } from './storage';
import { askVoice, askHouseRules, RULES_V } from './onboarding';
import { runArrival } from './arrival';
import { setMyVoice } from './speech';
import { initUI } from './ui';
import { setUiLang } from './i18n';
import { Net } from './net';
import { Voice } from './voice';
import { Sound } from './sound';
import { watchThaiSpacing } from './thai';
import { watchKhom } from './khom';
import { installKeys } from './keys';
import { syncDown, startAutoSave } from './account';

/**
 * A fresh start for everyone: the first time a browser opens this version, its save is
 * cleared, so every player begins again at the Sky Ferry. Settings (music, language), the
 * block list and the browser's key are kept. Change RESET_ID to do it again.
 * 2026-12-09: Two Gates replaced the old story. 2026-12-10: the new voices and look.
 */
const RESET_ID = '2026-12-10-from-the-start';
function freshStart() {
  try {
    if (localStorage.getItem('mp.reset') === RESET_ID) return;
    const keep = new Set(['mp_settings', 'mp_safety', 'mp_browser_key']);
    for (const k of Object.keys(localStorage)) if ((k.startsWith('mp') || k.startsWith('thai-talk-breaks')) && !keep.has(k)) localStorage.removeItem(k);
    localStorage.setItem('mp.reset', RESET_ID);
  } catch {
    /* blocked storage: nothing saved to clear */
  }
}

async function start() {
  freshStart();
  watchThaiSpacing(); // Thai text always gets room for its stacked marks
  watchKhom(); // 🏮 shows as our own Lanna lantern
  installKeys(); // arrows + Enter for choices and windows
  // Wait (briefly) for the Thai-friendly font so names render nicely.
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);

  await syncDown(); // signed in: a newer save from another device comes down first
  let profile = loadProfile();
  const settings = loadSettings();
  // the music starts on the title screen, so the sound is made first
  const sound = new Sound();
  sound.setMusic(settings.music, settings.musicVol);
  sound.setSfx(settings.sfx);
  const isNew = !profile;
  profile = await runArrival(sound, profile); // the title screen; for new players also the Sky Ferry and check-in
  if (isNew) {
    saveProfile(profile);
    settings.uiLang = profile.native;
    saveSettings(settings);
  }
  if (!profile.voice) {
    profile.voice = await askVoice(profile.native);
    saveProfile(profile);
  }
  // the house rules and the age question (again whenever the rules change)
  if (profile.rulesV !== RULES_V) {
    profile.adult = await askHouseRules(profile.native);
    profile.rulesV = RULES_V;
    saveProfile(profile);
  }
  setMyVoice(profile.voice);
  setUiLang(settings.uiLang);
  startAutoSave(); // signed in: your game is saved to your account as you play

  const net = new Net(SERVER_URL);
  const app: App = {
    profile,
    settings,
    learning: profile.native === 'th' ? 'en' : 'th',
    net,
    voice: new Voice(net),
    sound,
    joy: { x: 0, y: 0 },
    modalOpen: false,
    nameOf: () => '?',
    seatName: () => null,
    chess: new Map(),
    metas: new Map(),
    plays: new Map(),
    safety: loadSafety(),
    hiddenIds: new Set(),
    player: () => undefined,
    players: () => [],
    mapInfo: () => null,
    travel: () => {},
    isNight: () => false,
  };
  initUI(app);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#7cb35b',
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
