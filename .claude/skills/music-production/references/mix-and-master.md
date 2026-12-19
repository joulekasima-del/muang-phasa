# Mixing and mastering game music (FL Studio)

1. **Gain staging:** each mixer track peaks around −12 to −6 dBFS before effects; the master stays
   below −6 dBFS before the limiter.
2. **Routing:** one mixer track per part; two **send** tracks: reverb (the place's room) and delay.
3. **EQ (Fruity Parametric EQ 2):** high-pass everything except bass and kick (80–150 Hz); cut
   200–400 Hz mud on guitars and pads; leave 1–3 kHz light for voices; tame 6–9 kHz on khim and ching.
4. **Compression:** gentle (2:1, 2–4 dB of reduction) on bass and the lead only.
5. **Reverb:** sends, not inserts. Café: small room 0.6–0.9 s. Street: plate 1–1.5 s. Temple: hall
   2.5–4 s. Night: more reverb, less high end.
6. **Master:** a gentle limiter (Maximus or Fruity Limiter): ceiling −1 dBTP, aim **−16 LUFS
   integrated** for web and phones. Quiet versions (night, menus) about −20 LUFS.
7. **Loops:** start and end on the bar line; render the tail and fold it back onto the start; check
   the seam with `analyse.sh`; export the loop at exactly N bars.
8. **Export:** WAV 48 kHz 24-bit for the archive (not in the repo); **OGG Vorbis ~128 kbps** for the game.
