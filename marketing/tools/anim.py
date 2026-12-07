import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi
G='/tmp/claude-0/-home-user-zedembazaar/316354cb-0f3d-5860-b779-b7670a58db82/scratchpad/gen/'
W,H=1080,1920
SS=2                      # world supersample
LX0,LY0,LW,LH=580,40,250,705
FOOT=(705,722)

def ease(t): t=min(max(t,0),1); return t*t*(3-2*t)
def ramp(t,a,b): return ease((t-a)/(b-a)) if b>a else float(t>=a)
def win(t,a,b,c,d): return min(ramp(t,a,b),1-ramp(t,c,d))
def lerp(a,b,k): return a+(b-a)*k

plate=Image.open(G+'plate.png').convert('RGB')
plate=plate.resize((plate.width*SS,plate.height*SS),Image.LANCZOS)

# ---------- boy parts ----------
def load_parts(view):
    im=Image.open(G+f'{view}_cut.png').convert('RGBA')
    loc=im.crop((LX0,LY0,LX0+LW,LY0+LH)).resize((LW*SS,LH*SS),Image.LANCZOS)
    a=np.asarray(loc).copy()
    yy,xx=np.mgrid[0:LH*SS,0:LW*SS]; y=yy/SS+LY0; x=xx/SS+LX0
    head=y<238
    armL=(y>262)&(x<654-(y-280)*.12)&~head
    armR=(y>262)&(x>756+(y-280)*.12)&~head
    legs=(y>565)&~armL&~armR
    legL=legs&(x<704); legR=legs&(x>=704)
    core=lambda mm: ndi.binary_erosion(mm,iterations=5)
    torso=~(core(head)|core(armL)|core(armR)|(y>575))
    handL=armL&(y>436); handR=armR&(y>436)
    P={}
    for n,m in [('head',head),('armL',armL),('armR',armR),('legL',legL),('legR',legR),('torso',torso),('handL',handL),('handR',handR)]:
        b=a.copy(); b[...,3]=(b[...,3]*m).astype(np.uint8); P[n]=Image.fromarray(b)
    return P
PARTS={'back':load_parts('back'),'front':load_parts('front')}
PIV={'head':(705,238),'armL':(630,272),'armR':(780,272),'legL':(668,565),'legR':(740,565)}
def L(p): return ((p[0]-LX0)*SS,(p[1]-LY0)*SS)

def xform(img,piv,rot=0,sx=1,sy=1,dx=0,dy=0):
    if rot==0 and sx==1 and sy==1 and dx==0 and dy==0: return img
    px,py=L(piv); r=math.radians(rot); c,s=math.cos(r),math.sin(r)
    # forward: p' = piv + d + R S (p - piv);  need inverse for PIL
    A=np.array([[c*sx,-s*sy],[s*sx,c*sy]]); Ai=np.linalg.inv(A)
    tx,ty=px+dx*SS,py+dy*SS
    a,b,cc=Ai[0,0],Ai[0,1],0; d,e=Ai[1,0],Ai[1,1]
    c0=px-(a*tx+b*ty); f0=py-(d*tx+e*ty)
    return img.transform(img.size,Image.AFFINE,(a,b,c0,d,e,f0),resample=Image.BICUBIC)

