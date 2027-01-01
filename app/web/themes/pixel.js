// Pixels: an evening in an old 16-bit game instead of the sea. Under the grass there is earth with gems: the lower sections lie there.
// How a theme is made is told in neon.js. This one has three things more:
// face: the fonts of the menu (they are in index.html), title: how much smaller the widest titles are, as these letters are wider, and NAME_uv: where a floating window takes its picture from, here in big dots.
export default {
 id:'pixel',
 paper:'#fff1cf',
 face:['PAUSE Pixel','PAUSE Pixel Text'],
 title:.8,
 colours:{
  '04155a':'#2a1b2e','04155ae0':'#2a1b2ee0',                                 // dark text and dark plates
  '0b3f9c':'#6b3a2e','0a49c4':'#2f7a45','0b3fb8':'#2c6e49','1560e0':'#c8642c', // smaller text on paper and on light
  '0a2c86':'#3b2a3f','082a86':'#3b2a3f','083aa0':'#4a3a55','0a2f8ce0':'#3b2a3fe0','0a49c455':'#2f7a4555', // deep plates
  'cdf4ff':'#fff1cf','a8e6ff':'#ffe08a','9fe6ff':'#ffe08a','8fdcf5':'#c9e58f','9cc6f5':'#b9c9a0',         // text on dark
  '5fe3ff':'#9fd356','5fe3ff55':'#9fd35655','2f7dff':'#ffb52e','0a3fd0':'#2f7a45',                         // bright parts
  '5fc4f2':'#9fd356','8fd8f7':'#c9e58f',                                     // the rows of SYSTEM
  '46c4ff':'#ffd25e','6ed8ff':'#b5e06a','96ecff':'#fff1cf'},                 // the words of the main menu
 scene:`
float pixel_dots(vec2 p){p=mod(p,4.);vec2 a=mod(p,2.),b=floor(p/2.);return(4.*mod(a.x*2.+a.y*3.,4.)+mod(b.x*2.+b.y*3.,4.)+.5)/16.;} // an even pattern of 16 steps
float pixel_box(vec2 p,float x,float y,float w,float h){return step(x,p.x)*step(p.x,x+w-1.)*step(y,p.y)*step(p.y,y+h-1.);}
float pixel_peak(float x){return abs(fract(x)-.5)*2.;}
vec3 pixel_dusk(float i){return i<1.?vec3(.86,.50,.33):i<2.?vec3(.58,.33,.38):i<3.?vec3(.30,.30,.42):i<4.?vec3(.17,.25,.37):i<5.?vec3(.115,.18,.285):vec3(.075,.12,.205);}
vec3 pixel_day(float i){return i<1.?vec3(.27,.68,.80):i<2.?vec3(.39,.76,.86):i<3.?vec3(.53,.84,.91):i<4.?vec3(.68,.91,.95):vec3(.84,.97,.98);}
// a row of firs; gives how much of a tree is here and how light it is
vec2 pixel_firs(vec2 p,float w,float base,float f){float c=floor(p.x/w),x=abs(p.x-c*w-floor(w*.5)),h=base+floor(h21(vec2(c,f))*w*.9),d=h-p.y;
 return vec2(step(0.,d)*step(x,floor(mod(d,6.)*.55+d*.13)),step(p.x-c*w,floor(w*.5)-1.));}
vec3 pixel_back(vec2 u,float y){
 bool day=light>.5;vec2 n=vec2(200.*res.x/res.y,200.),p=vec2(floor(u.x*n.x),floor(y*200.));float b=pixel_dots(p),T=floor(t*8.)/8.;
 float left=smoothstep(.45,.05,u.x);
 vec3 c=day?pixel_day(clamp(p.y/38.+b-.6,0.,4.)):pixel_dusk(clamp(pow(max(p.y-40.,0.)/150.,.62)*6.+left*1.1+b-.6,0.,5.));
 // stars, and the moon with its dotted light
 if(!day){vec2 g=floor(p/13.);float s=h21(g+3.);if(s>.55&&p==g*13.+floor(vec2(h21(g+1.),h21(g+2.))*12.))c=mix(c,vec3(1.,.95,.8),step(70.,p.y)*(s>.85?step(.3,fract(T*.5+s*9.)):.55));}
 if(moon.z>0.){vec2 m=p-floor(vec2(moon.x*n.x,(moon.y-dep)*200.));float r=length(m+.5),q=moon.z*200.;
  c+=vec3(.20,.16,.10)*step(b,1.-(r-q)/(q*.75))*step(q,r);
  if(r<q){vec2 k=m/q;float cr=min(min(length(k-vec2(-.35,.25))-.20,length(k-vec2(.30,-.30))-.26),min(length(k-vec2(.38,.42))-.12,length(k-vec2(-.30,-.48))-.13));
   c=mix(vec3(1.,.945,.80),vec3(.93,.82,.60),max(step(cr,0.),step(b,(dot(k,vec2(.5,-.6))-.25)*1.6)));}}
 // clouds
 float cl_=ns(vec2(floor(p.x+T*3.)/30.,p.y/8.))*.7+ns(vec2(floor(p.x+T*3.)/11.,p.y/5.+9.))*.3;
 if(p.y>(day?138.:96.)&&cl_>.62)c=day?(cl_>.66?vec3(1.):vec3(.84,.94,.97)):mix(c,vec3(.42,.42,.52),.34);
 if(day){ // light sections: low green hills, so that dark text stays clear
  float h=18.+floor(9.*sin(p.x/41.)+4.*sin(p.x/17.+2.));if(p.y<h)c=p.y>h-3.?vec3(.60,.84,.52):b<.3?vec3(.36,.69,.50):vec3(.42,.74,.52);return c;}
 vec2 q=p+vec2(floor(par.x*2.),0.);
 float h=64.+floor(30.*pixel_peak(q.x/112.+.1)+13.*pixel_peak(q.x/37.+.3)+3.*h21(vec2(floor(q.x/3.),5.)));
 if(q.y<h)c=q.y>h-9.-floor(4.*h21(vec2(floor(q.x/2.),1.)))&&h>84.?vec3(.60,.66,.70):pixel_peak(q.x/112.+.1)>b*.4+.35?vec3(.19,.25,.35):vec3(.15,.20,.30);
 // the castle
 q=p+vec2(floor(par.x*4.)-floor(n.x*.43),-58.);
 float w=max(pixel_box(q,-17.,0.,34.,26.),max(pixel_box(q,-25.,0.,11.,40.),max(pixel_box(q,14.,0.,11.,34.),pixel_box(q,-6.,0.,12.,50.))));
 w=max(w,step(mod(q.x,4.),1.)*pixel_box(q,-17.,26.,34.,3.));
 float ro=max(max(step(abs(q.x+19.5),(54.-q.y)*.5)*step(40.,q.y),step(abs(q.x-19.5),(48.-q.y)*.5)*step(34.,q.y)),step(abs(q.x+.5),(66.-q.y)*.5)*step(50.,q.y));
 if(w>0.)c=mod(q.x+floor(q.y/4.)*3.,7.)<1.||mod(q.y,4.)<1.?vec3(.13,.13,.20):vec3(.20,.20,.29);
 if(ro>0.)c=mod(q.y,3.)<1.?vec3(.42,.15,.17):vec3(.60,.22,.20);
 if(max(max(pixel_box(q,-2.,36.,4.,6.),pixel_box(q,-21.,28.,3.,5.)),max(pixel_box(q,18.,22.,3.,5.),max(pixel_box(q,-11.,13.,3.,5.),pixel_box(q,8.,13.,3.,5.))))>0.)c=vec3(1.,.80,.36)*(.88+.12*step(.5,fract(T+h21(floor(q/9.)))));
 if(pixel_box(q,-1.,66.,1.,9.)>0.)c=vec3(.5);if(pixel_box(q,0.,70.+floor(sin(T*5.+q.x)*.9+.5),8.,4.)>0.)c=vec3(.95,.25,.30);
 // the forest, then the grass
 vec2 k=pixel_firs(p+vec2(floor(par.x*6.)+400.,0.),15.,62.,1.);if(k.x>0.)c=k.y>0.?vec3(.13,.29,.26):vec3(.095,.225,.215);
 k=pixel_firs(p+vec2(floor(par.x*9.)+407.,0.),23.,48.,2.);if(k.x>0.)c=k.y>0.?vec3(.10,.235,.185):vec3(.065,.165,.145);
 // fireflies
 {vec2 g=vec2(46.,26.),i=floor(p/g);float s=h21(i+7.);vec2 f=floor(g*.5+g*.34*vec2(sin(T*.7+s*40.),cos(T*.9+s*70.)));if(p.y>30.&&p.y<82.&&s>.45&&p-i*g==f)c=mix(c,vec3(.90,1.,.45),step(.35,fract(T*.3+s*5.)));}
 float top=30.+floor(2.*sin((p.x+floor(par.x*12.))/23.));p.x+=floor(par.x*12.);
 if(p.y<top){float d=top-p.y;vec2 a=floor(p/vec2(8.,8.));float s=h21(a+.5);
  vec3 e=d>46.?vec3(.135,.125,.175):vec3(.22,.145,.125);e*=.82+.30*s;vec2 f=mod(p,8.);if(f.x<1.||f.y<1.)e*=.72;else if(h21(p)>.93)e*=1.25; // blocks of earth, stone below
  if(s>.93&&d>12.&&u.x>.42){float j=abs(f.x-4.)+abs(f.y-4.);if(j<3.)e=(h21(a+2.)>.66?vec3(.95,.35,.40):h21(a+2.)>.33?vec3(.40,.85,.75):vec3(1.,.78,.30))*(j<1.5?1.:.62)*(.85+.15*step(.8,fract(T*.4+s*50.)));}
  c=d<4.+floor(3.*h21(vec2(p.x,2.)))?(d<2.?vec3(.45,.70,.31):vec3(.24,.47,.24)):e;}
 return c*mix(1.,p.y<top?.5:.72,left);}
vec2 pixel_uv(vec2 v,vec2 size){vec2 g=max(floor(size/(res.y/190.)),vec2(1.));return(floor(v*g)+.5)/g;}
vec3 pixel_glass(vec3 c,float l,vec2 v,float fog){ // four greens of a pocket console
 vec3 g=l<.22?vec3(.085,.175,.13):l<.45?vec3(.19,.36,.22):l<.72?vec3(.45,.60,.24):vec3(.70,.80,.36);
 vec2 e=min(v,1.-v)/max(fwidth(v),vec2(1e-5));if(min(e.x,e.y)<res.y/240.)return vec3(1.,.945,.81)*(1.-.5*fog);return mix(g,vec3(.10,.16,.19),fog*.75);}
float pixel_edge(float x){return floor(6.*sin(floor(x*64.)*.35+t*6.)+5.*h21(vec2(floor(x*64.),floor(t*10.))))/200.;}
`};
