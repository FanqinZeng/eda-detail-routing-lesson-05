"""A* on a two-direction track grid. M1 horizontal, M2 vertical."""
from heapq import heappop, heappush

def track(p,q):
    return '|'.join(sorted(f'{x},{y}' for x,y in (p,q)))

def route(start, goal, usage, blocks, cap=1):
    def lower(p):
        return sum(abs(a-b) for a,b in zip(p,goal))
    if start in blocks or goal in blocks:
        return None, []
    best = {start: 0}
    heap = [(lower(start), 0, start, [start])]
    while heap:
        _, g, p, path = heappop(heap)
        if g != best[p]:
            continue
        if p == goal:
            return g, path
        x, y = p
        for q in ((x+1,y), (x-1,y), (x,y+1), (x,y-1)):
            if q in blocks or not (0<=q[0]<12 and 0<=q[1]<8):
                continue
            u = usage.get(track(p,q), 0)
            step = 1 if u < cap else 1 + 10*(u-cap+1)
            new = g + step
            if new < best.get(q, float('inf')):
                best[q] = new
                heappush(heap, (new+lower(q), new, q, path+[q]))
    return None, []

if __name__ == '__main__':
    blocks = {(5,2),(5,3),(6,2),(6,3)}
    hot = {track((1,1),(2,1)): 1}
    for cap in (1,2):
        print('capacity',cap, 'cost, path', route((1,1),(3,1),hot,blocks,cap))
