// First visit: Khun Thong welcomes you, asks your language, level and goal,
// then you make your character.

import { birdDataUrl, drawCharPreview, SKINS, HAIR_COLORS, OUTFITS, HAIR_STYLES } from './art';
import { COUNTRIES } from './content';
import type { Profile } from './storage';
import type { Lang, Look } from '../../shared/protocol';
import { esc } from './util';
import type { VoiceG } from './audiokey';

type Bi = { en: string; th: string };

const L = {
  hello: {
    en: "Hello! I'm Khun Thong, a hill myna. We mynas are famous for copying human speech, so I'll be your language buddy!",
    th: 'สวัสดี! ฉันชื่อขุนทอง เป็นนกขุนทองที่เก่งเรื่องเลียนเสียงคน ฉันจะเป็นเพื่อนช่วยฝึกภาษาของคุณเอง!',
  },
  whichLang: { en: 'Which language do you speak?', th: 'คุณพูดภาษาอะไร' },
  level: { en: 'How much {L} do you know?', th: 'คุณรู้{L}มากแค่ไหน' },
  levels: [
    { id: 'beginner', en: '🌱 Just starting', th: '🌱 เพิ่งเริ่ม' },
    { id: 'some', en: '🌿 I know some', th: '🌿 รู้บ้างนิดหน่อย' },
    { id: 'chat', en: '🌳 I can chat', th: '🌳 คุยได้แล้ว' },
  ],
  voice: {
    en: 'Which voice is yours? In Thai, men end polite sentences with ครับ (kráp) and women with ค่ะ (kâ). I’ll use this voice and word in your phrases.',
    th: 'เลือกเสียงของคุณ ฉันจะใช้เสียงนี้อ่านประโยคให้คุณฟัง และใช้ ครับ หรือ ค่ะ ให้ตรงกับคุณ',
  },
  voices: [
    { id: 'm', en: '👨 Male voice · I say ครับ (kráp)', th: '👨 เสียงผู้ชาย · ใช้ ครับ' },
    { id: 'f', en: '👩 Female voice · I say ค่ะ (kâ)', th: '👩 เสียงผู้หญิง · ใช้ ค่ะ' },
  ],
  goal: { en: 'Why are you learning?', th: 'คุณเรียนเพื่ออะไร' },
  goals: [
    { id: 'travel', en: '✈️ Travel', th: '✈️ ท่องเที่ยว' },
    { id: 'friends', en: '🤝 Make friends', th: '🤝 หาเพื่อนใหม่' },
    { id: 'work', en: '💼 Work or study', th: '💼 ทำงานหรือเรียน' },
    { id: 'family', en: '💞 Family or partner', th: '💞 ครอบครัวหรือแฟน' },
    { id: 'fun', en: '🎉 Just for fun', th: '🎉 เรียนสนุกๆ' },
  ],
  makeChar: { en: 'Now, what do you look like?', th: 'ต่อไปมาแต่งตัวละครกัน!' },
  name: { en: 'Your name (or nickname)', th: 'ชื่อ (หรือชื่อเล่น)' },
  country: { en: 'Where are you from?', th: 'คุณมาจากไหน' },
  skin: { en: 'Skin', th: 'สีผิว' },
  hair: { en: 'Hair style', th: 'ทรงผม' },
  hairColor: { en: 'Hair colour', th: 'สีผม' },
  outfit: { en: 'Outfit', th: 'ชุด' },
  rulesTitle: { en: 'How Sanuk Lands works', th: 'สนุกแลนด์เล่นยังไง' },
  rules: [
    { icon: '🚶', en: 'Walk around the town. Mobile: drag anywhere on the screen.', th: 'เดินเที่ยวในเมือง มือถือ: ลากนิ้วบนจอได้เลย' },
    { icon: '🎙️', en: 'Turn on voice, then high five someone: you two can talk when you stand close.', th: 'เปิดเสียงคุย แล้วไฮไฟว์กับใครสักคน พอยืนใกล้กันก็คุยกันได้' },
    { icon: '🔒', en: 'Sit at a table for a private chat. Passers-by can’t hear.', th: 'นั่งที่โต๊ะเพื่อคุยแบบส่วนตัว คนเดินผ่านไม่ได้ยิน' },
    { icon: '🔇', en: 'Mute yourself any time.', th: 'ปิดไมค์ได้ทุกเมื่อ' },
    { icon: '🐦', en: 'Tap me for your passport, your words and practice.', th: 'แตะฉันเพื่อดูพาสปอร์ต คำศัพท์ของคุณ และฝึกคำ' },
  ],
  enter: { en: 'Enter the town', th: 'เข้าเมืองกันเลย' },
  next: { en: 'Next', th: 'ต่อไป' },
  back: { en: 'Back', th: 'ย้อนกลับ' },
  needName: { en: 'Please type a name', th: 'กรุณาใส่ชื่อ' },
};

