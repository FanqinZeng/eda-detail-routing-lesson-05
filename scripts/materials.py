from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
site=root/'site';dest=site/'downloads';g=(dest/'tiny_gr.json').exists()
reference=(dest/'reference.py').read_text()
example=reference.split("if __name__")[0]+('''pins = dict(A=(1,1), B=(8,1), C=(1,5), D=(8,5), E=(5.99,3), F=(6,3))
for x in (5.99, 6.00, 6.01):
    pins['E']=(x,3)
    print(x,evaluate(pins))
''' if g else '''hot = {track((1,1),(2,1)): 1}
for obstacles in (set(), {(1,0),(0,1),(1,2)}, {(2,y) for y in range(8)}):
    print(route((1,1),(3,1),hot,obstacles))
''')
exercise='''# 实现向下取整与索引限制 / Apply floor and clamp.
from math import floor
def column(x):
    return ...  # tile width 3, four columns
for x,answer in [(-1,0),(5.99,1),(6,2),(12,3)]:
    assert column(x)==answer, (x,answer)
print("OK")
''' if g else '''# 补全新增一条线的代价 / Implement the cost of one more wire.
def cost(usage,cap):
    return ...
for u,c,answer in [(0,1,1),(1,1,11),(2,1,21),(1,2,1)]:
    assert cost(u,c)==answer, (u,c,answer)
print("OK")
'''
(dest/'exercise.py').write_text(exercise)
(site/'python/examples.mjs').write_text('export const EXAMPLES = '+json.dumps(dict(reference=reference,asymmetric=example,exercise=exercise),ensure_ascii=False,indent=2)+';\nexport const RUN_TIMEOUT_MS = 5000, LIVE_DEBOUNCE_MS = 700, MAX_OUTPUT_CHARS = 64000;\n')
t=json.loads((root/'video/timeline.json').read_text())
cues=[dict(u,chapter=i) for i,s in enumerate(t['scenes']) for u in s['units']]
(site/'media/cues.json').write_text(json.dumps(cues,ensure_ascii=False,indent=2)+'\n')

