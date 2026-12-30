"""Composes and sings the music of First Light.

  python first-light/build_choir.py [base|arm|drone|robot|city|passport|calls]

Every note is sung by men, without words. There are no instruments and no drums, and a voice must never be processed
until it passes for one. What is not sung is a sound of the world, and sound.js makes those as they happen: the match,
the ember, a motor, a robot's chirp, a cat.

The piece is sixteen bars in D major at 76 beats a minute, written as six layers on the same chords. sound.js fades in one
layer for each place that wakes. Notes, tails and echoes wrap round the end, so the loop has no seam.
Writes first-light/audio/{base,arm,drone,robot,city,passport}.mp3, and calls.mp3 with the single notes and chords, whose
places it prints for the table in sound.js.

The singers and the way they sing come from the game: ../ruthless-conquest/tools/build_score.py, next to this repository.
Nobody real is singing. A speech model (Qwen3-TTS, Apache 2.0) invented the voices.
Needs: numpy, scipy, pyworld, soundfile
"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy import signal as sg

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'audio'); os.makedirs(OUT, exist_ok=True)
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(HERE, '../../ruthless-conquest/tools'))
import build_score as choir
from build_score import Bus, SR, db, echo, hall, loud, men, pan, tame, voice, wet, who

BEAT = 60 / 76; EIGHTH = BEAT / 2; BAR = 4 * BEAT; SLOT = 2 * BAR; N = round(16 * BAR * SR); PAD = .3
# Eight harmonies of two bars: the lowest note, and four voices above it. D, Bm, G, A, then the same way home by F# and E.
CHORDS = [(38, [50, 57, 62, 66]), (47, [50, 59, 62, 66]), (43, [50, 55, 59, 66]), (45, [52, 57, 61, 64]),
          (42, [50, 57, 62, 69]), (47, [54, 59, 62, 69]), (40, [52, 55, 62, 67]), (45, [52, 57, 61, 69])]
MAJOR = [2, 4, 6, 7, 9, 11, 1]
def below(m, k):
    """The note k steps lower in D major."""
    while k: m -= 1; k -= m % 12 in MAJOR
    return m
new = lambda: Bus(N)

def base():
    """Always there: men humming, and a warmer hum above them that small speakers can carry."""
    far = new()
    for i, (low, v) in enumerate(CHORDS):
        t = i * SLOT
        men(['bass', 'bari'], [(0, SLOT * .5, low, 'm', 's'), (SLOT * .5, SLOT * .5 + .4, low, 'o', 'l')], far, t - .3, .36, 7, 10 + i, air=.02, bright=.2)
        for j, m in enumerate(v[:3]): men(who(m), [(0, SLOT + .5, m, 'm' if j < 2 else 'o', 's')], far, t - .3, .19, 4, 40 + i * 5 + j, .9, air=.03)
    return far.x * .6 + wet(far.x, hall(4.4, .8), .56)
def arm():
    """The workshop keeps time: two groups pass a broken chord to each other, each on one breath."""
    dry = new()
    for i, (low, v) in enumerate(CHORDS):
        for bar in range(2):
            t, k = i * SLOT + bar * BAR, 100 + i * 4 + bar
            sing = lambda ms, vowels: [(j * EIGHTH, EIGHTH * (1 if j < len(ms) - 1 else .85), m, vowels[j % 2], 'l' if j else 'h') for j, m in enumerate(ms)]
            men(['bari', 'bass'], sing([v[0], v[1], v[2], v[1]], 'ao'), dry, t, .82, 4, k, .55, .012, vib=.04, bright=.3)
            men(['tenor', 'bari'], sing([v[3], v[2], v[3] if bar else v[1], v[2]][:3 if bar == 0 else 4], 'oa'), dry, t + 4 * EIGHTH, .74, 4, k + 50, .55, .012, vib=.04, bright=.3)
            men(['bass'], [(0, BEAT * 1.4, low, 'o', 'h')], dry, t, .5, 4, k + 90, .3, .012, vib=.05)
    return dry.x + wet(dry.x, hall(2.2, .85, seed=8), .22)
def drone():
    """Wide air for the drone: two lines of high voices that lean on each other and drift."""
    far = new()
    upper = [(66, 69), (71, 69), (67, 66), (64, 69), (69, 71), (71, 66), (67, 71), (69, 64)]
    lower = [(62, 66), (66, 62), (59, 62), (61, 64), (66, 62), (62, 62), (64, 67), (64, 61)]
    for i in range(8):
        for line, late, k, g in ((upper, 0, 200, .62), (lower, BEAT, 230, .56)):
            a, b = line[i]; end = SLOT + .7 - late
            notes = [(0, BAR, a, 'u' if i % 2 else 'o', 's'), (BAR, end - BAR, b, 'a', 'l')]                         # every phrase opens as it goes
            men(['tenor', 'bari'], notes, far, i * SLOT + late - .25, g, 6, k + i, 1., .03, air=.06, vib=.26, bright=.15)
    return far.x * .5 + wet(far.x, hall(5., .95, seed=12), .66)
TUNE = [[66, 0, 69, 0, 0, 64, 0, 62, 0, 0, 0, 0, 57, 0, 62, 0], [66, 0, 64, 0, 0, 62, 0, 61, 0, 0, 0, 0, 62, 0, 0, 0],
        [62, 0, 66, 0, 0, 67, 0, 66, 0, 0, 62, 0, 59, 0, 0, 0], [64, 0, 0, 61, 0, 0, 57, 0, 0, 0, 59, 0, 61, 0, 64, 0],
        [66, 0, 69, 0, 0, 71, 0, 69, 0, 0, 0, 0, 66, 0, 62, 0], [66, 0, 64, 0, 0, 62, 0, 59, 0, 0, 0, 0, 62, 0, 64, 0],
        [67, 0, 64, 0, 0, 67, 0, 71, 0, 0, 69, 0, 67, 0, 0, 0], [69, 0, 0, 64, 0, 0, 61, 0, 0, 0, 57, 0, 61, 0, 64, 0]]
def robot():
    """The receptionist's tune: one man by himself, then others join him a third below."""
    near = new()
    for i, bar in enumerate(TUNE):
        at = [k for k, m in enumerate(bar) if m]; groups = [[]]
        for j, k in enumerate(at):                                                                     # a new breath wherever the tune pauses
            gap = (at[j + 1] if j + 1 < len(at) else 16) - k; groups[-1].append((k, min(gap, 3.4), bar[k]))
            if gap > 3 and j + 1 < len(at): groups.append([])
        for n, group in enumerate(groups):
            t = i * SLOT + group[0][0] * EIGHTH
            line = lambda f: [((k - group[0][0]) * EIGHTH, d * EIGHTH * (.94 if j == len(group) - 1 else 1), f(m), 'uoa'[(j + n) % 3 if i > 3 else (j + n) % 2], 'l' if j else 'h') for j, (k, d, m) in enumerate(group)]
            y, lead = voice('tenor', line(lambda m: m), 300 + 10 * i + n, vib=.2, air=.02, bright=.15, tail=.6); near.add(pan(y, -.08), t - lead, .9)
            if i > 3: men(['bari', 'tenor'], line(lambda m: below(m, 2)), near, t, .62, 3, 380 + 10 * i + n, .5, .014, vib=.12)
    return near.x + echo(near.x, EIGHTH * 3, .34, 4) * .22 + wet(near.x, hall(3., .9, seed=14), .30)
