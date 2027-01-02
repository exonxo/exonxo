#!/usr/bin/env python3
"""Makes india.json (the paths of IndiaMap) from the DataMeet state boundaries. See README.md here for source and licence.

  python3 -I build-india.py Admin2.shp Admin2.dbf india.json

Reads the shapefile itself (no packages needed), projects it (Lambert conformal conic, parallels 12.473 N and 35.173 N,
centre 80 E 24 N, the usual one for all-India maps), cuts it into shared borders, thins every border ONCE so that
neighbours still fit without a gap, and writes whole numbers: the map is 10000 units high.
"""
import json, math, struct, sys

IDS = {'Andaman & Nicobar': 'AN', 'Andhra Pradesh': 'AP', 'Arunachal Pradesh': 'AR', 'Assam': 'AS', 'Bihar': 'BR', 'Chandigarh': 'CH', 'Chhattisgarh': 'CG',
       'Dadra and Nagar Haveli and Daman and Diu': 'DH', 'Delhi': 'DL', 'Goa': 'GA', 'Gujarat': 'GJ', 'Haryana': 'HR', 'Himachal Pradesh': 'HP', 'Jammu & Kashmir': 'JK',
       'Jharkhand': 'JH', 'Karnataka': 'KA', 'Kerala': 'KL', 'Ladakh': 'LA', 'Lakshadweep': 'LD', 'Madhya Pradesh': 'MP', 'Maharashtra': 'MH', 'Manipur': 'MN',
       'Meghalaya': 'ML', 'Mizoram': 'MZ', 'Nagaland': 'NL', 'Odisha': 'OD', 'Puducherry': 'PY', 'Punjab': 'PB', 'Rajasthan': 'RJ', 'Sikkim': 'SK', 'Tamil Nadu': 'TN',
       'Telangana': 'TG', 'Tripura': 'TR', 'Uttar Pradesh': 'UP', 'Uttarakhand': 'UK', 'West Bengal': 'WB'}
FULL = {'AN': 'Andaman and Nicobar Islands', 'JK': 'Jammu and Kashmir'}
FINE = {'WB'}                 # the film zooms in here
TOL, TOL_FINE = 1.0, 0.4      # km
MIN_KM2, MIN_KM2_FINE = 25, 5 # smaller islets are left out (never a state's largest piece)
KEEP = {'LD', 'PY', 'DH', 'CH'}


def read(shp, dbf):
    b = open(shp, 'rb').read()
    assert struct.unpack('>i', b[:4])[0] == 9994
    p, recs = 100, []
    while p < len(b):
        l = struct.unpack('>ii', b[p:p + 8])[1]
        c = b[p + 8:p + 8 + l * 2]
        p += 8 + l * 2
        assert struct.unpack('<i', c[:4])[0] == 5
        a, n = struct.unpack('<ii', c[36:44])
        parts = list(struct.unpack(f'<{a}i', c[44:44 + 4 * a])) + [n]
        xy = struct.unpack(f'<{2 * n}d', c[44 + 4 * a:44 + 4 * a + 16 * n])
        pts = list(zip(xy[::2], xy[1::2]))
        recs.append([pts[s:e] for s, e in zip(parts, parts[1:])])
    d = open(dbf, 'rb').read()
    n, h, r = struct.unpack('<IHH', d[4:12])
    return {d[h + i * r + 1:h + i * r + 1 + d[48]].decode('latin1').strip(): recs[i] for i in range(n)}


R = 6371.0088
rad = math.radians
P1, P2, LON0, LAT0 = rad(12.472944), rad(35.172806), rad(80), rad(24)
t_ = lambda p: math.tan(math.pi / 4 + p / 2)
N = math.log(math.cos(P1) / math.cos(P2)) / math.log(t_(P2) / t_(P1))
F = math.cos(P1) * t_(P1) ** N / N
RHO0 = R * F / t_(LAT0) ** N


def lcc(lon, lat):
    rho, th = R * F / t_(rad(lat)) ** N, N * (rad(lon) - LON0)
    return rho * math.sin(th), rho * math.cos(th) - RHO0  # km, y down


def dp(pts, tol):
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    st = [(0, len(pts) - 1)]
    while st:
        a, b = st.pop()
        (ax, ay), (bx, by) = pts[a], pts[b]
        dx, dy = bx - ax, by - ay
        L2, best, bi = dx * dx + dy * dy, tol * tol, -1
        for i in range(a + 1, b):
            x, y = pts[i][0] - ax, pts[i][1] - ay
            u = max(0, min(1, (x * dx + y * dy) / L2)) if L2 else 0
            d = (x - u * dx) ** 2 + (y - u * dy) ** 2
            if d > best:
                best, bi = d, i
        if bi >= 0:
            keep[bi] = True
            st += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]


