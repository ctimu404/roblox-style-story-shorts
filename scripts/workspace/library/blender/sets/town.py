W=empty("world")
st=mat("tx_stone",0xb4ab98,.95); pl=mat("tx_plaster",0xd9cbae,.95); wd=mat("tx_wood",0x6a4630,.8); rf=mat("tx_roof",0xa06a52,.85); rf2=mat("tx_roof2",0x70656a,.85)
glow=mat("lit",0xffcf55,.5,0,1.7)
def gable(par,p,w,h,d,m,n="gab"):
    me=bpy.data.meshes.new(n); v=[P(-w/2,0,d/2),P(w/2,0,d/2),P(0,h,d/2),P(-w/2,0,-d/2),P(w/2,0,-d/2),P(0,h,-d/2)]
    me.from_pydata(v,[],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)]); me.update(); return finish(me,m,n,par,p)
def beam(par,a,b,z,t=.24):
    dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy); box(par,((a[0]+b[0])/2,(a[1]+b[1])/2,z),(L,t,.14),wd,.025,rz=math.atan2(dy,dx))
def window(par,x,y,z,w=1.1,h=1.45):
    box(par,(x,y,z),(w+.26,h+.26,.14),wd,.03); box(par,(x,y,z+.06),(w,h,.06),glow,0)
    for k in(-1,1): box(par,(x+k*w/6,y,z+.11),(.07,h,.03),wd,0)
    for k in(-1,1): box(par,(x,y+k*h/6,z+.11),(w,.07,.03),wd,0)
    box(par,(x,y-h/2-.2,z+.12),(w+.5,.14,.3),wd,.03)
def slope(par,cx,y,w,h,d,m):
    t=.34; hw=w/2; low=-.32*h/hw
    prof=[(-hw-.32,low),(0,h),(hw+.32,low),(hw+.32,low+t),(0,h+t),(-hw-.32,low+t)]
    n=len(prof); v=[P(x,yy,d/2) for x,yy in prof]+[P(x,yy,-d/2) for x,yy in prof]
    f=[(0,1,4,5),(1,2,3,4),(n+5,n+4,n+1,n+0),(n+4,n+3,n+2,n+1)]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    me=bpy.data.meshes.new("slope"); me.from_pydata(v,[],f); me.update(); finish(me,m,"slope",par,(cx,y,0))
    box(par,(cx,y+h+t,0),(.3,.2,d+.14),wd,.05)