def city():
    """Chords like a street lighting up, then single windows here and there."""
    near, far = new(), new()
    for i, (_, v) in enumerate(CHORDS):
        t = i * SLOT
        for n, (beat, d, vowel, g) in enumerate([(0, 1.7, 'o', 1.), (3.5, .9, 'u', .62), (5.5, 1.1, 'u', .62)]):
            for j, m in enumerate(v): men(who(m), [(0, d * BEAT, m, vowel, 'h')], near, t + beat * BEAT + j * .03, .40 * g, 3, 400 + i * 20 + n * 5 + j, .8, .012, vib=.08)
        for k in range(32):
            if (k * 7 + (i % 4) * 3) % 11: continue
            m = [62, 66, 69, 71, 64, 57][(k * 5) % 6]; m = m if m % 12 in {x % 12 for x in v} else v[2 + k % 2]
            y, lead = voice('tenor' if k % 3 else 'bari', [(0, .26, m, 'u', 'h')], 600 + i * 40 + k, vib=0, air=.05, tail=.2); far.add(pan(y, .75 * np.sin(i * 32 + k)), t + k * BEAT / 4 - lead, .34)
    x = near.x + far.x + echo(far.x, EIGHTH * 1.5, .5, 5) * .6
    return x + wet(x, hall(3.2, 1., seed=16), .34)
ANTHEM = [[(62, 3), (64, 1), (66, 4)], [(66, 3), (64, 1), (62, 4)], [(62, 3), (64, 1), (66, 2), (67, 2)], [(69, 4), (64, 4)],
          [(69, 3), (67, 1), (66, 4)], [(66, 3), (69, 1), (71, 4)], [(71, 2), (69, 2), (67, 4)], [(69, 6), (64, 2)]]
