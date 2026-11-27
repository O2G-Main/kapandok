"""Place eight Finn recordings on their shots and master both audio programs."""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WORK = ROOT / "work"
WORK.mkdir(exist_ok=True)
story = json.loads((ROOT / "narration.json").read_text())
# Foley cues share the click and landing times in the choreography.
cues = {"keys": [20.4], "step": [15.4, 16, 16.6, 17.2, 17.8, 36, 68, 70.5, 73.2],
        "click": [36, 58.8, 83.7, 89.7], "notify": [37, 45, 60, 86]}

def run(*args):
    return subprocess.check_output([str(a) for a in args], cwd=ROOT, text=True)

def duration(file):
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file))

def ff(*args):
    return run("ffmpeg", "-v", "error", "-y", *args)

def stamp(t):
    ms = round(t * 1000)
    return f"00:{ms // 60000:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"

inputs, filters, subs = [], [], []
for i, (start, end, line) in enumerate(story):
    file = ROOT / "audio" / f"vo-{i+1}.wav"
    offset = start + 0.18
    length = duration(file)
    tempo = max(1, length / (end - offset - 0.2))
    if tempo > 1.12:
        raise ValueError(f"Adegan {i+1} memerlukan pembacaan ulang agar tempo Finn tetap alami.")
    inputs += ["-i", file]
    filters.append(f"[{i}:a]atempo={tempo},aresample=48000,adelay={round(1000*offset)}:all=1[v{i}]")
    sentences = re.split(r'(?<!dr\.)(?<=[.?!])\s+' , line)
    scan = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(file),
                           "-af", "silencedetect=n=-37dB:d=0.12", "-f", "null", "-"],
                          capture_output=True, text=True, check=True).stderr
    pauses = [float(t) for t in re.findall(r"silence_end: ([0-9.]+)", scan)
              if 0.35 < float(t) < length - 0.35]
    weights = [len(s.split()) for s in sentences]
    elapsed = offset
    cumulative = 0
    for j, (sentence, weight) in enumerate(zip(sentences, weights)):
        cumulative += weight
        target = length * cumulative / sum(weights)
        if j < len(sentences) - 1:
            candidates = [t for t in pauses if (elapsed-offset)*tempo+0.3 < t < length-0.3]
            if candidates:
                target = min(candidates, key=lambda t: abs(t-target))
        if offset + target / tempo <= elapsed:
            target = ((elapsed-offset)*tempo + length)/2
        until = offset + target / tempo
        subs.append(f"{len(subs)+1}\n{stamp(elapsed)} --> {stamp(until)}\n{sentence}\n")
        elapsed = until
filters.append("".join(f"[v{i}]" for i in range(len(story))) +
               "amix=inputs=8:normalize=0,apad,atrim=duration=118[v]")
ff(*inputs, "-filter_complex", ";".join(filters), "-map", "[v]", WORK/"voice.wav")
caption_dir = ROOT / "takarir"
caption_dir.mkdir(exist_ok=True)
for title in ["promo-kapandok", "cadangan-kapandok"]:
    (caption_dir / (title + ".srt")).write_text("\n".join(subs))

inputs = ["-i", WORK/"music.wav", "-i", WORK/"voice.wav"]
filters = ["[0:a]volume=0.54[m]", "[1:a]aformat=channel_layouts=stereo,asplit=2[v][key]",
           "[m][key]sidechaincompress=threshold=0.021:ratio=5:attack=30:release=460[bed]"]
streams = ["[v]", "[bed]"]
for i,(name,times) in enumerate(cues.items(),2):
    inputs += ["-i", ROOT/"audio"/(name+".wav")]
    names = [f"{name}{j}" for j in range(len(times))]
    filters.append(f"[{i}:a]asplit={len(names)}"+ "".join(f"[raw{x}]" for x in names))
    for t, x in zip(times, names):
        filters.append(f"[raw{x}]volume=0.34,adelay={round(t*1000)}:all=1[{x}]")
        streams.append(f"[{x}]")
filters.append("".join(streams)+f"amix=inputs={len(streams)}:normalize=0,atrim=duration=118,loudnorm=I=-14:LRA=7:TP=-1.2,aresample=48000[master]")
ff(*inputs, "-filter_complex",";".join(filters),"-map","[master]",WORK/"master.wav")