def boy(view,pose,hands_only=False):
    P=PARTS[view]; out=Image.new('RGBA',(LW*SS,LH*SS),(0,0,0,0))
    bob=pose.get('bob',0)
    if hands_only:
        for n,a in [('handL','armL'),('handR','armR')]:
            out.alpha_composite(xform(P[n],PIV[a],rot=pose.get(a+'r',0),dy=bob))
        return out
    for n in ['legL','legR']:
        lift=pose.get(n,0)
        out.alpha_composite(xform(P[n],PIV[n],sy=1-0.11*lift,dy=bob*0.3))
    out.alpha_composite(xform(P['torso'],(705,565),dy=bob))
    out.alpha_composite(xform(P['head'],PIV['head'],rot=pose.get('head',0),dy=bob+pose.get('headdy',0)))
    for n in ['armL','armR']:
        out.alpha_composite(xform(P[n],PIV[n],rot=pose.get(n+'r',0),dy=bob))
    sx=pose.get('sx',1)
    if sx<0.999:
        w=max(2,int(out.width*sx)); sq=out.resize((w,out.height),Image.LANCZOS)
        out=Image.new('RGBA',out.size,(0,0,0,0)); out.alpha_composite(sq,((out.width-w)//2,0))
    return out

def hand_pos(view,arm,rot,anchor,s,bob=0):
    """world (source) coords of the hand centre after rotation"""
    hx,hy={'armL':(612,470),'armR':(796,470)}[arm]; px,py=PIV[arm]
    r=math.radians(rot); vx,vy=hx-px,hy-py
    x=px+math.cos(r)*vx-math.sin(r)*vy; y=py+math.sin(r)*vx+math.cos(r)*vy+bob
    return (anchor[0]+(x-FOOT[0])*s, anchor[1]+(y-FOOT[1])*s)

def solve_rot(arm,target_local):
    best=None
    for r10 in range(-900,901):
        r=r10/10; x,y=hand_pos('front',arm,r,FOOT,1)
        d=(x-target_local[0])**2+(y-target_local[1])**2
        if best is None or d<best[0]: best=(d,r)
    return best[1]

# ---------- truck ----------
tr=Image.open('/home/user/zedembazaar/site/img/truck-studio.jpg').convert('RGB')
ta=np.asarray(tr).astype(np.float32)
mx=ta.max(2); mn=ta.min(2); sat=(mx-mn)/(mx+1)
from scipy import ndimage as ndi
m=(sat>0.16)|(mx<170)
m=ndi.binary_opening(m,iterations=2); m=ndi.binary_fill_holes(ndi.binary_closing(m,iterations=4))
lab,n=ndi.label(m); sz=ndi.sum(m,lab,range(1,n+1)); m=lab==1+np.argmax(sz)
al=(ndi.gaussian_filter(m.astype(float),1.0)*255).astype(np.uint8)
TRUCK=Image.fromarray(np.dstack([ta.astype(np.uint8),al])).crop(Image.fromarray(al).getbbox())
TRUCK.save(G+'truck_cut.png')
def truck_sprite(wsrc):  # width in source px
    w=int(wsrc*SS); h=int(TRUCK.height*w/TRUCK.width)
    return TRUCK.resize((w,h),Image.LANCZOS)

# ---------- camera ----------
def cam(world,z,cx,cy):
    iw,ih=world.size; ar=W/H; ch=ih/z; cw=ch*ar
    x0=min(max(cx*iw-cw/2,0),iw-cw); y0=min(max(cy*ih-ch/2,0),ih-ch)
    img=world.resize((W,H),Image.BICUBIC,box=(x0,y0,x0+cw,y0+ch))
    k=W/cw
    def to_screen(p): return ((p[0]*SS-x0)*k,(p[1]*SS-y0)*k)
    return img,to_screen,k/SS

def sparkle(draw,x,y,r,a):
    if a<=0: return
    col=(255,250,215,int(255*a))
    pts=[(x,y-r),(x+r*.22,y-r*.22),(x+r,y),(x+r*.22,y+r*.22),(x,y+r),(x-r*.22,y+r*.22),(x-r,y),(x-r*.22,y-r*.22)]
    draw.polygon(pts,fill=col)

def bang(img,x,y,a,sc):
    if a<=0: return
    lay=Image.new('RGBA',img.size,(0,0,0,0)); d=ImageDraw.Draw(lay)
    R=46*sc
    d.ellipse((x-R,y-R,x+R,y+R),fill=(255,255,255,int(240*a)),outline=(70,45,25,int(255*a)),width=int(5*sc)+1)
    d.rounded_rectangle((x-8*sc,y-30*sc,x+8*sc,y+10*sc),6*sc,fill=(214,64,36,int(255*a)))
    d.ellipse((x-9*sc,y+16*sc,x+9*sc,y+34*sc),fill=(214,64,36,int(255*a)))
    img.alpha_composite(lay)

# truck resting place on the wall (source coords: bottom centre)
WALL=(566,502); TW=58
# timeline
T_WALK0,T_WALK1=0.0,4.3
A0,S0=(705,722),1.0
A1,S1=(792,604),0.56
T_TURN=4.45
T_W2a,T_W2b=5.9,7.7
A2,S2=(650,648),0.66
T_REACH,T_LIFT,T_HOLD=7.9,8.5,9.2
T_ZOOM0,T_ZOOM1=9.0,11.2
T_END=13.0

# hold pose: hands at the truck's sides
HOLD_W=88
HOLD_C=(705,478)
rotL_hold=solve_rot('armL',(HOLD_C[0]-HOLD_W*0.42,HOLD_C[1]+6))
rotR_hold=solve_rot('armR',(HOLD_C[0]+HOLD_W*0.42,HOLD_C[1]+6))

def walk_pose(tw,amp=1.0,freq=1.7):
    ph=2*math.pi*freq*tw; s=math.sin(ph)
    return {'legL':max(0,s)*amp,'legR':max(0,-s)*amp,'bob':-4*abs(math.cos(ph))*amp,
            'armLr':5*s*amp,'armRr':5*s*amp}

def shadow(world,anchor,s):
    d=Image.new('L',world.size,0); dr=ImageDraw.Draw(d)
    x,y=anchor[0]*SS,anchor[1]*SS; rx,ry=95*s*SS,16*s*SS
    dr.ellipse((x-rx,y-ry,x+rx,y+ry),fill=95)
    d=d.filter(ImageFilter.GaussianBlur(9*s*SS))
    world.paste((40,28,18),(0,0),d)

def frame(t):
    world=plate.copy()
    view='back'; pose={}; anchor=A0; s=S0; truck_at=None; truck_w=TW; held=False
    if t<T_TURN:
        k=(t-T_WALK0)/(T_WALK1-T_WALK0); k=min(max(k,0),1)
        kk=k if k<0.85 else 0.85+0.15*ease((k-0.85)/0.15)
        anchor=(lerp(A0[0],A1[0],kk),lerp(A0[1],A1[1],kk)); s=lerp(S0,S1,kk)
        pose=walk_pose(t,amp=1.0 if t<T_WALK1-0.25 else max(0,(T_WALK1-t)/0.25))
    else:
        anchor,s=A1,S1
        if t<T_TURN+0.32:
            u=(t-T_TURN)/0.32
            if u<0.5: view='back'; pose={'sx':max(0.04,1-u*2)}
            else: view='front'; pose={'sx':max(0.04,(u-0.5)*2)}
        else:
            view='front'
            look=win(t,5.0,5.3,5.75,5.95)
            pose={'head':-6*look}
            if T_W2a<=t:
                k=ramp(t,T_W2a,T_W2b) if False else min(1,(t-T_W2a)/(T_W2b-T_W2a))
                anchor=(lerp(A1[0],A2[0],k),lerp(A1[1],A2[1],k)); s=lerp(S1,S2,k)
                if t<T_W2b: pose=walk_pose(t-T_W2a,amp=min(1,(T_W2b-t)/0.25,(t-T_W2a)/0.2)); pose['head']=-4
                else: pose={'head':-4}
            if t>=T_REACH:
                # reach for the truck on the wall
                tgt_local=(FOOT[0]+(WALL[0]-A2[0])/S2, FOOT[1]+(WALL[1]-12-A2[1])/S2)
                rreach=solve_rot('armL',tgt_local) if not hasattr(frame,'rr') else frame.rr
                frame.rr=rreach
                kr=ramp(t,T_REACH,T_LIFT)
                kl=ramp(t,T_LIFT,T_HOLD)
                pose['armLr']=lerp(lerp(0,rreach,kr),rotL_hold,kl)
                pose['armRr']=lerp(0,rotR_hold,ramp(t,T_LIFT+0.1,T_HOLD))
                pose['head']=lerp(-4,3,ramp(t,T_LIFT,T_HOLD))
                pose['headdy']=lerp(0,4,ramp(t,T_LIFT,T_HOLD))
                # gentle "staring" sway after he holds it
                if t>T_HOLD+0.3:
                    w=math.sin((t-T_HOLD-0.3)*2.2)
                    pose['head']=3+2.5*w
                if t>=T_LIFT:
                    held=True
                    hold_world=(A2[0]+(HOLD_C[0]-FOOT[0])*S2, A2[1]+(HOLD_C[1]+18-FOOT[1])*S2)
                    tw0=TW; tw1=HOLD_W*S2
                    wall_bc=WALL
                    # truck travels with the left hand first, then to the hold point
                    hx,hy=hand_pos('front','armL',pose['armLr'],A2,S2)
                    p=(lerp(wall_bc[0],hold_world[0],kl),lerp(wall_bc[1],hold_world[1],kl)-6*math.sin(math.pi*kl)*1)
                    truck_at=p; truck_w=lerp(tw0,tw1,kl)
    if truck_at is None: truck_at=WALL
    # draw truck on wall BEFORE boy if not held
    def draw_truck():
        sp=truck_sprite(truck_w); x=int(truck_at[0]*SS-sp.width/2); y=int(truck_at[1]*SS-sp.height)
        world.alpha_composite(sp,(x,y)) if world.mode=='RGBA' else world.paste(sp,(x,y),sp)
    if not held: draw_truck()
    shadow(world,anchor,s)
    b=boy(view,pose)
    bw,bh=int(b.width*s),int(b.height*s); bs=b.resize((bw,bh),Image.LANCZOS)
    fx,fy=L(FOOT); ox=int(anchor[0]*SS-fx*s); oy=int(anchor[1]*SS-fy*s)
    world.paste(bs,(ox,oy),bs)
    if held:
        draw_truck()
        if t>=T_LIFT+0.35:
            hb=boy(view,pose,hands_only=True).resize((bw,bh),Image.LANCZOS)
            world.paste(hb,(ox,oy),hb)
    # camera
    z=lerp(1.0,1.10,ramp(t,0.2,4.3))
    cx=lerp(705,770,ramp(t,0.2,4.6))
    cx=lerp(cx,700,ramp(t,5.6,7.6))
    cy=384
    zz=ramp(t,T_ZOOM0,T_ZOOM1)
    head_y=A2[1]+(330-FOOT[1])*S2
    z=lerp(z,2.3,zz); cx=lerp(cx,A2[0]+2,zz); cy=lerp(cy,A2[1]+(290-FOOT[1])*S2,zz)
    img,ts,sc=cam(world,z,cx/plate.width*SS,cy/plate.height*SS)
    if zz>0.02:
        img=img.filter(ImageFilter.UnsharpMask(2,60,2))
    img=img.convert('RGBA')
    lay=Image.new('RGBA',img.size,(0,0,0,0)); d=ImageDraw.Draw(lay)
    # sparkle on the truck while it sits on the wall
    tx,ty=ts((truck_at[0],truck_at[1]-truck_w*0.45))
    if not held or t<T_HOLD:
        for i,(ox_,oy_,ph) in enumerate([(-0.6,-0.5,0),(0.55,-0.7,1.7),(0.1,-1.1,3.1)]):
            a=(0.5+0.5*math.sin(t*6+ph))*win(t,4.9,5.2,8.4,8.7)
            sparkle(d,tx+ox_*truck_w*sc*SS*0.9,ty+oy_*truck_w*sc*SS*0.5,18*a+6,a)
    # warm glow + sparkles when he stares at it
    g=ramp(t,T_HOLD,T_HOLD+0.8)
    if g>0:
        gl=Image.new('L',img.size,0); gd=ImageDraw.Draw(gl); R=260*sc*SS*0.5+120
        gd.ellipse((tx-R,ty-R*0.8,tx+R,ty+R*0.8),fill=int(70*g)); gl=gl.filter(ImageFilter.GaussianBlur(70))
        img.paste((255,214,140),(0,0),gl)
        for i in range(6):
            ang=t*0.8+i*1.05; rr=R*(0.55+0.15*math.sin(t*3+i))
            a=g*(0.5+0.5*math.sin(t*5+i*2))
            sparkle(d,tx+math.cos(ang)*rr,ty+math.sin(ang)*rr*0.7,14*a+5,a)
    img.alpha_composite(lay)
    # "!" over his head when he notices
    hx,hy=ts((A1[0]-8, A1[1]+(40-FOOT[1])*S1-26))
    a=win(t,5.0,5.15,5.7,5.9); pop=1+0.25*math.sin(min(1,(t-5.0)/0.2)*math.pi) if t>5 else 1
    bang(img,hx,hy,a,pop)
    return img.convert('RGB')

if __name__=='__main__':
    import sys
    ts_=[float(x) for x in sys.argv[1:]] or [0,1,2.2,4.3,4.55,5.3,6.8,8.2,8.8,9.6,11.2]
    ims=[frame(t).resize((270,480)) for t in ts_]
    sheet=Image.new('RGB',(270*len(ims),480))
    for i,im in enumerate(ims): sheet.paste(im,(270*i,0))
    sheet.save(G+'sheet.jpg',quality=85); print(rotL_hold,rotR_hold)
