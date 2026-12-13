// A rounded pin machined from a single piece, with a red enamel face and polished sides.
function renderPin(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:true})
  if (!gl) return
  const program=gl.createProgram()
  function shader(kind,source) {
    const s=gl.createShader(kind)
    gl.shaderSource(s,source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec2 point;
    varying vec2 uv;
    void main(){ uv=point;gl_Position=vec4(point,0.,1.); }`)
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 uv;
    uniform float yaw;
    mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
    float shape(vec3 p){
      vec2 q=vec2(abs(p.x),.202-p.y);
      // Rounded taper tangent to two circles.
      float k=.556;
      vec2 n=vec2(sqrt(1.-k*k),k);
      float u=dot(q,vec2(-n.y,n.x));
      float side=u<0.? length(q)-.605 :
         (u>n.x*.98?length(q-vec2(0.,.98))-.060:dot(n,q)-.605);
      vec2 d=vec2(max(side,.253-length(q)),abs(p.z)-.165)+.065;
      return min(max(d.x,d.y),0.)+length(max(d,0.))-.065;
    }
    vec3 studio(vec3 r){
      float a=atan(r.x,r.z);
      float b=r.y+.12*sin(4.*a);
      vec3 s=mix(vec3(.12,.106,.10),vec3(.99,.98,.95),smoothstep(-.4,.65,b));
      s*=1.-.85*smoothstep(-.26,-.23,b)*(1.-smoothstep(-.09,-.04,b));
      s+=vec3(.88)*smoothstep(.45,.5,b);
      s+=vec3(.74)*smoothstep(.80,.86,cos(a*5.+.39))*(1.-smoothstep(.35,.8,b));
      s+=vec3(.63,.37,.24)*smoothstep(-.95,-.43,-b);
      return s;
    }
    void main(){
      vec3 eye=vec3(uv*.962,1.35),dir=vec3(0.,0.,-1.);
      eye.xy*=rot(.115);
      eye.yz*=rot(-.11);dir.yz*=rot(-.11);
      eye.xz*=rot(yaw);dir.xz*=rot(yaw);
      vec3 p=eye;
      for(int i=0;i<60;i++){
        float f=shape(p);
        if(f<.0004||p.z< -1.5)break;
        p+=dir*f;
      }
      if(shape(p)>.001) discard;
      vec2 e=vec2(.001,0.);
      vec3 n=normalize(vec3(shape(p+e.xyy)-shape(p-e.xyy),shape(p+e.yxy)-shape(p-e.yxy),shape(p+e.yyx)-shape(p-e.yyx)));
      n=normalize(n+vec3(p.x*.19,(p.y-.23)*.23,0.)*abs(n.z));
      vec3 r=reflect(dir,n);
      vec3 light=studio(r);
      float v=clamp(dot(-dir,n),0.,1.);
      vec3 red=mix(vec3(.66,.035,.005),vec3(1.,.35,.105),smoothstep(-.61,.71,p.y-.48*p.x));
      red+=vec3(.23,.015,0.)*(.6+.4*n.y);
      red+=.052*light+vec3(.68)*pow(1.-v,3.)+vec3(.46)*smoothstep(.87,.99,dot(r,normalize(vec3(-.6,.65,.6))));
      vec3 silver=vec3(.035,.035,.052)+light*vec3(.73,.73,.75);
      vec3 paint=mix(silver,red,smoothstep(.096,.11,abs(p.z)));
      gl_FragColor=vec4(paint,1.);
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
  gl.useProgram(program)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const point=gl.getAttribLocation(program,'point')
  gl.enableVertexAttribArray(point)
  gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0)
  const yaw=gl.getUniformLocation(program,'yaw')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let last=-100,frame,turn=0,target=0
  function paint(time){
    if(time-last>38){
      last=time
      turn+=(target-turn)*.09
      const t=reduced.matches?0:time/1000
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(yaw,.35+.42*Math.sin(t*.8)+turn+6.283185*smoothTurn(t))
      gl.drawArrays(gl.TRIANGLES,0,3)
      canvas.style.opacity=1
    }
    if(!reduced.matches)frame=requestAnimationFrame(paint)
  }
  const hero=canvas.closest(".pitch")
  hero.addEventListener('pointermove',ev=>{target=(ev.clientX/innerWidth-.5)*1.1})
  hero.addEventListener('pointerleave',()=>target=0)
  const observer=new IntersectionObserver(([entry])=>{
    cancelAnimationFrame(frame)
    if(entry.isIntersecting)frame=requestAnimationFrame(paint)
  })
  observer.observe(canvas)
  const redrawPin=()=>{cancelAnimationFrame(frame);last=-100;frame=requestAnimationFrame(paint)}
  reduced.addEventListener('change',redrawPin)
  return ()=>{observer.disconnect();cancelAnimationFrame(frame);reduced.removeEventListener('change',redrawPin);gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
function smoothTurn(t){const u=Math.max(0,Math.min(1,((t%14)-10)/2.6));return u*u*(3-2*u)}