def area(r):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))) / 2


def centroid(r):
    s = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) or 1e-9
    return tuple(sum((a[k] + b[k]) * (a[0] * b[1] - b[0] * a[1]) for a, b in zip(r, r[1:] + r[:1])) / (3 * s) for k in (0, 1))


def main(shp, dbf, out):
    raw = read(shp, dbf)
    assert len(raw) == 36 and set(raw) == set(IDS), 'expected the 28 states and 8 union territories'
    rings = {}
    for name, rr in raw.items():
        rings[IDS[name]] = [[q for i, q in enumerate(r[:-1]) if q != r[i - 1] or i == 0] for r in rr]
    nb, who = {}, {}
    for i, rr in rings.items():
        for r in rr:
            for a, b in zip(r, r[1:] + r[:1]):
                nb.setdefault(a, set()).add(b)
                nb.setdefault(b, set()).add(a)
                who.setdefault(a, set()).add(i)
    node = {p for p, s in nb.items() if len(s) > 2}
    cache = {}

    def thin(arc):  # an open run between two nodes, or a closed ring; the same run always gives the same points
        k = tuple(arc) if arc[0] < arc[-1] or (arc[0] == arc[-1] and arc[1] < arc[-2]) else tuple(arc[::-1])
        if k not in cache:
            tol = TOL_FINE if who[k[len(k) // 2]] & FINE else TOL
            xy = [lcc(*p) for p in k]
            if k[0] == k[-1]:
                m = max(range(len(xy)), key=lambda i: math.dist(xy[i], xy[0]))
                cache[k] = dp(xy[:m + 1], tol)[:-1] + dp(xy[m:], tol)
            else:
                cache[k] = dp(xy, tol)
        return cache[k] if k[0] == arc[0] and k[1] == arc[1] else cache[k][::-1]

    shapes = {}
    for i, rr in rings.items():
        full = [(area([lcc(*p) for p in r]), r) for r in rr]
        big = max(a for a, _ in full)
        done = []
        for a, r in sorted(full, reverse=True, key=lambda t: t[0]):
            if a < (0.05 if i in KEEP else MIN_KM2_FINE if i in FINE else MIN_KM2) and a < big:
                continue
            cut = [j for j, p in enumerate(r) if p in node]
            if not cut:
                j = r.index(min(r))
                o = thin(r[j:] + r[:j + 1])[:-1]
            else:
                q = r[cut[0]:] + r[:cut[0] + 1]
                c = [j - cut[0] for j in cut] + [len(r)]
                o = [p for a_, b_ in zip(c, c[1:]) for p in thin(q[a_:b_ + 1])[:-1]]
            if len(o) >= 3:
                done.append((a, o))
        shapes[i] = done
    xs = [p[0] for d in shapes.values() for _, r in d for p in r]
    ys = [p[1] for d in shapes.values() for _, r in d for p in r]
    x0, y0, s = min(xs), min(ys), 10000 / (max(ys) - min(ys))
    q = lambda p: (round((p[0] - x0) * s), round((p[1] - y0) * s))
    res = {}
    for name, i in sorted(IDS.items(), key=lambda t: t[1]):
        d, isl = '', ''  # the land, and the small pieces (drawn without the white border, which would cover them)
        for n, (a, r) in enumerate(shapes[i]):
            pts = [q(p) for p in r]
            pts = [p for j, p in enumerate(pts) if p != pts[j - 1]]
            if len(pts) < 3:
                continue
            one = f'M{pts[0][0]} {pts[0][1]}l' + ' '.join(f'{v[0] - u[0]} {v[1] - u[1]}' for u, v in zip(pts, pts[1:])).replace(' -', '-') + 'z'
            if a > 900 and i != 'AN':
                d += one
            else:
                isl += one
        big = shapes[i][0][1]
        px = [q(p) for p in big]
        res[i] = {'name': FULL.get(i, name), 'c': list(q(centroid(big))), 'box': [min(p[0] for p in px), min(p[1] for p in px), max(p[0] for p in px), max(p[1] for p in px)], 'd': d, 'i': isl}
        if i in KEEP:
            dots = []  # one point per place, for a mark where the territory itself is too small to see
            for _, r in shapes[i]:
                c = q(centroid(r))
                if all(math.dist(c, o) > 70 for o in dots):
                    dots.append(list(c))
            res[i]['dots'] = dots
    json.dump({'w': round((max(xs) - x0) * s), 'h': 10000, 'proj': {'n': N, 'f': R * F, 'rho0': RHO0, 'x0': x0, 'y0': y0, 's': s}, 'states': res}, open(out, 'w'), separators=(',', ':'))


main(*sys.argv[1:4])
