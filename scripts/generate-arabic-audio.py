"""Create the fixed Arabic clips offline using the Piper Kareem voice."""
import json
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from piper_tts import PiperVoice, SynthesisConfig

model, output_path = sys.argv[1:]
presets = json.load(sys.stdin)
out = Path(output_path)
out.mkdir(parents=True, exist_ok=True)
voice = PiperVoice.load(model)
with tempfile.TemporaryDirectory() as tmp:
    for preset in presets:
        ident, text = preset["id"], preset["text"]
        if not re.fullmatch(r"[a-z_]+", ident) or not text.strip():
            raise ValueError("Invalid preset: " + ident)
        wav_path = Path(tmp) / (ident + ".wav")
        with wave.open(str(wav_path), "wb") as wav:
            voice.synthesize_wav(text, wav, syn_config=SynthesisConfig(length_scale=1.06))
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(wav_path), "-af", "loudnorm=I=-18:TP=-2:LRA=7",
             "-ar", "22050", "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "64k", str(out / (ident + ".mp3"))],
            check=True,
        )
        print(f"Generated {ident}", flush=True)
print(f"Created {len(presets)} neural Arabic audio recordings.")
