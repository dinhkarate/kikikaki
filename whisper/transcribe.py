import whisper

# load model (tiny, base, small, medium, large)
model = whisper.load_model("small")

# nhận diện file audio
result = model.transcribe("assets/sample.m4a")

# in transcript đầy đủ
print(result["text"])

# in transcript kèm timestamp
for segment in result["segments"]:
    print(f"[{segment['start']:.2f} - {segment['end']:.2f}] {segment['text']}")