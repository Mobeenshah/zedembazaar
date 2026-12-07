import cv2, numpy as np
from scipy import ndimage as ndi
S='/home/user/zedembazaar/marketing/src/'
im=cv2.imread(S+'boy-back.jpg').astype(np.float32)
k=np.load('back_mask.npy')|np.load('front_mask.npy')
# include the dark cap brim grabcut missed
box=np.zeros_like(k); box[50:140,600:800]=True
dark=(im.sum(2)<330)&box
k=k|dark
hole=ndi.binary_dilation(k,iterations=9)
out=im.copy()
H,Wd=hole.shape
for y in range(H):
    xs=np.where(hole[y])[0]
    if len(xs)==0: continue
    # split into runs
    runs=np.split(xs,np.where(np.diff(xs)>1)[0]+1)
    for r in runs:
        x0,x1=r[0]-1,r[-1]+1
        x=np.arange(r[0],r[-1]+1)
        L=np.clip(2*x0-x,0,Wd-1); R=np.clip(2*x1-x,0,Wd-1)
        w=((x-x0)/(x1-x0))[:,None]
        w=w*w*(3-2*w)
        out[y,r[0]:r[-1]+1]=im[y,L]*(1-w)+im[y,R]*w
# soften the centre seam slightly, keep texture at edges
bl=cv2.GaussianBlur(out,(0,0),2.2)
d=ndi.distance_transform_edt(hole); m=np.clip(d/25,0,1)[...,None]*0.6
out=out*(1-m)+bl*m
cv2.imwrite('plate.png',out.astype(np.uint8))
cv2.imwrite('plate_crop.jpg',out[0:768,450:960].astype(np.uint8))
