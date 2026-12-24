#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D noiseMap, lightMap;
uniform vec2 size, origin, fieldStep;
uniform float t, tilt, radius, pitch, strength, pixel;
uniform bool light;
out vec4 result;

float sq(float x) { return x*x; }
float bell(float x, float w) { return exp2(-1.443*sq(x/w)); }
float wing(float x, float w) { return 1./(1.+sq(x/w)); }
float hash(vec2 id) { return texelFetch(noiseMap,ivec2(floor(id)) & 255,0).r; }
float noise(vec2 uv) { return texture(noiseMap,(uv+.5)/256.).r-.5; }
float smoothMin(float a,float b,float k) {
  return min(a,b)-.25*k*sq(max(1.-abs(a-b)/k,0.));
}
vec2 local(vec2 uv) {
  float c=cos(tilt),s=sin(tilt);
  return mat2(c,-s,s,c)*(uv-origin)/radius;
}
float curve(float x) { return -.071+.079*(1.-exp(-.56*x*x)); }

#ifdef FIELD
// Three coherent streams drift past one another. Ripple the radial coordinate
// before adding fine strands, so small details follow the same flow.
vec3 stream(float path,float depth,float time) {
  vec2 p=vec2(path,depth);
  vec2 a=p*vec2(1.9,9.)-vec2(.62*time,0.);
  float body=noise(a)+.52*noise(a*vec2(2.5,2.7)-vec2(.43*time,0.));
  float wobble=.030*body+.012*noise(a*vec2(3.,1.3)+vec2(.25*time,0.));
  vec2 b=vec2(path-.48*time,depth+wobble);
  float curl=noise(b*vec2(6.,39.))+.47*noise(b*vec2(21.,65.));
  b.y+=.007*curl;
  float thread=noise(b*vec2(3.6,133.))+.66*noise(b*vec2(8.,311.)+vec2(time*.74,0.));
  float sparks=noise(b*vec2(51.,126.))+.44*noise(b*vec2(120.,276.));
  float power=exp2(body*2.02+curl*1.32+thread*1.42+sparks*.74);
  return vec3(wobble+.009*curl,power,thread);
}
// Return the focused emission and the extended scattered light separately.
vec2 field(vec2 p) {
  float x=p.x,y=p.y,r=length(p),ax=abs(x);
  float h=y-curve(x);
  float tail=exp2(-1.05*sq(max(ax-.83,0.)));
  float asym=1.-.46*x/(r+.23);
  float brightness=0., atmosphere=0.;
  if (y>0. || (r<1.57 && h<0.)) {
    bool farSide=y>0.;
    // Continuous level sets connect the arc behind the shadow to the flat wings.
    float q=farSide ? smoothMin(r-.742,2.26*(y+.024),.715)
                    : (length(p*vec2(1.,1.035))-.735)*1.17;
    float tangent=atan(x,abs(y)+.0001)+x*.58;
    float visible=farSide ? smoothstep(.001,.04,y) : 1.-smoothstep(-.134,-.079,h);
    float vignette=farSide ? exp2(-1.15*sq(max(ax-.77,0.))) : 1.;
    if(q<.93 && q>-.25 && visible>.0) {
      vec3 gas=stream(tangent,q,t*(farSide?.83:-.95));
      float z=q+gas.x*smoothstep(0.,.19,q);
      float filament=.62*wing(z-.178,.009)+.28*wing(z-.217,.004)
                     +.43*wing(z-.073,.006)+.14*wing(z-.285,.009);
      float density=.43*bell(z-.101,.047)+.20*bell(z-.181,.115)+.068*bell(z-.27,.24);
      float rim=1.25*wing(q-.008,.006)+.30*bell(z-.025,.018);
      float mass=smoothstep(-.009,.006,q);
      float shine=(filament+density)*(.13+.87*gas.y)+rim;
      float shade=farSide ? 1. : .68;
      brightness+=shine*mass*visible*vignette*shade;
      atmosphere+=(.118*bell(q-.1,.22)+.059*bell(q-.07,.41))*
                  (.87+.13*gas.y)*visible*vignette*shade*smoothstep(-.245,.008,q);
    }
  }
  // The near edge passes across the void and eclipses the lower arc.
  if(abs(h)<.58) {
    float width=1.+.37*ax;
    float v=h/width;
    vec3 gas=stream(-x*1.47, v*2.85, t*1.7);
    float d=v+.22*gas.x;
    float fine=.93*wing(d-.006,.007)+.21*wing(d+.023,.004)+.13*wing(d-.041,.004);
    float broad=.39*bell(d,.024)+.23*bell(d-.024,.047)+.061*bell(d,.101);
    float beam=(fine+broad)*(.35+.65*gas.y);
    float weight=tail*(.89+.23*bell(ax-.8,.41));
    brightness+=beam*weight;
    atmosphere+=(.122*wing(v,.074)+.047*bell(v-.04,.18))*weight*(1.-smoothstep(.38,.57,abs(h)));
  }
  float caustic=bell(x+.81,.29)*bell(y-.022,.159);
  atmosphere+=.19*caustic+.044*bell(r-.84,.31);
  return vec2(brightness*asym,atmosphere*asym);
}
void main(){
  vec2 p=local(gl_FragCoord.xy*fieldStep);
  if(abs(p.y)>1.83 || abs(p.x)>3.95){result=vec4(0.);return;}
  result=vec4(sqrt(max(vec2(0.),field(p))*vec2(.125,1.)),0.,1.);
}
#else
uniform sampler2D atlas;
uniform float amount, hue, tint, bend, density, grainSize, digits, margin;
uniform vec2 safe;
uniform vec4 cursor;
vec2 sampleField(vec2 uv) {
  vec2 e=texture(lightMap,uv/size).rg;
  return e*e*vec2(8.,1.)*strength;
}
vec3 pigment(vec3 c) {
  vec3 axis=vec3(.57735027);
  vec3 rotated=c*cos(hue)+cross(axis,c)*sin(hue)+axis*dot(axis,c)*(1.-cos(hue));
  return mix(vec3(dot(c,vec3(.299,.587,.114))),rotated,tint);
}
// Ease the change between two numbers instead of switching an entire row at once.
float glyph(float index,vec2 f,float lod) {
  return textureLod(atlas,vec2((index+f.x)*.1,1.-f.y),lod).a;
}
float skyMask(vec2 view,float r,float y,out float plume,out float horizon,out float v){
  plume=noise(vec2(view.x*.94+t*.073,view.y*1.27-.125*t));
  horizon=view.y-.62+.68*(1.-exp(-.36*sq(view.x)))+.095*sin(2.47*view.x+t*.28)+.043*plume;
  v=1.-smoothstep(.63,3.26,abs(view.x)*.9+.19*max(view.y,0.));
  float sky=smoothstep(-.46,.68,horizon)*smoothstep(.52,1.15,r);
  sky*=.48+.52*v;
  return sky*(1.-.24*smoothstep(.78,1.,y)*(1.-v));
}
float contentMask(vec2 st){
  float reach=dot(st,safe)+max(0.,-safe.x)+max(0.,-safe.y);
  return 1.-margin*(1.-smoothstep(.04,.655,reach));
}
float numerals(vec2 uv,vec2 view, float r, float sky,float power) {
  vec2 stepXY=pitch*vec2(.745,1.);
  // Sample the same visibility envelope at the pointer and the destination.
  float lift=0.;
  if(cursor.w>0.) {
    float plume,horizon,v;
    vec2 pos=cursor.xy;
    float skyAt=skyMask((pos-origin)/radius,length(local(pos)),pos.y/size.y,plume,horizon,v);
    float mask=(skyAt*amount+1.-exp(-1.61*sampleField(pos).x))*contentMask(pos/size);
    vec2 delta=uv-cursor.xy;
    float d=length(delta)/cursor.z;
    lift=cursor.w*(1.-smoothstep(0.,1.,d))*smoothstep(.005,.19,mask);
    lift*=smoothstep(.005,.24,(sky+power)*contentMask(uv/size));
    view+=delta*(.35*lift/radius);
  }
  float lens=.072*bell(r-1.,.50)+.026*bell(r-1.34,.81);
  vec2 warped=view*(1.-bend*lens);
  warped.y+=bend*.032*sin(view.x*2.8+.44*t+view.y*.7);
  vec2 cell=warped*radius/stepXY+.5;
  vec2 id=floor(cell);
  vec2 f=fract(cell);
  float n=hash(id+37.);
  float clusters=noise(id*vec2(.075,.15)+vec2(.044*t,-.123*t));
  float prob=hash(id+79.)+.36*clusters;
  float coverage=smoothstep(.21,.59,prob+density-.78);
  float phase=t*(.27+.62*n)+hash(id+5.)*13.;
  float current=floor(phase);
  float next=smoothstep(.62,.98,fract(phase));
  float one=floor(hash(id+current*17.)*9.999);
  float two=floor(hash(id+(current+1.)*17.)*9.999);
  float lod=max(0.,log2(56./pitch)-.13);
  float symbol=mix(glyph(one,f,lod),glyph(two,f,lod),next);
  float breathe=.76+.24*cos(phase*6.283);
  float alpha=(sky*(.405+.39*n)+power*(.49+.44*n))*(1.+1.65*lift);
  return min(.96,alpha)*coverage*symbol*breathe*digits;
}
float sparks(vec2 uv) {
  vec2 q=uv/(pixel*26.);
  vec2 i=floor(q);
  vec2 offset=vec2(hash(i+17.),hash(i+5.));
  float d=length(fract(q)-.12-.76*offset)*26.;
  return smoothstep(.74,.998,hash(i))*bell(d,.43+.58*hash(i+23.))*(.37+.19*sin(7.*offset.x+t*.8));
}
void main() {
  vec2 uv=gl_FragCoord.xy;
  vec2 st=uv/size;
  vec2 p=local(uv);
  float r=length(p),ax=abs(p.x),h=p.y-curve(p.x);
  vec2 env=sampleField(uv);
  vec2 view=(uv-origin)/radius;
  float a=atan(p.y,p.x);
  float sweep=.5+.5*sin(a+.18*sin(.36*t)-.29);
  float plume,horizon,v;
  float sky=skyMask(view,r,st.y,plume,horizon,v);
  float height=mix(horizon,st.y*2.-.61,smoothstep(1.22,2.93,view.y));
  float blush=bell(height-.4,.52);
  float noon=bell(view.x-.16+.2*sin(t*.31),1.26)*smoothstep(.15,1.10,height);
  vec3 skyColor=mix(vec3(.23,.285,.655),vec3(.61,.605,.896),.19+.81*v);
  skyColor=mix(skyColor,vec3(1.,.495,.47),blush*.94);
  skyColor=mix(skyColor,vec3(1.,.961,.907),noon*.98);
  vec3 base=light?vec3(245./255.):vec3(.004,.005,.013);
  vec3 coral=vec3(1.,.353,.183);
  vec3 iris=vec3(.32,.31,1.);
  vec3 pearl=vec3(1.,.965,.99);
  float shadow=smoothstep(.55,.825,r);
  float haze=(.54*bell(r-.88,.32)+.54*bell(h,.25)*exp(-.37*ax))*shadow;
  float bloom=(.89*env.y+.35*haze)*sqrt(amount);
  float power=1.-exp(-1.61*env.x);
  // The foreground stream has a cooler lower edge and a warm backlit rim.
  float side=smoothstep(-.105,.084,h);
  float band=smoothstep(.06,.25,abs(h));
  float temperature=mix(.33*side+.42+.21*sin(p.x*3.+t*.23),sweep,band);
  vec3 aura=mix(iris,coral,temperature);
  float colorEdge=.12*sin(r*65.-2.*a+t*.12)*power;
  vec3 body=mix(iris,vec3(1.,.53,.424),clamp(temperature+colorEdge,0.,1.));
  vec3 gas=mix(body,pearl,pow(power,.76)*.93);
  float occ=smoothstep(.054,.11,abs(h));
  float ring=abs(r-.59);
  float hotspot=.5+.5*sin(2.*a+.55*t);
  float line=wing(ring,max(.0017,.67/radius));
  float rim=(.91*line+.14*wing(ring,.012)+.052*wing(ring,.052))*(.43+.58*hotspot)*occ;
  float seam=wing(h+.0028,max(.0027,.73/radius));
  float flare=bell(p.x+.804+.12*cos(.66*t),.25);
  float beam=seam*(.61+.30*flare+.08*cos(7.*p.x+t))*exp(-sq(max(ax-.81,0.)*.87));
  float micro=wing(h-.044,.0022)*.18*bell(p.x+.64,.75);
  float spots=sparks(uv)*(.18+.69*shadow*bell(r-.9,.44));
  float fineOrbit=.14*wing(r-.617,.0019)*occ*hotspot;
  float detail=min(1.,strength)*(beam+micro+rim+fineOrbit);
  float number=numerals(uv,view,r,sky*amount,power);
  float grain=(hash(uv)-.5)*grainSize*smoothstep(.008,.46,bloom+sky*amount+power);
  vec3 col;
  if(light) {
    vec3 skyInk=vec3(1.095)-skyColor*.96;
    vec3 ink=mix(vec3(.70,.50,.18),vec3(.13,.62,.64),temperature);
    vec3 print=skyInk*sky*amount*.54+bloom*ink*.76;
    print=mix(print,mix(ink,vec3(.93,.955,.876),power),power);
    print+=detail*.81+spots*.6;
    print=mix(print,vec3(.69,.72,.54),clamp(number*.79,0.,1.));
    col=base-pigment(print+grain*.051);
  } else {
    // Screen the atmosphere into the scene before applying film grain.
    vec3 skyLight=skyColor*sky*amount*(.935+.102*plume);
    vec3 air=1.-(1.-min(skyLight,vec3(.984)))*exp(-bloom*(aura+.22));
    vec3 emission=mix(air,gas,power*.96);
    emission+=vec3(1.,.75,.51)*flare*wing(h,.026)*.29*strength;
    emission+=detail*(1.-emission)*pearl;
    float accent=wing(h+.031,.004)*bell(p.x+.12,1.69);
    emission+=vec3(.27,.19,.5)*accent*strength;
    emission+=vec3(1.,.51,.29)*wing(r-.749,.006)*smoothstep(.1,.4,p.y)*.17*strength;
    emission*=vec3(1.,.976,1.)+vec3(.018,.01,.045)*sweep;
    emission+=spots*mix(iris,pearl,.85);
    emission=mix(emission,pearl,clamp(number,0.,1.));
    col=base+pigment(emission+grain*.092);
  }
  // Optional clear space for website content, mirrored for a right-aligned title.
  col=mix(col,base,1.-contentMask(st));
  result=vec4(clamp(col,0.,1.),1.);
}
#endif
