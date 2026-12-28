"""Sequence 3D de l'accueil : la Bible s'ouvre, les epis poussent, le globe se dessine, la croix s'eleve.
   blender -b --factory-startup -P scene.py -- <ordi|mobile> <dossier> <nb images> [indices separes par des virgules]"""
import bpy, json, math, os, random, sys
import numpy as np
from mathutils import Matrix, Vector
ICI = os.path.dirname(os.path.abspath(__file__))
fmt, sortie, NB = sys.argv[sys.argv.index('--')+1:][:3]; NB = int(NB)
reste = sys.argv[sys.argv.index('--')+4:]
MOBILE = fmt == 'mobile'
random.seed(7)
rad = math.radians
clamp = lambda x: max(0., min(1., x))
def lisse(x, a=0., b=1.): x = clamp((x-a)/(b-a)); return x*x*(3-2*x)
mix = lambda a, b, t: a+(b-a)*t

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection
def objet(nom, data, mat=None, lisser=True):
    o = bpy.data.objects.new(nom, data); col.objects.link(o)
    if mat: data.materials.append(mat)
    if lisser and isinstance(data, bpy.types.Mesh): data.shade_smooth()
    return o
def maille(nom, v, f):
    m = bpy.data.meshes.new(nom); m.from_pydata(v, [], f); m.update(); return m

# ---------------------------------------------------------------- matieres
def matiere(nom, couleur, rug=.5, metal=0., **k):
    m = bpy.data.materials.new(nom); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*couleur, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m, b
def grain(m, b, echelle, force):
    t = m.node_tree; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = echelle; n.inputs['Detail'].default_value = 5
    c = t.nodes.new('ShaderNodeTexCoord'); r = t.nodes.new('ShaderNodeBump'); r.inputs['Strength'].default_value = force; r.inputs['Distance'].default_value = .02
    t.links.new(c.outputs['Object'], n.inputs['Vector']); t.links.new(n.outputs[0], r.inputs['Height']); t.links.new(r.outputs[0], b.inputs['Normal'])
OR, _ = matiere('or', (.86, .53, .20), .27, 1)
TRANCHE, _ = matiere('tranche', (.95, .66, .32), .5, .25)
TRANCHE2, _ = matiere('tranche2', (.42, .22, .08), .5, .4)
CUIR, b = matiere('cuir', (.040, .014, .007), .42); grain(CUIR, b, 34, .35)
BLE, BLE_B = matiere('ble', (.78, .43, .11), .42); BLE_B.inputs['Subsurface Weight'].default_value = .12; BLE_B.inputs['Subsurface Radius'].default_value = (.05, .03, .01)
t = BLE.node_tree; oi = t.nodes.new('ShaderNodeObjectInfo'); hs = t.nodes.new('ShaderNodeHueSaturation'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .62; mr.inputs[4].default_value = 1.25
t.links.new(oi.outputs['Random'], mr.inputs[0]); t.links.new(mr.outputs[0], hs.inputs['Value']); t.links.new(hs.outputs[0], BLE_B.inputs['Base Color']); BLE_C = hs.inputs['Color']; grain(BLE, BLE_B, 9, .25)
SOL, b = matiere('sol', (.030, .013, .006), .58, Specular_IOR_Level=.3); grain(SOL, b, 3, .10)
t = SOL.node_tree; c = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (0, -1.25, -.36); mp.inputs['Scale'].default_value = (.11, .11, .11)
g = t.nodes.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; q = t.nodes.new('ShaderNodeMath'); q.operation = 'POWER'; q.inputs[1].default_value = 1.8
h = t.nodes.new('ShaderNodeMath'); h.operation = 'MULTIPLY'; FOND_F = h.inputs[1]; b.inputs['Emission Color'].default_value = (1, .42, .12, 1)
for x, y in ((c.outputs['Object'], mp.inputs[0]), (mp.outputs[0], g.inputs[0]), (g.outputs[1], q.inputs[0]), (q.outputs[0], h.inputs[0]), (h.outputs[0], b.inputs['Emission Strength'])): t.links.new(x, y)
PAPIER, b = matiere('papier', (.9, .8, .6), .75)
t = PAPIER.node_tree; n = t.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(os.path.join(ICI, 'page.png')); t.links.new(n.outputs[0], b.inputs['Base Color'])
CROIX, _ = matiere('croix', (1, .72, .36), .3, .8, Emission_Color=(1, .62, .26, 1), Emission_Strength=.9)
TERRE, b = matiere('terre', (.95, .60, .22), .35, .6, Emission_Color=(1, .55, .18, 1), Emission_Strength=.55)
def lueur(nom, couleur):
    """Halo additif : transparent + emission en degrade radial"""
    m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    c = t.nodes.new('ShaderNodeTexCoord'); g = t.nodes.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'
    p = t.nodes.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = 2.2
    f = t.nodes.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*couleur, 1)
    tr = t.nodes.new('ShaderNodeBsdfTransparent'); a = t.nodes.new('ShaderNodeAddShader'); s = t.nodes.new('ShaderNodeOutputMaterial')
    for x, y in ((c.outputs['Object'], g.inputs[0]), (g.outputs[1], p.inputs[0]), (p.outputs[0], f.inputs[0]), (f.outputs[0], e.inputs[1]), (tr.outputs[0], a.inputs[0]), (e.outputs[0], a.inputs[1]), (a.outputs[0], s.inputs[0])): t.links.new(x, y)
    return m, f.inputs[1]