export function runOnboarding(existing?: Profile | null): Promise<Profile> {
  return new Promise((resolve) => {
    const root = document.getElementById('onboarding')!;
    root.hidden = false;
    const bird = birdDataUrl(5);
    let lang: Lang = existing?.native ?? 'en';
    const tr = (o: Bi) => o[lang];
    const learnName = () => (lang === 'th' ? 'ภาษาอังกฤษ' : 'Thai');

    const prof: Profile = existing
      ? structuredClone(existing)
      : {
          name: '',
          look: { skin: Math.floor(Math.random() * 5), hair: Math.floor(Math.random() * 4), hairColor: Math.floor(Math.random() * 3), outfit: Math.floor(Math.random() * 6) },
          native: 'en',
          country: '',
          level: 'beginner',
          goal: 'friends',
        };

    const card = (birdText: string, body: string) => `
      <div class="ob-card">
        <div class="ob-bird"><img src="${bird}" alt="" /><div class="ob-speech">${birdText}</div></div>
        ${body}
      </div>`;

    const stepLang = () => {
      root.innerHTML = `<div class="ob-brand">Sanuk Lands<small>สนุกแลนด์ · Thai ⇄ English</small></div>` + card(
        `${L.hello.en}<br/><span class="sub">${L.hello.th}</span>`,
        `<h2>${L.whichLang.en}<br/><span class="sub">${L.whichLang.th}</span></h2>
         <div class="ob-choices big">
           <button data-lang="th"><b>🇹🇭 ฉันพูดภาษาไทย</b><small>I speak Thai → เรียนภาษาอังกฤษ</small></button>
           <button data-lang="en"><b>🌏 I speak English</b><small>ฉันพูดภาษาอังกฤษ → learn Thai</small></button>
         </div>`,
      );
      root.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) =>
        b.addEventListener('click', () => {
          lang = b.dataset.lang as Lang;
          prof.native = lang;
          if (!prof.country) prof.country = lang === 'th' ? 'Thailand' : '';
          stepVoice();
        }),
      );
    };

    const choiceStep = (title: string, items: { id: string; en: string; th: string }[], onPick: (id: string) => void, back: () => void) => {
      root.innerHTML = card(
        tr({ en: 'Nice! A few quick questions so I can help you better.', th: 'เยี่ยมเลย! ขอถามสั้นๆ นิดนึงนะ จะได้ช่วยคุณได้ถูกจุด' }),
        `<h2>${title}</h2>
         <div class="ob-choices">${items.map((i) => `<button data-id="${i.id}">${tr(i)}</button>`).join('')}</div>
         <div class="ob-nav"><button class="ghost" data-back>${tr(L.back)}</button></div>`,
      );
      root.querySelectorAll<HTMLButtonElement>('[data-id]').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.id!)));
      root.querySelector('[data-back]')!.addEventListener('click', back);
    };

    const stepVoice = () =>
      choiceStep(
        tr(L.voice),
        L.voices,
        (id) => {
          prof.voice = id as VoiceG;
          stepLevel();
        },
        stepLang,
      );
    const stepLevel = () =>
      choiceStep(
        tr(L.level).replace('{L}', learnName()),
        L.levels,
        (id) => {
          prof.level = id as Profile['level'];
          stepGoal();
        },
        stepVoice,
      );
    const stepGoal = () =>
      choiceStep(
        tr(L.goal),
        L.goals,
        (id) => {
          prof.goal = id;
          stepChar();
        },
        stepLevel,
      );

    const picker = (key: keyof Look, label: Bi, count: number, colors?: string[]) => `
      <div class="ob-pick">
        <span>${tr(label)}</span>
        <div class="swatches">${Array.from({ length: count }, (_, i) =>
          colors
            ? `<button class="sw" data-k="${key}" data-v="${i}" style="background:${colors[i]}"></button>`
            : `<button class="sw num" data-k="${key}" data-v="${i}">${i + 1}</button>`,
        ).join('')}</div>
      </div>`;

    const stepChar = () => {
      root.innerHTML = card(
        tr(L.makeChar),
        `<div class="ob-char">
          <div class="ob-preview"><canvas id="ob-canvas" width="96" height="144"></canvas><button class="ghost small" id="ob-turn">↻</button></div>
          <div class="ob-fields">
            <label>${tr(L.name)}<input id="ob-name" maxlength="16" value="${esc(prof.name)}" autocomplete="nickname" /></label>
            <label>${tr(L.country)}<select id="ob-country">${['', ...COUNTRIES].map((c) => `<option ${c === prof.country ? 'selected' : ''} value="${c}">${c || '—'}</option>`).join('')}</select></label>
            ${picker('skin', L.skin, SKINS.length, SKINS)}
            ${picker('hair', L.hair, HAIR_STYLES)}
            ${picker('hairColor', L.hairColor, HAIR_COLORS.length, HAIR_COLORS)}
            ${picker('outfit', L.outfit, OUTFITS.length, OUTFITS)}
          </div>
        </div>
        <p class="ob-err" id="ob-err"></p>
        <div class="ob-nav"><button class="ghost" data-back>${tr(L.back)}</button><button class="primary" id="ob-next">${tr(L.next)}</button></div>`,
      );
      const cv = root.querySelector<HTMLCanvasElement>('#ob-canvas')!;
      let dir = 0;
      let frame = 0;
      const draw = () => {
        drawCharPreview(cv, prof.look, dir, [1, 0, 2, 0][frame % 4]);
        root.querySelectorAll<HTMLButtonElement>('.sw').forEach((b) => b.classList.toggle('on', prof.look[b.dataset.k as keyof Look] === Number(b.dataset.v)));
      };
      const anim = setInterval(() => {
        frame++;
        draw();
      }, 180);
      draw();
      root.querySelector('#ob-turn')!.addEventListener('click', () => {
        dir = [0, 1, 3, 2][([0, 1, 3, 2].indexOf(dir) + 1) % 4];
        draw();
      });
      root.querySelectorAll<HTMLButtonElement>('.sw').forEach((b) =>
        b.addEventListener('click', () => {
          (prof.look as unknown as Record<string, number>)[b.dataset.k!] = Number(b.dataset.v);
          draw();
        }),
      );
      root.querySelector('[data-back]')!.addEventListener('click', () => {
        clearInterval(anim);
        stepGoal();
      });
      root.querySelector('#ob-next')!.addEventListener('click', () => {
        const name = root.querySelector<HTMLInputElement>('#ob-name')!.value.trim();
        if (!name) {
          root.querySelector('#ob-err')!.textContent = tr(L.needName);
          return;
        }
        prof.name = name;
        prof.country = root.querySelector<HTMLSelectElement>('#ob-country')!.value;
        clearInterval(anim);
        stepRules();
      });
    };

    const stepRules = () => {
      root.innerHTML = card(
        tr({ en: `Lovely to meet you, ${esc(prof.name)}! Here's how things work:`, th: `ยินดีที่ได้รู้จักนะ ${esc(prof.name)}! มาดูวิธีเล่นกัน:` }),
        `<h2>${tr(L.rulesTitle)}</h2>
         <ul class="ob-rules">${L.rules.map((r) => `<li><span>${r.icon}</span>${tr(r)}</li>`).join('')}</ul>
         <div class="ob-nav"><button class="ghost" data-back>${tr(L.back)}</button><button class="primary" id="ob-go">${tr(L.enter)} →</button></div>`,
      );
      root.querySelector('[data-back]')!.addEventListener('click', stepChar);
      root.querySelector('#ob-go')!.addEventListener('click', () => {
        root.hidden = true;
        root.innerHTML = '';
        resolve(prof);
      });
    };

    if (existing) stepChar();
    else stepLang();
  });
}

