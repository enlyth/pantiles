"""Build the stereo rain loops with FFmpeg, NumPy and SciPy.
Run python scripts/rainSounds.py <scratch-directory> from the repo root.
CC0 sources and recording credits are in public/sounds/CREDITS.txt.
"""
from pathlib import Path
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt

raw = Path(sys.argv[1])
raw.mkdir(parents=True, exist_ok=True)
rate = 24000
bank = np.zeros((rate * 77, 2))


def loop(start, duration, sound, owner, offset, low, high, right=None):
    path = raw / f'{sound}.mp3'
    if not path.exists():
        url = f'https://cdn.freesound.org/previews/{sound // 1000}/{sound}_{owner}-hq.mp3'
        subprocess.run(['curl', '-fSL', '--retry', '2', url, '-o', path], check=True)
    data = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '2',
                                    '-ar', str(rate), '-t', '74', '-f', 'f32le', '-'])
    sos = butter(2, [low, high], btype='bandpass', fs=rate, output='sos')
    source = sosfilt(sos, np.frombuffer(data, dtype='<f4').reshape(-1, 2), axis=0)
    # For dual mono field recordings use two different stretches of the shower.
    n, fade, pad = round(rate * duration), round(.85 * rate), round(.16 * rate)
    clip = source[offset * rate:offset * rate + n + fade].copy()
    if right is not None:
        clip[:, 1] = source[right * rate:right * rate + n + fade, 1]
        clip = .71 * clip + .29 * clip[:, ::-1]
    angle = np.linspace(0, np.pi / 2, fade)[:, None]
    clip[:fade] = clip[-fade:] * np.cos(angle) + clip[:fade] * np.sin(angle)
    clip = clip[:-fade]
    clip *= .082 / np.sqrt(np.mean(clip ** 2))
    clip = .77 * np.tanh(clip / .77)
    # Preserve the waveform on both sides of the loop points through MP3 encoding.
    bank[start * rate - pad:start * rate + n + pad] = np.vstack((clip[-pad:], clip, clip[:pad]))


# Same decoder delay marker as the two walking banks. Never played.
n = round(.024 * rate)
bank[1080:1080+n] = (.85 * np.hanning(n) * np.sin(np.arange(n) * np.pi / 6))[:, None]
loop(1, 21.73, 669485, 13504080, 11, 115, 10800, right=46)   # open street
loop(24, 16.31, 399685, 3687691, 7, 190, 10500)             # leaves
loop(41, 10.17, 369493, 6080316, 1, 350, 9800)              # runoff onto paving
loop(52, 10.59, 669487, 13504080, 9, 185, 9500, right=32)   # roof tiles
loop(64, 12.41, 845592, 1118942, 8, 78, 7000)               # interior

subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(rate),
                '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', 'public/sounds/rain.mp3'],
               input=bank.astype('<f4').tobytes(), check=True)
