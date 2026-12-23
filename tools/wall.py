# 사진 1,000장 벽(40 × 25칸, 실제 사진 여섯 장을 되풀이) · 마지막 장에 쓸 시료채취 화면(이름 · 접수번호 가림)
import random, sys
import cv2, numpy as np
from PIL import Image, ImageFilter
random.seed(7)
W, H = 120, 108
tiles = []
for i in range(1, 7):
    im = Image.open(f'public/assets/photo/m{i}.jpg').convert('RGB')
    tiles.append(im.crop((0, 0, 600, 540)).resize((W - 4, H - 4), Image.LANCZOS))
wall = Image.new('RGB', (W * 40, H * 25), (6, 23, 38))
for k in range(1000):
    wall.paste(tiles[(k + (k // 40) * 2) % 6], (k % 40 * W + 2, k // 40 * H + 2))
wall.save('public/assets/photo/wall.jpg', quality=84); print(wall.size)
im = cv2.imdecode(np.fromfile(sys.argv[1], np.uint8), 1)
m = np.zeros(im.shape[:2], np.uint8)
roi = im[706:748, 630:815]; g = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
m[706:748, 630:815] = cv2.dilate((g > 70).astype(np.uint8) * 255, np.ones((5, 5)))
im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
im[190:210, 1300:1445] = cv2.GaussianBlur(im[190:210, 1300:1445], (31, 31), 12)
crop = Image.fromarray(im[108:664, 612:1600][:, :, ::-1]); crop.save('public/assets/flow/use_sampling.jpg', quality=93); print(crop.size)
c = Image.open('public/assets/flow/d1_make_3.jpg').convert('RGB').crop((208, 112, 1920, 1016)); c = c.crop((0, 0, 1606, 904)); c.save('public/assets/flow/use_flow.jpg', quality=92); print(c.size)