/** One question for players whose profile was made before voices were added. */
export function askVoice(native: Lang): Promise<VoiceG> {
  return new Promise((resolve) => {
    const root = document.getElementById('onboarding')!;
    root.hidden = false;
    const tr = (o: Bi) => o[native];
    root.innerHTML = `
      <div class="ob-card">
        <div class="ob-bird"><img src="${birdDataUrl(5)}" alt="" /><div class="ob-speech">${tr({ en: 'Something new: words now use your own voice!', th: 'มีของใหม่! ตอนนี้คำศัพท์จะใช้เสียงที่ตรงกับคุณแล้ว' })}</div></div>
        <h2>${tr(L.voice)}</h2>
        <div class="ob-choices">${L.voices.map((v) => `<button data-id="${v.id}">${tr(v)}</button>`).join('')}</div>
      </div>`;
    root.querySelectorAll<HTMLButtonElement>('[data-id]').forEach((b) =>
      b.addEventListener('click', () => {
        root.hidden = true;
        root.innerHTML = '';
        resolve(b.dataset.id as VoiceG);
      }),
    );
  });
}

/** Bump when the house rules change: everyone is asked to agree again. */
export const RULES_V = 1;

const HOUSE: { icon: string; en: string; th: string }[] = [
  { icon: '🔞', en: 'For now, meeting other players is for adults (18+). Under 18? You can play the whole story with Khun Thong, just not with other players yet.', th: 'ตอนนี้การเล่นกับผู้เล่นคนอื่นสำหรับผู้ใหญ่ (18 ปีขึ้นไป) อายุไม่ถึง 18? เล่นเนื้อเรื่องทั้งหมดกับขุนทองได้ แค่ยังเล่นกับคนอื่นไม่ได้' },
  { icon: '🤝', en: 'Be kind. Mistakes are how everyone learns here: laugh with people, never at them.', th: 'ใจดีต่อกัน ที่นี่ทุกคนเรียนจากการพูดผิด หัวเราะไปด้วยกัน ไม่ใช่หัวเราะเยาะ' },
  { icon: '💔', en: 'This is not a dating app. Don’t ask for or share phone numbers, LINE, social media or where you live.', th: 'ที่นี่ไม่ใช่แอปหาคู่ อย่าขอหรือให้เบอร์โทร ไลน์ โซเชียล หรือที่อยู่' },
  { icon: '🙌', en: 'Out in town, voice only opens with someone after you both high five. Tap anyone’s name to mute, block or report them. 🛟 takes you home in one tap.', th: 'ในเมือง จะได้ยินเสียงกันก็ต่อเมื่อไฮไฟว์กันแล้วเท่านั้น แตะชื่อใครก็ได้เพื่อปิดเสียง บล็อก หรือรายงาน ปุ่ม 🛟 พาคุณกลับบ้านในแตะเดียว' },
  { icon: '🔒', en: 'Privacy: no real name or email needed. Your progress stays on this device, or, if you sign in with Google, in your account (we keep only a scrambled code of it, never your email). Voice goes straight between players and is never recorded. To make blocks and reports work, the server keeps a scrambled code of your connection, not your address.', th: 'ความเป็นส่วนตัว: ไม่ต้องใช้ชื่อจริงหรืออีเมล ความคืบหน้าเก็บอยู่ในเครื่องนี้ หรือถ้าเข้าสู่ระบบด้วย Google ก็เก็บไว้ในบัญชีของคุณ (เราเก็บแค่รหัสที่เข้ารหัสแล้ว ไม่เคยเก็บอีเมล) เสียงคุยส่งตรงระหว่างผู้เล่นและไม่มีการบันทึก เพื่อให้การบล็อกและรายงานใช้ได้ เซิร์ฟเวอร์เก็บรหัสที่เข้ารหัสแล้วของการเชื่อมต่อ ไม่ใช่ที่อยู่ของคุณ' },
];

