# 이음매 점검: 이웃 프레임 차이를 재서 조각 경계 · 끝→처음이 앞뒤 움직임보다 튀는지, 검게 깜빡인 프레임이 있는지 본다
import subprocess, sys
import numpy as np
W, H = 240, 135
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
f = np.frombuffer(p, np.uint8).reshape(-1, H, W).astype(np.int16); n = len(f)
d = np.array([np.abs(f[(i + 1) % n] - f[i]).mean() for i in range(n)])
print('프레임', n, '· 끝→처음', d[-1].round(3), '앞뒤', d[-4:-1].round(3), d[:3].round(3))
for k in range(1, 6):
    b = n * k // 6; print('조각', k, d[b - 1].round(3), '앞뒤', d[b - 4:b - 1].round(3), d[b:b + 3].round(3))
m = f.mean((1, 2)); dip = [i for i in range(6, n - 6) if m[i] < min(m[i - 6], m[i + 6]) - 6]
print('잠깐 어두워진 프레임', len(dip), [round(i / 60, 2) for i in dip[:12]])
top = np.argsort(d)[-8:][::-1]; print('가장 큰 변화', [(round(i / 60, 2), round(float(d[i]), 1)) for i in top])
