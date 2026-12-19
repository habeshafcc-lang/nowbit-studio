"""NowBit 001: original procedural score + sound design (no samples, licence-free).
Writes public/audio/music.wav and public/audio/sfx.wav at 48 kHz stereo."""
import numpy as np, wave, json, sys
SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 87.5
N = int(DUR * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def write(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())

def lp(x, cutoff):  # unused slow version
    a = np.exp(-2*np.pi*np.asarray(cutoff)/SR) * np.ones_like(x)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s = (1-a[i])*x[i] + a[i]*s; y[i] = s
    return y

def lp_fast(x, cutoff):
    # vectorised by blocks for constant cutoff
    from scipy.signal import lfilter
    a = np.exp(-2*np.pi*cutoff/SR)
    return lfilter([1-a], [1, -a], x)

def hp_fast(x, cutoff):
    return x - lp_fast(x, cutoff)

def env_adsr(n, a, d, s, r):
    e = np.ones(n) * s
    A, D, R = int(a*SR), int(d*SR), int(r*SR)
    e[:A] = np.linspace(0, 1, max(A,1))[:len(e[:A])]
    e[A:A+D] = np.linspace(1, s, max(D,1))[:len(e[A:A+D])]
    if R > 0: e[-R:] *= np.linspace(1, 0, R)
    return e

def place(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t*SR); j = min(N, i+len(sig))
    if i >= N or j <= i: return
    l = np.cos((pan+1)*np.pi/4); r = np.sin((pan+1)*np.pi/4)
    buf[i:j, 0] += sig[:j-i]*gain*l*1.414; buf[i:j, 1] += sig[:j-i]*gain*r*1.414

def note(f): return 440*2**((f-69)/12)

# ---------- MUSIC ----------
music = np.zeros((N, 2))
bar = 60/90*4  # 2.667 s
chords = [[50,53,57,62],[46,50,53,58],[41,45,48,53],[48,52,55,60]]  # Dm Bb F C
def saw(f, n, detune=0.0):
    ph = np.cumsum(np.full(n, f*(1+detune))/SR); return 2*(ph%1)-1
# pad: 2 bars per chord
t = 0.0; ci = 0
while t < DUR:
    n = int(bar*2*SR)
    sig = np.zeros(n)
    for m in chords[ci % 4]:
        f = note(m)
        sig += saw(f, n, 0.003) + saw(f, n, -0.004)
    sig = lp_fast(lp_fast(sig, 900), 1400) * env_adsr(n, 1.2, 0.5, 0.8, 1.2) * 0.05
    place(music, sig, t, 1.0, -0.2); place(music, np.roll(sig, 900), t, 1.0, 0.2)
    t += bar*2; ci += 1
# sub drone
drone = np.sin(2*np.pi*note(38)*t_all) * 0.12 * (0.7+0.3*np.sin(2*np.pi*0.07*t_all))
music[:,0] += drone; music[:,1] += drone
# pulse (tension) 8ths from 42.5 to 79.6
step = 60/90/2
tt = 42.55; k = 0
pl_notes = [62, 62, 65, 62, 69, 62, 65, 60]
while tt < 79.6:
    n = int(0.22*SR); f = note(pl_notes[k % 8])
    s = saw(f, n) * np.exp(-np.arange(n)/SR*18)
    s = lp_fast(s, 1800 + 1200*min(1,(tt-42.5)/30)) * 0.09
    place(music, s, tt, 1.0, 0.35 if k%2 else -0.35)
    tt += step; k += 1
# heartbeat kick 57.6 -> 79.6
def kick():
    n = int(0.45*SR); x = np.arange(n)/SR
    f = 45 + 90*np.exp(-x*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x*7) * 0.55
tt = 57.63
while tt < 79.6:
    place(music, kick(), tt); place(music, kick()*0.6, tt+0.3)
    tt += 60/90*2
# drop the music to near-silence for the final line
fade = np.ones(N)
def ramp(a, b, va, vb):
    i, j = int(a*SR), int(b*SR); fade[i:j] = np.linspace(va, vb, j-i)
ramp(79.6, 80.4, 1.0, 0.55); fade[int(80.4*SR):] = 0.55
ramp(83.4, 83.7, 0.55, 0.0); fade[int(83.7*SR):] = 0.0
music *= fade[:, None]
# final resolving chord at "price"
n = int(3.2*SR); sig = np.zeros(n)
for m in [50, 57, 62, 65, 69]:
    sig += np.sin(2*np.pi*note(m)*np.arange(n)/SR) * (0.5 if m > 60 else 1)
sig = sig * env_adsr(n, 0.02, 0.6, 0.5, 2.0) * 0.07
place(music, sig, 84.75, 1.0)

# ---------- SFX ----------
sfx = np.zeros((N, 2))
def noise(n): return rng.standard_normal(n)
def whoosh(dur=0.6, up=True):
    n = int(dur*SR); x = noise(n)
    cut = np.linspace(400, 6000, n) if up else np.linspace(6000, 400, n)
    y = np.zeros(n); s = 0.0
    a = np.exp(-2*np.pi*cut/SR)
    for i in range(n): s = (1-a[i])*x[i] + a[i]*s; y[i] = s
    e = np.sin(np.linspace(0, np.pi, n))**2
    return hp_fast(y, 200) * e * 0.5
def boom(dur=1.6, f0=55):
    n = int(dur*SR); x = np.arange(n)/SR
    f = f0 + 60*np.exp(-x*12)
    s = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x*2.2)
    s += lp_fast(noise(n), 300) * np.exp(-x*6) * 0.6
    return s * 0.8
