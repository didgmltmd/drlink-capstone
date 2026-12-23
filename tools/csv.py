# 실제 CSV 6개의 측정값 줄을 화면용으로 뽑는다(업체 · 주소 줄은 뺀다)
import glob, json, sys
O = [('반복성', '반복성.csv', '요약'), ('반복성', '반복성source', '원본'), ('직선성', '직선성.csv', '요약'), ('직선성', '직선성source', '원본'), ('민감도', '민감도.csv', '요약'), ('민감도', '민감도source', '원본')]
files = glob.glob(f'{sys.argv[1]}/2026/*/rawdata/*.csv')
num = lambda c: c.strip().replace('.', '', 1).replace('-', '', 1).isdigit()
out = []
for t, key, s in O:
    f = next(x for x in files if key in x)
    b = open(f, 'rb').read()
    try: L = b.decode('utf-8-sig').splitlines()
    except UnicodeDecodeError: L = b.decode('cp949').splitlines()
    R = [l.split(',') for l in L]
    data = [r for r in R if sum(map(num, r)) >= 6][:9]
    k = 1 if s == '요약' else 3
    out.append({'t': t, 's': s, 'lines': len(L), 'numbers': sum(num(c) for r in R for c in r), 'rows': [[c[:7] for c in r[k:k + 5]] for r in data]})
json.dump(out, open('src/slides/csv.json', 'w', encoding='utf8'), ensure_ascii=False)
print(sum(o['numbers'] for o in out), [len(o['rows']) for o in out])
