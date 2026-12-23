#!/bin/sh
# 크기마다 네 묶음씩 나란히(여덟 개를 한꺼번에 돌리면 화면 갱신이 막혀 멈춘다)
cd "$(dirname "$0")/.." || exit 1
for v in 0 1; do
  for p in 0 1 2 3; do timeout 90 node e2e/check.mjs --vp $v --part $p/4 > "node_modules/.c$v$p.txt" 2>&1 & done
  wait
done
cat node_modules/.c??.txt