# ---------------------------------------------------------------- le livre
W, D, T, C, N, NT = 2.0, 2.9, .5, .055, 64, 30     # largeur, profondeur, epaisseur, couverture, feuilles, pas
ts = np.linspace(0, 1, NT)
def feuilles(U):
    """Profil (x, z) de chaque feuille, d'un livre ferme (U=0) a ouvert (U=1)"""
    e = lisse(U); al = math.pi/2*(1+e); out = []
    for i in range(N):
        k = (i+1)/N; droite = k <= .5
        a = (k if droite else 1-k+1/N)/.5
        o0, o1 = rad(82)*a**.85, rad(-9)*a
        if droite: f0 = f1 = lisse(U, .1, .95)
        else:
            r = .06+.36*(1-k)/.5; f0, f1 = lisse(U, r, r+.5), lisse(U, r+.07, r+.58)
            o0, o1 = math.pi-o0, math.pi-o1
        p0, p1 = o0*f0, o1*f1
        h = p1+(p0-p1)*np.exp(-ts/.2)
        ds = W/(NT-1); hm = (h[1:]+h[:-1])/2
        x = np.concatenate([[0], np.cumsum(np.cos(hm))])*ds+k*T*math.cos(al)+T/2*e
        z = np.concatenate([[0], np.cumsum(np.sin(hm))])*ds+k*T*math.sin(al)+C
        ep = T/N*mix(.93, 1.35, e)
        out.append((x, z, x+np.sin(h)*ep, z-np.cos(h)*ep))
    return out, al, e
def points(U):
    fs, al, e = feuilles(U); v = np.empty((N, NT, 4, 3))
    for i, (x, z, x2, z2) in enumerate(fs):
        for j, (a, b, y) in enumerate(((x, z, -D/2), (x, z, D/2), (x2, z2, -D/2), (x2, z2, D/2))):
            v[i, :, j, 0], v[i, :, j, 1], v[i, :, j, 2] = a, y, b
    v[..., 2] = np.maximum(v[..., 2], C*.9)
    return v.reshape(-1, 3), al, e
f, mats, uvs = [], [], []
idx = lambda i, j, q: (i*NT+j)*4+q
for i in range(N):
    m1 = 2 if i % 4 == 0 else 1
    for j in range(NT-1):
        u, w = ts[j], ts[j+1]
        f += [(idx(i, j, 0), idx(i, j+1, 0), idx(i, j+1, 1), idx(i, j, 1)), (idx(i, j, 2), idx(i, j, 3), idx(i, j+1, 3), idx(i, j+1, 2)),
              (idx(i, j, 0), idx(i, j, 2), idx(i, j+1, 2), idx(i, j+1, 0)), (idx(i, j, 1), idx(i, j+1, 1), idx(i, j+1, 3), idx(i, j, 3))]
        mats += [0, 0, m1, m1]; uvs += [(u, 0), (w, 0), (w, 1), (u, 1), (1-u, 0), (1-u, 1), (1-w, 1), (1-w, 0)]+[(0, 0)]*8
    j = NT-1; f.append((idx(i, j, 0), idx(i, j, 2), idx(i, j, 3), idx(i, j, 1))); mats.append(m1); uvs += [(0, 0)]*4
