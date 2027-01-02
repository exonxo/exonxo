"""New Year Ride poster: the crew at sunrise, rendered from the series' own solid models. args: out px samples mode(beauty|depth|crew) [who]"""
import bpy, json, math, random, sys, os
import numpy as np
from mathutils import Vector, Matrix
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
OUT,PX,SPP,MODE=A[0],int(A[1]),int(A[2]),A[3]; WHO1=A[4] if len(A)>4 else None
S=os.environ.get('W','/tmp/nyr27-poster'); PH=S+'/ph'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; D=bpy.data
def lin(h,g=1.0): return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4)*g for c in (int(h[i:i+2],16)/255 for i in (1,3,5)))+(1,)
def rgb(h): return [int(h[i:i+2],16)/255 for i in (1,3,5)]
def sat(h): r=rgb(h); return max(r)-min(r)
# ── materials ──
MAT={}
def setin(b,k,v):
    if k in b.inputs: b.inputs[k].default_value=v
def mat(name,base,rough=.5,metal=0.,coat=0.,spec=.5,bump=None,emit=None,sheen=0.,trans=0.,alpha=1.,var=0.):
    if name in MAT: return MAT[name]
    m=D.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); L=nt.links.new
    col=lin(base) if isinstance(base,str) else base
    setin(b,'Base Color',col); setin(b,'Roughness',rough); setin(b,'Metallic',metal); setin(b,'Coat Weight',coat); setin(b,'Coat Roughness',.04); setin(b,'Specular IOR Level',spec); setin(b,'Sheen Weight',sheen); setin(b,'Sheen Roughness',.4); setin(b,'Transmission Weight',trans); setin(b,'Alpha',alpha)
    if emit: setin(b,'Emission Color',lin(emit[0])); setin(b,'Emission Strength',emit[1])
    tc=None
    def tex(scale,detail=6,stretch=(1,1,1),kind='N'):
        nonlocal tc
        tc=tc or nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; L(tc.outputs['Object'],mp.inputs['Vector'])
        t=nt.nodes.new('ShaderNodeTexNoise' if kind=='N' else 'ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value=scale
        if kind=='N': t.inputs['Detail'].default_value=detail
        L(mp.outputs['Vector'],t.inputs['Vector']); return t.outputs[0]
    # dust and smudges: roughness is never perfectly even
    r=tex(9 if not bump else 6); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.3; mr.inputs['From Max'].default_value=.7; mr.inputs['To Min'].default_value=max(0,rough*(.75)); mr.inputs['To Max'].default_value=min(1,rough*1.35); L(r,mr.inputs['Value']); L(mr.outputs['Result'],b.inputs['Roughness'])
    if var:
        n=tex(5); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mr2=nt.nodes.new('ShaderNodeMapRange'); mr2.inputs['From Min'].default_value=.4; mr2.inputs['From Max'].default_value=.75; L(n,mr2.inputs['Value']); L(mr2.outputs['Result'],mx.inputs['Factor'])
        cs=[s for s in mx.inputs if s.type=='RGBA']; cs[0].default_value=col; cs[1].default_value=tuple(min(1,c*(1+var)+.012*var) for c in col[:3])+(1,); L([o for o in mx.outputs if o.type=='RGBA'][0],b.inputs['Base Color'])
    if bump:
        h=None
        for (sc_,st,dist,kind) in bump:
            bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=dist; L(tex(sc_,3 if kind=='N' else 0,st,kind),bp.inputs['Height'])
            if h: L(h,bp.inputs['Normal'])
            h=bp.outputs['Normal']
        L(h,b.inputs['Normal'])
        if coat and 'Coat Normal' in b.inputs: pass
    MAT[name]=m; return m
FOLD=(4.5,(1,1,1.5),.012,'N'); FOLD2=(13,(1.3,1.3,1),.0016,'N'); WEAVE=(420,(1,1,1),.0006,'N'); GRAIN=(260,(1,1,1),.0009,'V')
def tread(p):
    ys=[v[1] for v in p['v']]; zs=[v[2] for v in p['v']]; cz=-(min(ys)+max(ys))/200; cy=(min(zs)+max(zs))/200; w=(max(v[0] for v in p['v']))/100
    m=mat('tread%.3f%.3f%.3f'%(cy,cz,w),'#151618',.8,bump=[(90,(1,1,1),.0012,'N')],var=.9); nt=m.node_tree; L=nt.links.new; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); g=nt.nodes.new('ShaderNodeTexCoord'); x=nt.nodes.new('ShaderNodeSeparateXYZ'); L(g.outputs['Object'],x.inputs[0])
    def M(op,a,b_=None):
        n=nt.nodes.new('ShaderNodeMath'); n.operation=op
        for s,v in zip(n.inputs,(a,b_)):
            if v is None: continue
            if hasattr(v,'links'): L(v,s)
            else: s.default_value=v
        return n.outputs[0]
    ang=M('DIVIDE',M('ARCTAN2',M('SUBTRACT',x.outputs['Z'],cz),M('SUBTRACT',x.outputs['Y'],cy)),2*math.pi); ax=M('ABSOLUTE',x.outputs['X'])
    g1=M('LESS_THAN',M('FRACT',M('ADD',M('MULTIPLY',ang,30),M('MULTIPLY',ax,.9/w))),.17); g2=M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',ax,w*.34)),w*.055); gr=M('MULTIPLY',M('MAXIMUM',M('MULTIPLY',g1,M('GREATER_THAN',ax,w*.1)),g2),M('LESS_THAN',ax,w*.9))
    bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value=.007; bp.inputs['Strength'].default_value=1; bp.invert=True; L(gr,bp.inputs['Height']); old=b.inputs['Normal'].links[0].from_socket; L(old,bp.inputs['Normal']); L(bp.outputs['Normal'],b.inputs['Normal'])
    mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; c=[s for s in mx.inputs if s.type=='RGBA']; L(b.inputs['Base Color'].links[0].from_socket,c[0]); c[1].default_value=(.0025,.0025,.003,1); L(gr,mx.inputs['Factor']); L([o for o in mx.outputs if o.type=='RGBA'][0],b.inputs['Base Color']); return m
