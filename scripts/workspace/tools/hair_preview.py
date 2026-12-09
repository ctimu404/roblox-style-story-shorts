# Hair v7: hair grown ON the real Roblox R6 head (exported DefaultR6.gltf).
# Every point is projected onto the head surface (BVH), so the hair hugs the scalp: no floating, no helmet.
# blender -b --factory-startup --python hair7_r6.py -- <DefaultR6.gltf> <out_dir> [style ...]
import bpy, bmesh, sys, math, random, os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

args = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = args[0], args[1]
STYLES = args[2:] or ["messy", "swoop", "long", "pony"]
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- scene / rig
def load_rig():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=SRC)
    sk = bpy.data.materials.new("skin"); sk.use_nodes = True
    sk.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.95, .76, .55, 1)
    cols = {"Torso": (.18, .42, .8, 1), "Left Arm": (.95, .76, .55, 1), "Right Arm": (.95, .76, .55, 1),
            "Left Leg": (.15, .16, .22, 1), "Right Leg": (.15, .16, .22, 1)}
    for o in bpy.context.scene.objects:
        if o.type != 'MESH': continue
        if o.name == "roblox": o.hide_render = True; continue
        m = bpy.data.materials.new(o.name + "_m"); m.use_nodes = True
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = cols.get(o.name, (.95, .76, .55, 1))
        m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .6
        o.data.materials.clear(); o.data.materials.append(m)
    head = bpy.data.objects["Head_Geo"]
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new(); bm.from_object(head, dg); bm.transform(head.matrix_world)
    bvh = BVHTree.FromBMesh(bm)
    vs = [v.co.copy() for v in bm.verts]
    c = sum(vs, Vector()) / len(vs)
    ff = bpy.data.objects.get("FaceFront_Att") or bpy.data.objects.get("FaceCenter_Att")
    F = (ff.matrix_world.translation - c); F.z = 0
    if F.length < 1e-4: F = Vector((0, -1, 0))
    F.normalize(); U = Vector((0, 0, 1)); S = F.cross(U).normalized()
    top = max(v.z for v in vs); bot = min(v.z for v in vs)
    return bvh, c, F, S, U, top, bot

# ---------------------------------------------------------------- texture (Roblox UGC style: painted gradient + soft strands)
def hair_mat(name, rgb, shine=.22, tip_rgb=None):
    W = H = 512; img = bpy.data.images.new(name + "_tex", W, H)
    rng = np.random.default_rng(abs(hash(name)) % 9999)
    u = np.arange(W) / W; v = np.arange(H) / H
    st = np.zeros(W)
    for k in range(80): st += rng.uniform(-1, 1) * np.sin(2 * np.pi * rng.integers(6, 90) * u + rng.uniform(0, 6))
    st /= np.abs(st).max()
    base = np.array(rgb)
    tipc = np.array(tip_rgb if tip_rgb else rgb)
    mixv = np.clip((v - .45) / .5, 0, 1) ** 1.3
    root = .35 + .65 * np.clip(v / .45, 0, 1) ** .9            # dark roots / inner layers
    tip = 1 + .25 * np.clip((v - .65) / .35, 0, 1)             # lighter tips
    band = np.exp(-((v[:, None] - .28 - .02 * np.sin(2 * np.pi * 3 * u[None, :])) / .045) ** 2)
    lum = (root * tip)[:, None] * (1 + .1 * st[None, :])
    colv = base[None, :] * (1 - mixv[:, None]) + tipc[None, :] * mixv[:, None]
    rgbimg = colv[:, None, :] * lum[..., None] + band[..., None] * shine * (.35 + .65 * colv[:, None, :]) * (.8 + .2 * st[None, :, None])
    px = np.concatenate([np.clip(rgbimg, 0, 1), np.ones((H, W, 1))], axis=2).astype(np.float32)
    img.pixels.foreach_set(px.ravel()); img.pack()
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = img; nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = .5
    return m