def hit():
    return boom(1.2, 60)*0.8 + hp_fast(noise(int(1.2*SR)), 2500)*np.exp(-np.arange(int(1.2*SR))/SR*9)*0.25
def click(f=2500, dur=0.05):
    n = int(dur*SR); x = np.arange(n)/SR
    return (noise(n)*0.6 + np.sin(2*np.pi*f*x)) * np.exp(-x*90) * 0.5
def typekey():
    n = int(0.12*SR); x = np.arange(n)/SR
    body = lp_fast(noise(n), 3000) * np.exp(-x*60)
    thock = np.sin(2*np.pi*180*x) * np.exp(-x*45)
    return (body*0.7 + thock*0.6)
def bell():
    n = int(2.2*SR); x = np.arange(n)/SR
    return sum(np.sin(2*np.pi*f*x)*a*np.exp(-x*d) for f, a, d in [(2093,1,2.2),(4186,0.4,4),(5300,0.25,6),(1046,0.3,1.5)]) * 0.18
def shimmer(dur=1.6):
    n = int(dur*SR); out = np.zeros(n)
    for _ in range(40):
        i = rng.integers(0, n-6000); f = rng.uniform(3000, 9000)
        x = np.arange(6000)/SR
        out[i:i+6000] += np.sin(2*np.pi*f*x)*np.exp(-x*25)*rng.uniform(0.2,1)
    return out * 0.05 * np.sin(np.linspace(0, np.pi, n))
def riser(dur=1.2):
    n = int(dur*SR); x = np.linspace(0, 1, n)
    y = hp_fast(noise(n), 1200) * x**2.5 * 0.35
    y += np.sin(2*np.pi*np.cumsum(200+1800*x**2)/SR) * x**3 * 0.12
    return y
def thud():
    n = int(0.5*SR); x = np.arange(n)/SR
    return (np.sin(2*np.pi*70*x)*np.exp(-x*9) + lp_fast(noise(n),500)*np.exp(-x*25)*0.8)*0.7
def lock():
    return np.concatenate([click(1800, 0.04), np.zeros(int(0.06*SR)), click(1200, 0.06)*1.3])
