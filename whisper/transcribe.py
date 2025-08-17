import whisper
import json

# load model (tiny, base, small, medium, large)
model = whisper.load_model("small")

# nhận diện file audio
result = model.transcribe("assets/sample.m4a")

# xuất ra file json để web đọc
output = {
    "full_text": result["text"],
    "segments": [{
        "start": segment["start"],
        "end": segment["end"],
        "text": segment["text"]
    } for segment in result["segments"]]
}

with open("whisper/transcript.json", "w", encoding="utf-8") as f:
    json.dump(output, f, ensure_ascii=False, indent=2)