// Proximity voice chat, peer-to-peer (WebRTC). No voice server, so no cost.
// The world server only relays the small "handshake" messages between two players.
// The scene decides WHO should be connected (distance / same table); this class
// opens and closes the audio links and sets each person's volume.

import type { Net } from './net';

const ICE: RTCIceServer[] = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];

export type MicError = 'denied' | 'nomic' | 'busy' | 'unsupported' | 'insecure' | 'embedded';

interface Peer {
  pc: RTCPeerConnection;
  audio: HTMLAudioElement;
  analyser: AnalyserNode | null;
  pending: RTCIceCandidateInit[];
  unwantedSince: number;
}

type Signal = { k: 'offer' | 'answer'; sdp: RTCSessionDescriptionInit } | { k: 'ice'; c: RTCIceCandidateInit } | { k: 'bye' };

export class Voice {
  enabled = false;
  muted = false;
  deafened = false;
  ptt = false;
  pttHeld = false;
  volume = 1;
  /** Connection ids of people I blocked: never connect, drop at once. */
  blocked = new Set<string>();
  private stream: MediaStream | null = null;
  private ctx: AudioContext | null = null;
  private localAnalyser: AnalyserNode | null = null;
  private peers = new Map<string, Peer>();
  private cooldown = new Map<string, number>();
  private buf = new Uint8Array(256);

  constructor(private net: Net) {
    net.on('signal', (m) => void this.onSignal(m.from, m.data as Signal));
    net.on('remove', (m) => this.close(m.id, false));
    net.onConn((online) => {
      if (!online) this.closeAll(false);
    });
  }

  /** Asks for the microphone. Must be called from a click/tap. */
  /** Returns null on success, or why the microphone could not start. */
  async enable(): Promise<MicError | null> {
    if (this.enabled) return null;
    if (!window.isSecureContext) return 'insecure';
    if (!navigator.mediaDevices?.getUserMedia) return 'unsupported';
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (e) {
      const name = (e as DOMException)?.name;
      if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'nomic';
      if (name === 'NotReadableError' || name === 'AbortError') return 'busy';
      return /Claude\//.test(navigator.userAgent) ? 'embedded' : 'denied';
    }
    try {
      this.ctx = new AudioContext();
      await this.ctx.resume();
      const src = this.ctx.createMediaStreamSource(this.stream);
      this.localAnalyser = this.ctx.createAnalyser();
      this.localAnalyser.fftSize = 256;
      src.connect(this.localAnalyser);
    } catch {
      this.ctx = null;
    }
    this.enabled = true;
    this.applyMic();
    return null;
  }

  disable() {
    this.closeAll(true);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    void this.ctx?.close();
    this.ctx = null;
    this.localAnalyser = null;
    this.enabled = false;
  }

  setMuted(m: boolean) {
    this.muted = m;
    this.applyMic();
  }
  setPtt(on: boolean) {
    this.ptt = on;
    this.applyMic();
  }
  setPttHeld(h: boolean) {
    this.pttHeld = h;
    this.applyMic();
  }
  /** True when my microphone is actually sending sound. */
  get transmitting() {
    return this.enabled && !this.muted && (!this.ptt || this.pttHeld);
  }
  private applyMic() {
    const on = this.transmitting;
    this.stream?.getAudioTracks().forEach((t) => (t.enabled = on));
  }
  setDeafened(d: boolean) {
    this.deafened = d;
    this.peers.forEach((p) => (p.audio.muted = d));
  }
  setVolume(v: number) {
    this.volume = v;
  }

  isConnected(id: string) {
    return this.peers.has(id);
  }
  connectedIds() {
    return [...this.peers.keys()];
  }

  /** desired: who I should hear right now, and how loud (0..1). */
  update(desired: Map<string, number>) {
    if (!this.enabled || !this.net.online) {
      if (this.peers.size) this.closeAll(false);
      return;
    }
    const now = Date.now();
    const myId = this.net.myId;
    for (const id of this.blocked) if (this.peers.has(id)) this.close(id, true);
    for (const [id, p] of this.peers) {
      if (desired.has(id)) {
        p.unwantedSince = 0;
        p.audio.volume = Math.max(0, Math.min(1, desired.get(id)! * this.volume));
      } else if (!p.unwantedSince) {
        p.unwantedSince = now;
      } else if (now - p.unwantedSince > 1200) {
        // small grace period so positions arriving a bit late don't cause flicker
        this.close(id, true);
      }
    }
    for (const id of desired.keys()) {
      if (this.peers.has(id)) continue;
      // Only one side starts the call (the one with the smaller id) to avoid collisions.
      if (myId < id && (this.cooldown.get(id) ?? 0) < now) this.createPeer(id, true);
    }
  }

