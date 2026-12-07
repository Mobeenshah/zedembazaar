import numpy as np, subprocess, sys
from PIL import Image, ImageFilter, ImageDraw
W,H,FPS=1080,1920,30
IMG='/home/user/zedembazaar/site/img/'
SRC='/tmp/claude-0/-home-user-zedembazaar/316354cb-0f3d-5860-b779-b7670a58db82/images/'
A=Image.open(SRC+'13.jpg').convert('RGB'); B=Image.open(SRC+'14.webp').convert('RGB')
ov={k:Image.open(f'ov/{k}.png').convert('RGBA') for k in ['capA','capB1','capB2','capB3','capC','top','end','p_truck','p_rickshaw','p_tonga','p_badshahi','p_sultan','p_nanga','p_minar','p_plaque']}
ovn={k:(np.asarray(v).astype(np.float32)/255) for k,v in ov.items()}
def ease(t): t=min(max(t,0),1); return t*t*(3-2*t)
def ramp(t,a,b): return ease((t-a)/(b-a)) if b>a else float(t>=a)
def win(t,a,b,c,d): return min(ramp(t,a,b),1-ramp(t,c,d))
def cover(img,z,cx,cy,w=W,h=H):
  iw,ih=img.size; ar=w/h
  ch=ih/z; cw=ch*ar
  if cw>iw/z: cw=iw/z; ch=cw/ar
  x0=min(max(cx*iw-cw/2,0),iw-cw); y0=min(max(cy*ih-ch/2,0),ih-ch)
  return img.resize((w,h),Image.LANCZOS,box=(x0,y0,x0+cw,y0+ch))
def arr(im): return np.asarray(im).astype(np.float32)/255
def over(base,o,a):
  if a<=0: return base
  al=o[...,3:4]*a; return base*(1-al)+o[...,:3]*al
prods=[('truck-main.jpg',.30,.82,'p_truck'),('rickshaw-1.jpg',.28,.72,'p_rickshaw'),('tonga-1.jpg',.32,.8,'p_tonga'),('badshahi-life.jpg',.47,.7,'p_badshahi'),('sultan-ahmed-main.jpg',.5,.5,'p_sultan'),('nanga-parbat.jpg',.5,.7,'p_nanga'),('minar-life.jpg',.5,.6,'p_minar'),('plaque-1.jpg',.5,.55,'p_plaque')]
CW,CH=940,1175; CX,CY=W//2,450+CH//2
mask=Image.new('L',(CW,CH),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,CW-1,CH-1),44,fill=255)
border=Image.new('L',(CW+24,CH+24),0); ImageDraw.Draw(border).rounded_rectangle((0,0,CW+23,CH+23),54,fill=255)
shadow=border.filter(ImageFilter.GaussianBlur(26))
P=[]
for f,fx,fy,lab in prods:
  im=Image.open(IMG+f).convert('RGB')
  bg=cover(im,1.0,fx,fy).filter(ImageFilter.GaussianBlur(40))
  bg=arr(bg)*0.45
  P.append((im,fx,fy,lab,bg))
endbg=arr(cover(B,1.2,.5,.45).filter(ImageFilter.GaussianBlur(30)))*0.35
G=(1-0.6*np.clip(1-np.arange(H)/760,0,1)**1.4)[:,None,None].astype(np.float32)
T_MON=10.2; DUR=1.5; T_END=T_MON+len(P)*DUR; TOTAL=T_END+4.3
def prod_frame(i,lt):
  im,fx,fy,lab,bg=P[i]
  base=Image.fromarray((bg*255).astype(np.uint8))
  s=0.9+0.1*ease(lt/0.35)          # pop in
  z=1.0+0.08*lt/DUR                # slow push
  card=cover(im,z,fx,fy,CW,CH)
  cw,ch=int(CW*s),int(CH*s)
  card=card.resize((cw,ch),Image.LANCZOS); m=mask.resize((cw,ch))
  b=border.resize((cw+int(24*s),ch+int(24*s))); sh=shadow.resize(b.size)
  x=CX-cw//2; y=CY-ch//2
  base.paste((0,0,0),(x-int(12*s)+10,y-int(12*s)+22),sh.point(lambda v:v*0.6))
  base.paste((255,250,240),(x-int(12*s),y-int(12*s)),b)
  base.paste(card,(x,y),m)
  f=arr(base)
  f=over(f,ovn[lab],ease(lt/0.3))
  return f
def frame(t):
  if t<T_MON:
    zA=1.0+0.10*(t/3.6); 
    fa=arr(cover(A,1.0+0.10*min(t,3.6)/3.6,.5,.5)) if t<3.6 else None
    if t>=3.0:
      zb=1.10+0.12*(t-3.0)/7.2
      fb=arr(cover(B,zb,.5,.47))
      k=ramp(t,3.0,3.6); f=fb if fa is None else fa*(1-k)+fb*k
    else: f=fa
    f=f*G
    f=f*(1-0.55*ramp(t,7.9,8.5))
    f=over(f,ovn['capA'],win(t,.4,.9,3.0,3.4))
    for k,a in [('capB1',3.8),('capB2',5.0),('capB3',6.2)]: f=over(f,ovn[k],win(t,a,a+.45,7.8,8.2))
    f=over(f,ovn['capC'],win(t,8.3,8.8,9.8,10.2))
    if t>9.9: f=f*(1-ramp(t,9.9,10.2))
    return f
  if t<T_END:
    i=int((t-T_MON)//DUR); lt=t-T_MON-i*DUR
    f=prod_frame(i,lt)
    if lt<0.18 and i>0: f=prod_frame(i-1,DUR-0.001)*(1-lt/0.18)+f*(lt/0.18)
    f=over(f,ovn['top'],ramp(t,T_MON,T_MON+0.4))
    return f
  lt=t-T_END
  f=endbg*ramp(lt,0,.4)+ (prod_frame(len(P)-1,DUR-0.001) if lt<.4 else 0)*(1-ramp(lt,0,.4))
  f=over(f,ovn['end'],ramp(lt,.2,.8))
  return f
n=int(TOTAL*FPS)
step=int(sys.argv[1]) if len(sys.argv)>1 else 1
if step>1:
  for k in range(0,n,step):
    Image.fromarray((np.clip(frame(k/FPS),0,1)*255).astype(np.uint8)).resize((270,480)).save(f'prev_{k:04d}.png')
  sys.exit()
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','zedem-video-ad.mp4'],stdin=subprocess.PIPE)
for k in range(n):
  p.stdin.write((np.clip(frame(k/FPS),0,1)*255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print('frames',n)