PAGES = maille('pages', points(0)[0].tolist(), f); objet('pages', PAGES, PAPIER, False); PAGES.materials.append(TRANCHE); PAGES.materials.append(TRANCHE2)
PAGES.polygons.foreach_set('material_index', mats)
PAGES.uv_layers.new(name='uv').data.foreach_set('uv', np.array(uvs, dtype=np.float32).ravel())
def planche(nom, l):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = nom; o.scale = (l, D+.16, C); bpy.ops.object.transform_apply(scale=True)
    m = o.modifiers.new('b', 'BEVEL'); m.width = .022; m.segments = 4; o.data.materials.append(CUIR); o.data.shade_smooth(); return o
DOS, PLAT, REL = planche('dos', W+.1), planche('plat', W+.1), planche('reliure', T+.1)
def texte(s, taille, y, x=0):
    c = bpy.data.curves.new(s, 'FONT'); c.body = s; c.size = taille; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .004; c.space_character = 1.12
    c.font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Georgia.ttf'); o = objet(s, c, OR); o.parent = PLAT; o.location = (x, y, C/2+.002)
texte('SAINTE', .30, -.18); texte('BIBLE', .40, -.60)
def boite(l, h, x, y, ep=.008):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (l, h, ep); o.data.materials.append(OR); o.parent = PLAT; o.location = (x, y, C/2)
boite(.035, .62, 0, .62); boite(.38, .035, 0, .74)
for s in (-1, 1): boite(W-.16, .012, 0, s*(D/2-.1)); boite(.012, D-.2, s*(W/2-.08), 0)

