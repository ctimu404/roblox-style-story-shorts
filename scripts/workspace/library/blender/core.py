
import bpy,math,os,random
random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
ROOT=os.environ.get("STORY_ROOT","")
def P(x,y,z): return (x,-z,y)
def mat(n,hx,r=.6,m=0.0,em=0.0):
    k=bpy.data.materials.get(n)
    if k: return k
    k=bpy.data.materials.new(n); k.use_nodes=True; b=k.node_tree.nodes["Principled BSDF"]
    c=[((hx>>s)&255)/255 for s in(16,8,0)]; c=[v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in c]+[1]
    b.inputs["Base Color"].default_value=c; b.inputs["Roughness"].default_value=r; b.inputs["Metallic"].default_value=m
    if em: b.inputs["Emission Color"].default_value=c; b.inputs["Emission Strength"].default_value=em
    return k
def link(o,par):
    sc.collection.objects.link(o)
    if par: o.parent=par
    return o
def empty(n,par=None,p=(0,0,0)):
    o=link(bpy.data.objects.new(n,None),par); o.location=P(*p); return o
def box(par,p,s,m,bev=.06,n="box",rz=0):
    import bmesh
    me=bpy.data.meshes.new(n); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.scale(bm,vec=(s[0],s[2],s[1]),verts=bm.verts)
    if bev>0: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(s)*.45),segments=3,affect="EDGES",profile=.5)
    for f in bm.faces: f.smooth=bev>0
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    o=link(bpy.data.objects.new(n,me),par); o.location=P(*p); o.rotation_euler=(0,-rz,0); return o
def ball(par,p,s,m,n="ball"):
    import bmesh
    me=bpy.data.meshes.new(n); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.5)
    bmesh.ops.scale(bm,vec=(s[0],s[2],s[1]),verts=bm.verts)
    for f in bm.faces: f.smooth=True
    bm.to_mesh(me); bm.free(); me.materials.append(m); o=link(bpy.data.objects.new(n,me),par); o.location=P(*p); return o

def finish(me,m,n,par,p):
    me.materials.append(m); o=link(bpy.data.objects.new(n,me),par); o.location=P(*p); return o
def cyl(par,p,r,h,m,bev=.0,n="cyl",seg=48,r2=None):
    import bmesh
    me=bpy.data.meshes.new(n); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if bev>0:
        es=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-5]
        bmesh.ops.bevel(bm,geom=es,offset=bev,segments=5,affect="EDGES",profile=.5)
    for f in bm.faces: f.smooth=abs(f.normal.z)<.99
    bm.to_mesh(me); bm.free(); return finish(me,m,n,par,p)
def prism(par,p,w,h,d,m,n="roof"):
    me=bpy.data.meshes.new(n)
    v=[P(-w/2,0,d/2),P(w/2,0,d/2),P(0,h,d/2),P(-w/2,0,-d/2),P(w/2,0,-d/2),P(0,h,-d/2)]
    me.from_pydata(v,[],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)]); me.update(); return finish(me,m,n,par,p)
def blob(par,parts,m,n="hair",vox=.065):
    import bmesh
    bm=bmesh.new()
    for p,s,rz in parts:
        r=bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.5)
        from mathutils import Matrix,Vector
        M=Matrix.Translation(Vector(P(*p)))@Matrix.Rotation(-rz,4,"Y")@Matrix.Diagonal((s[0],s[2],s[1],1))
        bmesh.ops.transform(bm,matrix=M,verts=r["verts"])
    me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o=finish(me,m,n,par,(0,0,0))
    md=o.modifiers.new("r","REMESH"); md.mode="VOXEL"; md.voxel_size=vox; md.use_smooth_shade=True
    sm=o.modifiers.new("s","SMOOTH"); sm.iterations=3; sm.factor=.5
    return o

from mathutils import Vector,Matrix
def finish(me,m,n,par,p):
    me.materials.append(m); o=link(bpy.data.objects.new(n,me),par); o.location=P(*p); return o
def cyl(par,p,r,h,m,bev=.0,n="cyl",seg=40,r2=None):
    import bmesh
    me=bpy.data.meshes.new(n); bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if bev>0:
        es=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-5]
        bmesh.ops.bevel(bm,geom=es,offset=bev,segments=6,affect="EDGES",profile=.5)
    for f in bm.faces: f.smooth=abs(f.normal.z)<.99
    bm.to_mesh(me); bm.free(); return finish(me,m,n,par,p)