# ---------------------------------------------------------------- hair builder
class Hair:
    def __init__(s, rig, seed):
        s.bvh, s.c, s.F, s.S, s.U, s.top, s.bot = rig
        s.R = random.Random(seed)
        s.V, s.Fc, s.UV = [], [], []
        s.vol = .1
        s.maxoff = .15
    def dirv(s, th, ph):     # th: 0 = face front, +pi/2 = character's left; ph: 0 = top
        return (s.U * math.cos(ph) + (s.F * math.cos(th) + s.S * math.sin(th)) * math.sin(ph)).normalized()
    def surf(s, th, ph, off):
        return s.surf_d(s.dirv(th, ph), off)
    def surf_d(s, d, off):
        d = d.normalized()
        hit = s.bvh.ray_cast(s.c + d * 3, -d)
        if hit[0] is None:
            loc, n, i, dist = s.bvh.find_nearest(s.c + d)
        else:
            loc, n = hit[0], hit[1]
        if n.dot(d) < 0: n = -n
        n = (n * .6 + d * .4).normalized()          # soften cube-face normals around the rounded edges
        return loc + n * off, n
    def lock(s, pts, normals, w, t, u0=None):
        """ribbon lock along pts; rounded section; flat underside; pointed tip"""
        u0 = s.R.random() if u0 is None else u0
        N, R = len(pts), 8; b0 = len(s.V)
        for i, (p, n) in enumerate(zip(pts, normals)):
            q = i / (N - 1)
            tg = (pts[min(i + 1, N - 1)] - pts[max(i - 1, 0)]).normalized()
            side = tg.cross(n).normalized()
            prof = (1 - q) ** .7 * (1 + .25 * math.sin(math.pi * min(1, q * 1.7)))
            ww, tt = w * prof / 2, t * prof / 2
            for j in range(R + 1):
                a = math.pi * 2 * j / R
                k = tt * (math.sin(a) if math.sin(a) > 0 else .3 * math.sin(a))
                s.V.append(p + side * ww * math.cos(a) + n * k)
                s.UV.append((u0 + j / R * .25 * w, q))
        tip = len(s.V); s.V.append(pts[-1] + (pts[-1] - pts[-2]) * .4); s.UV.append((u0, 1))
        for i in range(N - 1):
            for j in range(R):
                a = b0 + i * (R + 1) + j; s.Fc.append((a, a + 1, a + R + 2, a + R + 1))
        for j in range(R):
            a = b0 + (N - 1) * (R + 1) + j; s.Fc.append((a, a + 1, tip))
    def surf_lock(s, th0, ph0, th1, ph1, off, w, t, flick=0., n=12, bulge=.04, hang=0.):
        pts, nrm = [], []
        for i in range(n):
            q = i / (n - 1)
            d = s.dirv(th0, ph0) * (1 - q) + s.dirv(th1, ph1) * q
            if d.length < 1e-3: d = s.U
            topv = max(0., d.normalized().dot(s.U)) ** 2 * s.vol
            tot = off + topv + bulge * math.sin(math.pi * q) + flick * max(0, q - .7) / .3
            tot = s.maxoff * math.tanh(tot / s.maxoff)          # soft clamp: no lock floats far off the scalp
            p, nn = s.surf_d(d, tot)
            pts.append(p); nrm.append(nn)
        if hang > 0:                                   # continue straight down (gravity) from the last point
            last, ln = pts[-1], nrm[-1]
            out = Vector((ln.x, ln.y, 0)).normalized()
            for i in range(1, 7):
                q = i / 6
                pts.append(last + Vector((0, 0, -hang * q)) + out * .06 * q); nrm.append(out)
        s.lock(pts, nrm, w, t)
    def cap(s, hairline, off):
        NT, NP = 72, 16; b0 = len(s.V)
        for i in range(NP + 1):
            for j in range(NT + 1):
                th = -math.pi + 2 * math.pi * j / NT
                ph = .02 + hairline(th) * i / NP
                p, n = s.surf(th, ph, off)
                s.V.append(p); s.UV.append((j / NT * 6, .1 + .3 * i / NP))
        for i in range(NP):
            for j in range(NT):
                a = b0 + i * (NT + 1) + j; s.Fc.append((a, a + NT + 1, a + NT + 2, a + 1))

    def blob(s, ctr, r, sq=(1, 1, 1), u0=None, v=.5):
        """small rounded curl / braid segment"""
        u0 = s.R.random() if u0 is None else u0
        b0 = len(s.V); NU, NV = 10, 7
        for i in range(NV + 1):
            a = math.pi * i / NV
            for j in range(NU):
                bb = 2 * math.pi * j / NU
                s.V.append(ctr + Vector((math.sin(a) * math.cos(bb) * r * sq[0], math.sin(a) * math.sin(bb) * r * sq[1], math.cos(a) * r * sq[2])))
                s.UV.append((u0 + j / NU * .2, v * (.6 + .4 * i / NV)))
        for i in range(NV):
            for j in range(NU):
                a = b0 + i * NU + j; b = b0 + i * NU + (j + 1) % NU
                s.Fc.append((a, b, b + NU, a + NU))
    def spike(s, th, ph, length, w, up=.45, off=.0, bend=.15):
        p, n = s.surf(th, ph, off)
        d = (n * (1 - up) + s.U * up).normalized()
        side = d.cross(s.U); side = side.normalized() if side.length > 1e-3 else s.S
        pts, nrm = [], []
        for i in range(8):
            q = i / 7
            pts.append(p + d * length * q + Vector((0, 0, -bend * length * q * q)))
            nrm.append(side.cross(d).normalized())
        s.lock(pts, nrm, w, w * .55)
    def hang(s, start, out, length, n=10, curl=0., curl_r=.08, turns=3, sway=0.):
        pts, nrm = [], []
        side = out.cross(Vector((0, 0, 1))).normalized()
        for i in range(n):
            q = i / (n - 1)
            a = 2 * math.pi * turns * q
            p = start + Vector((0, 0, -length * q)) + out * (.05 * q + sway * math.sin(math.pi * q))
            if curl: p = p + side * curl_r * math.cos(a) + out * curl_r * math.sin(a)
            pts.append(p); nrm.append(out)
        return pts, nrm
    def braid(s, pts, r):
        for i, p in enumerate(pts):
            nxt = pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]
            side = nxt.cross(Vector((0, 0, 1))); side = side.normalized() if side.length > 1e-3 else s.S
            s.blob(p + side * r * .35 * (1 if i % 2 else -1), r * (1 - .35 * i / len(pts)), (1, 1, 1.25), v=.3 + .6 * i / len(pts))
    def extra(s, name, V, F, rgb, rough=.5):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], F); me.update()
        for p in me.polygons: p.use_smooth = True
        m = bpy.data.materials.new(name + "_m"); m.use_nodes = True
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1)
        m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = rough
        me.materials.append(m); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    def horn(s, side, rgb=(.15, .12, .14)):
        base, n = s.surf(side * 1.0, .55, .0)
        V, F = [], []; N, R = 12, 10
        out = (s.S * side).normalized()
        for i in range(N + 1):
            q = i / N
            ctr = base + n * .35 * q + s.U * .55 * q + out * .25 * q * q - s.F * .25 * q * q
            r = .13 * (1 - q) + .01
            for j in range(R):
                a = 2 * math.pi * j / R
                V.append(ctr + out * r * math.cos(a) + s.F * r * math.sin(a))
        for i in range(N):
            for j in range(R):
                a = i * R + j; b = i * R + (j + 1) % R; F.append((a, b, b + R, a + R))
        s.extra("horn%d" % side, V, F, rgb, .35)
    def elf_ear(s, side, rgb=(.95, .76, .55)):
        base, n = s.surf(side * math.pi / 2, 1.55, -.02)
        out = (s.S * side).normalized()
        tip = base + out * .45 + s.U * .35 - s.F * .12
        V = [base + s.U * .18 - s.F * .05, base - s.U * .18 - s.F * .05, base + s.F * .08, tip, base - s.F * .14]
        F = [(0, 2, 3), (2, 1, 3), (1, 4, 3), (4, 0, 3)]
        s.extra("ear%d" % side, V, F, rgb, .6)

    def build(s, name, mat):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in s.V], [], s.Fc); me.update()
        uvl = me.uv_layers.new(name="UVMap")
        for poly in me.polygons:
            poly.use_smooth = True
            for li in poly.loop_indices: uvl.data[li].uv = s.UV[me.loops[li].vertex_index]
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        me.materials.append(mat); return o

