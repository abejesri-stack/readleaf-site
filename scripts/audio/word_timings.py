"""Estimates when each word starts in a short narrated clip.

Finds the pauses in a 16-bit mono WAV (10 ms frames quieter than a threshold
for at least MIN_GAP), matches them to the phrase breaks marked with " | " in
the passage, then spreads each phrase's words across its stretch of speech by
syllable count. Good enough for a highlight; check by ear.

Usage:
    python3 -I scripts/audio/word_timings.py clip.wav "first phrase | second phrase" > timings.json
"""
import json
import re
import struct
import sys
import wave

FRAME = 0.01
MIN_GAP = 0.15
MIN_SPAN = 0.1


def syllables(word):
    letters = re.sub(r"[^a-z]", "", word.lower())
    groups = re.findall(r"[aeiouy]+", letters)
    silent_e = letters.endswith("e") and len(groups) > 1 and not letters.endswith("le")
    return max(1, len(groups) - (1 if silent_e else 0))


def speech_spans(path):
    with wave.open(path) as clip:
        rate, data = clip.getframerate(), clip.readframes(clip.getnframes())
    samples = struct.unpack(f"<{len(data) // 2}h", data)
    step = int(rate * FRAME)
    rms = [(sum(s * s for s in samples[i:i + step]) / step) ** 0.5
           for i in range(0, len(samples) - step, step)]
    threshold = max(rms) * 0.06
    spans, start, quiet = [], None, 0
    for index, level in enumerate(rms):
        if level > threshold:
            if start is None:
                start = index
            quiet = 0
        elif start is not None:
            quiet += 1
            if quiet * FRAME >= MIN_GAP:
                spans.append((start * FRAME, (index - quiet + 1) * FRAME))
                start, quiet = None, 0
    if start is not None:
        spans.append((start * FRAME, (len(rms) - quiet) * FRAME))
    return [(a, b) for a, b in spans if b - a >= MIN_SPAN]


def main(path, text):
    # "nothing—absolutely" is two words: keep the dash on the first.
    phrases = [part.replace("—", "— ").split() for part in text.split(" | ")]
    spans = speech_spans(path)
    if len(spans) != len(phrases):
        sys.exit(f"{len(spans)} speech spans but {len(phrases)} phrases: {spans}")
    words = []
    for phrase, (start, end) in zip(phrases, spans):
        weights = [syllables(word) for word in phrase]
        time = start
        for word, weight in zip(phrase, weights):
            words.append({"word": word, "start": round(time, 2)})
            time += (end - start) * weight / sum(weights)
    print(json.dumps({"duration": round(spans[-1][1], 2), "words": words}, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