def strands(par,lst,m,n="hair"):
    V_=[];F=[]
    for a,b,c,r in lst:
        a,b,c=Vector(P(*a)),Vector(P(*b)),Vector(P(*c)); S=7; K=7; base=len(V_)
        for i in range(S):
            t=i/(S-1); q=a*(1-t)**2+b*2*t*(1-t)+c*t*t; d=((b-a)*(1-t)+(c-b)*t).normalized()
            u=d.orthogonal().normalized(); v=d.cross(u); rr=r*(1-t**1.6*globals().get("TAPER",1.0))+.008
            for k in range(K): an=k*6.2832/K; V_.append(q+u*math.cos(an)*rr+v*math.sin(an)*rr*.7)
        for i in range(S-1):
            for k in range(K): F.append((base+i*K+k,base+i*K+(k+1)%K,base+(i+1)*K+(k+1)%K,base+(i+1)*K+k))
        F.append(tuple(base+k for k in range(K))[::-1])
    me=bpy.data.meshes.new(n); me.from_pydata(V_,[],F); me.update(); return finish(me,m,n,par,(0,0,0))
def hair_legacy(hd,n,col,style):
    m=mat(n+"hair",col,.55); R=random.uniform
    cap=cyl(hd,(0,1.08,-.07),.64,.46,m,.2,n+"cap")
    box(hd,(0,.82,-.45),(1.1,.7,.34),m,.15)
    L=[]
    for i in range(150):
        th=R(-3.1416,3.1416); ph=R(.05,1.35)
        s=Vector((math.sin(th)*math.cos(ph)*.62,1.02+math.sin(ph)*.42,math.cos(th)*math.cos(ph)*.62-.04))
        out=Vector((math.sin(th),0,math.cos(th)))
        front=math.cos(th)>.55
        ln=R(.34,.55)
        if front: end=s+Vector((out.x*.2+.22+R(-.1,.1),-.13 if ph<.6 else -.2,out.z*.17)); 
        else: end=s+out*R(.14,.24)+Vector((R(-.12,.12),-ln*(1.7 if style=="long" else 1.0),0))
        if front and end.y<1.07: end.y=1.07+R(0,.07)
        mid=(s+end)/2+out*.14+Vector((0,.17,0))
        L.append((tuple(s),tuple(mid),tuple(end),R(.09,.145)))
    if style=="long":
        for i in range(46):
            th=R(1.15,5.13); s=(math.sin(th)*.6,R(.8,1.15),math.cos(th)*.55-.05); L.append((s,(s[0]*1.25,.35,s[2]*1.2),(s[0]*1.12+R(-.1,.1),R(-.55,-.15),s[2]*1.1),R(.13,.19)))
    if style=="spiky":
        for i in range(26):
            th=R(-3.14,3.14); s=(math.sin(th)*.38,1.32,math.cos(th)*.38); L.append((s,(s[0]*1.5,1.72,s[2]*1.4),(s[0]*2.0+R(-.15,.25),R(1.55,1.9),s[2]*1.8),R(.1,.15)))
    strands(hd,L,m,n+"strands")
