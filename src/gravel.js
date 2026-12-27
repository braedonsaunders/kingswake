export const pathMaterial=/* glsl */`
    vec2 delta=p.xz-firepit.xy;
    vec2 lane=vec2(dot(delta,vec2(firepit.z,-firepit.w)),dot(delta,firepit.wz));
    float scuff=needles.g*.40+needles.r*.48+grain*.24-.45;
    float apron=length(lane*vec2(1.1,.95))+scuff*1.91;
    float tread=1.-smoothstep(2.05,5.75,apron);
    // A worn path wanders beyond the tents, ending in the leaf litter.
    float trail=(1.-smoothstep(.26,1.02,abs(lane.x-.57*sin(lane.y*.65)-.45)+scuff))*
      smoothstep(1.,3.,lane.y)*(1.-smoothstep(4.,11.,lane.y));
    float bare=max(tread,trail)*uncut;
    float exposed=smoothstep(.55,.72,grit.r*.4+needles.r*.3+cover.a*.3+scuff*.25);
    vec3 ochre=mix(vec3(.098,.052,.027),vec3(.33,.204,.091),.54*grit.g+.46*needles.r);
    float ash=1.-smoothstep(.41,1.46,length(lane-vec2(.45,.84))+scuff*.42);
    float shelter=1.-smoothstep(.84,1.26,max(abs(lane.x)*.69,abs(lane.y+1.55)*.9));
    vec3 soil=ochre*(.94+grain*.97+coarse*.44)*(.98-.78*ash-.54*shelter);
    dirt=mix(dirt,soil,max(bare,.69*exposed*(1.-beach)));
    vec4 pebbles=texture2D(shingle,p.xz*.306+needles.rr*.006);
    float gravelAmount=max(.19*exposed,max(.85*bare,beach*.92))*(1.-smoothstep(12.,52.,range));
    vec3 pebble=mix(vec3(.055,.044,.03),vec3(.48,.45,.39),pebbles.g);
    pebble*=vec3(1.03,.98,.93)*(.9+.33*grain)*(.97-.64*ash-.52*shelter);
    dirt=mix(dirt*mix(1.,pebbles.a,gravelAmount),pebble,pebbles.r*gravelAmount);
`

