// The Study Center: teachers rent classrooms to teach Thai to English speakers and English
// to Thai speakers, as group classes or 1:1. Teachers apply, the platform owner approves,
// they post classes; students book seats. At class time only the teacher and the booked
// students can go into that room, and the teacher writes on the room's whiteboard.
// Payments come later (the teacher gets 85%, the platform keeps 15%); booking is free now.

import type { App } from './app';
import { bus } from './app';
import type { StudyClass, StudyRoomId, StudyState } from '../../shared/protocol';
import { ROOMS } from './map';
import { ZONE_NAMES } from './content';
import { esc } from './util';

type Bi = { en: string; th: string };
type Modal = (html: string) => { body: HTMLElement; close: () => void };
let app: App;
let openModal: Modal;
let toast: (html: string, ms?: number, buttons?: { label: string; onClick: () => void }[]) => void;
let st: StudyState = { teachers: [], classes: [], boards: {}, owner: false, me: null };
let rerender: (() => void) | null = null;

const tr = (o: Bi) => o[app.profile.native];
const myPid = () => app.net.myPid;
const endOf = (c: StudyClass) => c.start + c.minutes * 60000;
const isLive = (c: StudyClass, now = Date.now()) => c.start - 10 * 60000 <= now && now < endOf(c);
const amIn = (c: StudyClass) => c.teacher === myPid() || c.booked.some((b) => b.pid === myPid());
const roomName = (r: StudyRoomId) => tr(ZONE_NAMES[r]);
const when = (c: StudyClass) => {
  const d = new Date(c.start);
  const loc = app.profile.native === 'th' ? 'th-TH' : 'en-GB';
  const day = d.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' });
  const t = (x: Date) => x.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
  return `${day} · ${t(d)}–${t(new Date(endOf(c)))}`;
};
const langTag = (l: 'th' | 'en') => (l === 'th' ? tr({ en: '🇹🇭 Learn Thai', th: '🇹🇭 สอนภาษาไทย' }) : tr({ en: '🇬🇧 Learn English', th: '🇬🇧 เรียนภาษาอังกฤษ' }));
const price = (c: StudyClass) => (c.price ? `฿${c.price}` : tr({ en: 'Free', th: 'ฟรี' }));

export function setStudy(s: StudyState) {
  st = s;
  rerender?.();
  renderBoard();
}
export function studyError(e: string) {
  const msg: Record<string, Bi> = {
    full: { en: 'Sorry, that class is full.', th: 'ขอโทษนะ คลาสนี้เต็มแล้ว' },
    noroom: { en: 'No free room at that time. Try another time.', th: 'ช่วงเวลานั้นห้องเต็มแล้ว ลองเวลาอื่นนะ' },
    time: { en: 'Please pick a time in the next 60 days.', th: 'กรุณาเลือกเวลาภายใน 60 วันข้างหน้า' },
    notteacher: { en: 'Only approved teachers can post classes.', th: 'เฉพาะครูที่ได้รับอนุมัติเท่านั้นที่สร้างคลาสได้' },
    limit: { en: 'You can have up to 20 upcoming classes.', th: 'มีคลาสที่กำลังจะมาถึงได้สูงสุด 20 คลาส' },
  };
  toast(`📚 ${esc(tr(msg[e] ?? msg.time))}`, 5000);
}

/** May I walk into this classroom now? During a class, only its teacher and students. */
export function classroomGate(room: string): { ok: boolean; cls?: StudyClass } {
  const cls = st.classes.find((c) => c.room === room && isLive(c));
  if (!cls) return { ok: true };
  return { ok: amIn(cls) || st.owner, cls };
}

/** Walks you to the classroom's door in the Study Center lobby. */
function goToClass(c: StudyClass) {
  const r = ROOMS.find((x) => x.id === c.room)!;
  app.travel(r.door.x, r.door.y + 8);
}

// ---------- the window ----------

type Tab = 'classes' | 'teach' | 'owner' | 'how';

