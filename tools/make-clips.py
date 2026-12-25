# Makes the built-in voice clips. Only needed when a starter word is added or changed; the app never runs this.
# SPDX-License-Identifier: GPL-3.0-only
#
# Needs: Python with the "kokoro-onnx" package, ffmpeg, and two files from the open Kokoro voice model
# (kokoro-v1.0.onnx and voices-v1.0.bin, Apache 2.0 license, https://github.com/thewh1teagle/kokoro-onnx/releases).
#
#   node tools/list-words.mjs > words.txt
#   python tools/make-clips.py <folder with the model> words.txt audio
#
# Two tricks make the words clear:
# - Kokoro says a word by itself badly: "cup" came out as "cuppa". So it says a short sentence first, then the word, and
#   this cuts the word out at the pause. Listen to every new word. If it isn't clear, try another sentence for it in CLEARER.
# - The kokoro-onnx package spells sounds in a different way from the one the voices learned, so "toy" came out as "tie".
#   SPELLING translates them, the same way as Kokoro's own "misaki" package.

import pathlib
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from kokoro_onnx import Kokoro

RATE = 24000
FRAME = 240  # 10 thousandths of a second
LOUDNESS = 0.16  # average level while speaking, so every word sounds equally loud
LIMIT = "alimiter=limit=0.94:attack=2:release=40:level=false"

SENTENCES = [
    "Listen to the next word, and say it with me.",
    "This is the next word on the list.",
    "Now we say one more word together.",
]
CLEARER = {
    "af_heart": {"calm": 1, "hurt": 1, "i-dont-know": 1},
    "am_puck": {"back": 2, "bed": 2, "book": 2, "chicken": 2, "chips": 2, "ear": 1, "i-dont-know": 2, "tummy": 2, "wet": 2},
}
SPELLING = [("ɔɪ", "Y"), ("oʊ", "O"), ("eɪ", "A"), ("aɪ", "I"), ("aʊ", "W"), ("dʒ", "ʤ"), ("tʃ", "ʧ"), ("ɚ", "əɹ"), ("ɜːɹ", "ɜɹ"), ("ɜː", "ɜɹ"), ("ː", ""), ("ɐ", "ə"), ("o", "ɔ")]


def younger(tone, pitch):
    """Raises the tone and pitch of a voice. More than this sounds younger still, but the words get hard to understand."""
    return f"asetrate={int(RATE * tone)},aresample={RATE},rubberband=tempo={1 / tone:.4f}:pitch={pitch / tone:.4f}:formant=preserved:pitchq=quality"


VOICES = {
    "voice-1": ("af_heart", ""),
    "voice-2": ("af_heart", younger(1.14, 1.14)),
    "voice-3": ("am_puck", ""),
    "voice-4": ("am_puck", younger(1.10, 1.22)),
}


def last_word(sound):
    """Finds the longest pause near the end, and returns what comes after it."""
    level = np.sqrt((sound[: len(sound) // FRAME * FRAME].reshape(-1, FRAME) ** 2).mean(1))
    loud = level > level.max() * 0.03
    end = np.where(loud)[0][-1]
    pauses, i = [], 0
    while i < end:
        start = i
        while not loud[i]:
            i += 1
        if i - start >= 9 and 20 <= end - i <= 150:  # the word itself lasts 0.2 to 1.5 seconds
            pauses.append((i - start, i))
        i += 1
    if not pauses:
        raise ValueError("No pause before the word. Try another sentence.")
    return sound[max(0, max(pauses)[1] * FRAME - int(0.06 * RATE)) :]


def trim(sound):
    """Trims the silence gently, to keep soft starts such as the "j" in juice, but never leaves a slow start."""
    envelope = np.convolve(np.abs(sound), np.ones(120) / 120, "same")
    heard = np.where(envelope > envelope.max() * 0.012)[0]
    clearly_heard = np.argmax(envelope > envelope.max() * 0.05)
    start = max(0, heard[0] - int(0.012 * RATE), clearly_heard - int(0.07 * RATE))
    sound = sound[start : heard[-1] + int(0.08 * RATE)].copy()
    fade = int(0.004 * RATE)
    sound[:fade] *= np.linspace(0, 1, fade)
    sound[-fade * 4 :] *= np.linspace(1, 0, fade * 4)
    return sound


def level(sound):
    """Makes every word equally loud."""
    frames = np.sqrt((sound[: len(sound) // 480 * 480].reshape(-1, 480) ** 2).mean(1))
    speaking = frames[frames > frames.max() * 0.1]
    return sound * LOUDNESS / np.sqrt((speaking**2).mean())


def say(model, speaker, file, text):
    sentence = SENTENCES[CLEARER[speaker].get(file, 0)]
    sounds = model.tokenizer.phonemize(f"{sentence} {text[0].upper()}{text[1:]}.", "en-us")
    for old, new in SPELLING:
        sounds = sounds.replace(old, new)
    sound, _ = model.create(sounds, voice=speaker, speed=0.95, is_phonemes=True, trim=False)
    return last_word(sound)


def finish(sound, voice, target):
    """Turns a recorded word into the finished clip for one of the four voices."""
    raw = ["-f", "f32le", "-ar", str(RATE), "-ac", "1"]
    ffmpeg = lambda sound, *rest: subprocess.run(["ffmpeg", "-v", "error", "-y", *raw, "-i", "-", *rest], input=sound.astype("float32").tobytes(), stdout=subprocess.PIPE, check=True).stdout
    sound = trim(sound)
    if VOICES[voice][1]:
        sound = np.frombuffer(ffmpeg(sound, "-af", VOICES[voice][1], *raw, "-"), "float32")
    target.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg(level(sound), "-af", LIMIT, "-c:a", "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", str(target))


def main(model_folder, word_list, out):
    model = Kokoro(str(pathlib.Path(model_folder, "kokoro-v1.0.onnx")), str(pathlib.Path(model_folder, "voices-v1.0.bin")))
    words = [line.split("\t") for line in pathlib.Path(word_list).read_text(encoding="utf-8").splitlines() if line]
    with ThreadPoolExecutor(8) as workers:
        jobs = []
        for speaker in CLEARER:
            for file, text in words:
                sound = say(model, speaker, file, text)
                jobs += [workers.submit(finish, sound, voice, pathlib.Path(out, voice, f"{file}.mp3")) for voice, (name, _) in VOICES.items() if name == speaker]
        for job in jobs:
            job.result()
    print(f"Made {len(jobs)} clips.")


if __name__ == "__main__":
    main(*sys.argv[1:])