# ---------------------------------------------------------------- les epis
def tube(nom, pts, r, mat, fin=1.):
    c = bpy.data.curves.new(nom, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3
    s = c.splines.new('POLY'); s.points.add(len(pts)-1)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = mix(1, fin, i/(len(pts)-1))
    s.use_smooth = True; return objet(nom, c, mat)
v, f = [], []; A, B = 12, 10
for i in range(A+1):
    s = i/A; r = math.sin(math.pi*s**.8)**.8*(1-.25*s) if 0 < s < 1 else 0
    for j in range(B): a = 2*math.pi*j/B; v.append((r*math.cos(a)*(1+.12*math.cos(3*a)), r*math.sin(a), s))
f = [(i*B+j, i*B+(j+1) % B, (i+1)*B+(j+1) % B, (i+1)*B+j) for i in range(A) for j in range(B)]
GRAIN = maille('grain', v, f); GRAIN.materials.append(BLE); GRAIN.shade_smooth()
v, f = [], []
for i in range(13):
    s = i/12; r = .0055*(1-s)+.0008
    for j in range(5): a = 2*math.pi*j/5; v.append((r*math.cos(a)+.10*s*s, r*math.sin(a), s))
f = [(i*5+j, i*5+(j+1) % 5, (i+1)*5+(j+1) % 5, (i+1)*5+j) for i in range(12) for j in range(5)]
BARBE = maille('barbe', v, f); BARBE.materials.append(BLE); BARBE.shade_smooth()
class Epi:
    def __init__(s, base, haut, penche, creux, ech, n):
        s.b, s.h, s.p, s.c, s.e = Vector(base), haut, penche, creux, ech
        s.tige = tube('tige', [(0, 0, i) for i in range(40)], .021*ech, BLE, .5); s.g = []
        for i in range(n):
            for q in range(4):
                o, q2 = objet('g', GRAIN), objet('b', BARBE)
                s.g.append((o, q2, (i+(q % 2)*.5)/n, q*math.pi/2+.35, random.uniform(.92, 1.08), random.uniform(.8, 1.15)))
    def c_(s, u, G):
        u *= G; return s.b+Vector((s.p*u**1.5+s.c*math.sin(math.pi*u), -.05*u, s.h*u))
    def pose(s, G):
        voir = G > .002
        for o in (s.tige, *(x for g in s.g for x in g[:2])): o.hide_render = not voir
        if not voir: return
        for i, p in enumerate(s.tige.data.splines[0].points): p.co = (*s.c_(i/39*.97, G), 1)
        for o, q, r, a, k, l in s.g:
            u = .46+.50*r; P = s.c_(u, G); tan = (s.c_(min(1, u+.02), G)-s.c_(u-.02, G)).normalized()
            m = lisse(G, .30+.22*r, .72+.28*r)
            lat = tan.cross(Vector((0, 1, 0))).normalized(); av = lat.cross(tan)
            dehors = lat*math.cos(a)+av*math.sin(a)
            ouv = rad(31)*(1-.5*r); ax = (tan*math.cos(ouv)+dehors*math.sin(ouv)).normalized(); x = (dehors-ax*dehors.dot(ax)).normalized(); y = ax.cross(x)
            R = Matrix((x, y, ax)).transposed().to_4x4()
            t = s.e*k*(.62+.38*lisse(r, 0, .25)-.30*lisse(r, .5, 1))*max(m, .001)
            o.matrix_world = Matrix.Translation(P+dehors*.018*s.e*m)@R@Matrix.Diagonal((.041*t, .038*t, .235*t, 1))
            q.matrix_world = Matrix.Translation(P+ax*.18*t)@R@Matrix.Diagonal((s.e*m, s.e*m, .44*s.e*l*max(m, .001), 1))
EPIS = [Epi((-.02, -.35, .1), 1.86, -.30, -.06, 1.12, 9), Epi((.03, -.42, .1), 1.32, .30, .05, .88, 8)]

# ---------------------------------------------------------------- le globe (Bonoua : 5,27 N, 3,59 O)
R, CG = 1.4, Vector((0, 2.55, 1.42)); LAT, LON = 5.27, -3.59
def sph(lat, lon, r=1.): a, o = rad(lat), rad(lon); return (r*math.cos(a)*math.sin(o), -r*math.cos(a)*math.cos(o), r*math.sin(a))
GLOBE = bpy.data.objects.new('globe', None); col.objects.link(GLOBE); GLOBE.location = CG
FILS = []
for lon in range(0, 180, 30):
    o = tube('mer', [sph(-90+360*i/120, lon, R) if i <= 60 else tuple(-c for c in sph(-90+360*(i-60)/120, lon, R)) for i in range(121)], .0065, OR); FILS.append(o)
for lat in (-60, -30, 0, 30, 60): FILS.append(tube('par', [sph(lat, 360*i/120, R) for i in range(121)], .0065, OR))
for o in FILS: o.parent = GLOBE
ANNEAU = tube('anneau', [(R*1.012*math.sin(a), 0, -R*1.012*math.cos(a)) for a in np.linspace(0, 2*math.pi, 181)], .021, OR); ANNEAU.location = CG
polys = []
for g in json.load(open(os.path.join(ICI, 'terres.geojson')))['features']:
    G = g['geometry']; polys += [np.array(p[0]) for p in (G['coordinates'] if G['type'] == 'MultiPolygon' else [G['coordinates']])]
def terre(lon, lat):
    for p in polys:
        if not (p[:, 0].min() <= lon <= p[:, 0].max() and p[:, 1].min() <= lat <= p[:, 1].max()): continue
        x, y = p[:, 0], p[:, 1]; x2, y2 = np.roll(x, 1), np.roll(y, 1); c = (y > lat) != (y2 > lat)
        if np.count_nonzero(lon < (x2[c]-x[c])*(lat-y[c])/(y2[c]-y[c])+x[c]) % 2: return True
    return False
centres, NP = [], 9000
for i in range(NP):
    z = 1-2*(i+.5)/NP; lat = math.degrees(math.asin(z)); lon = (i*137.50776) % 360-180
    if lat > -60 and terre(lon, lat): centres.append((lat, lon))
PC = np.array([sph(a, o, R) for a, o in centres]); PN = PC/R
e1 = np.cross(PN, (0, 0, 1)); e1 /= np.linalg.norm(e1, axis=1)[:, None]; e2 = np.cross(PN, e1)
hexa = np.stack([np.cos(a)*e1+np.sin(a)*e2 for a in np.arange(6)*math.pi/3], 1)*.0165
ORDRE = np.array([c[0] for c in centres])
POINTS = maille('terres', (PC[:, None]+hexa).reshape(-1, 3).tolist(), [tuple(range(i*6, i*6+6)) for i in range(len(PC))]); o = objet('terres', POINTS, TERRE, False); o.parent = GLOBE
print('points de terre', len(PC))

# ---------------------------------------------------------------- la croix et la lumiere
def fuseau(L, l, haut):
    """Barre effilee aux deux bouts, comme dans le logo"""
    v, f = [], []; n = 24
    for i in range(n+1):
        s = i/n; r = l*(max(0, 1-abs((s-haut)/(haut if s < haut else 1-haut))**1.7))**.9+.002
        for a in range(8): an = math.pi*a/4+math.pi/8; v.append((r*math.cos(an), r*math.sin(an)*.8, (s-haut)*L))
    f = [(i*8+j, i*8+(j+1) % 8, (i+1)*8+(j+1) % 8, (i+1)*8+j) for i in range(n) for j in range(8)]
    return maille('fuseau', v, f)
YC = CG.y-R-.05; BAS, HAUT, BRAS = CG.z+R*math.sin(rad(LAT))+.02, 3.52, 3.13
MONT = objet('montant', fuseau(HAUT-BAS, .046, .62), CROIX); TRAV = objet('traverse', fuseau(1.3, .042, .5), CROIX)
HALO, HALO_F = lueur('halo', (1, .56, .20)); ECLAT, ECLAT_F = lueur('eclat', (1, .74, .40))
def disque(nom, r, p, m):
    bpy.ops.mesh.primitive_plane_add(size=2); o = bpy.context.object; o.name = nom; o.scale = (r, r, r); o.rotation_euler = (math.pi/2, 0, 0); o.location = p; o.data.materials.append(m)
    o.visible_shadow = o.visible_diffuse = False; return o
disque('halo', 2.7, (0, CG.y+R+.4, 2.75), HALO); disque('eclat', .75, (0, YC+.08, BRAS), ECLAT)
BON = disque('bonoua', .13, (0, 0, 0), ECLAT.copy()); BON_F = next(n for n in BON.data.materials[0].node_tree.nodes if n.type == 'MATH' and n.operation == 'MULTIPLY').inputs[1]
POUSS = []
g = bpy.data.materials.new('pous'); g.use_nodes = True; b = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value = (1, .62, .25, 1); b.inputs['Emission Strength'].default_value = 1.4
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); po = bpy.context.object.data; po.materials.append(g); bpy.data.objects.remove(bpy.context.object)
for _ in range(70): POUSS.append((objet('p', po), random.uniform(-3.4, 3.4), random.uniform(-1.8, 2.5), random.uniform(0, 4), random.uniform(.003, .0075), random.uniform(0, 6.3)))
prof = [(-30, 0), (6, 0)]+[(6+7*math.sin(a), 7-7*math.cos(a)) for a in np.linspace(0, math.pi/2, 40)[1:]]+[(13, 40)]
objet('decor', maille('decor', [(x, y, z) for y, z in prof for x in (-40, 40)], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(prof)-1)]), SOL)