export function openStudy(tab: Tab = 'classes') {
  const { body, close } = openModal('');
  body.classList.add('study-modal');
  const render = () => {
    if (!body.isConnected) return (rerender = null);
    const tabs: [Tab, Bi][] = [
      ['classes', { en: '📅 Classes', th: '📅 คลาสเรียน' }],
      ['teach', { en: '🧑‍🏫 Teach here', th: '🧑‍🏫 สอนที่นี่' }],
      ...(st.owner ? ([['owner', { en: '👑 Owner', th: '👑 เจ้าของ' }]] as [Tab, Bi][]) : []),
      ['how', { en: 'ℹ️ How it works', th: 'ℹ️ วิธีใช้' }],
    ];
    body.innerHTML = `<div class="study">
      <h3>🎓 ${tr({ en: 'Study Center', th: 'ศูนย์เรียนภาษา' })}</h3>
      <div class="tabs">${tabs.map(([id, l]) => `<button class="${id === tab ? 'on' : ''}" data-stab="${id}">${esc(tr(l))}</button>`).join('')}</div>
      <div class="st-body">${content()}</div></div>`;
  };
  rerender = render;

  const classCard = (c: StudyClass, mine = false) => {
    const left = c.seats - c.booked.length;
    const booked = c.booked.some((b) => b.pid === myPid());
    const teaching = c.teacher === myPid();
    const live = isLive(c);
    const btn = teaching
      ? `${live ? `<button class="primary small" data-go="${c.id}">🚪 ${tr({ en: 'Go to your room', th: 'ไปห้องเรียน' })}</button>` : ''}<button class="ghost small" data-remove="${c.id}">🗑 ${tr({ en: 'Remove', th: 'ลบ' })}</button>`
      : booked
        ? `${live ? `<button class="primary small" data-go="${c.id}">🚪 ${tr({ en: 'Go to class', th: 'ไปเข้าเรียน' })}</button>` : ''}<button class="ghost small" data-unbook="${c.id}">${tr({ en: 'Cancel booking', th: 'ยกเลิกการจอง' })}</button>`
        : left > 0
          ? `<button class="primary small" data-book="${c.id}">${tr({ en: 'Book a seat', th: 'จองที่นั่ง' })}</button>`
          : `<span class="st-full">${tr({ en: 'Full', th: 'เต็ม' })}</span>`;
    return `<div class="st-class ${c.lang === app.learning ? 'foryou' : ''} ${live ? 'live' : ''}">
      <div class="st-top"><span class="st-lang">${langTag(c.lang)}</span><span class="st-kind">${c.kind === 'group' ? tr({ en: '👥 Group', th: '👥 กลุ่ม' }) : tr({ en: '👤 1:1', th: '👤 ตัวต่อตัว' })}</span>${live ? `<span class="st-live">● ${tr({ en: 'Now', th: 'ตอนนี้' })}</span>` : ''}</div>
      <b>${esc(c.title)}</b>
      <div class="st-meta">🧑‍🏫 ${esc(c.teacherName)} · 🕒 ${esc(when(c))} · 🚪 ${esc(roomName(c.room))}</div>
      <div class="st-meta">💺 ${left}/${c.seats} ${tr({ en: 'seats left', th: 'ที่ว่าง' })} · 🏷️ ${price(c)}${c.price ? ` <small>(${tr({ en: 'pay later', th: 'ชำระภายหลัง' })})</small>` : ''}</div>
      ${mine && c.booked.length ? `<div class="st-meta">✅ ${c.booked.map((b) => esc(b.name)).join(', ')}</div>` : ''}
      <div class="st-btns">${btn}</div>
    </div>`;
  };

  const content = () => {
    const now = Date.now();
    const upcoming = st.classes.filter((c) => endOf(c) > now);
    switch (tab) {
      case 'classes': {
        const sorted = [...upcoming].sort((a, b) => Number(b.lang === app.learning) - Number(a.lang === app.learning) || a.start - b.start);
        const mine = upcoming.filter((c) => c.booked.some((b) => b.pid === myPid()));
        return `${mine.length ? `<h4>⭐ ${tr({ en: 'Your classes', th: 'คลาสของคุณ' })}</h4>${mine.map((c) => classCard(c)).join('')}` : ''}
          <h4>📅 ${tr({ en: 'Upcoming classes', th: 'คลาสที่กำลังจะมา' })}</h4>
          ${sorted.filter((c) => !mine.includes(c)).map((c) => classCard(c)).join('') || `<p class="empty">${tr({ en: 'No classes yet. Teachers: post the first one in "Teach here"!', th: 'ยังไม่มีคลาส ครูๆ สร้างคลาสแรกได้ที่ "สอนที่นี่" เลย!' })}</p>`}`;
      }
      case 'teach': {
        const me = st.me;
        if (!me)
          return `<p>${tr({ en: 'Teach Thai to English speakers, or English to Thai speakers. Rent our classrooms for group classes (up to 12 students) or 1:1 lessons.', th: 'สอนภาษาไทยให้คนพูดภาษาอังกฤษ หรือสอนภาษาอังกฤษให้คนไทย เช่าห้องเรียนของเราสอนเป็นกลุ่ม (ไม่เกิน 12 คน) หรือตัวต่อตัวได้' })}</p>
            <label class="pp-field">${tr({ en: 'About you (your experience, your style)', th: 'แนะนำตัว (ประสบการณ์ สไตล์การสอน)' })}<textarea id="stBio" maxlength="300" rows="3"></textarea></label>
            <label class="pp-field">${tr({ en: 'I teach', th: 'ฉันสอน' })}<select id="stTeaches">
              <option value="th">${tr({ en: 'Thai (to English speakers)', th: 'ภาษาไทย (ให้คนพูดอังกฤษ)' })}</option>
              <option value="en">${tr({ en: 'English (to Thai speakers)', th: 'ภาษาอังกฤษ (ให้คนไทย)' })}</option>
              <option value="both">${tr({ en: 'Both', th: 'ทั้งสองภาษา' })}</option></select></label>
            <button class="primary" data-apply>📨 ${tr({ en: 'Apply to teach', th: 'สมัครเป็นครู' })}</button>`;
        if (me.status === 'pending') return `<p class="solo-win">⏳ ${tr({ en: 'Thanks! Your application is waiting for approval.', th: 'ขอบคุณ! ใบสมัครของคุณกำลังรอการอนุมัติ' })}</p>`;
        const myClasses = upcoming.filter((c) => c.teacher === myPid());
        const d = new Date(Date.now() + 86400000);
        const pad = (n: number) => String(n).padStart(2, '0');
        return `<p>✅ ${tr({ en: 'You are an approved teacher.', th: 'คุณเป็นครูที่ได้รับอนุมัติแล้ว' })}</p>
          <h4>➕ ${tr({ en: 'Post a class', th: 'สร้างคลาสใหม่' })}</h4>
          <div class="st-form">
            <label class="pp-field">${tr({ en: 'Title', th: 'ชื่อคลาส' })}<input id="stTitle" maxlength="60" placeholder="${tr({ en: 'e.g. Ordering food in Thai', th: 'เช่น สั่งอาหารเป็นภาษาอังกฤษ' })}" /></label>
            <label class="pp-field">${tr({ en: 'Teaching', th: 'สอนภาษา' })}<select id="stLang"><option value="th">🇹🇭 ${tr({ en: 'Thai', th: 'ไทย' })}</option><option value="en">🇬🇧 ${tr({ en: 'English', th: 'อังกฤษ' })}</option></select></label>
            <label class="pp-field">${tr({ en: 'Type', th: 'แบบ' })}<select id="stKind"><option value="group">👥 ${tr({ en: 'Group', th: 'กลุ่ม' })}</option><option value="private">👤 1:1</option></select></label>
            <label class="pp-field">${tr({ en: 'Date', th: 'วันที่' })}<input id="stDate" type="date" value="${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}" /></label>
            <label class="pp-field">${tr({ en: 'Time', th: 'เวลา' })}<input id="stTime" type="time" value="19:00" /></label>
            <label class="pp-field">${tr({ en: 'Length', th: 'ความยาว' })}<select id="stMin"><option>30</option><option>45</option><option selected>60</option><option>90</option></select></label>
            <label class="pp-field">${tr({ en: 'Seats (group)', th: 'ที่นั่ง (กลุ่ม)' })}<input id="stSeats" type="number" min="2" max="12" value="8" /></label>
            <label class="pp-field">${tr({ en: 'Price per student (฿)', th: 'ราคาต่อคน (บาท)' })}<input id="stPrice" type="number" min="0" max="5000" value="0" /></label>
          </div>
          <p class="tp-help">${tr({ en: 'Payments are coming soon: you will get 85% of each fee, the platform keeps 15%. Until then, booking is free.', th: 'ระบบชำระเงินกำลังจะมา: ครูได้รับ 85% ของค่าเรียน แพลตฟอร์มเก็บ 15% ระหว่างนี้จองฟรีไปก่อน' })}</p>
          <button class="primary" data-create>📅 ${tr({ en: 'Post the class', th: 'สร้างคลาส' })}</button>
          <h4>🧑‍🏫 ${tr({ en: 'Your classes', th: 'คลาสของคุณ' })}</h4>
          ${myClasses.map((c) => classCard(c, true)).join('') || `<p class="empty">${tr({ en: 'No classes yet.', th: 'ยังไม่มีคลาส' })}</p>`}`;
      }
      case 'owner': {
        const pending = st.teachers.filter((t) => t.status === 'pending');
        const approved = st.teachers.filter((t) => t.status === 'approved');
        const teachesTag = (x: string) => (x === 'th' ? '🇹🇭' : x === 'en' ? '🇬🇧' : '🇹🇭🇬🇧');
        return `<h4>📨 ${tr({ en: 'Applications', th: 'ใบสมัคร' })}</h4>
          ${pending.map((t) => `<div class="st-class"><b>${esc(t.name)}</b> ${teachesTag(t.teaches)}<div class="st-meta">${esc(t.bio)}</div><div class="st-btns"><button class="primary small" data-approve="${esc(t.pid)}">✅ ${tr({ en: 'Approve', th: 'อนุมัติ' })}</button><button class="ghost small" data-reject="${esc(t.pid)}">✖ ${tr({ en: 'Reject', th: 'ปฏิเสธ' })}</button></div></div>`).join('') || `<p class="empty">${tr({ en: 'No applications.', th: 'ไม่มีใบสมัคร' })}</p>`}
          <h4>🧑‍🏫 ${tr({ en: 'Teachers', th: 'ครู' })}</h4>
          ${approved.map((t) => `<div class="st-class"><b>${esc(t.name)}</b> ${teachesTag(t.teaches)}<div class="st-meta">${esc(t.bio)}</div><div class="st-btns"><button class="ghost small" data-reject="${esc(t.pid)}">✖ ${tr({ en: 'Remove teacher', th: 'ถอดครู' })}</button></div></div>`).join('') || `<p class="empty">—</p>`}
          <h4>📅 ${tr({ en: 'All classes', th: 'คลาสทั้งหมด' })}</h4>
          ${upcoming.map((c) => classCard(c, true).replace('data-book', 'data-x')).join('') || `<p class="empty">—</p>`}`;
      }
      case 'how':
        return `<ul class="tips help">${[
          { en: '📅 Book a seat in a class (group or 1:1) from the list. Classes for the language you are learning come first.', th: '📅 จองที่นั่งในคลาส (กลุ่มหรือตัวต่อตัว) จากรายการ คลาสของภาษาที่คุณเรียนจะขึ้นก่อน' },
          { en: '🔔 10 minutes before class you get a reminder with a "Go to class" button.', th: '🔔 ก่อนเริ่ม 10 นาที จะมีแจ้งเตือนพร้อมปุ่ม "ไปเข้าเรียน"' },
          { en: '🚪 During a class, only the teacher and booked students can enter that room. Everyone in the room hears each other.', th: '🚪 ระหว่างคลาส เฉพาะครูและนักเรียนที่จองไว้เข้าห้องได้ ทุกคนในห้องได้ยินกัน' },
          { en: '📝 The teacher writes on the room’s whiteboard; everyone sees it.', th: '📝 ครูเขียนบนไวท์บอร์ดของห้อง ทุกคนเห็นพร้อมกัน' },
          { en: '🧑‍🏫 Teachers apply in "Teach here". Once approved, they post classes and choose the price.', th: '🧑‍🏫 ครูสมัครได้ที่ "สอนที่นี่" เมื่อได้รับอนุมัติ ก็สร้างคลาสและตั้งราคาได้เอง' },
          { en: '💳 Payments are coming soon: teachers receive 85% of each fee, Sanuk Lands keeps 15%. Booking is free until then.', th: '💳 ระบบชำระเงินกำลังจะมา: ครูได้ 85% ของค่าเรียน สนุกแลนด์เก็บ 15% ระหว่างนี้จองฟรี' },
        ]
          .map((x) => `<li>${esc(tr(x))}</li>`)
          .join('')}</ul>
          <p class="tp-help">🆔 ${tr({ en: 'Your player ID', th: 'รหัสผู้เล่นของคุณ' })}: <code>${esc(myPid() ?? '')}</code></p>`;
    }
  };

  const send = (m: object) => app.net.send({ t: 'study', ...m } as never);
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    const v = (id: string) => body.querySelector<HTMLInputElement>(`#${id}`)?.value ?? '';
    if (b.dataset.stab) {
      tab = b.dataset.stab as Tab;
      return render();
    }
    if (b.dataset.book) return send({ action: 'book', id: b.dataset.book });
    if (b.dataset.unbook) return send({ action: 'unbook', id: b.dataset.unbook });
    if (b.dataset.remove) return send({ action: 'remove', id: b.dataset.remove });
    if (b.dataset.approve) return send({ action: 'approve', pid: b.dataset.approve });
    if (b.dataset.reject) return send({ action: 'reject', pid: b.dataset.reject });
    if (b.dataset.go) {
      const c = st.classes.find((x) => x.id === b.dataset.go);
      if (c) {
        close();
        goToClass(c);
      }
      return;
    }
    if (b.dataset.apply !== undefined) return send({ action: 'apply', bio: v('stBio'), teaches: v('stTeaches') });
    if (b.dataset.create !== undefined) {
      const start = new Date(`${v('stDate')}T${v('stTime') || '19:00'}`).getTime();
      if (!v('stTitle').trim() || !Number.isFinite(start)) return studyError('time');
      send({ action: 'create', title: v('stTitle'), lang: v('stLang'), kind: v('stKind'), start, minutes: Number(v('stMin')), seats: Number(v('stSeats')), price: Number(v('stPrice')) });
    }
  });
  body.addEventListener('keydown', (e) => e.stopPropagation()); // typing doesn't walk the character
  render();
}