def front_w(th): return (1 + math.cos(th)) / 2           # 1 at the face, 0 at the back

# hairline: max polar angle of the scalp; low at temples/back so it never looks like a hat brim
def hl_default(th):
    f = front_w(th)
    side = math.sin(abs(th))
    return 1.02 * f ** 2 + 2.25 * (1 - f) ** 1.3 + .45 * side * f   # forehead ~1.0, temples ~1.7, ears ~1.95, nape ~2.25

def style_messy(h):
    R = h.R.uniform
    h.cap(hl_default, .035)
    for layer, (off, cnt) in enumerate([(.05, 46), (.085, 40)]):
        for i in range(cnt):
            th = -math.pi + 2 * math.pi * (i + R(-.3, .3)) / cnt
            f = front_w(th)
            ph0 = R(.05, .35)
            if f > .78:      # fringe: falls over the forehead, slightly swept to one side
                ph1 = R(1.2, 1.32); th1 = th + R(-.05, .22)
            else:
                ph1 = hl_default(th) + R(.08, .22); th1 = th + R(-.25, .25)
            h.surf_lock(th, ph0, th1, ph1, off, R(.26, .38), R(.09, .13), flick=R(0, .06) if f < .6 else 0)
    for i in range(7):                                      # a few loose crown strands
        th = R(-math.pi, math.pi)
        h.surf_lock(th, .05, th + R(-.6, .6), R(.45, .7), .11, .16, .06, flick=.05)

