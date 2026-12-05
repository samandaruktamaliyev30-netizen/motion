# v19: speaker plate (default full frame 1080x1920; v18 used CY=230 CH=1280 H=960) + gentle hair/scalp shine reduction (face-tracked, YuNet).
import sys, subprocess, numpy as np, cv2
SRC, OUT = sys.argv[1], sys.argv[2]
import os
CY = int(os.environ.get("CY", 0)); CH = int(os.environ.get("CH", 2560))
W, H = int(os.environ.get("W", 1080)), int(os.environ.get("H", 1920))
STR = 0.7
det = cv2.FaceDetectorYN.create('/home/user/motion/video/models/yunet.onnx', '', (W // 2, H // 2), 0.5)

def shine(fr, box):
    x, y, w, h = box
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cx, cy = x + w / 2, y + 0.08 * h
    e = ((xx - cx) / (0.60 * w)) ** 2 + ((yy - cy) / (0.32 * h)) ** 2
    head = np.clip((1.15 - e) / 0.35, 0, 1)
    if head.max() == 0: return fr
    lab = cv2.cvtColor(fr, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, a, b = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    C = np.sqrt(a * a + b * b)
    k = int(max(9, 0.035 * w)) | 1
    base = cv2.GaussianBlur(cv2.erode(L, np.ones((k, k), np.uint8)), (0, 0), k / 2)
    hairw = np.clip((100 - base) / 25, 0, 1) * np.clip((16 - C) / 8, 0, 1) * head
    hairw = cv2.GaussianBlur(hairw, (0, 0), 2)
    ex = np.maximum(0, L - base - 12)
    L2 = L - STR * ex * hairw
    hi = np.clip((L2 - 162) / 30, 0, 1) * head          # bright scalp/hairline glints
    L2 = L2 - 0.55 * (L2 - 162) * hi
    lab[..., 0] = L2
    return cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)

def main():
    test = len(sys.argv) > 3
    vf = f"crop=1440:{CH}:0:{CY},scale={W}:{H}:flags=lanczos"
    rd = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    wr = None if test else subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
    box, n = None, 0
    times = [int(t) * 30 for t in sys.argv[3:]] if test else []
    while True:
        buf = rd.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        _, f = det.detect(cv2.resize(fr, (W // 2, H // 2)))
        if f is not None:
            nb = f[0][:4] * 2
            box = nb if box is None else 0.7 * box + 0.3 * nb
        out = shine(fr, box) if box is not None else fr
        if test:
            if n in times: cv2.imwrite(f'{OUT}_{n//30}.jpg', np.hstack([fr, out])[:600])
            if n > max(times): break
        else: wr.stdin.write(out.tobytes())
        n += 1
    if wr: wr.stdin.close(); wr.wait()
main()
