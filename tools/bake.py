# 발표 그림 굽기: 기기 사진(워터마크 이름 잘라냄) · 성적서 · 시험일지(전화번호 가림) · CSV 앞부분
import glob, json, os, sys
import pymupdf
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
deck = sys.argv[3]
A = lambda p: os.path.join(out, 'public', 'assets', p)
for i in range(3, 9):  # 유량을 읽는 사진 여섯 장
    im = Image.open(f'{deck}/public/assets/raw/p{i}.jpg').convert('RGB')
    im.crop((0, 0, 617, 540)).save(A(f'photo/m{i-2}.jpg'), quality=92)
im = Image.open(f'{deck}/public/assets/ocr/o1_photo.jpg').convert('RGB'); im.crop((0, 0, 617, 540)).save(A('photo/o1.jpg'), quality=92)
base = glob.glob(f'{src}/2026/*/')[0]
for key, name in (('report', '성적서'), ('journal', '시험일지')):
    d = pymupdf.open(glob.glob(f'{base}서류/*{name}.pdf')[0])
    for n, p in enumerate(d, 1):
        z = 2.0
        px = p.get_pixmap(matrix=pymupdf.Matrix(z, z))
        im = Image.frombytes('RGB', (px.width, px.height), px.samples)
        for w in p.get_text('words'):
            if w[4].startswith('055-'):
                ImageDraw.Draw(im).rectangle([w[0]*z-1, w[1]*z+2, w[2]*z+1, w[3]*z-2], fill='white'); print('가림', name, n)
        im.save(A(f'doc/{key}{n}.jpg'), quality=90); print(name, n, im.size)
# 시험일지 화면 속 전화번호
im = Image.open(f'{deck}/public/assets/flow/d3_journal.jpg').convert('RGB')
im.paste((255, 255, 255), (526, 498, 580, 506)); im.save(A('flow/d3_journal.jpg'), quality=93)
im.crop((290, 460, 610, 600)).resize((1280, 560)).save(sys.argv[4])
# CSV: 측정값 줄만
rows = {}
for f in sorted(glob.glob(f'{base}rawdata/*.csv')):
    b = open(f, 'rb').read()
    try: t = b.decode('utf-8-sig')
    except UnicodeDecodeError: t = b.decode('cp949')
    L = [l.split(',') for l in t.splitlines()]
    num = lambda c: c.strip().replace('.', '', 1).replace('-', '', 1).isdigit()
    data = [r for r in L if sum(map(num, r)) >= 6]
    rows[os.path.basename(f)] = {'lines': len(L), 'numbers': sum(num(c) for r in L for c in r), 'head': next((r for r in L if '저장' in r[0] or '번호' == r[0].strip()), []), 'data': data[:3]}
print(json.dumps(rows, ensure_ascii=False, indent=0)); print('합계', sum(r['numbers'] for r in rows.values()))