def style_swoop(h):     # side part, front swept across the forehead
    R = h.R.uniform
    h.cap(hl_default, .035)
    part = .55
    for layer, (off, cnt) in enumerate([(.05, 40), (.085, 34)]):
        for i in range(cnt):
            th = -math.pi + 2 * math.pi * (i + R(-.25, .25)) / cnt
            f = front_w(th)
            if f > .7:
                h.surf_lock(part + R(-.1, .1), R(.15, .3), th - .55, R(1.12, 1.28), off + .01, R(.32, .42), .12, bulge=.07)
            else:
                h.surf_lock(th, R(.08, .3), th + R(-.12, .12), hl_default(th) + R(.05, .16), off, R(.28, .36), .11)

def style_long(h):
    R = h.R.uniform
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .035)
    for layer, (off, cnt) in enumerate([(.05, 44), (.085, 40)]):
        for i in range(cnt):
            th = -math.pi + 2 * math.pi * (i + R(-.3, .3)) / cnt
            f = front_w(th)
            if f > .8: continue
            hang = (1.1 + 1.1 * (1 - f)) * R(.85, 1.05)
            h.surf_lock(th, R(.05, .3), th + R(-.06, .06), 2.15 if f < .5 else 1.9, off, R(.3, .4), .1, hang=hang * .8)
    for i in range(15):                                     # blunt bangs
        th = -.62 + i * .089
        h.surf_lock(th * .4, .3, th, R(1.24, 1.3), .07, R(.16, .2), .08, bulge=.03)