/** The house rules and one age question, before you meet other players. True = 18 or older and agreed. */
export function askHouseRules(native: Lang): Promise<boolean> {
  return new Promise((resolve) => {
    const root = document.getElementById('onboarding')!;
    root.hidden = false;
    const tr = (o: Bi) => o[native];
    root.innerHTML = `
      <div class="ob-card">
        <div class="ob-bird"><img src="${birdDataUrl(5)}" alt="" /><div class="ob-speech">${tr({ en: 'Before you meet other players, the house rules:', th: 'ก่อนไปเจอผู้เล่นคนอื่น มาดูกฎของบ้านกันก่อน' })}</div></div>
        <h2>${tr({ en: 'House rules', th: 'กฎของบ้าน' })}</h2>
        <ul class="ob-rules">${HOUSE.map((r) => `<li><span>${r.icon}</span>${tr(r)}</li>`).join('')}</ul>
        <div class="ob-choices">
          <button data-age="adult"><b>✅ ${tr({ en: 'I’m 18 or older, and I agree', th: 'ฉันอายุ 18 ปีขึ้นไป และยอมรับกฎ' })}</b></button>
          <button data-age="minor">${tr({ en: 'I’m under 18', th: 'ฉันอายุไม่ถึง 18 ปี' })}</button>
        </div>
      </div>`;
    root.querySelectorAll<HTMLButtonElement>('[data-age]').forEach((b) =>
      b.addEventListener('click', () => {
        root.hidden = true;
        root.innerHTML = '';
        resolve(b.dataset.age === 'adult');
      }),
    );
  });
}
