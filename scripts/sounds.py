"""Rebuild the mono sound bank. Run from the repository root with a scratch directory.
python3 scripts/sounds.py /tmp/pantiles-sound
Requires FFmpeg with libmp3lame, NumPy and SciPy. The shipped bank works offline.
All source recordings are CC0. See public/CREDITS.txt for the original recordists.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

rate = 24000
samples = lambda t: round(t * rate)
bank = np.zeros(samples(82))
raw = Path(sys.argv[1])
raw.mkdir(parents=True, exist_ok=True)


def recording(sound, owner, low, high):
    path = raw / f'{sound}.mp3'
    if not path.exists():
        url = f'https://cdn.freesound.org/previews/{sound // 1000}/{sound}_{owner}-hq.mp3'
        subprocess.run(['curl', '-fSL', '--retry', '2', url, '-o', path], check=True)
    data = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1',
                                    '-ar', str(rate), '-t', '30', '-f', 'f32le', '-'])
    sos = butter(3, [low, high], btype='bandpass', fs=rate, output='sos')
    return sosfilt(sos, np.frombuffer(data, dtype='<f4'))


def take(source, t, duration):
    start, n = samples(t), samples(duration)
    out = source[start:start + n].copy()
    assert len(out) == n
    return out


def put(start, clip, level, attack, release):
    a, r = samples(attack), samples(release)
    clip[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    clip[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    clip *= min(.82 / np.max(np.abs(clip)), level / np.sqrt(np.mean(clip ** 2)))
    pos = samples(start)
    bank[pos:pos + len(clip)] = clip


# A short alignment tone never reaches the output. Some MP3 decoders include
# encoder delay, others trim it. See the offset calculation in src/audio.js.
n = samples(.024)
bank[samples(.045):samples(.045) + n] = .85 * np.hanning(n) * np.sin(np.arange(n) * np.pi / 6)


def footsteps(group, source, starts):
    for i, t in enumerate(starts):
        put(.5 + (group * 8 + i) * .4, take(source, t - .005, .366), .065, .005, .186)


footsteps(0, recording(677069, 13504080, 65, 9150),
          [1.196, 1.814, 2.992, 3.572, 4.190, 4.792, 5.390, 5.992])
footsteps(1, recording(856942, 9079786, 75, 8600),
          [3.65, 4.196, 4.774, 5.238, 9.89, 10.45, 12.376, 12.90])
footsteps(2, recording(856190, 11666191, 82, 9450),
          [.290, 1.696, 3.108, 3.836, 7.316, 8.050, 9.406, 10.75])
footsteps(3, recording(536770, 2594261, 67, 7200),
          [2.294, 2.950, 3.706, 4.224, 4.940, 5.492, 6.116, 6.640])
footsteps(4, recording(149245, 221578, 390, 9300),
          [2.314, 2.858, 3.488, 4.088, 5.210, 5.776, 6.270, 6.860])

birds = recording(346853, 2247456, 850, 8400)
for i, t in enumerate([.4, 6.2, 14.5, 18.35, 24.1]):
    put(16.5 + 3.2 * i, take(birds, t, 3.14), .078, .24, .54)


def ambience(start, length, source, t):
    # Equal-power crossfade. Repeat a little of the matched ends as padding
    # to keep MP3 filter transients and resampling away from the loop points.
    n = samples(.82)
    clip = take(source, t, length + .82)
    a = np.linspace(0, np.pi / 2, n)
    clip[:n] = clip[-n:] * np.cos(a) + clip[:n] * np.sin(a)
    clip = clip[:-n]
    pad = samples(.16)
    put(start - .16, np.r_[clip[-pad:], clip, clip[:pad]], .098, .08, .08)


ambience(33, 11.81, recording(523389, 2010973, 135, 10400), 4.4)
ambience(46, 15.27, recording(460114, 1287465, 55, 1200), 3.7)
ambience(62, 8.57, recording(193784, 208303, 165, 8950), 1.2)
ambience(71, 10.43, recording(717579, 11069322, 94, 8990), .32)

target = Path('public/sounds/pantiles.mp3')
target.parent.mkdir(exist_ok=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(rate),
                '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '3', target],
               input=bank.astype('<f4').tobytes(), check=True)