def house(x,z,ry,w,roof,rm,side=False):
    g=empty("house",W,(x,0,z)); g.rotation_euler=(0,0,ry); d=5.0; f=d/2
    box(g,(0,2.2,0),(w,4.4,d),st,.06); box(g,(0,6.6,0),(w+.5,4.4,d+.5),pl,.04); f2=f+.27
    for y in(4.45,6.6,8.8): beam(g,(-w/2-.25,y),(w/2+.25,y),f2,.3)
    n=int(w//2.2); xs=[-w/2-.12+i*(w+.24)/n for i in range(n+1)]
    for xx in xs: beam(g,(xx,4.45),(xx,8.8),f2,.26)
    for i in range(n):
        a,b=xs[i],xs[i+1]; c=(a+b)/2
        if i%2==0: window(g,c,6.9,f2,min(1.15,b-a-.55),1.5); beam(g,(a,4.5),(b,5.8),f2,.17)
        else: beam(g,(a,4.5),(b,8.75),f2,.2) if i%4==1 else beam(g,(a,8.75),(b,4.5),f2,.2)
    box(g,(-w*.2,1.35,f+.04),(1.6,2.7,.14),wd,.05); box(g,(-w*.2,2.85,f+.12),(2.0,.25,.3),wd,.05)
    window(g,w*.22,2.2,f+.06,1.4,1.5)
    if side:
        gable(g,(0,8.8,0),w+.5,roof,d+.5,pl); slope(g,0,8.8,w+1.1,roof+.25,d+1.1,rm)
        window(g,0,10.3,f2+.03,1.0,1.1)
        for q in(-1,1): beam(g,(q*(w/2),8.9),(0,8.8+roof-.2),f2+.04,.22); beam(g,(q*w*.25,8.9),(q*w*.25,8.8+roof*.5),f2+.04,.2)
    else:
        me=bpy.data.meshes.new("r"); W2=w/2+.5; D=d/2+.75
        v=[P(-W2,0,D),P(W2,0,D),P(W2,roof,0),P(-W2,roof,0),P(-W2,0,-D),P(W2,0,-D)]
        me.from_pydata(v,[],[(0,1,2,3),(3,2,5,4),(0,3,4),(1,5,2),(0,4,5,1)]); me.update(); finish(me,rm,"mainroof",g,(0,8.8,0))
        box(g,(0,8.8+roof,0),(2*W2+.2,.24,.34),wd,.05); box(g,(0,8.82,D-.03),(2*W2,.24,.2),wd,.04)
        for xx in(-w*.26,w*.26):
            zz=D*.62; yy=8.8+roof*.32
            box(g,(xx,yy+.55,zz),(1.45,1.5,1.4),pl,.04); window(g,xx,yy+.6,zz+.72,.78,.9); gable(g,(xx,yy+1.28,zz),1.9,.9,1.7,rm)
    box(g,(w*.32,9.4+roof*.7,-.6),(.8,2.2,.8),st,.08)
house(-3.2,-15,0.05,11.5,4.6,rf,False)
house(8.4,-13,-.4,6.4,4.4,rf,True)
house(-13.5,-10,.6,7.0,4.2,rf2,True)
house(16,-6,-1.1,8,4,rf2,False)
house(3,-30,0,9,5,rf2,True); house(-14,-27,.3,9,4.5,rf,False); house(17,-24,-.4,9,5,rf,True)
# distant castle
cm=mat("far",0x9fb0c4,.95)
for x,h,r in((20,26,3),(27,19,4.5),(34,30,2.6),(-30,22,3.5),(-24,16,4)):
    cyl(W,(x,h/2,-55),r,h,cm,0,"tower",16); cyl(W,(x,h+r*.9,-55),r*1.25,r*1.9,mat("farroof",0x7f8fa8,.9),0,"cone",16,0)
def post(x,z,h):
    box(W,(x,h/2,z),(.34,h,.34),wd,.05); box(W,(x,h+.1,z),(.46,.22,.46),wd,.06)
def lantern(x,z):
    post(x,z,3.7); box(W,(x,4.15,z),(.56,.66,.56),mat("lamp",0xffb347,.4,0,2.4),.1); box(W,(x,4.55,z),(.74,.16,.74),mat("iron",0x1f1c20,.5),.05); box(W,(x,3.8,z),(.66,.1,.66),mat("iron",0x1f1c20,.5),.03)
lantern(-6.8,-6.5); lantern(6.4,-7.2)
def bunting(a,b,zA,sag,k0):
    cols=(0xe0483e,0xf2b932,0x3d8fe0,0x4fb866,0xb35fd0,0xf07a2c)
    pts=[]
    for i in range(25):
        t=i/24; pts.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),zA))
    for i in range(24):
        p,q=pts[i],pts[i+1]; box(W,((p[0]+q[0])/2,(p[1]+q[1])/2,zA),(math.hypot(q[0]-p[0],q[1]-p[1])+.03,.05,.05),mat("rope",0xe9dfc6,.9),0,rz=math.atan2(q[1]-p[1],q[0]-p[0]))
        if i%2==0:
            x,y=(p[0]+q[0])/2,(p[1]+q[1])/2; c=cols[(i//2+k0)%6]; me=bpy.data.meshes.new("flag"); me.from_pydata([P(-.24,0,0),P(.24,0,0),P(0,-.72,.03)],[],[(0,1,2)]); me.update(); finish(me,mat("fl%x"%c,c,.7,0,.12),"flag",W,(x,y-.03,zA))
post(-9,-8.6,7.4); post(9,-8.6,7.4); bunting((-9,7.2),(9,7.2),-8.6,1.1,0)
# bench, fence, barrels, crates, cake
def bench(x,z,ry):
    g=empty("bench",W,(x,0,z)); g.rotation_euler=(0,0,ry)
    for k in range(2): box(g,(0,1.25,-.3+k*.55),(3.6,.2,.5),wd,.05)
    for k in range(2): box(g,(0,2.0+k*.52,-.66),(3.6,.4,.16),wd,.05)
    for q in(-1.55,1.55): box(g,(q,.6,.2),(.26,1.2,.26),wd,.04); box(g,(q,1.4,-.66),(.26,2.8,.22),wd,.04)
bench(-6.0,-3.8,.55)
for side in(-1,1):
    for k in range(6):
        x=side*(7.2+k*.5); z=-5+k*1.7; post(x,z,1.7)
        if k<5:
            for y in(.8,1.38):
                g=empty("rail",W,(x+side*.25,y,z+.85)); g.rotation_euler=(0,0,math.atan2(side*.5,1.7)); box(g,(0,0,0),(.15,.18,1.8),wd,.03)
for x,z in((6.1,-8.6),(7.1,-9.0),(-8.2,-8.2)):
    cyl(W,(x,.75,z),.62,1.5,wd,.14,"barrel",20)
    for y in(.4,1.1): cyl(W,(x,y,z),.65,.12,mat("iron",0x1f1c20,.5),.01,"hoop",20)
box(W,(4.6,1.2,-7.6),(2.6,.2,1.4),wd,.04)
for q in(-1.1,1.1): box(W,(4.6+q,.6,-7.6),(.2,1.2,1.1),wd,.04)
for r_,y,c in((.62,1.65,0xf4a8c0),(.45,2.15,0xfff1e0),(.3,2.55,0xf4a8c0)): cyl(W,(4.6,y,-7.6),r_,.5,mat("cake%x%d"%(c,int(y*10)),c,.6),.1,"cake")
for k in range(5): a=k*1.256; box(W,(4.6+math.cos(a)*.15,3.02,-7.6+math.sin(a)*.15),(.06,.4,.06),mat("candle",0x6fd0ff,.5),0); ball(W,(4.6+math.cos(a)*.15,3.28,-7.6+math.sin(a)*.15),(.09,.16,.09),mat("flame",0xffc040,.5,0,4))
box(W,(0,-.25,-15),(120,.5,110),mat("tx_cobble",0xb9b3a4,.9),0)