def style_pony(h):
    R = h.R.uniform
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .035)
    h.vol = .05
    for i in range(48):                                     # combed back to the tie
        th = -math.pi + 2 * math.pi * i / 48
        f = front_w(th)
        h.surf_lock(th, 1.0 if f > .7 else min(R(1.3, 1.9), hl_default(th) - .1), math.pi + R(-.12, .12), 1.55, .05, R(.32, .4), .1, bulge=.05)
    for i in range(9):                                      # short side-swept bangs
        th = -.5 + i * .11
        h.surf_lock(th * .3, .35, th + .2, R(1.2, 1.3), .075, .2, .08)
    tie, tn = h.surf(math.pi, 1.5, .1)
    out = Vector((tn.x, tn.y, 0)).normalized()
    for i in range(14):                                     # the ponytail itself
        a = 2 * math.pi * i / 14
        side = out.cross(Vector((0, 0, 1))).normalized()
        sp = tie + side * .09 * math.cos(a) + Vector((0, 0, .09 * math.sin(a)))
        pts = [sp + out * .25 * q + Vector((0, 0, -1.5 * q * q)) + side * .12 * math.cos(a) * q for q in [k / 9 for k in range(10)]]
        h.lock(pts, [out] * len(pts), R(.22, .3), .1)


def style_wolf(h):
    """fluffy wolf cut (the most popular Roblox look): big volume, many thin blade strands,
    dark inner layer, wispy uneven fringe down to the eyes, flicked nape, stray strands"""
    R = h.R.uniform
    h.vol = .08; h.maxoff = .17
    h.cap(hl_default, .03)
    layers = [(.04, 70, .0), (.065, 64, .05), (.09, 52, .08)]   # (offset, count, puff)
    for li, (off, cnt, puff) in enumerate(layers):
        for i in range(cnt):
            th = R(-math.pi, math.pi); f = front_w(th)
            ph0 = R(.03, .45) + .08 * li
            if f > .8:      # wispy fringe, uneven, gaps, a few long strands over the eyes
                ph1 = R(1.22, 1.42) if h.R.random() < .25 else R(1.1, 1.3)
                th1 = th + R(-.12, .12)
                h.surf_lock(th, ph0, th1, ph1, off, R(.13, .24), .06, bulge=puff * .6, flick=0)
            else:
                ph1 = min(hl_default(th) + R(.0, .25), 2.15)
                th1 = th + R(-.3, .3)
                fl = R(.04, .14) if (1 - f) > .4 else R(0, .06)     # nape/side tips flick outward
                h.surf_lock(th, ph0, th1, ph1, off, R(.17, .3), R(.05, .08), bulge=puff + R(0, .03), flick=fl * .5)
    for i in range(16):                                         # flyaways + crown strands
        th = R(-math.pi, math.pi); ph = R(.35, 1.1)
        h.surf_lock(th, ph, th + R(-.4, .4), ph + R(.2, .4), .07, R(.1, .15), .045, bulge=.03, flick=R(.0, .04))


# ======================= more styles =======================
def style_spiky(h):          # anime / fantasy hero spikes
    R = h.R.uniform; h.vol = .05
    h.cap(hl_default, .04)
    for i in range(34):
        th = R(-math.pi, math.pi); ph = R(.1, 1.05)
        h.spike(th, ph, R(.5, .9) * (1.15 - .4 * front_w(th) * (ph > .8)), R(.34, .46), up=.6 if ph < .7 else .5, bend=.03)
    for i in range(9):
        th = -.5 + i * .12; h.surf_lock(th * .5, .5, th, R(1.15, 1.32), .08, .22, .08, bulge=.06)
def style_flame(h):
    R = h.R.uniform; h.vol = .05
    h.cap(hl_default, .04)
    for i in range(40):
        th = R(-math.pi, math.pi); ph = R(.05, 1.5)
        h.spike(th, ph, R(.7, 1.4), R(.28, .4), up=.85, bend=-.05)
def style_buzz(h):
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .022)
def style_curlytop(h):
    R = h.R.uniform
    h.cap(hl_default, .025)
    for i in range(330):
        th = R(-math.pi, math.pi); ph = R(0, 1.3) if front_w(th) < .7 else R(0, 1.05)
        p, n = h.surf(th, ph, R(.07, .16) * (1.3 - ph * .5))
        h.blob(p, R(.07, .1), (1, 1, 1.5), v=R(.3, .9))