// ---------- the classroom whiteboard ----------

let inRoom: StudyRoomId | null = null;
function renderBoard() {
  const el = document.querySelector<HTMLElement>('#boardPanel');
  if (!el) return;
  el.hidden = !inRoom;
  if (!inRoom) return;
  const cls = st.classes.find((c) => c.room === inRoom && isLive(c));
  const canWrite = !!cls && (cls.teacher === myPid() || st.owner);
  const text = st.boards[inRoom] ?? '';
  const editing = el.querySelector<HTMLTextAreaElement>('#boardText');
  if (editing && document.activeElement === editing) return; // don't wipe what the teacher is typing
  el.innerHTML = `<div class="kp-head">📝 ${esc(roomName(inRoom))}${cls ? ` · ${esc(cls.title)}` : ''}</div>
    ${cls ? `<div class="st-meta">🧑‍🏫 ${esc(cls.teacherName)} · 🕒 ${esc(when(cls))}</div>` : `<div class="st-meta">${tr({ en: 'No class right now: a free room to practise in.', th: 'ตอนนี้ไม่มีคลาส ใช้ห้องฝึกคุยได้เลย' })}</div>`}
    ${canWrite ? `<textarea id="boardText" maxlength="600" rows="5">${esc(text)}</textarea><button class="primary small" data-board>✍️ ${tr({ en: 'Update the board', th: 'อัปเดตกระดาน' })}</button>` : `<div class="board-text">${text ? esc(text).replace(/\n/g, '<br/>') : `<span class="tp-help">${tr({ en: 'The whiteboard is empty.', th: 'กระดานยังว่างอยู่' })}</span>`}</div>`}`;
}

