# Cuts the short moving picture of the README out of demo.mp4 by the marks of demo.cjs.
# Usage: python clip.py demodir out.webp 840 12 50      (width, frames per second, quality) needs Pillow and ffmpeg
import json,subprocess,sys
d,out,w,fps,q=sys.argv[1:6]; m=json.load(open(d+'/marks.json'))
# opening, a walk through the list, STATUS, MUSIC, CALENDAR, themes, back to the desktop
cuts=[(.5,m['menu']-.9),(m['menu']+.0,m['menu']+.9),(m['status']-1.8,m['status']),(m['music']-1.5,m['music']-.1),(m['calendar']-2.2,m['calendar']-.4),(m['theme']-1.9,m['theme']+.4),(m['return']-.9,m['return']+2.1)]
v=''.join(f'[0:v]trim={a:.2f}:{b:.2f},setpts=PTS-STARTPTS[v{i}];' for i,(a,b) in enumerate(cuts))
v+=''.join(f'[v{i}]' for i in range(len(cuts)))+f'concat=n={len(cuts)}:v=1,fps={fps},scale={w}:-1:flags=lanczos'
# every frame is whole: the usual animated WebP repeats old blocks and the water falls into squares
import os,io; from PIL import Image
w=int(w); h=round(w*9/16/2)*2; r=subprocess.run(['ffmpeg','-v','error','-i',d+'/demo.mp4','-filter_complex',v.replace(f'scale={w}:-1',f'scale={w}:{h}'),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,check=True).stdout
F=[Image.frombytes('RGB',(w,h),r[k:k+w*h*3]) for k in range(0,len(r),w*h*3)]
F[0].save(out,save_all=True,append_images=F[1:],duration=round(1000/int(fps)),loop=0,quality=int(q),method=4,kmin=0,kmax=1,allow_mixed=False,minimize_size=False)
print(len(F),'frames',round(sum(b-a for a,b in cuts),1),'s',round(os.path.getsize(out)/1e6,2),'MB')