def tick(): return click(4000, 0.025)*0.6
def hum(dur):
    n = int(dur*SR); x = np.arange(n)/SR
    s = (np.sin(2*np.pi*100*x) + 0.5*np.sin(2*np.pi*200*x) + 0.25*np.sin(2*np.pi*300*x))
    s *= (0.8 + 0.2*np.sin(2*np.pi*7*x)); return s * np.sin(np.linspace(0, np.pi, n))**0.5 * 0.05
def paper(dur=0.5):
    n = int(dur*SR); return hp_fast(noise(n), 2000) * (np.abs(np.sin(np.linspace(0, 9, n)))**3) * 0.15
def glitch():
    n = int(0.25*SR); s = np.sign(np.sin(2*np.pi*np.linspace(80, 900, n).cumsum()/SR)) * 0.15
    return s * np.repeat(rng.uniform(0,1,n//400+1) > 0.4, 400)[:n]

W = {w["text"]: w for w in []}
cues = [
    (0.0, shimmer(2.0), 1.0), (0.0, boom(2.0, 48), 0.6),
    (5.4, riser(1.1), 0.8), (6.5, hit(), 0.9),
    (7.15, whoosh(0.5), 0.8), (9.75, whoosh(0.4, False), 0.4),
    (12.0, whoosh(0.4), 0.4), (13.55, thud(), 0.5),
    (14.2, whoosh(0.45), 0.6), (15.95, paper(0.6), 0.6),
    (17.62, typekey(), 0.9), (18.36, typekey(), 0.9), (18.80, typekey(), 0.9), (19.32, typekey(), 0.9), (20.1, bell(), 0.7),
    (20.45, whoosh(0.5), 0.7), (23.2, shimmer(1.2), 0.8),
    (24.2, whoosh(0.5), 0.6), (27.4, tick(), 0.8), (29.82, lock(), 1.0), (31.3, whoosh(0.35), 0.4),
    (33.15, whoosh(0.5), 0.6), (34.0, paper(0.6), 0.6), (36.4, thud(), 0.4), (38.0, whoosh(0.4), 0.5), (41.0, whoosh(0.35,False), 0.4),
    (41.4, riser(1.2), 0.8), (42.55, hit(), 0.8), (43.4, hum(7.8), 1.0),
    (46.0, whoosh(0.3), 0.4), (47.9, tick(), 0.8), (49.0, tick(), 0.8), (50.7, thud(), 0.7),
    (51.45, whoosh(0.5), 0.6),
    (57.5, whoosh(0.6, False), 0.6), (62.1, thud(), 0.9), (62.7, thud(), 0.9), (63.05, thud(), 0.9),
    (64.2, riser(1.1), 0.7), (65.3, boom(2.0, 45), 1.0),
    (67.1, whoosh(0.5), 0.6), (67.4, riser(1.1), 0.8), (68.48, hit(), 0.8),
    (71.25, thud(), 0.9), (73.0, tick(), 0.7), (74.6, whoosh(0.5), 0.6),
    (76.2, riser(1.05), 0.9), (77.27, boom(2.2, 42), 1.1), (77.3, glitch(), 0.6), (78.9, thud(), 0.8),
    (79.6, whoosh(0.7, False), 0.6), (80.2, shimmer(2.5), 0.9),
    (84.72, hit(), 0.7), (84.8, shimmer(2.5), 1.0), (85.9, lock(), 0.5),
]
for t0, sig, g in cues:
    if t0 < DUR: place(sfx, sig, t0, g, 0.0)
# typing for "four simple words"
for i, tt in enumerate(np.arange(16.25, 17.35, 0.11)):
    place(sfx, typekey()*0.5, tt, 1.0, rng.uniform(-0.3, 0.3))
# counter ticks while 61% counts up (54.7 -> 55.7)
for tt in np.arange(54.7, 55.75, 0.06):
    place(sfx, tick()*0.6, tt)

write("public/audio/music.wav", music / max(1e-9, np.abs(music).max()) * 0.8)
write("public/audio/sfx.wav", sfx / max(1e-9, np.abs(sfx).max()) * 0.9)
print("ok", DUR)