def person(n,skin,shirt,pants,shoe,haircol,style,extra=""):
    r=empty(n); sk=mat(n+"sk",skin,.55); sh=mat("tx_"+globals().get("SHIRT_TEX","cloth")+"_"+n,shirt,.82); pa=mat("tx_denim_"+n,pants,.85); so=mat(n+"so",shoe,.5)
    for q,t in((-1,"L"),(1,"R")):
        h=empty(n+"_hip"+t,r,(q*.5,2,0)); box(h,(0,-.88,0),(.97,1.76,.98),pa,.045); box(h,(0,-1.87,.02),(.99,.26,1.02),so,.045)
    tor=empty(n+"_torso",r,(0,2,0)); box(tor,(0,1.0,0),(2.0,2.0,1.0),sh,.05); box(tor,(0,.07,0),(2.025,.15,1.025),mat(n+"belt",0x2a2024,.6),.02)
    hd=empty(n+"_head",tor,(0,2,0)); cyl(hd,(0,.64,0),.62,1.2,sk,.27,"skull")
    for q,t in((-1,"L"),(1,"R")):
        s=empty(n+"_sh"+t,tor,(q*1.5,1.55,0)); box(s,(0,-.3,0),(.97,1.46,.98),sh,.045); box(s,(0,-1.29,0),(.955,.54,.96),sk,.045); box(s,(0,-.98,0),(.99,.13,1.0),mat("tx_cloth_cuff"+n,((shirt>>1)&0x7f7f7f),.8),.02)
    if style!="none": hair(hd,n,haircol,style)
    white=mat("white",0xf1eee6,.6); gold=mat("gold",0xe8b13f,.3,1)
    if extra=="vest":
        for q in(-1,1): box(tor,(q*.6,1.03,.512),(.76,1.85,.03),mat("tx_cloth_v"+n,0x3a2a22,.8),.01)
        for k in range(4): cyl(tor,(-.17,1.55-k*.34,.52),.065,.05,gold,.012).rotation_euler=(math.pi/2,0,0)
    if extra=="dress": box(tor,(0,-.5,0),(2.12,1.15,1.12),sh,.12); box(tor,(0,.7,.515),(1.2,1.2,.03),white,.01)
    if extra=="coat":
        box(tor,(0,-.5,-.02),(2.1,1.1,1.08),sh,.05); box(tor,(0,1.35,.512),(.6,1.25,.02),mat("vest",0x7a1f2b,.6),.005); box(tor,(0,1.84,.525),(.46,.24,.05),white,.03)
        for q in(-1,1): box(tor,(q*.43,1.38,.535),(.2,1.34,.05),mat("lapel",0x0d0e18,.5),.012,rz=-q*.22)
        for k in range(4): cyl(tor,(0,.7-k*.34,.525),.075,.05,gold,.012).rotation_euler=(math.pi/2,0,0)
        box(tor,(0,.95,.535),(1.9,.045,.02),gold,0,rz=.15)
        w=empty("watch",bpy.data.objects[n+"_shL"],(0,-1.8,.28)); cyl(w,(0,0,0),.34,.15,gold,.04).rotation_euler=(math.pi/2,0,0); cyl(w,(0,0,.085),.26,.03,mat("dial",0xfff3d0,.4,0,1.2)).rotation_euler=(math.pi/2,0,0); box(w,(0,.09,.115),(.035,.2,.015),mat("hand",0x1d1d22,.5),0); box(w,(.07,0,.115),(.15,.035,.015),mat("hand",0x1d1d22,.5),0)

def tophat(n):
    mh=bpy.data.objects[n+"_head"]; hm_=mat("hat",0x2c2f4a,.35)
    cyl(mh,(0,1.35,0),1.02,.11,hm_,.045,"brim"); cyl(mh,(0,1.9,-.02),.66,1.04,hm_,.07,"crown",40,.7); cyl(mh,(0,1.52,-.01),.69,.2,mat("hband",0xc99a3a,.35,.8),.01,"band")

