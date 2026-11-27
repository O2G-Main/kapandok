"""Generate the approved stems into an isolated directory with an ElevenLabs API key."""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parent
key = os.getenv("ELEVENLABS_API_KEY")
if not key:
    sys.exit("Set ELEVENLABS_API_KEY in the environment before generating the ElevenLabs stems.")
folder = root / "work" / "elevenlabs"
folder.mkdir(exist_ok=True, parents=True)
voice = "2VE0JIz5RaSILHCaAfav"
pronounce = {"dr.": "dokter", "09.00": "sembilan nol nol", "13.00": "tiga belas nol nol",
             "10.15": "sepuluh lima belas", "10.51": "sepuluh lima puluh satu",
             "11.30": "sebelas tiga puluh", "35,5":"tiga puluh lima koma lima",
             "16,8":"enam belas koma delapan"}

def generate(name, endpoint, data):
    dest = folder / (name + ".wav")
    if dest.exists():
        return
    req = Request("https://api.elevenlabs.io/v1/" + endpoint, data=json.dumps(data).encode(),
                  headers={"xi-api-key": key, "Content-Type": "application/json"})
    with urlopen(req, timeout=120) as response, tempfile.NamedTemporaryFile() as raw:
        raw.write(response.read())
        raw.flush()
        tmp = dest.with_suffix(".part.wav")
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",raw.name,"-ar","48000",tmp], check=True)
        tmp.replace(dest)

for index, (_, _, text) in enumerate(json.loads((root / "narration.json").read_text()), 1):
    for a, b in pronounce.items():
        text = text.replace(a, b)
    generate(f"vo-{index}", "text-to-speech/" + voice, {"text": text, "model_id":"eleven_multilingual_v2"})
for name, description, duration in [
    ("click","One close, soft trackpad click, clean transient, no ambience",0.5),
    ("keys","A brief run of three gentle individual computer keyboard taps",0.8),
    ("step","A single tiny 8-bit clock mascot footstep, two dry square wave blips",0.5),
    ("notify","A soft original two-note incoming message chime, intimate and warm",0.9),
]:
    generate(name,"sound-generation",{"text":description,"duration_seconds":duration,"model_id":"eleven_text_to_sound_v2"})
# Only select ElevenLabs once the entire set is available. Keep the previous mix on failure.
for file in folder.glob("*.wav"):
    (root / "audio" / file.name).write_bytes(file.read_bytes())
(root / "audio" / "SOURCE").write_text("ElevenLabs · Bilqis · Eleven Multilingual v2 · Eleven Text to Sound v2\n")