def pick(p,who):
    i,c,k,h=p['id'],p['lit'],p['kinds'],p.get('hi') or p['lit']
    if 'tyre' in i: return tread(p) if i=='fw-tyre' else mat('tyre','#17181A',.78,bump=[(90,(1,1,1),.0015,'N')],var=.8)
    if p['g']=='rider':
        if i.startswith('hVisor'): return mat('visor',(.004,.005,.007,1),.07,coat=.35,spec=.42)
        if k=='dssh' or i in('hLip','hHinge1','hHinge-1','hChinVent'): return mat('paint'+c,c,.32,coat=1,bump=[(900,(1,1,1),.0001,'N')])
        if i[0]=='h': return mat('hp'+c,c,.45)
        if i[1:] and any(q in i for q in('Knee','Should','Elbow','pChest','pBack','pSide','Knuckle')): return mat('pad'+c,c,.5,bump=[FOLD2,GRAIN],var=.5)
        if any(q in i for q in('Boot','Shaft','Sole','Glove','Finger','Cuff')): return mat('lea'+c,c,.42,bump=[FOLD2,GRAIN],var=.6)
        if who=='PLAN' and any(q in i for q in('Torso','Arm','Collar')): return mat('lj'+c,c,.4,coat=.15,bump=[FOLD,FOLD2,GRAIN],var=.6)
        return mat('cloth'+c,c,.66,sheen=.12,bump=[FOLD,FOLD2,WEAVE],var=.25)
    if p.get('o') and p['o']<.9: return mat('screen',(.05,.06,.075,1),.05,coat=1,alpha=.45)
    if k=='dssh' or k=='dss': return mat('paint'+c,c,.3,coat=1)
    if k in('ddh','dh'):
        if sat(c)>.42 and not i.startswith(('header','fork')): return mat('col'+c,c,.35,coat=.5)
        return mat('met'+h,h,.3,metal=1)
    if any(q in i for q in('fin','barrel','head','case','clutch','gen','spr','prim','timing','core','plug')): return mat('cast'+c,c,.48,metal=.75,bump=[(500,(1,1,1),.0004,'N')],var=.6)
    if 'grip' in i or i in('seat','backrest'): return mat('rub'+c,c,.62,bump=[(300,(1,1,1),.0008,'V')],var=.4)
    return mat('pl'+c,c,.46,var=.35)
