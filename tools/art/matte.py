import json,numpy as np,onnxruntime as ort,cv2,sys
R=json.load(open('list.json'));s=ort.InferenceSession('isnet.onnx');n=s.get_inputs()[0].name
def run(im):
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA if im.shape[0]>1024 else cv2.INTER_CUBIC).astype(np.float32)/255; x=(x-.5)[:,:,::-1].transpose(2,0,1)[None]
    y=s.run(None,{n:x.astype(np.float32)})[0][0,0];y=(y-y.min())/(y.max()-y.min());return cv2.resize(y,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
# crop round the rider (x0,y0,x1,y1 in fractions)
CR={77:(0,.02,.78,.86),23:(.13,0,.82,1),41:(.1,0,.9,1),64:(.2,.05,.7,.85),128:(.25,.15,.65,.85),149:(.03,.38,.9,1),157:(.03,.33,.45,.82)}
out=[]
for k,(a,b,c,d) in CR.items():
    im=cv2.imread(f'img/{R[k][0]}.jpg');h,w=im.shape[:2];im=im[int(b*h):int(d*h),int(a*w):int(c*w)];m=run(im);cv2.imwrite(f'm{k}.png',np.dstack([im,(m*255).astype(np.uint8)]))
    v=(im*m[...,None]+np.array([200,120,220])*(1-m[...,None])).astype(np.uint8);f=520/max(v.shape[:2]);v=cv2.resize(v,None,fx=f,fy=f);p=np.zeros((520,520,3),np.uint8);p[:v.shape[0],:v.shape[1]]=v;out.append(p);print(k,im.shape)
while len(out)<8: out.append(np.zeros((520,520,3),np.uint8))
cv2.imwrite('mattes.png',np.vstack([np.hstack(out[:4]),np.hstack(out[4:])]))