def passport():
    """The largest: a full choir, a slow anthem, and basses who breathe the pulse under it."""
    near = new()
    for i, (low, v) in enumerate(CHORDS):
        t = i * SLOT
        for bar in range(2):
            for j, m in enumerate(v): men(who(m), [(0, BAR + .35, m, 'a' if (i + bar) % 2 else 'o', 's')], near, t + bar * BAR - .15, .21, 4, 700 + i * 20 + bar * 5 + j, .95, bright=.15)
            for k, g in ((0, 1.), (10, .66)): men(['bass'], [(0, BEAT * .8, low, 'o' if k == 0 else 'u', 'h')], near, t + bar * BAR + k * BEAT / 4, .62 * g, 4, 900 + i * 4 + bar * 2 + k, .35, .012, vib=.04)
        p, notes = 0, []
        for j, (m, beats) in enumerate(ANTHEM[i]): notes.append((p * BEAT, beats * BEAT * (.93 if j == len(ANTHEM[i]) - 1 else 1), m, 'a' if beats > 1 else 'o', 'l' if j else 'h')); p += beats
        men(['tenor', 'bari'], notes, near, t, .74, 7, 1000 + i, .6, bright=.35); men(['bari', 'bass'], [(a, d, m - 12, x, h) for a, d, m, x, h in notes], near, t, .46, 5, 1050 + i, .5, bright=.25)
    return near.x + wet(near.x, hall(3.4, .95, .02, 21), .34)

LADDER = [50, 52, 54, 57, 59, 62, 64, 66, 69, 71]
def calls():
    """Everything that answers the visitor: single notes, a chord for each harmony, and the finale."""
    room, big = hall(2., .9, .012, 3), hall(4.4, 1., .02, 4); parts = []; places = {}; at = 0.
    def take(name, length, sing, ir, g, level):
        nonlocal at
        b = Bus(int((length + 1) * SR)); sing(b); x = b.x[:int(length * SR)].copy(); x = x + sg.fftconvolve(x, ir, axes=0)[:len(x)] * g
        k = int(.35 * SR); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; x = tame(x * db(level - loud(x))); parts.append(np.vstack([x, np.zeros((int(.05 * SR), 2))])); places[name] = [round(at, 3), length]; at += len(parts[-1]) / SR
    for m in LADDER: take(f'u{m}', 1.9, lambda b: men(['tenor', 'bari'] if m > 56 else ['bari', 'bass'], [(0, .42, m, 'u', 'h')], b, .06, 1., 3, 1200 + m, .5, .006, vib=.05), room, .30, -22)
    for m in (57, 62, 66, 69): take(f'a{m}', 2.3, lambda b: men(['tenor', 'bari'], [(0, .7, m, 'a', 'h')], b, .06, 1., 4, 1300 + m, .6, .008, vib=.12, bright=.2), room, .34, -20)
    for i, notes in enumerate([[38, 50, 57, 62, 66, 69], [47, 54, 59, 62, 66, 69], [43, 50, 55, 59, 62, 67], [45, 52, 57, 61, 64, 69]]):
        def swell(b):
            for j, m in enumerate(notes): men(who(m), [(0, 2.3 - j * .1, m, 'a' if j > 1 else 'o', 'h')], b, .06 + j * BEAT / 8, .5, 4, 1400 + i * 10 + j, .9, .012, bright=.2)
        take(f'chord{i}', 4.6, swell, big, .36, -19)
    def finale(b):
        for j, m in enumerate([38, 45, 50, 57, 62, 66, 69]): men(who(m), [(0, 1.1, m, 'a', 'h'), (1.1, 5.4, m, 'a' if j > 2 else 'o', 'l')], b, .06 + max(0, j - 2) * .03, .5, 7, 1500 + j, .95, .014, bright=.45)
        men(['tenor'], [(0, 1.5, 69, 'a', 'h'), (1.5, .8, 71, 'a', 'l'), (2.3, 4., 69, 'o', 'l')], b, .06, .6, 5, 1520, .4, .014, bright=.4)
    take('finale', 10., finale, big, .42, -15)
    write('calls', np.vstack(parts))
    print(json.dumps(places))

def write(name, x):
    y = sg.resample_poly(x, 320, 441, axis=0); f = os.path.join(OUT, name + '.mp3')
    sf.write(f, np.clip(y, -.99, .99), 32000, format='MP3', subtype='MPEG_LAYER_III', bitrate_mode='VARIABLE', compression_level=.62)
    print(f'{name:9} {os.path.getsize(f) // 1024:4} KB  {len(x) / SR:6.2f} s  loudness {loud(x):6.1f}  peak {np.abs(x).max():.2f}', flush=True)
if __name__ == '__main__':
    what = sys.argv[1:] or ['base', 'arm', 'drone', 'robot', 'city', 'passport', 'calls']
    with open(os.path.join(choir.ROOT, 'tools/voices/voices.json')) as f: choir.MEN = {k: choir.Man(k, v) for k, v in json.load(f)['men'].items()}
    for name, sing, level in [('base', base, -23), ('arm', arm, -24), ('drone', drone, -24), ('robot', robot, -22), ('city', city, -24), ('passport', passport, -20)]:
        if name not in what: continue
        x = sing(); x = tame((x - x.mean(0)) * db(level - loud(x))); k = int(PAD * SR); write(name, np.vstack([x[-k:], x, x[:k]]))
    if 'calls' in what: calls()