def hair2(hd,n,col,style):
    m=mat(n+"hair",col,.55); R=random.uniform
    def cap(y=1.12,h=.4,r=.645): return cyl(hd,(0,y,-.07),r,h,m,.17,n+"cap")
    if style=="buzz":
        cyl(hd,(0,1.1,-.05),.635,.34,m,.15,n+"cap"); return
    cap()
    if style=="sidepart":
        box(hd,(.16,1.2,.5),(.95,.2,.34),m,.1,n+"fr",rz=-.18); box(hd,(0,.98,-.52),(1.2,.6,.3),m,.12)
    elif style=="bob":
        box(hd,(0,.6,-.5),(1.5,1.15,.34),m,.12)
        for q in(-1,1): box(hd,(q*.7,.7,-.1),(.28,1.0,.95),m,.1)
        box(hd,(0,1.16,.55),(1.25,.22,.3),m,.1)
    elif style=="ponytail":
        box(hd,(0,.98,-.52),(1.2,.6,.3),m,.12); box(hd,(0,1.0,-.78),(.26,.26,.26),mat("tie",0xd9484a,.5),.04); box(hd,(0,.32,-.98),(.5,1.5,.36),m,.12); box(hd,(0,1.16,.55),(1.1,.2,.3),m,.1)
    elif style=="bun":
        ball(hd,(0,1.5,-.1),(.72,.62,.72),m); box(hd,(0,.98,-.52),(1.2,.6,.3),m,.12); box(hd,(0,1.16,.55),(1.1,.2,.3),m,.1)
    elif style=="afro":
        ball(hd,(0,1.38,-.12),(2.0,1.3,1.8),m)
    elif style=="mohawk":
        for i in range(6): box(hd,(0,1.48+(.14 if 0<i<5 else 0),.5-i*.21),(.22,.5+(.2 if 0<i<5 else 0),.2),m,.05)
    elif style=="curly":
        for _ in range(38):
            th=R(0,6.283); ph=R(.15,1.2); x=math.sin(th)*math.cos(ph)*.62; y=1.05+math.sin(ph)*.45; z=math.cos(th)*math.cos(ph)*.62-.06
            if z>.35 and y<1.08: y=1.08+R(0,.1)
            ball(hd,(x,y,z),(.36,.36,.36),m)
    elif style=="messy":
        L=[]
        for _ in range(34):
            th=R(0,6.283); a=(math.sin(th)*.5,R(1.18,1.34),math.cos(th)*.5-.05); o=(math.sin(th),0,math.cos(th))
            c=(a[0]+o[0]*R(.18,.34),max(R(1.5,1.8),1.1) if o[2]<.5 else R(1.5,1.7),a[2]+o[2]*R(.18,.34))
            b=((a[0]+c[0])/2,(a[1]+c[1])/2+.08,(a[2]+c[2])/2); L.append((a,b,c,R(.1,.14)))
        strands(hd,L,m,n+"msy"); box(hd,(0,.98,-.52),(1.2,.6,.3),m,.12)
    elif style=="braids":
        box(hd,(0,.98,-.52),(1.2,.6,.3),m,.12); box(hd,(0,1.16,.55),(1.1,.2,.3),m,.1)
        for q in(-1,1):
            for k in range(5): ball(hd,(q*.66,.85-k*.3,-.2),(.3+.02*(k%2),.34,.3),m)
    elif style=="spiky2":
        L=[]
        for i in range(15):
            th=i*6.283/15+R(-.15,.15); r0=.34+R(0,.12); a=(math.sin(th)*r0,1.27,math.cos(th)*r0-.05); o=(math.sin(th),0,math.cos(th))
            lean=.26 if o[2]<.6 else .16
            c=(a[0]+o[0]*lean*1.3,1.72+R(0,.14),a[2]+o[2]*lean*1.3); b=((a[0]+c[0])/2+o[0]*.04,(a[1]+c[1])/2,(a[2]+c[2])/2+o[2]*.04)
            L.append((a,b,c,R(.13,.17)))
        strands(hd,L,m,n+"spk"); box(hd,(0,.98,-.52),(1.2,.6,.3),m,.12)
NEWH={"sidepart","bob","ponytail","bun","afro","mohawk","curly","messy","braids","buzz","spiky2"}
def hair(hd,n,col,style):
    if style in NEWH: hair2(hd,n,col,style)
    else: hair_legacy(hd,n,col,style)

# ---------- hair v3: layered locks (reads as hair, not a helmet)
def hairmats(n,col):
    out=[]
    for k,f in enumerate((.78,.9,1.0,1.1,1.24)):
        c=[min(255,int(((col>>sh)&255)*f)) for sh in (16,8,0)]
        out.append(mat(f"{n}hr{k}",(c[0]<<16)|(c[1]<<8)|c[2],.42))
    return out
def sph(th,ph,r=.7):
    k=r/.7; sn=math.sin(ph); cs=math.cos(ph); hs=abs(sn)**.62; vs=(abs(cs)**.62)*(1 if cs>=0 else -1)
    return (k*.74*hs*math.sin(th), .64+k*.72*vs, k*.74*hs*math.cos(th)-.04)
