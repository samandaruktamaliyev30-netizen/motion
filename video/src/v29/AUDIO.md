v29c audio (mixed with ffmpeg): voice back to the original chain (user: echo removal sounded bad):
highpass=f=70,acompressor=threshold=-28dB:ratio=2,loudnorm=I=-14.5:TP=-1.5:LRA=9,alimiter=limit=0.89 (≈ -13.4 LUFS).
Music (start to end, clearly audible): dynaudnorm + loudnorm=I=-22.5, light ducking under the voice
(sidechaincompress ratio 2) → about 9–11 dB under the voice.
(dereverb.py kept only for reference; not used.)
