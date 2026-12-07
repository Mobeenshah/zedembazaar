import cv2, numpy as np
from scipy import ndimage as ndi
S='/home/user/zedembazaar/marketing/src/'
def cut(f):
    im=cv2.imread(S+f); m=np.zeros(im.shape[:2],np.uint8)
    bg=np.zeros((1,65),np.float64); fg=np.zeros((1,65),np.float64)
    cv2.grabCut(im,m,(588,48,230,690),bg,fg,8,cv2.GC_INIT_WITH_RECT)
    k=np.where((m==1)|(m==3),1,0).astype(np.uint8)
    lab,n=ndi.label(k); sz=ndi.sum(k,lab,range(1,n+1)); k=(lab==1+np.argmax(sz))
    k=ndi.binary_fill_holes(ndi.binary_closing(k,iterations=2))
    return im,k
um=None
for f,o in [('boy-back.jpg','back'),('boy-front.jpg','front')]:
    im,k=cut(f); np.save(o+'_mask.npy',k)
    a=(ndi.gaussian_filter(k.astype(float),0.8)*255).astype(np.uint8)
    cv2.imwrite(o+'_cut.png',np.dstack([im,a]))
    um=k if um is None else um|k
    prev=im.copy(); prev[~k]=(255,0,255); cv2.imwrite(o+'_prev.jpg',prev[40:740,560:850])
hole=ndi.binary_dilation(um,iterations=10).astype(np.uint8)*255
im=cv2.imread(S+'boy-back.jpg')
cv2.imwrite('plate.jpg',cv2.inpaint(im,hole,15,cv2.INPAINT_TELEA))
p=np.hstack([cv2.imread('back_prev.jpg'),cv2.imread('front_prev.jpg')]); cv2.imwrite('prev.jpg',p)
