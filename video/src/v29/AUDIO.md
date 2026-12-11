v29b audio (mixed with ffmpeg, not in Remotion):
- voice: dereverb.py orig.wav dr.wav 0.6 0.25  (late-reverb spectral suppression, echo)
  then highpass=f=80,afftdn=nf=-30:nr=8,agate(range 0.35),speechnorm=e=4:r=0.0005:l=1,
  acompressor 3:1,loudnorm=I=-15,alimiter
- music: dynaudnorm + loudnorm=I=-24, ducked under the voice with sidechaincompress (ratio 4)
