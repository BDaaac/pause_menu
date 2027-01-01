// Neon: a rainy city at night instead of the sea. An example of a theme that changes everything.
// To make your own, copy this file, change it, and add it to THEMES in look.js, and its name to texts.json.
// colours: what each blue of the menu becomes. paper: the chosen plate and the buttons; dark text lies on it.
// scene: GLSL. NAME_back draws the place behind the menu, NAME_glass colours the windows floating in it, NAME_edge bends the line
// that runs over the desktop. They may use everything from COM in main.js: t time, par the look of the mouse, h21 and ns for noise.
export default {
 id:'neon',
 paper:'#fcee21',
 colours:{
  '04155a':'#14061f','04155ae0':'#14061fe0',                                 // dark text and dark plates
  '0b3f9c':'#5b1191','0a49c4':'#7a18c9','0b3fb8':'#6a1aa8','1560e0':'#b4189b', // smaller text on paper and on light
  '0a2c86':'#2b0b45','082a86':'#2b0b45','083aa0':'#4b1173','0a2f8ce0':'#2b0b45e0','0a49c455':'#8a1fd655', // deep plates
  'cdf4ff':'#ffe3fb','a8e6ff':'#8ff7ff','9fe6ff':'#8ff7ff','8fdcf5':'#ff9be8','9cc6f5':'#b79be0',         // text on dark
  '5fe3ff':'#21f0ff','5fe3ff55':'#21f0ff55','2f7dff':'#ff2bd6','0a3fd0':'#c4149e',                         // bright parts
  '5fc4f2':'#21d4e6','8fd8f7':'#7fe9f2',                                     // the rows of SYSTEM
  '46c4ff':'#19e3f5','6ed8ff':'#ff8be9','96ecff':'#c4fbff'},                 // the words of the main menu
 scene:`
// one row of houses. x along the street, y height over it, f: 0 far, 1 middle, 2 near
vec4 neon_row(float x,float y,float f){
 float w=mix(.085,.19,f*.5),c=floor(x/w),k=fract(x/w),r=h21(vec2(c,f*7.+1.)),h=(.60-.15*f)*(.45+.75*r);
 h-=step(.72,r)*step(.55,k)*.07;                              // a step in the roof
 float in_=step(.03,k)*step(k,.97)*step(y,h);
 vec3 col=mix(vec3(.21,.05,.33),vec3(.035,.012,.075),f*.5);
 vec2 g=vec2(k*(7.+2.*f),y*mix(95.,46.,f*.5)),id=floor(g);float q=h21(id+vec2(c*13.,f*31.));
 float lit=step(.70,q)*step(.22,fract(g.x))*step(fract(g.x),.78)*step(.3,fract(g.y))*step(fract(g.y),.8)*step(.1,k)*step(k,.9);
 vec3 lamp=q>.93?vec3(1.,.25,.75):q>.84?vec3(1.,.78,.35):vec3(.15,.75,.9);
 col+=lit*lamp*mix(.34,.5,f*.5);
 // a tall sign on some of the houses; one of them has a bad contact
 float s=h21(vec2(c*3.1,f+4.));if(s>.52&&f>.5){float on=s>.9?step(.25,ns(vec2(t*9.,c))):1.;vec2 p=vec2((k-.80)*w,y-h*.60);float d=max(abs(p.x)-.007,abs(p.y)-h*.22);
  vec3 sc=s>.76?vec3(1.,.12,.62):vec3(.08,.9,1.);col+=on*sc*(smoothstep(.0015,-.0015,d)*(.55+.45*step(.3,fract(p.y*42.)))+.30*exp(-max(d,0.)*70.));}
 return vec4(col,in_);}
float neon_rain(vec2 u,float n,float v){vec2 g=vec2((u.x*1.78+u.y*.10)*n,u.y*2.2+t*v);float c=floor(g.x),r=h21(vec2(c,n));g.y+=r*9.;
 return step(.55,h21(vec2(c,floor(g.y))))*smoothstep(.10,.0,abs(fract(g.x)-.5))*smoothstep(.0,.5,fract(g.y))*step(fract(g.y),.52);}
vec3 neon_back(vec2 u,float y){
 bool day=light>.5;                   // the sections with dark text: the same city in the morning fog
 float z=.15,b=day?y-.02:y-z;vec2 p=u;bool wet=!day&&b<0.;float h=b;
 if(wet){float r=(ns(vec2(u.x*26.,b*150.+t*1.6))-.5)*.05*(1.-4.*b);p.x+=r;h=-b*1.15+abs(r);} // the wet street: the city upside down, torn by ripples
 vec3 c=day?mix(vec3(.13,.74,.84),vec3(.86,1.,.98),smoothstep(-.05,1.,y+.35*(.5-u.x)))
  :mix(vec3(.62,.07,.46),vec3(.055,.012,.14),smoothstep(.0,.72,h))+vec3(.10,.02,.16)*ns(vec2(p.x*3.+t*.03,h*7.));
 for(int i=0;i<3;i++){float f=float(i);vec4 k=neon_row(p.x*1.78+par.x*(.012+.014*f)+f*3.7+20.,h,f);
  k.rgb=day?c*.945:mix(k.rgb,vec3(.50,.06,.42),(1.-f*.5)*.35*smoothstep(.45,0.,h));c=mix(c,k.rgb,k.a);}
 if(day)return c+.10*neon_rain(u,70.,3.2);
 if(wet)c=c*mix(.62,.20,smoothstep(0.,-.6,b))+vec3(.9,.1,.6)*.35*exp(b*60.);
 // the sun of this city is a hologram: cut by running lines
 if(moon.z>0.){vec2 m=(u-moon.xy)*vec2(res.x/res.y,1.);float r=length(m)/moon.z,q=m.y/moon.z;
  float cut_=step(.5+.42*clamp(-q,0.,1.),fract(q*7.-t*.18))*step(q,-.05);
  vec3 s=mix(vec3(1.,.16,.58),vec3(1.,.90,.30),smoothstep(-.7,.55,q));
  c+=vec3(.9,.12,.5)*.5*exp(-max(r-1.,0.)*3.2);c=mix(c,s,smoothstep(1.006,.994,r)*(1.-cut_));}
 c+=vec3(.45,.75,1.)*(.20*neon_rain(u,64.,3.4)+.12*neon_rain(u+.37,118.,2.5));
 c*=mix(.42,1.,smoothstep(.04,.44,u.x)); // calm behind the words on the left
 return c*(.93+.07*sin(gl_FragCoord.y/res.y*1400.));}
vec3 neon_glass(vec3 c,float l,vec2 v,float fog){
 vec3 g=mix(vec3(.075,.02,.15),vec3(.10,.78,.90),smoothstep(.05,.95,l));
 g*=.86+.14*step(.5,fract(v.y*90.));g+=vec3(.9,.1,.6)*.35*smoothstep(.06,.0,abs(fract(v.y*.5-t*.09)*2.-v.y));
 vec2 e=min(v,1.-v);g+=smoothstep(.014,.0,min(e.x,e.y))*vec3(1.,.15,.7);return mix(g,vec3(.34,.04,.34),fog*.8);}
float neon_edge(float x){return .05*(h21(vec2(floor(x*22.),floor(t*14.)))-.5)+.03*(h21(vec2(floor(x*5.),floor(t*9.)))-.5);}
`};