  /** Loudness 0..1 per connected player, plus "me". Used for the speaking bubbles. */
  levels(): Map<string, number> {
    const out = new Map<string, number>();
    for (const [id, p] of this.peers) if (p.analyser) out.set(id, this.level(p.analyser));
    if (this.localAnalyser && this.transmitting) out.set('me', this.level(this.localAnalyser));
    return out;
  }
  private level(a: AnalyserNode) {
    a.getByteTimeDomainData(this.buf);
    let sum = 0;
    for (let i = 0; i < this.buf.length; i++) {
      const v = (this.buf[i] - 128) / 128;
      sum += v * v;
    }
    return Math.sqrt(sum / this.buf.length);
  }

  private send(to: string, data: Signal) {
    this.net.send({ t: 'signal', to, data });
  }

  private createPeer(id: string, initiator: boolean): Peer {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const audio = document.createElement('audio');
    audio.autoplay = true;
    audio.setAttribute('playsinline', '');
    audio.muted = this.deafened;
    audio.style.display = 'none';
    document.body.appendChild(audio);
    const peer: Peer = { pc, audio, analyser: null, pending: [], unwantedSince: 0 };
    this.peers.set(id, peer);

    if (this.stream) for (const tr of this.stream.getAudioTracks()) pc.addTrack(tr, this.stream);
    pc.onicecandidate = (e) => {
      if (e.candidate) this.send(id, { k: 'ice', c: e.candidate.toJSON() });
    };
    pc.ontrack = (e) => {
      const st = e.streams[0] ?? new MediaStream([e.track]);
      audio.srcObject = st;
      audio.play().catch(() => {
        /* will retry on next user gesture */
      });
      if (this.ctx) {
        try {
          const src = this.ctx.createMediaStreamSource(st);
          const an = this.ctx.createAnalyser();
          an.fftSize = 256;
          src.connect(an);
          peer.analyser = an;
        } catch {
          /* level meter is optional */
        }
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') {
        this.close(id, true);
        this.cooldown.set(id, Date.now() + 6000);
      }
    };
    if (initiator) {
      pc.createOffer()
        .then((o) => pc.setLocalDescription(o))
        .then(() => this.send(id, { k: 'offer', sdp: pc.localDescription!.toJSON() }))
        .catch(() => this.close(id, true));
    }
    return peer;
  }

  private async flush(p: Peer) {
    for (const c of p.pending.splice(0)) await p.pc.addIceCandidate(c).catch(() => {});
  }

  private async onSignal(from: string, data: Signal) {
    if (!data || typeof data !== 'object') return;
    if (data.k === 'bye') {
      this.close(from, false);
      this.cooldown.set(from, Date.now() + 2000);
      return;
    }
    if (!this.enabled) {
      if (data.k === 'offer') this.send(from, { k: 'bye' });
      return;
    }
    try {
      if (data.k === 'offer') {
        if (this.blocked.has(from)) {
          this.send(from, { k: 'bye' });
          return;
        }
        if (this.peers.has(from)) this.close(from, false);
        const p = this.createPeer(from, false);
        await p.pc.setRemoteDescription(data.sdp);
        await this.flush(p);
        const ans = await p.pc.createAnswer();
        await p.pc.setLocalDescription(ans);
        this.send(from, { k: 'answer', sdp: p.pc.localDescription!.toJSON() });
      } else if (data.k === 'answer') {
        const p = this.peers.get(from);
        if (p && p.pc.signalingState === 'have-local-offer') {
          await p.pc.setRemoteDescription(data.sdp);
          await this.flush(p);
        }
      } else if (data.k === 'ice') {
        const p = this.peers.get(from);
        if (!p) return;
        if (p.pc.remoteDescription) await p.pc.addIceCandidate(data.c).catch(() => {});
        else p.pending.push(data.c);
      }
    } catch {
      this.close(from, true);
    }
  }

  /** Re-tries playback (mobile browsers sometimes block audio until a tap). */
  resumeAudio() {
    void this.ctx?.resume();
    this.peers.forEach((p) => {
      if (p.audio.paused && p.audio.srcObject) p.audio.play().catch(() => {});
    });
  }

  close(id: string, notify: boolean) {
    const p = this.peers.get(id);
    if (!p) return;
    this.peers.delete(id);
    try {
      p.pc.close();
    } catch {
      /* ignore */
    }
    p.audio.srcObject = null;
    p.audio.remove();
    if (notify) this.send(id, { k: 'bye' });
    this.cooldown.set(id, Math.max(this.cooldown.get(id) ?? 0, Date.now() + 2500));
  }

  closeAll(notify: boolean) {
    for (const id of [...this.peers.keys()]) this.close(id, notify);
  }
}
