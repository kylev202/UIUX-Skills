"""Rail lamp: a wall rail, a carriage that slides, an arm, a head that tilts, and words raised out of the plaster.
Run: python3 model.py raw.glb   then   ../../../motion/scroll-3d-story/kit/build.sh . raw.glb"""
import bpy, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../../motion/scroll-3d-story/kit'))
from export_glb import export
bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene; C = SC.collection
M = {n: bpy.data.materials.new(n) for n in ('wall', 'enamel', 'inner', 'brass', 'glass')}
FONT = bpy.data.fonts.load(os.path.join(HERE, '../../../image-direction/canvas-design/canvas-fonts/YoungSerif-Regular.ttf'))
def add(name, data, mat, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0):
    o = bpy.data.objects.new(name, data); C.objects.link(o); o.location = loc; o.rotation_euler = rot; data.materials.append(M[mat])
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    return o
def lathe(name, prof, mat, n=96, **k):                      # profile of (radius, height), turned round Z
    v = [(r*math.cos(a), r*math.sin(a), z) for r, z in prof for a in (2*math.pi*i/n for i in range(n))]
    f = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(len(prof)-1) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.polygons.foreach_set('use_smooth', [True]*len(f)); return add(name, me, mat, **k)
def rod(name, a, b, r, mat):
    from mathutils import Vector
    a, b = Vector(a), Vector(b); d = b-a; o = lathe(name, [(0, 0), (r*.8, 0), (r, r*.2), (r, d.length-r*.2), (r*.8, d.length), (0, d.length)], mat, 32, loc=a); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def word(text, x):
    c = bpy.data.curves.new(text, 'FONT'); c.body = text; c.font = FONT; c.size = 3.1; c.align_x = 'CENTER'; c.extrude = .16; c.bevel_depth = .035; c.bevel_resolution = 3; c.resolution_u = 8
    return add(text, c, 'wall', loc=(x, -.16, -1.5), rot=(math.pi/2, 0, 0))
STEP = 11
words = {w: [word(w.capitalize(), i*STEP)] for i, w in enumerate(('read', 'work', 'rest'))}
rail = [rod('r', (-9, -.42, 2.9), (31, -.42, 2.9), .075, 'brass')]
for x in range(-8, 31, 4): rail += [rod('s', (x, .02, 2.9), (x, -.42, 2.9), .05, 'brass'), lathe('p', [(0, .1), (.2, .1), (.24, .06), (.24, 0)], 'brass', 48, loc=(x, 0, 2.9), rot=(math.pi/2, 0, 0))]
P = (0, -.42, 2.9); Q = (0, -2.35, 3.25)                    # carriage on the rail; joint where the head tilts
carriage = [lathe('c', [(.08, -.34), (.17, -.34), (.2, -.3), (.2, .3), (.17, .34), (.08, .34)], 'enamel', 64, loc=P, rot=(0, math.pi/2, 0)),
            rod('a', (0, -.6, 2.95), Q, .055, 'brass'), lathe('k', [(0, -.16), (.1, -.16), (.13, -.12), (.13, .12), (.1, .16), (0, .16)], 'brass', 48, loc=Q, rot=(0, math.pi/2, 0))]
out = [(.0, .52), (.1, .52), (.16, .49), (.18, .42), (.19, .25), (.27, .12), (.44, -.08), (.62, -.36), (.72, -.66), (.735, -.7)]
head = [lathe('h', out, 'enamel', loc=(Q[0], Q[1], Q[2]-.1)), lathe('i', [(.735, -.7), (.7, -.69), (.6, -.36), (.42, -.08), (.24, .1), (0, .14)], 'inner', loc=(Q[0], Q[1], Q[2]-.1)),
        lathe('rim', [(.735, -.72), (.75, -.7), (.735, -.68), (.715, -.7), (.735, -.72)], 'brass', loc=(Q[0], Q[1], Q[2]-.1)),
        lathe('g', [(0, .02)]+[(.2*math.sin(t*math.pi/12), -.2-.22*math.cos(math.pi-t*math.pi/12)) for t in range(11, 0, -1)][::-1]+[(0, -.42)], 'glass', 48, loc=(Q[0], Q[1], Q[2]-.1))]
bpy.context.view_layer.update()
export({**words, 'rail': rail, 'carriage': carriage, 'head': head}, sys.argv[1], pivots={'carriage': P, 'head': Q}, parents={'head': 'carriage'})