to=lambda v:(v[0]/100,v[2]/100,-v[1]/100)
SKIP={'hSky','hGlint','hChinLine','hCommsLed','plateLamp','phone','phoneStem'}
def lampbits(who,parts,col,parent):
    """a real lamp: reflector bowl, a hot source, clear glass"""
    P={'CAPTAIN':[(0,-86.05,128.8,8.4)],'PLAN':[(0,-90,127.6,7.9)],'LATIF':[(0,-91.2,133.4,8.6)],'HUNTER':[(0,-87.84,128.4,8.4)],'CREATOR':[(0,-103,140,7.7)]}.get(who)
    if P:
        for x,y,z,r in P:
            bpy.ops.mesh.primitive_circle_add(vertices=64,radius=r/100,fill_type='NGON',location=to((x,y,z)),rotation=(math.pi/2,0,math.pi)); o=bpy.context.object; o.data.materials.append(mat('lamp-reflector','#FFE9BE',.25,metal=.6,emit=('#FFD894',2.2))); o.parent=parent
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r/300,location=to((x,y,z+.4))); o=bpy.context.object; o.data.materials.append(mat('lamp-hot','#FFFFFF',.3,emit=('#FFF1D0',90))); o.parent=parent
            bpy.ops.mesh.primitive_torus_add(major_radius=(r+.5)/100,minor_radius=.0065,major_segments=72,location=to((x,y,z)),rotation=(math.pi/2,0,0)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(mat('lamp-ring','#3A3D42' if who in('CAPTAIN','CREATOR') else '#C9CDD2',.2,metal=1)); o.parent=parent
def build(who,crew):
    root=D.objects.new('R-'+who,None); sc.collection.objects.link(root); parts=crew[who]['parts']; strokes={}
    for p in parts:
        if p['id'] in SKIP: continue
        if p.get('v'):
            me=D.meshes.new(who+p['id']); me.from_pydata([to(v) for v in p['v']],[],[f for f in p['f'] if len(set(f))>2]); me.validate(); me.materials.append(pick(p,who)); o=D.objects.new(who+'-'+p['id'],me); sc.collection.objects.link(o); o.parent=root
            sm=bool(p.get('smooth'))
            if sm: me.polygons.foreach_set('use_smooth',[len(f.vertices)<6 for f in me.polygons])
            w=o.modifiers.new('w','WELD'); w.merge_threshold=.0002
            soft=p['g']=='rider' and p['id'][0]=='r' and 'Sole' not in p['id'] or p['id'] in('rHelmet','hVisor')
            if soft or p['id'] in('tank','coverR','coverL','seat','tail','fender','blade','fairing','guard','ffender','rfender','lampBucket','mR','mL','m1','m-1','header'):
                s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=(3 if p['id'][0]=='r' and any(q in p['id'] for q in('Torso','Arm','Thigh','Shin','Collar')) else 2) if soft else 1; s.subdivision_type='CATMULL_CLARK'
                if soft and s.render_levels==3:
                    for sz,st in ((.2,.02),(.075,.0035)):
                        k='fold%g'%sz; tx=D.textures.get(k) or D.textures.new(k,'CLOUDS'); tx.noise_scale=sz; tx.noise_depth=2; dm=o.modifiers.new('f','DISPLACE'); dm.texture=tx; dm.strength=st; dm.mid_level=.5; dm.texture_coords='LOCAL'
                if not soft:
                    s.subdivision_type='SIMPLE'
            elif not sm:
                b=o.modifiers.new('b','BEVEL'); b.width=.0022; b.segments=2; b.limit_method='ANGLE'; b.angle_limit=.6; b.harden_normals=True
                me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        if p['id'] in('lampLens','lampRing','fw-hub1','fw-hub-1','rw-hub1','rw-hub-1','seat','tail','backrest') : continue
        for q in p['marks']:
            f=q.get('fill'); n=Vector(to(q['n'])).normalized() if q.get('n') else None; pts=[Vector(to(a)) for a in q['pts']]
            if f and f!='none' and len(pts)>2:
                if p['g']=='rider' or p['id'].startswith(('yokeUp','m1','m-1','mR','mL')): continue
                lift=(n or Vector((0,0,0)))*.0022; me=D.meshes.new('d'); me.from_pydata([a+lift for a in pts],[],[list(range(len(pts)))]); 
                white=f in('#FFFFFF','#FFF7DD') and p['id']=='fairing'
                me.materials.append(mat('drl','#FFFFFF',.3,emit=('#FFF4DC',42 if f=='#FFF7DD' else 26)) if white else mat('decal'+f,f,.4,coat=.6 if sat(f)>.3 else 0)); o=D.objects.new('d',me); sc.collection.objects.link(o); o.parent=root
            elif q.get('c') and q.get('w') and len(pts)>1 and (sat(q['c'])>.28 or (min(rgb(q['c']))>.72 and p['id'] in('tank','ffender','rfender','toolboxR','toolboxL'))) and p['id'] not in('plateLamp','lamp'):
                strokes.setdefault((q['c'],round(q['w'],1)),[]).append(([a+(n*.001 if n else Vector((0,0,0))) for a in pts],not q.get('open',True)))
    for (c,w),ls in strokes.items():
        cu=D.curves.new('k','CURVE'); cu.dimensions='3D'; cu.bevel_depth=max(.0012,w*.0032); cu.bevel_resolution=2
        for pts,cl in ls:
            sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u=cl
            for a,b in zip(sp.points,pts): a.co=(*b,1)
        cu.materials.append(mat('col'+c,c,.35,coat=.5)); o=D.objects.new('k',cu); sc.collection.objects.link(o); o.parent=root
    # jacket: a zip down the front, two panel seams and a bright thread, following the chest
    tor=[v for p in parts if p['id'] in('rTorso','pChest') and p.get('v') for v in p['v']]
    if tor:
        def front(x,y):
            q=sorted(tor,key=lambda v:(v[0]-x)**2+(v[1]-y)**2+(400 if v[2]<45 else 0))[:3]; return max(v[2] for v in q)
        for x,rad_,mt in ((0,.42,mat('zip','#8D939B',.3,metal=1)),(-.9,.3,mat('seam','#050506',.8)),(.9,.3,mat('seam','#050506',.8)),(-10.5,.2,mat('seam','#050506',.8)),(10.5,.2,mat('seam','#050506',.8))):
            cu=D.curves.new('z','CURVE'); cu.dimensions='3D'; cu.bevel_depth=rad_/100; sp=cu.splines.new('POLY'); ys=[-144+i*4 for i in range(15)]; P=[(x*(1+.02*i),y,front(x,y)+.55) for i,y in enumerate(ys)]
            for _ in range(2): P=[P[0]]+[(b[0],b[1],(a[2]+2*b[2]+c[2])/4) for a,b,c in zip(P,P[1:],P[2:])]+[P[-1]]
            sp.points.add(len(P)-1)
            for a,b in zip(sp.points,P): a.co=(*to(b),1)
            cu.materials.append(mt); o=D.objects.new('z',cu); sc.collection.objects.link(o); o.parent=root
    lampbits(who,parts,sc.collection,root); return root
crew=json.load(open(S+'/poster3d/crew.json'))
# ── the shot (metres; the camera looks along +Y) ──
F,HY,VX=4300.,612.,700.; EYE=.9
POS=[('CAPTAIN',-.79,13.0),('CHAPRII',1.02,19.2),('PLAN',-.5,26.5),('PRIYA',1.12,31.5),('CREATOR',-.4,40),('LATIF',1.15,46),('HUNTER',.16,56)]
if MODE=='crew': POS=[(WHO1,0,7)]; F,VX,HY,EYE=2700.,540.,560.,1.0
roots={}
for i,(w,x,y) in enumerate(POS):
    r=build(w,crew); r.location=(x,y+1.36,0); r.rotation_euler=(math.radians([0,-1,.8,-.6,1,0,.5][i%7]),0,math.pi+math.radians([0,1.2,-.8,.6,-1,.5,0][i%7])); roots[w]=r
    r.rotation_euler[0]=0; r.rotation_euler[1]=math.radians([0,-1.2,.8,-1,1,-.6,.5][i%7])
if os.environ.get('BG'):   # background only: the riders are drawn in 2D, here they just cast their shadows
    for o in D.objects:
        if o.parent in roots.values(): o.visible_camera=False; o.visible_glossy=False
cam=D.cameras.new('c'); co=D.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; co.location=(0,0,EYE); co.rotation_euler=(math.pi/2,0,0)
cam.sensor_width=36; cam.lens=F/1080*36; cam.shift_x=-(VX-540)/1080; cam.shift_y=(HY-540)/1080; cam.clip_end=5000
cam.dof.use_dof=MODE=='beauty'; cam.dof.focus_distance=POS[0][2]+.1; cam.dof.aperture_fstop=8
# ── light: the sky picture, a low sun behind the riders, a big soft bounce from the camera side ──
W=D.worlds.new('w'); sc.world=W; W.use_nodes=True; nt=W.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); env=nt.nodes.new('ShaderNodeTexEnvironment'); env.image=D.images.load(PH+'/hdri/qwantani_sunrise_puresky.hdr'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); nt.links.new(tc.outputs['Generated'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],env.inputs['Vector'])
# where the sun sits in the picture: u of the brightest column -> turned to the sun's bearing
SUNX,SUNY=438.,302.; az=math.atan2(SUNX-VX if MODE!='crew' else -150,F); el=math.atan2(HY-SUNY if MODE!='crew' else 300,F)
im=env.image; w0,h0=im.size; px=np.empty(w0*h0*4,'f'); im.pixels.foreach_get(px); lum=px.reshape(h0,w0,4)[...,:3].sum(-1); u=float(np.unravel_index(lum.argmax(),lum.shape)[1])/w0
mp.inputs['Rotation'].default_value[2]=(0.5-u)*2*math.pi*-1+math.pi/2+az  # equirect centre looks along +X... checked with the sun lamp below
hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1.25; nt.links.new(env.outputs['Color'],hs.inputs['Color']); mu=nt.nodes.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs['Factor'].default_value=1; cs=[s for s in mu.inputs if s.type=='RGBA']; nt.links.new(hs.outputs['Color'],cs[0]); cs[1].default_value=(1.25,.86,.72,1); nt.links.new([o for o in mu.outputs if o.type=='RGBA'][0],bg.inputs['Color']); bg.inputs['Strength'].default_value=1.0
def aim(o,d): o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler()
sd=Vector((math.sin(az),math.cos(az),math.tan(el))).normalized()
su=D.lights.new('sun','SUN'); su.energy=6.5; su.color=(1,.56,.27); su.angle=math.radians(1.6); so=D.objects.new('sun',su); sc.collection.objects.link(so); aim(so,-sd)
def area(loc,at,size,e,c):
    l=D.lights.new('a','AREA'); l.energy=e; l.color=c; l.size=size; l.shape='DISK'; o=D.objects.new('a',l); sc.collection.objects.link(o); o.location=loc; aim(o,Vector(at)-Vector(loc)); o.visible_camera=False; o.visible_glossy=False; return o
