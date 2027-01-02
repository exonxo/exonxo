"""EXR -> npy (float32, top row first). args: in.exr out.npy"""
import bpy,sys,numpy as np
a=sys.argv[1:]
for i in range(0,len(a),2):
    im=bpy.data.images.load(a[i]); im.colorspace_settings.name='Non-Color' if 'z' in a[i].split('/')[-1][:1] else im.colorspace_settings.name; w,h=im.size; p=np.empty(w*h*4,'f'); im.pixels.foreach_get(p); np.save(a[i+1],p.reshape(h,w,4)[::-1])