def hair3(hd,n,col,style):
    globals()["TAPER"]=.45 if style in("spiky","spiky2","messy","pompadour","tousled") else 1.0
    M=hairmats(n,col); B=[[] for _ in M]; R=random.uniform
    def add(a,b,c,r): B[random.randrange(len(M))].append((tuple(a),tuple(b),tuple(c),r))
    def E(f,sd,bk):
        def fn(th):
            w=(1-math.cos(th))/2
            return f+(sd-f)*(w/.5) if w<.5 else sd+(bk-sd)*((w-.5)/.5)
        return fn
    def sweep(count,endfn,r,flare=.12,drop=0,jit=.05,a_ph=.12):
        for i in range(count):
            th=-math.pi+2*math.pi*(i+R(-.35,.35))/count
            pe=endfn(th); w=(1-math.cos(th))/2
            if w<.18: pe=min(pe+R(-.04,.06),.92)
            else: pe+=R(-jit*3,jit*4)
            a=sph(th,a_ph,.68); ce=sph(th,pe,.7); dr=drop*w
            c=(ce[0],ce[1]-dr,ce[2]); m_=sph(th,(a_ph+pe)/2,.7*(1+flare+.05*pe))
            b=(m_[0],m_[1]-dr*.5,m_[2]); add(a,b,c,R(*r))
    def tuft(th,ph,out_,up,r):
        a=sph(th,ph,.68); o=(math.sin(th),0,math.cos(th)); c=(a[0]+o[0]*out_,a[1]+up,a[2]+o[2]*out_)
        add(a,((a[0]+c[0])/2+o[0]*.05,(a[1]+c[1])/2+.06,(a[2]+c[2])/2+o[2]*.05),c,r)
    SH=(.11,.15)
    if style in("short",):
        sweep(56,E(.88,1.4,1.65),SH)
    elif style=="buzz":
        sweep(64,E(.8,1.1,1.2),(.06,.085),flare=.04)
    elif style=="sidepart":
        sweep(56,E(.88,1.4,1.65),SH)
        for i in range(8):
            x=-.3+i*.1; add((x*.3,1.3,.05),(x+.3,1.56,.45),(x+.5,1.1+R(0,.04),.52),R(.1,.13))
    elif style=="sweep":
        sweep(54,E(.9,1.4,1.65),SH)
        for i in range(9):
            x=.3-i*.1; add((x*.3,1.3,.05),(x-.3,1.6,.45),(x-.62,1.08+R(0,.05),.5),R(.1,.13))
    elif style=="bob":
        sweep(64,E(.88,2.0,2.15),SH,flare=.16)
    elif style=="long":
        sweep(74,E(.88,2.0,2.3),SH,flare=.16,drop=1.2)
        sweep(66,E(.86,1.45,1.6),SH,flare=.07)
        cyl(hd,(0,.9,-.03),.645,.8,M[0],.25,"cap",32)
    elif style=="ponytail":
        sweep(56,E(.88,1.4,1.55),SH)
        for i in range(9): add((R(-.12,.12),1.0,-.66),(R(-.2,.2),.1,-1.35),(R(-.2,.2),-.55,-1.0),R(.12,.16))
        box(hd,(0,1.0,-.74),(.34,.3,.3),mat("tie",0xd9484a,.5),.05)
    elif style=="bun":
        sweep(56,E(.88,1.4,1.55),SH); cyl(hd,(0,.9,-.03),.645,.8,M[0],.25,"cap",32)
        bc=(0,1.42,-.7); ball(hd,bc,(.92,.84,.84),M[2])
        for k,(dx,dy,dz,s_) in enumerate(((-.2,.08,.05,.55),(.2,.12,.0,.52),(0,.3,-.08,.5),(0,-.08,-.22,.5))):
            ball(hd,(bc[0]+dx,bc[1]+dy,bc[2]+dz),(s_,s_*.9,s_),M[(k+1)%5])
        cyl(hd,(0,1.1,-.56),.34,.15,mat("tie"+n,0xd9484a,.5),.03,"tie",16).rotation_euler=(math.radians(55),0,0)
    elif style=="afro":
        sweep(40,E(.85,1.2,1.3),SH)
        for _ in range(46):
            th=R(0,6.283); ph=R(.05,1.25); r=.82
            x,y,z=sph(th,ph,r)
            if z>.3 and y<1.1: y=1.1+R(0,.15)
            ball(hd,(x*1.1,y+.12,z*1.1-.05),(.52,.5,.52),M[random.randrange(5)])
    elif style=="curly":
        sweep(40,E(.9,1.3,1.45),SH)
        for _ in range(40):
            th=R(0,6.283); ph=R(.1,1.3); x,y,z=sph(th,ph,.74)
            if z>.35 and y<1.1: y=1.1+R(0,.1)
            ball(hd,(x,y,z),(.34,.34,.34),M[random.randrange(5)])
    elif style=="mohawk":
        sweep(48,E(.75,.95,1.0),(.06,.085),flare=.04)
        for i in range(8): z=.5-i*.17; add((0,1.2,z),(0,1.55,z),(0,1.7+R(0,.15)-(.12 if i in(0,7) else 0),z-.06),R(.14,.17))
    elif style=="messy":
        sweep(56,E(.88,1.4,1.65),SH)
    elif style=="braids":
        sweep(56,E(.88,1.35,1.55),SH)
        for q in(-1,1):
            for k in range(5): ball(hd,(q*.7,.78-k*.3,-.12),(.3+.03*(k%2),.34,.3),M[2])
            ball(hd,(q*.7,-.78,-.12),(.2,.2,.2),mat("bead",0xe8b13f,.3,1))
    elif style in("spiky","spiky2"):
        sweep(52,E(.85,1.3,1.5),SH)
        for gx in range(-2,3):
            for gz in range(-1,3):
                x=gx*.21+R(-.04,.04); z=gz*.24-.02+R(-.04,.04)
                if x*x/.2+ (z*z)/.3>1.0: continue
                a=(x,1.12,z); c=(x*1.25+.1+R(-.05,.05),1.42+R(0,.16)+(.06 if gz==0 else 0),z-.1+R(-.06,.06))
                b=((a[0]+c[0])/2,(a[1]+c[1])/2+.05,(a[2]+c[2])/2); add(a,b,c,R(.2,.25))
        for i in range(7):
            x=-.45+i*.15; add((x*.6,1.16,.3),(x*.9,1.32,.52),(x*1.05+.05,1.12+R(0,.03),.62),R(.13,.16))
    elif style=="curtains":
        sweep(56,E(.88,1.4,1.65),SH)
        for i in range(12):
            sd=-1 if i%2 else 1; a=(sd*.05,1.28,.1); add(a,(sd*.38,1.52,.45),(sd*(.58+R(0,.06)),1.08+R(0,.04),.4),R(.12,.15))
    elif style=="pompadour":
        sweep(60,E(.88,1.45,1.7),SH)
        for row in range(3):
            for x in(-.4,-.2,0,.2,.4):
                z0=row*.2; xx=x+R(-.03,.03); add((xx*.5,1.12,z0-.1),(xx*.85,1.5+.05*row,z0+.15),(xx,1.44+.05*row,z0+.42),R(.19,.23))
    elif style=="pigtails":
        sweep(56,E(.88,1.35,1.5),SH)
        for q in(-1,1):
            for _ in range(5): add((q*.62,.98,-.1),(q*R(.95,1.15),.4,R(-.3,-.05)),(q*R(.8,1.0),-.5,R(-.35,-.1)),R(.12,.15))
            box(hd,(q*.66,.98,-.1),(.26,.26,.26),mat("tie",0xd9484a,.5),.05)
    elif style=="dreads":
        sweep(40,E(.85,1.2,1.3),SH)
        sweep(30,E(.9,1.9,2.1),(.1,.13),flare=.2,drop=1.4)
    elif style=="tousled":
        sweep(60,E(.88,1.45,1.7),SH)
        for gx in range(-2,3):
            for gz in range(-1,3):
                x=gx*.22+R(-.03,.03); z=gz*.25-.03+R(-.03,.03)
                if x*x/.22+(z*z)/.32>1.0: continue
                a=(x,1.08,z); c=(x*1.15+.06,1.32+R(0,.06),z+.12+R(-.04,.04)); add(a,((a[0]+c[0])/2,(a[1]+c[1])/2+.03,(a[2]+c[2])/2),c,R(.17,.21))
        for i in range(7):
            x=-.42+i*.14; add((x*.6,1.1,.28),(x*.9,1.24,.5),(x*1.05+.04,1.1+R(0,.03),.6),R(.12,.15))
    elif style=="sideshave":
        sweep(56,E(.72,.95,1.05),(.06,.08),flare=.04)
        for i in range(14):
            x=-.46+i*.07; add((x*.4,1.12,-.1),(x*.9,1.52,.18),(x*1.1,1.38,.56),R(.16,.2))
    else:
        sweep(56,E(.88,1.4,1.65),SH)
    for k,L in enumerate(B):
        if L: strands(hd,L,M[k],n+"lk%d"%k)