def style_afro(h):
    R = h.R.uniform
    h.cap(hl_default, .02)
    for i in range(700):
        d = Vector((R(-1, 1), R(-1, 1), R(-.55, 1)))
        if d.length < .2: continue
        d.normalize()
        if d.dot(h.F) > .45 and d.z < .55: continue            # keep the face clear
        rr = .82 + .14 * max(0, d.z) + R(-.04, .04)
        h.blob(h.c + Vector((0, 0, .1)) + d * rr, R(.1, .14), v=R(.4, .95))
def style_puffs(h):
    R = h.R.uniform
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .03)
    for side in (-1, 1):
        ctr, n = h.surf(side * 1.25, .55, .35)
        for i in range(70):
            d = Vector((R(-1, 1), R(-1, 1), R(-1, 1))).normalized()
            h.blob(ctr + d * R(.18, .32), R(.1, .14), v=R(.4, .95))
def style_locs(h):
    R = h.R.uniform
    h.cap(hl_default, .03)
    for i in range(95):
        th = R(-math.pi, math.pi); f = front_w(th)
        if f > .85: continue
        p, n = h.surf(th, R(.1, 1.3), .07)
        out = Vector((n.x, n.y, 0)); out = out.normalized() if out.length > 1e-3 else -h.F
        top = h.surf(th, max(1.6, hl_default(th) - .2), .1)[0]
        pts = [p + (top - p) * q for q in (0, .33, .66)]
        tail, tn = h.hang(top, out, R(.8, 1.5) * (1 - .4 * f), n=8)
        h.lock(pts + tail, [n] * 3 + tn, .16, .16)
def style_cornrows(h):
    R = h.R.uniform
    h.cap(hl_default, .02)
    for k in range(-6, 7):
        th0 = k * .2
        pts = [h.surf(th0 * (1 - q * .3) + (math.pi if q > .5 else 0) * 0, 1.0 - q * 0.95 if q < .5 else (q - .5) * 2 * 1.9, .07)[0] for q in []]
        path = []
        for i in range(22):
            q = i / 21
            mid = h.U * 1.0 + h.S * (k * .12)
            d = (h.dirv(k * .2, 1.0) * (1 - q * 2) + mid * q * 2) if q < .5 else (mid * (2 - q * 2) + h.dirv(math.pi - k * .2, 2.0) * (q * 2 - 1))
            path.append(h.surf_d(d, .07)[0])
        for p in path: h.blob(p, .075, (1, 1, 1.2), v=R(.4, .8))
def style_bun(h):
    R = h.R.uniform; h.vol = .03
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .035)
    for i in range(46):
        th = -math.pi + 2 * math.pi * i / 46
        h.surf_lock(th, min(hl_default(th) - .05, 1.9), math.pi + R(-.2, .2), .55, .05, R(.3, .4), .09, bulge=.03)
    ctr, n = h.surf(math.pi, .75, .2)
    for i in range(26):
        a = 2 * math.pi * i / 26
        d = Vector((math.cos(a), math.sin(a), R(-.6, .6))).normalized()
        h.blob(ctr + d * .2, R(.14, .18), (1.3, 1.3, .8), v=R(.4, .9))
    for side in (-1, 1):                                        # face-framing strands, lying on the cheeks
        for k in range(2):
            h.surf_lock(side * (.75 + .12 * k), 1.0, side * (.85 + .1 * k), 2.05, .06, .18, .07, bulge=.03)
