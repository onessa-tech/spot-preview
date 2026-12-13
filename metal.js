// Spot's pocket souvenirs. Orthographic, bevelled enamel miniatures in one draw call.
const souvenirs=(()=>{
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos
  const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i])
  const mul=(a,k)=>a.map(v=>v*k), unit=a=>mul(a,1/(Math.hypot(...a)||1))
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
  const red=[.96,.115,.045], ruby=[.62,.038,.025], ivory=[1,.94,.82], gold=[1,.67,.19,.78]
  const chrome=[.88,.91,.94,.9],ink=[.048,.052,.075],glass=[.085,.15,.22,.33]
  const cache=new Map()
  function model(name){
    if(cache.has(name))return cache.get(name)
    const mesh=[]
    function surface(c,cols,rows,fn){
      let prev=[]
      for(let j=0;j<=rows;j++){
        const row=[]
        for(let i=0;i<=cols;i++){
          const [p,n]=fn(i/cols,j/rows)
          const vertex=[...p,...n,c[0],c[1],c[2],c[3]||0]
          if(i&&j)mesh.push(...prev[i-1],...prev[i],...vertex,...prev[i-1],...vertex,...row[i-1])
          row.push(vertex)
        }
        prev=row
      }
    }
    function box(x,y,z,w,h,d,r,c){
      const ext=[w/2,h/2,d/2]
      r=Math.min(r,...ext)*.995
      for(let k=0;k<3;k++)for(const sign of [-1,1]){
        const steps=r?5:1
        surface(c,steps,steps,(u,v)=>{
          const p=[0,0,0]
          p[k]=ext[k]*sign
          for(const [a,t] of [[(k+1)%3,u],[(k+2)%3,v]]){
            p[a]=(t<.5?-1:1)*(ext[a]-r*Math.min(1,Math.min(t,1-t)*2.5))
          }
          if(!r){const n=[0,0,0];n[k]=sign;return [add([x,y,z],p),n]}
          const core=p.map((q,i)=>Math.sign(q)*Math.min(ext[i]-r,Math.abs(q)))
          const n=unit(sub(p,core))
          return [add([x,y,z],add(core,mul(n,r))),n]
        })
      }
    }
    function ball(x,y,z,w,h,d,c){
      surface(c,24,14,(u,v)=>{
        const a=tau*u,b=Math.PI*(v-.5),p=[cos(a)*cos(b),sin(b),sin(a)*cos(b)]
        return [[x+w*p[0],y+h*p[1],z+d*p[2]],unit([p[0]/w,p[1]/h,p[2]/d])]
      })
    }
    function rod(a,b,r,c,top=r,N=10){
      const axis=sub(b,a),n=unit(axis),l=unit(cross(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0])),m=cross(n,l)
      const radial=t=>add(mul(l,cos(t*tau)),mul(m,sin(t*tau)))
      surface(c,N,1,(u,v)=>{
        const e=radial(u)
        return [add(v?b:a,mul(e,v?top:r)),unit(add(e,mul(n,(r-top)/Math.hypot(...axis))))]
      })
      for(const end of [0,1])surface(c,N,1,(u,v)=>[add(end?b:a,mul(radial(u),v*(end?top:r))),mul(n,end?1:-1)])
    }
    function milan(){
      // Stepped marble nave, gilded pinnacles and recessed lancets.
      const stone=[.96,.83,.69],shadow=[.54,.34,.23,.32],roof=[.88,.30,.13,.32]
      box(0,-.676,0,1.58,.11,.96,.04,shadow)
      box(0,-.613,0,1.52,.083,.9,.025,gold)
      function pinnacle(x,y,z,h,r){
        rod([x,y,z],[x,y+h*.38,z],r,ivory,r*.8,8)
        rod([x,y+h*.34,z],[x,y+h,z],r*1.23,gold,.009,8)
      }
      for(let i=-2;i<=2;i++){
        const x=i*.28,h=.98-.155*Math.abs(i),y=h-.6
        box(x,h/2-.6,0,.303,h,.8,.025,i===0?ivory:stone)
        box(x,y,0,.297,.068,.83,.018,roof)
        for(const z of [-1,1]){
          const door=i===0?.37:.25
          box(x,-.57+door/2,z*.409,i===0?.166:.113,door,.046,.023,shadow)
          ball(x,-.57+door,z*.41,i===0?.083:.057,.092,.026,shadow)
          if(i===0){
            ball(x,.107,z*.425,.112,.112,.034,gold)
            ball(x,.107,z*.455,.072,.072,.017,ruby)
          }else for(const dx of [-.047,.047]){
            box(x+dx,y-.206,z*.409,.048,.19,.023,.012,roof)
            rod([x+dx,y-.12,z*.41],[x+dx,y-.055,z*.41],.027,roof,0)
          }
        }
      }
      for(let i=0;i<3;i++)for(const side of [-1,1]){
        const x=(i+.5)*.28*side,y=.415-.14*i
        for(const z of [-.4,.4]){
          box(x,(y-.59)/2,z,.085,y+.59,.136,.021,ivory)
          box(x,y,z,.114,.065,.157,.017,gold)
          pinnacle(x,y,z,.29,.047)
        }
        for(const z of [-.18,.06,.24])pinnacle(x,y-.07,z,.24,.036)
      }
      for(const side of [-1,1])for(const z of [-.19,.03,.24]){
        box(side*.718,-.232,z,.04,.43,.075,.015,shadow)
      }
      pinnacle(0,.385,0,.52,.082)
      ball(0,.89,0,.036,.048,.036,gold)
    }
    function london(){
      // Routemaster with wrapped windows, chrome hubs and a cream waist stripe.
      box(0,.026,0,1.64,1.105,.722,.115,red)
      box(0,-.465,0,1.65,.115,.73,.053,ruby)
      box(0,.065,0,1.655,.054,.735,.02,ivory)
      for(const s of [-1,1]){
        for(const x of [-.525,.525]){
          rod([x,-.486,s*.29],[x,-.486,s*.409],.184,ink,.184,24)
          rod([x,-.486,s*.411],[x,-.486,s*.431],.102,chrome,.093,20)
          ball(x,-.486,s*.43,.057,.057,.018,red)
        }
        for(const y of [.286,-.115])for(let i=0;i<4;i++){
          const x=(i-1.5)*.376
          box(x,y,s*.357,.318,.261,.048,.024,glass)
          box(x,y+.075,s*.384,.28,.016,.009,0,chrome)
        }
        for(const y of [.28,-.129])for(const z of [-.148,.148]){
          box(.818*s,y,z,.044,.224,.258,.021,glass)
        }
        box(.825*s,.076,0,.045,.099,.565,.018,ink)
        box(.85*s,.078,0,.009,.031,.286,0,gold)
        box(.823*s,-.365,0,.033,.122,.234,.015,ink)
        box(.82*s,-.482,0,.061,.055,.69,.022,chrome)
        for(const z of [-.25,.25])ball(.82*s,-.356,z,.035,.057,.057,ivory)
      }
    }
    function puglia(){
      ball(0,.25,0,.42,.42,.163,gold)
      for(let i=0;i<=8;i++){
        const theta=Math.PI*i/8,point=r=>[cos(theta)*r,.25+sin(theta)*r,0]
        rod(point(.509),point(.633),.036,gold)
        for(const r of [.509,.633])ball(...point(r),.036,.036,.036,gold)
      }
      for(let i=0;i<3;i++){
        const c=[[.04,.78,.72,.28],[.01,.54,.67,.36],[.01,.28,.53,.42]][i]
        const width=.84-i*.046
        const wave=t=>[width*(t*2-1),-.123-i*.23+.065*sin(t*tau*2-.66*i),.065*i]
        surface(c,72,20,(u,v)=>{
          const a=v*tau,b=unit(sub(wave(u+.001),wave(u-.001)))
          const normal=[-b[1]*cos(a),b[0]*cos(a),sin(a)]
          return [add(wave(u),mul(normal,.095)),normal]
        })
        for(const end of [0,1])ball(...wave(end),.096,.096,.096,c)
      }
    }
    function tokyo(){
      const vermilion=[1,.188,.079,.12]
      const levels=[[-.82,.496],[-.49,.309],[-.21,.2],[.035,.151],[.295,.087],[.464,.063]]
      for(let i=1;i<levels.length;i++){
        const [y,a]=levels[i-1],[h,b]=levels[i],c=i===4?ivory:vermilion
        for(const s of [-1,1])for(const t of [-1,1]){
          const p=[s*a,y,t*a],q=[s*b,h,t*b]
          rod(p,q,.05-i*.005,c,.045-i*.005)
          if(i<5){
            const r=[-t*b,h,s*b]
            rod(q,r,.023,c)
            rod(p,r,i<3?.021:.016,c)
            if(i!==1)rod([-t*a,y,s*a],q,.016,c)
          }
          if(i===1)box(p[0],p[1],p[2],.18,.08,.18,.021,red)
        }
      }
      for(const [y,w] of [[-.19,.647],[.46,.295]]){
        box(0,y,0,w,.135,w,.035,ivory)
        box(0,y,0,w+.006,.074,w+.006,.018,glass)
        box(0,y+.078,0,w+.031,.049,w+.031,.013,red)
      }
      for(let i=0;i<5;i++)rod([0,.52+i*.081,0],[0,.601+i*.081,0],.061-i*.009,i%2?ivory:red,.052-i*.009)
    }
    ;({milan,puglia,london,tokyo})[name]()
    const data=new Float32Array(mesh)
    cache.set(name,data)
    return data
  }

  function renderer(canvas){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true})
    if(!gl)return
    const program=gl.createProgram()
    function compile(kind,source){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    compile(gl.VERTEX_SHADER,`
      attribute vec3 position,normal;
      attribute vec4 material;
      uniform vec3 view;
      varying vec3 N,P;
      varying vec4 coat;
      vec3 rotate(vec3 a){
        float c=cos(view.x),s=sin(view.x);
        vec3 b=vec3(c*a.x+s*a.z,a.y,c*a.z-s*a.x);
        float r=cos(view.y),t=sin(view.y);
        return vec3(b.x,r*b.y-t*b.z,t*b.y+r*b.z);
      }
      void main(){
        N=rotate(normal);
        P=rotate(position);
        coat=material;
        gl_Position=vec4(P.xy*view.z,-P.z*.45,1.);
      }
    `)
    compile(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec3 N,P;
      varying vec4 coat;
      void main(){
        vec3 n=normalize(N);
        vec3 r=reflect(normalize(vec3(.26*P.xy,-1.)),n);
        vec3 key=normalize(vec3(-.57,.79,.53));
        float m=coat.a;
        float diffuse=.57+.48*max(0.,dot(n,key))+.18*max(n.z,0.);
        float rim=pow(1.-clamp(n.z,0.,1.),3.);
        float sky=.26+.76*smoothstep(-.28,.6,r.y);
        sky+=.52*smoothstep(.56,.94,-r.y);
        sky-=.24*smoothstep(-.24,-.18,r.y)*(1.-smoothstep(-.11,-.06,r.y));
        float strip=smoothstep(.88,.985,cos(5.*atan(r.x,r.z)+r.y))*.62;
        float glint=pow(max(0.,dot(r,key)),18.)+.83*pow(max(0.,dot(r,normalize(vec3(.8,.24,-.32)))),23.);
        vec3 base=coat.rgb*mix(diffuse,sky+strip,m);
        base*=.98+.11*P.y+.07*P.z;
        base+=vec3(.96,.96,1.)*(glint*.78+rim*.36+.09*strip+.055*sky);
        gl_FragColor=vec4(base,1.);
      }
    `)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    for(const [name,n,offset] of [['position',3,0],['normal',3,12],['material',4,24]]){
      const i=gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,offset)
    }
    const view=gl.getUniformLocation(program,'view')
    let size=0
    return {
      load(city){
        const data=model(city)
        size=data.length/10
        gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
      },
      draw(yaw,pitch,scale){
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
        gl.uniform3f(view,yaw,pitch,scale)
        gl.drawArrays(gl.TRIANGLES,0,size)
      },
      destroy(){gl.getExtension('WEBGL_lose_context')?.loseContext()}
    }
  }
  function mount(canvas){
    const host=canvas.parentElement,hero=host.parentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const poses={milan:[.34,.19,1],puglia:[.17,.085,1],tokyo:[.32,.095,1.01],london:[.64,.225,.99]}
    const engine=renderer(canvas)
    let city,frame,visible=true,start=0,last=0,target=0,turn=0
    function paint(now){
      if(now-last>30||reduced.matches){
        last=now
        const [angle,pitch,scale]=poses[city]
        const t=reduced.matches?0:(now-start)/1000
        const u=Math.min(1,Math.max(0,(t%9-2.8)/3.6))
        const arrival=reduced.matches?0:Math.pow(Math.max(0,1-t/.68),3)
        turn=reduced.matches?0:turn+(target-turn)*.1
        const yaw=angle+turn+.19*sin(t*1.25)+tau*u*u*(3-2*u)-arrival*1.15
        engine.draw(yaw,pitch+.04*sin(t*1.55),scale*(1-.38*arrival))
        host.classList.add('rendered')
      }
      if(!reduced.matches&&visible)frame=requestAnimationFrame(paint)
    }
    function refresh(){
      cancelAnimationFrame(frame)
      if(!visible||!engine||!city)return
      last=-100
      paint(performance.now())
    }
    function show(key){
      if(city===key)return
      city=key
      host.dataset.destination=city
      host.querySelector('svg')?.remove()
      host.insertAdjacentHTML('afterbegin',spotBrand.city(city))
      start=performance.now()
      engine?.load(city)
      refresh()
    }
    const move=e=>{if(e.pointerType==='mouse')target=(e.clientX/innerWidth-.5)*.8}
    const leave=()=>{target=0}
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()})
    observer.observe(host)
    hero.addEventListener('pointermove',move)
    hero.addEventListener('pointerleave',leave)
    reduced.addEventListener('change',refresh)
    return {show,destroy(){
      observer.disconnect()
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change',refresh)
      hero.removeEventListener('pointermove',move)
      hero.removeEventListener('pointerleave',leave)
      engine?.destroy()
    }}
  }
  return {mount}
})()
