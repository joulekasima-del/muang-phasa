// The English Gate story as phone calls for the Voice Studio (voice-lab/call.html): each
// mission's lines in order, so you answer the person talking to you, the way you'd really say it.
//   cd client && npx tsx ../scripts/call-list.ts > calls.json
import { audioKey, type VoiceG } from '../client/src/audiokey.ts';
import SCRIPT from '../client/src/gatescript.json' with { type: 'json' };
import { MISSIONS, SPEAKERS, VOICES, personal } from '../client/src/gatesdata.ts';

interface Line { who: string; say?: string; stage?: string; learn?: string; rom?: string; mean?: string }
const lines = SCRIPT.lines as Record<string, Line>;
const me = (g: VoiceG) => ({ name: '', country: '', g });
/** One of "สวัสดีครับ · สวัสดีค่ะ" (or a ครับ/ค่ะ line) for this voice. */
const said = (text: string, g: VoiceG) => personal(text, 'th', me(g));

const g: VoiceG = (process.env.STUDIO_VOICE as VoiceG) || 'f';
const calls = MISSIONS.en.map((m) => {
  const turns = (SCRIPT.missions as Record<string, { lines: string[] }>)[m.id]?.lines.flatMap((id) => {
    const l = lines[id];
    if (!l) return [];
    const name = l.who === 'you' ? 'You' : SPEAKERS[l.who]?.en ?? l.who;
    const context = [l.stage, l.say].filter(Boolean).join(' · ');
    if (!l.learn || /\[/.test(l.learn)) return context ? [{ id, who: l.who, name, context }] : [];
    // who says it in the game: you (in your voice), or a character in theirs
    const voice: VoiceG = l.who === 'you' ? g : (VOICES[l.who] ?? 'f');
    const th = said(l.learn, voice);
    const rom = l.rom ? l.rom.split(' · ')[voice === 'm' ? 0 : l.rom.split(' · ').length - 1] : '';
    return [{
      id,
      who: l.who,
      name,
      context,
      th,
      rom: personal(rom, 'rom', me(voice)),
      en: l.mean ?? '',
      // the file the game plays for this line, and whether it's one you can voice (a woman's Thai line)
      key: audioKey(th, 'th', voice),
      mine: l.who === 'you',
      yours: voice === g,
    }];
  }) ?? [];
  return { id: m.id, title: m.title.en, th: m.title.th, turns };
});
console.log(JSON.stringify(calls.filter((c) => c.turns.some((t) => 'key' in t && t.yours)), null, 1));