def style_twintails(h):
    R = h.R.uniform; h.vol = .04
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .035)
    for i in range(40):
        th = -math.pi + 2 * math.pi * i / 40
        tgt = math.pi / 2 * (1 if math.sin(th) >= 0 else -1) * 1.15
        h.surf_lock(th, min(hl_default(th) - .1, 1.9) if front_w(th) < .8 else .4, tgt, .75, .05, R(.3, .38), .09, bulge=.03)
    for i in range(11):
        th = -.55 + i * .1; h.surf_lock(th * .4, .35, th, R(1.2, 1.3), .07, .18, .07)
    for side in (-1, 1):
        tie, tn = h.surf(side * math.pi / 2 * 1.15, .75, .045)
        out = Vector((tn.x, tn.y, 0)).normalized()
        for i in range(12):
            a = 2 * math.pi * i / 12
            st = tie + Vector((0, 0, .06 * math.sin(a))) + h.F * .06 * math.cos(a) - out * .03
            pts, nrm = h.hang(st, out, R(1.4, 1.8), sway=.08)
            h.lock(pts, nrm, R(.2, .26), .08)
def style_bob(h):
    R = h.R.uniform; h.vol = .08
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .035)
    for li, (off, cnt) in enumerate([(.05, 50), (.09, 44)]):
        for i in range(cnt):
            th = R(-math.pi, math.pi); f = front_w(th)
            if f > .8: continue
            h.surf_lock(th, R(.05, .3), th + R(-.05, .05), 2.25 - .25 * f, off, R(.3, .4), .1, bulge=.08, flick=-.03)
    for i in range(16):
        th = -.62 + i * .085; h.surf_lock(th * .4, .3, th, R(1.2, 1.26), .07, .17, .08, bulge=.04)
def style_braids(h):
    style_long(h)
    for side in (-1, 1):
        p, n = h.surf(side * 1.3, 1.9, .1)
        out = (Vector((n.x, n.y, 0)).normalized() + h.F * .6).normalized()
        pts, nrm = h.hang(p, out, 1.5, n=14)
        h.braid(pts, .13)
def style_curlylong(h):
    R = h.R.uniform; h.vol = .1
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .035)
    for i in range(70):
        th = R(-math.pi, math.pi); f = front_w(th)
        if f > .85: continue
        p, n = h.surf(th, R(1.4, 2.0) if f < .6 else R(1.3, 1.6), .12)
        out = Vector((n.x, n.y, 0)).normalized()
        top_pts = []
        for q in (0, .5):
            top_pts.append(h.surf(th, .2 + (h_ph := 1.2) * q, .1)[0])
        pts, nrm = h.hang(p, out, R(.9, 1.5) * (1.1 - .5 * f), n=16, curl=1, curl_r=.07, turns=R(2.5, 3.5))
        h.lock(top_pts + pts, [n, n] + nrm, R(.18, .24), .1)
    for i in range(90):
        th = R(-math.pi, math.pi); ph = R(0, 1.05)
        p, n = h.surf(th, ph, R(.08, .14)); h.blob(p, R(.07, .1), (1, 1, 1.4), v=R(.3, .9))
def style_mohawk(h):
    R = h.R.uniform
    h.cap(hl_default, .02)
    for i in range(16):
        q = i / 15
        d = h.dirv(0, .95) * (1 - q) + h.dirv(math.pi, 1.6) * q
        p, n = h.surf_d(d, .05)
        dd = (n * .5 + h.U * .5).normalized()
        pts = [p + dd * .7 * k / 7 for k in range(8)]
        h.lock(pts, [h.S] * 8, .3, .3)
def style_slick(h):
    R = h.R.uniform; h.vol = .02; h.maxoff = .1
    h.cap(hl_default, .035)
    for li, (off, cnt) in enumerate([(.045, 44), (.065, 40)]):
        for i in range(cnt):
            th = R(-math.pi, math.pi); f = front_w(th)
            st = .95 if f > .7 else R(.4, 1.0)
            h.surf_lock(th * (1 if f < .7 else .6), st, math.pi + R(-.5, .5) * (1 - f), min(hl_default(math.pi), 2.0), off, R(.3, .4), .08, bulge=.02)
def style_manbun(h):
    style_bun(h)