def hair(hd,n,col,style): hair3(hd,n,col,style)
def beanie(n,col):
    hd=bpy.data.objects[n+"_head"]; m=mat("tx_cloth_bn"+n,col,.85)
    cyl(hd,(0,1.16,-.05),.72,.5,m,.14,"bn"); cyl(hd,(0,.98,-.05),.745,.2,mat("tx_cloth_bnr"+n,col^0x303030,.85),.05,"bnr"); ball(hd,(0,1.52,-.05),(.34,.34,.34),mat("pom",0xf1eee6,.9))

def outfit(n,kind,col):
    tor=bpy.data.objects[n+"_torso"]; M=lambda nm,c,r=.8,mt=0:mat(nm+n,c,r,mt); m=M("tx_cloth_o"+kind,col)
    dark=M("tx_cloth_od"+kind,((col>>1)&0x7f7f7f)); silver=mat("silver",0xc9ccd2,.3,1); gold=mat("gold",0xe8b13f,.3,1)
    sh={q:bpy.data.objects[n+"_sh"+("L" if q<0 else "R")] for q in(-1,1)}
    if kind=="hoodie":
        box(tor,(0,2.0,-.52),(1.7,.6,.6),m,.22); box(tor,(0,.3,.52),(1.4,.62,.05),dark,.03)
        for q in(-1,1): box(tor,(q*.28,1.55,.53),(.06,.6,.03),mat("white",0xf1eee6,.6),.01)
        for q in(-1,1): box(sh[q],(0,-.3,0),(1.02,1.5,1.03),m,.05); box(sh[q],(0,-.98,0),(1.04,.16,1.05),dark,.03)
        box(tor,(0,1.0,0),(2.04,2.04,1.04),m,.05)
    elif kind=="jacket":
        for q in(-1,1):
            box(tor,(q*.66,1.0,.0),(.72,2.05,1.06),m,.06); box(sh[q],(0,-.3,0),(1.02,1.5,1.03),m,.05); box(sh[q],(0,-.98,0),(1.04,.16,1.05),dark,.03)
            box(tor,(q*.5,1.92,.5),(.55,.3,.08),dark,.03,rz=-q*.45); box(tor,(q*.8,.45,.55),(.5,.4,.05),dark,.02)
        box(tor,(0,1.0,-.2),(2.05,2.05,.6),m,.05)
        for k in range(3): cyl(tor,(0,1.35-k*.5,.0),.05,.04,silver,0).rotation_euler=(math.pi/2,0,0)
    elif kind=="apron":
        box(tor,(0,.55,.53),(1.5,1.5,.05),m,.04); box(tor,(0,.2,.58),(1.0,.5,.06),dark,.03)
        for q in(-1,1): box(tor,(q*.5,1.55,.53),(.2,1.0,.05),m,.03); box(tor,(q*.5,1.7,-.0),(.2,.1,1.06),m,.03)
        box(tor,(0,.9,.56),(1.55,.1,.06),dark,.02); box(tor,(.45,.35,.62),(.1,.6,.05),silver,.01)
    elif kind=="scarf":
        box(tor,(0,1.92,0),(2.16,.34,1.14),m,.12); box(tor,(.55,1.2,.58),(.46,1.4,.07),m,.04,rz=.06); box(tor,(.55,.55,.6),(.46,.14,.08),dark,.02)
    elif kind=="overalls":
        box(tor,(0,.7,.53),(1.15,1.3,.05),m,.04)
        for q in(-1,1): box(tor,(q*.5,1.55,.53),(.2,1.2,.05),m,.03); cyl(tor,(q*.5,1.15,.57),.08,.05,gold,.01).rotation_euler=(math.pi/2,0,0)
        box(tor,(0,.5,.6),(.6,.4,.05),dark,.02)
    elif kind=="cape":
        box(tor,(0,.4,-.58),(2.15,2.5,.09),m,.05); box(tor,(0,1.97,-.3),(2.2,.3,.9),dark,.1); cyl(tor,(0,1.85,.52),.12,.06,gold,.015).rotation_euler=(math.pi/2,0,0)
    elif kind=="backpack":
        box(tor,(0,1.0,-.75),(1.4,1.6,.5),m,.12)
        for q in(-1,1): box(tor,(q*.5,1.35,.0),(.2,1.5,1.08),dark,.03)
    elif kind=="boots":
        for t in("L","R"): box(bpy.data.objects[n+"_hip"+t],(0,-1.52,.02),(1.04,.74,1.07),m,.06); box(bpy.data.objects[n+"_hip"+t],(0,-1.2,.02),(1.07,.14,1.1),dark,.03)
