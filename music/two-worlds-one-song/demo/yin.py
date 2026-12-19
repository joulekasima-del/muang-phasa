import wave, array, math, sys
def f0(path, t0=None):
    w = wave.open(path); sr = w.getframerate(); a = array.array('h', w.readframes(w.getnframes()))
    win = int(.08 * sr)
    if t0 is None:
        best, bi = 0, 0
        for i in range(0, len(a) - 2 * win, win // 4):
            e = sum(abs(x) for x in a[i:i + win:4])
            if e > best: best, bi = e, i
    else: bi = int(t0 * sr)
    x = a[bi:bi + 2 * win]
    tmax = int(sr / 70); tmin = int(sr / 600)
    d = [0.0] * (tmax + 1)
    for tau in range(1, tmax + 1):
        d[tau] = sum((x[i] - x[i + tau]) ** 2 for i in range(0, win, 2))
    cm, run = [1.0] * (tmax + 1), 0.0
    for tau in range(1, tmax + 1):
        run += d[tau]; cm[tau] = d[tau] * tau / run if run else 1
    for tau in range(tmin, tmax):
        if cm[tau] < .15 and cm[tau] <= cm[tau + 1]:
            return sr / tau
    tau = min(range(tmin, tmax), key=lambda t: cm[t]); return sr / tau
if __name__ == '__main__':
    for p in sys.argv[1:]:
        f = f0(p); print(p, '%.0f Hz midi %.1f' % (f, 69 + 12 * math.log2(f / 440)))