def style_elf(h):
    R = h.R.uniform; h.vol = .06
    h.cap(lambda th: 1.0 * front_w(th) ** 2 + 2.1 * (1 - front_w(th)) ** 1.2, .035)
    for li, (off, cnt) in enumerate([(.05, 48), (.09, 44)]):
        for i in range(cnt):
            th = R(-math.pi, math.pi); f = front_w(th)
            if f > .82: continue
            h.surf_lock(th, R(.05, .3), th, 2.0 if f < .5 else 1.8, off, R(.28, .36), .09, hang=(2.2 + .6 * (1 - f)) * R(.85, 1.05))
    for side in (-1, 1):                                       # long parted front locks
        for k in range(3):
            h.surf_lock(side * .15, .25, side * (.75 + .08 * k), 1.6, .08, .26, .09, hang=1.6 + .2 * k)
        h.elf_ear(side)
def style_demon(h):
    style_wolf(h)
    h.horn(1); h.horn(-1)

STY = {
 # name: (fn, root color, tip color or None)
 "wolf": (style_wolf, (.07, .06, .07), None), "wolfb": (style_wolf, (.32, .19, .1), None),
 "messy": (style_messy, (.24, .14, .08), None), "swoop": (style_swoop, (.05, .04, .045), None),
 "slick": (style_slick, (.12, .08, .05), None), "spiky": (style_spiky, (.95, .8, .3), None),
 "buzz": (style_buzz, (.08, .06, .05), None), "curlytop": (style_curlytop, (.08, .05, .04), None),
 "afro": (style_afro, (.06, .04, .03), None), "locs": (style_locs, (.07, .05, .04), (.45, .3, .15)),
 "cornrows": (style_cornrows, (.05, .04, .03), None), "mohawk": (style_mohawk, (.75, .1, .3), None),
 "manbun": (style_manbun, (.2, .12, .07), None),
 "long": (style_long, (.85, .62, .32), None), "pony": (style_pony, (.9, .45, .6), None),
 "bob": (style_bob, (.08, .06, .06), None), "bun": (style_bun, (.45, .25, .12), None),
 "twintails": (style_twintails, (.55, .75, .95), None), "braids": (style_braids, (.25, .14, .08), None),
 "curlylong": (style_curlylong, (.12, .07, .05), None), "puffs": (style_puffs, (.06, .04, .03), None),
 "flame": (style_flame, (.8, .08, .03), (1., .85, .2)), "elf": (style_elf, (.9, .9, .95), (.6, .5, .95)),
 "demon": (style_demon, (.35, .05, .08), (.05, .02, .03)), "galaxy": (style_long, (.15, .1, .45), (.3, .85, .95)),
}

# ---------------------------------------------------------------- render
def render(tag, rig):
    bvh, c, F, S, U, top, bot = rig
    sc = bpy.context.scene; sc.render.engine = 'BLENDER_EEVEE'; sc.render.resolution_x = 700; sc.render.resolution_y = 700
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (.62, .67, .74, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .9
    for nm, en, rot in (("key", 3.2, (50, 0, 35)), ("fill", 1.0, (60, 0, -140))):
        l = bpy.data.objects.new(nm, bpy.data.lights.new(nm, 'SUN')); l.data.energy = en
        l.rotation_euler = tuple(math.radians(v) for v in rot); sc.collection.objects.link(l)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.lens = 85
    tgt = c + Vector((0, 0, -.25))
    for i, ang in enumerate([0, 40, 100, 180]):
        r = math.radians(ang); d = F * math.cos(r) + S * math.sin(r)
        cam.location = tgt + d * 7.5 + Vector((0, 0, .9))
        cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(OUT, f"{tag}_{i}.png"); bpy.ops.render.render(write_still=True)

for st in STYLES:
    rig = load_rig()
    fn, col, tipc = STY[st]
    h = Hair(rig, seed=len(st) * 17)
    fn(h)
    h.build("hair_" + st, hair_mat("hair_" + st, col, shine=.3, tip_rgb=tipc))
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"hair7_{st}.blend"))
    render(st, rig)
    print("STYLE OK", st, len(h.V))
print("HAIR7 DONE")