y0=POS[0][2]
area((-6,y0-7.5,3.2),(POS[0][1],y0,1.1),4,640,(.82,.91,1)); area((5.5,y0-3,3),(POS[0][1],y0,1.1),3,170,(.6,.74,1)); area((-4.2,y0+3.4,2.6),(POS[0][1],y0+.5,1.3),1.4,430,(1,.47,.2)); area((3.4,y0+3.6,2.9),(POS[0][1],y0+.5,1.3),1.4,360,(1,.5,.23))
if MODE!='crew':
    area((-4,14,6),(1.1,24,.9),6,900,(1,.84,.74)); area((4,30,8),(-.4,42,.9),9,2200,(1,.8,.68))
# ── road and ground ──
def texmat(name,a,scale,rough=(0,1),tint=(1,1,1),nrm=1.,paint=None,spec=.12):
    m=D.materials.new(name); m.use_nodes=True; nt=m.node_tree; L=nt.links.new; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); setin(b,'Specular IOR Level',spec); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/scale,)*3; L(tc.outputs['Object'],mp.inputs['Vector'])
    def img(s,cs=None):
        n=nt.nodes.new('ShaderNodeTexImage'); n.image=D.images.load(f'{PH}/tex/{a}_{s}.jpg'); L(mp.outputs['Vector'],n.inputs['Vector'])
        if cs: n.image.colorspace_settings.name=cs
        return n.outputs['Color']
    def mixc(blend,f,x,y):
        q=nt.nodes.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type=blend; c=[s for s in q.inputs if s.type=='RGBA']
        for s,v in ((q.inputs['Factor'],f),(c[0],x),(c[1],y)):
            if hasattr(v,'links') : L(v,s)
            else: s.default_value=v
        return [o for o in q.outputs if o.type=='RGBA'][0]
    col=mixc('MULTIPLY',1.,img('Diffuse'),(*tint,1)); n2=nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=.35; n2.inputs['Detail'].default_value=8; L(tc.outputs['Object'],n2.inputs['Vector']); rr=nt.nodes.new('ShaderNodeMapRange'); L(n2.outputs[0],rr.inputs['Value']); rr.inputs['From Min'].default_value=.35; rr.inputs['From Max'].default_value=.68; rr.inputs['To Min'].default_value=.68; rr.inputs['To Max'].default_value=1.2
    cb=nt.nodes.new('ShaderNodeCombineColor'); [L(rr.outputs['Result'],cb.inputs[k]) for k in range(3)]; col=mixc('MULTIPLY',1.,col,cb.outputs[0])
    r=nt.nodes.new('ShaderNodeMapRange'); L(img('Rough','Non-Color'),r.inputs['Value']); r.inputs['To Min'].default_value,r.inputs['To Max'].default_value=rough; rough_out=r.outputs['Result']
    if paint: col,rough_out=paint(nt,L,tc,col,rough_out,mixc)
    L(col,b.inputs['Base Color']); L(rough_out,b.inputs['Roughness']); nm=nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=nrm; L(img('nor_gl','Non-Color'),nm.inputs['Color']); L(nm.outputs['Normal'],b.inputs['Normal']); return m