export function initStudy(a: App, modal: Modal, t: typeof toast) {
  app = a;
  openModal = modal;
  toast = t;
  const el = document.createElement('div');
  el.id = 'boardPanel';
  el.hidden = true;
  document.querySelector('#ui')!.appendChild(el);
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (b?.dataset.board !== undefined && inRoom) app.net.send({ t: 'study', action: 'board', room: inRoom, text: el.querySelector<HTMLTextAreaElement>('#boardText')!.value });
  });
  el.addEventListener('keydown', (e) => e.stopPropagation());
  bus.on('zone', (z: string | null) => {
    inRoom = z && /^(class[AB]|priv[1-4])$/.test(z) ? (z as StudyRoomId) : null;
    renderBoard();
  });
  // a reminder 10 minutes before each of my classes
  const told = new Set<string>();
  setInterval(() => {
    const now = Date.now();
    for (const c of st.classes)
      if (amIn(c) && !told.has(c.id) && c.start - 10 * 60000 <= now && now < c.start + 5 * 60000) {
        told.add(c.id);
        app.sound.chime();
        toast(`🔔 <b>${tr({ en: 'Your class starts soon!', th: 'คลาสของคุณใกล้เริ่มแล้ว!' })}</b><br/>${esc(c.title)} · ${esc(roomName(c.room))}`, 15000, [{ label: `🚪 ${tr({ en: 'Go to class', th: 'ไปเข้าเรียน' })}`, onClick: () => goToClass(c) }]);
      }
  }, 20000);
}
