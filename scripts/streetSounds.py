"""Rebuild public/sounds/street.mp3 with Python, NumPy, SciPy and FFmpeg.
Run python scripts/streetSounds.py <scratch-directory> from the repository root.
See public/sounds/CREDITS.txt for recording credits and licence.
"""
from pathlib import Path
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt
from scipy.ndimage import uniform_filter1d


raw = Path(sys.argv[1])
raw.mkdir(parents=True, exist_ok=True)
rate = 24000
bank = np.zeros(rate * 153)


def recording(sound, owner, low, high):
    path = raw / f'{sound}.mp3'
    if not path.exists():
        url = f'https://cdn.freesound.org/previews/{sound // 1000}/{sound}_{owner}-hq.mp3'
        subprocess.run(['curl', '-fSL', '--retry', '2', url, '-o', path], check=True)
    data = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1',
                                    '-ar', str(rate), '-f', 'f32le', '-'])
    sos = butter(3, [low, high], btype='bandpass', fs=rate, output='sos')
    return sosfilt(sos, np.frombuffer(data, dtype='<f4'))


def take(source, start, duration):
    i, n = round(start * rate), round(duration * rate)
    part = source[i:i + n]
    assert len(part) == n
    return part / np.sqrt(np.mean(part ** 2))


def put(pos, clip, level, attack, release):
    a, r = round(attack * rate), round(release * rate)
    clip[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    clip[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    clip *= min(.8 / np.max(np.abs(clip)), level / np.sqrt(np.mean(clip ** 2)))
    i = round(pos * rate)
    bank[i:i + len(clip)] = clip


def loop(pos, clip, fade):
    n = round(fade * rate)
    theta = np.linspace(0, np.pi / 2, n)
    clip[:n] = clip[-n:] * np.cos(theta) + clip[:n] * np.sin(theta)
    clip = clip[:-n]
    # Leave identical audio either side of each seam for the MP3 encoder.
    pad = round(.18 * rate)
    put(pos - .18, np.r_[clip[-pad:], clip, clip[:pad]], .094, .08, .08)


def room(pos, source, starts, duration):
    # Overlap two different perspectives to bury individual words. Round
    # off close glass and dish transients without pumping the room tone.
    clip = sum(take(source, t, duration + 3) for t in starts)
    loop(pos, np.tanh(clip / 6), 3)


def tyres(pos, sound, start):
    # Trim the wind gusts and remove the microphone's distance envelope.
    # The car's actual position controls volume and pitch in the walk.
    clip = take(recording(sound, 16645026, 105, 6200), start, 3.5)
    rms = np.sqrt(uniform_filter1d(clip**2, rate // 3))
    loop(pos, np.tanh(clip / (3 * rms)), .5)


# Same alignment marker as pantiles.mp3 to account for MP3 decoder padding.
n = round(.024 * rate)
i = round(.045 * rate)
bank[i:i + n] = .85 * np.hanning(n) * np.sin(np.arange(n) * np.pi / 6)

pub = recording(872737, 19205925, 125, 3400)
cafe = recording(32375, 48671, 160, 4150)
room(1, pub, [1, 58], 51.13)
room(54, cafe, [2, 51], 43.57)
room(99, cafe, [103], 37.89)

bell = recording(494565, 3489769, 470, 8300)
put(138, take(bell, 2.41, 1.89), .059, .02, .47)
put(140, take(bell, 4.45, 1.89), .059, .02, .47)
put(142, take(recording(701283, 1629501, 195, 8450), .015, 2.52), .085, .035, 1.29)
tyres(145.5, 772247, .78)
tyres(149.5, 772248, .25)

target = Path('public/sounds/street.mp3')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(rate),
                '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '5', target],
               input=bank.astype('<f4').tobytes(), check=True)