def zone(p, cible, taille, w, c):
    l = bpy.data.lights.new('z', 'AREA'); l.size = taille; l.energy = w; l.color = c; o = bpy.data.objects.new('z', l); col.objects.link(o); o.location = p; o.visible_camera = False
    o.rotation_euler = (Vector(cible)-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return l
CLE = zone((-4.2, -1.6, 5.2), (0, 0, .5), 1.6, 420, (1, .74, .46))
zone((4.8, -3.2, 3.4), (0, 0, .8), 3, 110, (1, .82, .64)); CONTRE = zone((3.4, 4.6, 5.2), (0, .4, .8), 2.8, 330, (1, .60, .28)); zone((0, -7, 1.6), (0, 0, .9), 3, 130, (1, .86, .7))
w = bpy.data.worlds.new('m'); sc.world = w; w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (.030, .012, .005, 1); b.inputs[1].default_value = 1

cam = bpy.data.cameras.new('c'); CAM = bpy.data.objects.new('c', cam); col.objects.link(CAM); sc.camera = CAM; cam.sensor_fit = 'VERTICAL' if not MOBILE else 'HORIZONTAL'
cam.dof.use_dof = True; cam.dof.aperture_fstop = 1.6

# ---------------------------------------------------------------- le film : p va de 0 (haut de page) a 1
def camera(p):
    a = lisse(p, .02, .36); b = lisse(p, .34, .66); c = lisse(p, .62, .95)
    az = mix(mix(rad(-34), rad(-14), a), 0, lisse(p, .3, .8)); el = mix(mix(mix(rad(38), rad(30), a), rad(17), b), rad(10), c)
    dist = mix(mix(mix(7.6, 10.0, lisse(p, .02, .16)), 9.4, b), 12.6, c); cible = Vector((mix(W/2, 0, a), 0, mix(mix(mix(.25, .55, a), 1.05, b), 1.6, c)))
    if MOBILE: dist *= mix(.84, .74, c)
    CAM.location = cible+Vector((math.sin(az)*math.cos(el), -math.cos(az)*math.cos(el), math.sin(el)))*dist
    CAM.rotation_euler = (cible-CAM.location).to_track_quat('-Z', 'Y').to_euler()
    centre = lisse(p, .86, .97)
    if MOBILE: cam.lens = 50; cam.shift_x = 0; cam.shift_y = -.50
    else: cam.lens = 50; cam.sensor_height = 24; cam.shift_x = mix(mix(-.32, -.26, a), 0, centre); cam.shift_y = mix(-.02, -.085, centre)
    cam.dof.focus_distance = (Vector((0, -.4, .8))-CAM.location).length
def pose(p):
    U = clamp((p-.05)/.31); v, al, e = points(U)
    PAGES.vertices.foreach_set('co', v.astype(np.float32).ravel()); PAGES.update()
    DOS.location = (T/2*e+W/2-.0, 0, C/2)
    th = math.pi*lisse(U, 0, .55); piv = Vector((T*math.cos(al)+T/2*e, 0, T*math.sin(al)+C))
    M = Matrix.Translation(piv)@Matrix.Rotation(-th, 4, 'Y')@Matrix.Translation((W/2, 0, C/2)); PLAT.matrix_world = M
    mil = Vector((T/2*math.cos(al)+T/2*e, 0, T/2*math.sin(al)+C)); nrm = Vector((-math.sin(al), 0, math.cos(al)))
    REL.matrix_world = Matrix.Translation(mil+nrm*C/2)@Matrix.Rotation(-al, 4, 'Y')
    for E, d in zip(EPIS, (0, .04)): E.pose(lisse(p, .32+d, .60+d))
    mur = lisse(p, .46, .63); BLE_C.default_value = (mix(.20, .80, mur), mix(.30, .43, mur), mix(.05, .10, mur), 1)
    g = lisse(p, .54, .76)
    for i, o in enumerate(FILS): o.data.bevel_factor_end = lisse(p, .54+.008*i, .70+.008*i); o.hide_render = p < .545
    ANNEAU.data.bevel_factor_end = lisse(p, .55, .77); ANNEAU.hide_render = p < .555
    k = np.clip((mix(-75, 125, lisse(p, .57, .79))-ORDRE)/30, 0, 1)[:, None, None]
    POINTS.vertices.foreach_set('co', (PC[:, None]+hexa*k).astype(np.float32).ravel()); POINTS.update()
    el = rad(8)
    GLOBE.matrix_world = Matrix.Translation(CG)@Matrix.Rotation(rad(mix(-150, -LON, lisse(p, .52, .88))), 4, 'Z')
    BON.location = CG+Vector(sph(LAT, 0, R+.02)); BON_F.default_value = 5*lisse(p, .74, .82)
    c = lisse(p, .77, .90); tr = lisse(p, .85, .94)
    MONT.hide_render = c < .002; TRAV.hide_render = tr < .002
    L = max(c, .001); MONT.scale = (1, 1, L); zh = BAS+(HAUT-BAS)*.62; MONT.location = (0, YC, mix(HAUT+.9, zh, c)); TRAV.rotation_euler = (0, math.pi/2-rad(2.5), 0); TRAV.scale = (1, 1, max(tr, .001)); TRAV.location = (0, YC, BRAS)
    ECLAT_F.default_value = 1.1*lisse(p, .86, .94); HALO_F.default_value = mix(.06*lisse(p, .3, .6), .55, lisse(p, .78, .95)); FOND_F.default_value = mix(.05, .26, lisse(p, .2, .95))
    CLE.energy = mix(420, 330, lisse(p, .3, .7)); CONTRE.energy = mix(200, 330, lisse(p, .1, .9))
    for o, x, y, z, r, ph in POUSS:
        zz = (z+p*1.6) % 4; o.location = (x+.12*math.sin(ph+p*7), y, zz+.1); s = r*lisse(p, .1, .4)*min(1, zz*2, (4-zz)*2); o.scale = (s, s, s); o.hide_render = s < 1e-4
    camera(p)

r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = (720, 1560) if MOBILE else (1600, 900)
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'METAL'
sc.cycles.device = 'GPU'; sc.cycles.samples = int(os.environ.get('SPP', 64)); sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 12; r.use_persistent_data = False
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
r.image_settings.file_format = 'PNG'; os.makedirs(sortie, exist_ok=True)
for i in ([int(x) for x in reste[0].split(',')] if reste else range(NB)):
    dest = os.path.join(sortie, f'{i:03d}.png')
    if not reste and os.path.exists(dest): continue
    pose(i/(NB-1)); r.filepath = dest; bpy.ops.render.render(write_still=True)