def lines(nt,L,tc,col,rough,mixc):
    """road paint, worn by traffic: dashed centre line, solid edge line"""
    x=nt.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],x.inputs['Vector'])
    def M(op,a,b=None,c=None):
        n=nt.nodes.new('ShaderNodeMath'); n.operation=op
        for s,v in zip(n.inputs,(a,b,c)):
            if v is None: continue
            if hasattr(v,'links'): L(v,s)
            else: s.default_value=v
        return n.outputs[0]
    def band(c,w): return M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',x.outputs['X'],c)),w)
    dash=M('LESS_THAN',M('FRACT',M('DIVIDE',M('ADD',x.outputs['Y'],1.5),9.)),.36); nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=26; nz.inputs['Detail'].default_value=8; L(tc.outputs['Object'],nz.inputs['Vector']); wear=M('LESS_THAN',nz.outputs[0],.57)
    k=M('MULTIPLY',M('MULTIPLY',M('MAXIMUM',M('MULTIPLY',band(-1.98,.06),dash),M('MAXIMUM',band(2.05,.06),band(-5.7,.06))),wear),.82)
    return mixc('MIX',k,col,(.36,.34,.30,1)),rough
def plane(n,x0,x1,y0,y1,z,m,cuts=1):
    me=D.meshes.new(n); me.from_pydata([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[],[(0,1,2,3)]); me.materials.append(m); o=D.objects.new(n,me); sc.collection.objects.link(o); return o
road=plane('road',-6.1,2.75,-5,1500,0,texmat('road','asphalt_02',2.6,(.55,.92),(.13,.13,.145),1.4,lines,.2))
soil=texmat('soil','leafy_grass',3.2,(.75,1),(.10,.17,.045),1.2,None,.02)
plane('gl',-900,-6.0,-5,2500,-.05,soil); plane('gr',2.65,900,-5,2500,-.05,soil)
# ── grass, shrubs, trees ──
if MODE!='crew':
    random.seed(27); lib={}
    def load(a):
        before=set(D.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/model/{a}/{a}.gltf'); new=[o for o in D.objects if o not in before]; ms=[o for o in new if o.type=='MESH']
        for m in {s.material for o in ms for s in o.material_slots if s.material}:
            b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if b and b.inputs['Base Color'].links and ('grass' in a or 'weed' in a or 'shrub' in a):
                src=b.inputs['Base Color'].links[0].from_socket; q=m.node_tree.nodes.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type='MULTIPLY'; q.inputs['Factor'].default_value=1; cs=[s for s in q.inputs if s.type=='RGBA']; m.node_tree.links.new(src,cs[0]); cs[1].default_value=(.42,.62,.3,1); m.node_tree.links.new([o for o in q.outputs if o.type=='RGBA'][0],b.inputs['Base Color'])
        out=[]
        for o in ms:
            c=D.collections.new(a+o.name); mw=o.matrix_world.copy(); me=o.data; q=D.objects.new(a,me); v=[mw@Vector(b) for b in o.bound_box]; cx=sum(b.x for b in v)/8; cy=sum(b.y for b in v)/8; lo=min(b.z for b in v); q.matrix_world=Matrix.Translation((-cx,-cy,-lo))@mw; c.objects.link(q); out.append((c,max(b.z for b in v)-lo))
        for o in new: D.objects.remove(o)
        return out
    def put(c,x,y,z,s,rz,tilt=0):
        o=D.objects.new('i',None); o.instance_type='COLLECTION'; o.instance_collection=c; o.location=(x,y,z); o.scale=(s,)*3; o.rotation_euler=(tilt,0,rz); sc.collection.objects.link(o)
    G=load('grass_medium_01')+load('grass_bermuda_01'); Wd=load('weed_plant_02')+load('shrub_02'); print('grass',[(c.name,round(h,2)) for c,h in G+Wd])
    for i in range(9000):
        side=random.random()<.62; y=8+random.random()**1.7*150; d=random.random()**1.5*13; x=(2.72+d) if side else (-6.15-d)
        c,h=random.choice(G); put(c,x,y,-.06,random.uniform(.7,1.5)*(1+.5*min(1,d/3)),random.uniform(0,6.28),random.uniform(-.1,.1))
    for i in range(420):
        side=random.random()<.6; y=12+random.random()**1.3*170; d=.6+random.random()*12; x=(2.9+d) if side else (-6.4-d); c,h=random.choice(Wd); put(c,x,y,-.06,random.uniform(.5,1.1)/max(.3,h)*random.uniform(.5,1),random.uniform(0,6.28))
    T=load('island_tree_02')+load('island_tree_01')+load('tree_small_02'); print('trees',[(c.name,round(h,2)) for c,h in T]); T=[t for t in T if t[1]>2.5] or T
    def tree(x,y,H):
        c,h=random.choice(T); put(c,x,y,-.1,H/h,random.uniform(0,6.28))
    def palm(seed,H=9.):
        g=random.Random(seed); V=[]; Fc=[]; bend=g.uniform(.3,1.1); ax=lambda k:Vector((bend*k*k,0,H*k))
        for i in range(17):
            k=i/16; c=ax(k); rr=.17-.06*k+(.05 if i==0 else 0)+(.012 if i%2 else 0)
            for j in range(9): a=j/9*6.283; V.append(c+Vector((rr*math.cos(a),rr*math.sin(a),0)))
        for i in range(16):
            for j in range(9): Fc.append((i*9+j,i*9+(j+1)%9,(i+1)*9+(j+1)%9,(i+1)*9+j))
        top=ax(1)
        for q in range(26):
            a=q*2.399+g.uniform(-.2,.2); up=g.uniform(-.25,1.15); Lf=g.uniform(2.6,3.6); d=Vector((math.cos(a),math.sin(a),0)); s=Vector((-d.y,d.x,0)); P=[]; p0=top.copy(); th=up
            for i in range(25): P.append(p0.copy()); p0=p0+(d*math.cos(th)+Vector((0,0,math.sin(th))))*(Lf/24); th-=.075+.02*g.random()
            for i in range(24):
                k=i/24; b0=len(V); V+= [P[i]-s*.018,P[i]+s*.018,P[i+1]+s*.018,P[i+1]-s*.018]; Fc.append((b0,b0+1,b0+2,b0+3))
                if i>2:
                    ln=.72*math.sin(min(1,(k+.12))*3.0)**.6 if k<.9 else .25
                    for sg in(-1,1):
                        for h_ in(0,.5):
                            m0=P[i].lerp(P[i+1],h_); t1=(P[i+1]-P[i]).normalized(); tip=m0+(s*sg*.8+t1*.55)*ln+Vector((0,0,-.38*ln-g.uniform(0,.1))); b0=len(V); V+=[m0-t1*.022,m0+t1*.022,tip]; Fc.append((b0,b0+1,b0+2))
        me=D.meshes.new('palm'); me.from_pydata([tuple(v) for v in V],[],Fc); me.materials.append(mat('palm','#3E4A22',.6)); o=D.objects.new('palm',me); c=D.collections.new('palm%d'%seed); c.objects.link(o); return c,H
    PALM=[palm(k,h) for k,h in ((1,8.5),(2,10),(3,9.2))]
    def palmat(x,y,H): c,h=random.choice(PALM); put(c,x,y,-.1,H/h,random.uniform(0,6.28))
    # tops stay under the numerals: height <= .9 + 185 px * distance / F
    cap=lambda y,k:min(k,.9+178*y/F)
    for y in (128,150,176,206,240,282,330,390,460): tree(9.5+random.uniform(0,6)+y*.02,y+random.uniform(-6,6),cap(y,random.uniform(7,10.5)))
    for y in (138,166,198,236,280,332,396,470): tree(-14-random.uniform(0,8)-y*.03,y+random.uniform(-6,6),cap(y,random.uniform(7,11)))
    for x,y in ((15,182),(21,232),(18.5,240),(26,300),(-24,196),(-30,214),(-27,262),(-41,330),(-47,345),(33,410)): palmat(x,y,cap(y+12,random.uniform(8.5,11.5)))
    for i in range(110): y=random.uniform(420,900); (tree if random.random()<.75 else palmat)(random.uniform(-.21,.15)*y*1.1,y,random.uniform(8,15))
# ── render ──
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=MODE!='depth'; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=7; cy.transparent_max_bounces=24; cy.sample_clamp_indirect=6; cy.caustics_reflective=False; cy.caustics_refractive=False
sc.render.resolution_x=sc.render.resolution_y=PX; sc.render.film_transparent=True; sc.render.use_persistent_data=False; sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('TH','4'))
if MODE!='crew': sc.render.use_border=True; sc.render.use_crop_to_border=False; sc.render.border_min_x=0; sc.render.border_max_x=1; sc.render.border_max_y=1; sc.render.border_min_y=.2
if MODE=='depth':
    m=D.materials.new('z'); m.use_nodes=True; nt=m.node_tree; [nt.nodes.remove(n) for n in list(nt.nodes)]; g=nt.nodes.new('ShaderNodeCameraData'); ge=nt.nodes.new('ShaderNodeNewGeometry'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(ge.outputs['Position'],sx.inputs[0]); cb=nt.nodes.new('ShaderNodeCombineColor'); nt.links.new(g.outputs['View Z Depth'],cb.inputs[0]); nt.links.new(sx.outputs['Z'],cb.inputs[1]); cb.inputs[2].default_value=1; e=nt.nodes.new('ShaderNodeEmission'); nt.links.new(cb.outputs[0],e.inputs['Color']); o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],o.inputs['Surface']); bpy.context.view_layer.material_override=m; cy.use_adaptive_sampling=False
sc.view_settings.view_transform='Standard' if MODE!='crew' else 'AgX'
st=sc.render.image_settings; st.color_mode='RGBA'
if MODE=='crew': st.file_format='PNG'; sc.render.film_transparent=False
else: st.file_format='OPEN_EXR'; st.color_depth='32'
sc.render.filepath=OUT; bpy.ops.render.render(write_still=True); print('DONE',OUT)
