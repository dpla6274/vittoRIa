/* The projection is perpendicular to the package. One unit is about .21 mm. */
function christmasScene(host,reduce){
  host.insertAdjacentHTML('beforeend',`<div id="package">
    <div id="opened"><canvas width="1050" height="1050" aria-hidden="true"></canvas></div>
    <button id="parcel" aria-label="크리스마스 선물 풀기" aria-expanded="false"><i></i><i></i><i></i><i></i></button>
  </div>`);
  const wrap=host.querySelector('#package'),btn=wrap.querySelector('button'),stage=wrap.querySelector('#opened'),canvas=stage.querySelector('canvas');
  let open=false,draw=null;
  const toggle=flag=>{
    if(wrap.hidden){wrap.hidden=false;flag=false}
    open=flag;wrap.classList.toggle('unwrapped',open);
    btn.setAttribute('aria-expanded',String(open));
    btn.setAttribute('aria-label',open?'장갑 한 켤레, 까눌레 두 개, 호두나무 고양이. 다시 포장하기':'크리스마스 선물 풀기');
    if(open&&draw)draw(-1);
  };
  btn.onclick=e=>{e.stopPropagation();toggle(!open)};
  wrap.addEventListener('click',e=>e.stopPropagation());
  const hide=()=>{wrap.hidden=true;toggle(false);wrap.hidden=true};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&open)toggle(false)});
  host.addEventListener('click',e=>{if(e.detail&&!wrap.contains(e.target)&&!e.target.closest('.e')&&!wrap.hidden&&!e.target.closest('#c')){const p=at(e);if(which(...p,16)<0)hide()}});
  const api=()=>{if(wrap.hidden){wrap.hidden=false;toggle(false)}else toggle(!open)};
  if(reduce)return api;
  const pic=new Image();pic.onload=()=>{try{draw=renderGifts(canvas,pic);stage.addEventListener('click',e=>{
    const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    draw(x<.51?0:y<.4?1:x<.69?2:3)
  })}catch(err){canvas.hidden=true}};pic.src='img/christmas.webp';
  return api;
}
function renderGifts(canvas,pic){
  const g=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true,depth:true});
  if(!g)throw Error('No WebGL');
  const prog=g.createProgram();
  for(const [kind,src] of [[g.VERTEX_SHADER,`attribute vec3 vert;
    uniform vec2 pivot; uniform float tilt, lift; varying vec2 uv; varying float light;
    void main(){
      vec3 p=vert-vec3(pivot,0.);
      uv=vert.xy/1254.;
      float c=cos(tilt),s=sin(tilt);
      p.xz=mat2(c,-s,s,c)*p.xz;
      p.xy+=pivot; p.z+=lift; p.y-=lift*.25;
      gl_Position=vec4(p.x/627.-1.,1.-p.y/627.,-p.z/560.,1.);
      light=1.+tilt*(.45+(uv.x-.5)*.6);
    }`],[g.FRAGMENT_SHADER,`precision mediump float;
    uniform sampler2D art; varying vec2 uv; varying float light;
    void main(){gl_FragColor=vec4(texture2D(art,uv).rgb*light,1.);}`]]){
    const h=g.createShader(kind);g.shaderSource(h,src);g.compileShader(h);
    if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(prog,h)
  }
  g.linkProgram(prog);g.useProgram(prog);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
  const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
  for(const a of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,g.CLAMP_TO_EDGE);
  for(const a of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,a,g.LINEAR);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,pic);
  const a=g.getAttribLocation(prog,'vert'),u=n=>g.getUniformLocation(prog,n),pivot=u('pivot'),tilt=u('tilt'),up=u('lift');
  const vertices=[],bodies=[];
  function surface(id,x,y,m,n,fn){
    const start=vertices.length/3;
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const a=fn(i/m,j/n),b=fn((i+1)/m,j/n),c=fn(i/m,(j+1)/n),d=fn((i+1)/m,(j+1)/n);
      vertices.push(...a,...b,...c,...c,...b,...d)
    }
    bodies.push({id,x,y,start,count:vertices.length/3-start})
  }
  const {cos,sin,PI,sqrt}=Math;
  function oval(id,x,y,rx,ry,z,h,rot){
    surface(id,x,y,48,14,(u,v)=>{
      const a=u*2*PI,dx=cos(a)*rx*v,dy=sin(a)*ry*v;
      return [x+dx*cos(rot)-dy*sin(rot),y+dy*cos(rot)+dx*sin(rot),z+h*sqrt(1-v*v)]
    });
  }
  // Leather palms, overlapping fingers and cuffs
  oval(0,337,767,169,323,6,43,.13);oval(0,430,602,207,322,20,53,-.11);oval(0,441,901,208,115,9,43,-.2);
  for(const f of [[198,400,65,195,.025],[320,326,65,241,-.07],[422,279,61,238,-.045],[523,331,57,253,.02],[615,430,52,196,.24]])oval(0,...f.slice(0,4),20,39,f[4]);
  oval(1,906,337,89,125,10,109,.07);oval(1,912,180,78,73,25,99,0);oval(1,887,415,88,27,25,33,.28);
  for(const [id,x,y] of [[2,775,657],[3,965,833]]){
    surface(id,x,y,108,24,(u,v)=>{
      const a=u*2*PI,w=cos(a*12),r=110*(1+.054*w)*Math.min(1,v*1.24),z=v>.81?220*(1-v)/.19:209+11*w*v-45*Math.exp(-v*v*18);
      return [x+r*cos(a),y+r*sin(a),z]
    });
  }
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(vertices),g.STATIC_DRAW);g.enableVertexAttribArray(a);g.vertexAttribPointer(a,3,g.FLOAT,false,0,0);
  let run=0;
  return selection=>{
    const t0=performance.now(),seq=++run;
    function step(time){
      if(seq!==run)return;
      const t=(time-t0)/1000;
      g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      for(const o of bodies){
        if(selection>=0&&o.id!==selection)continue;
        const sec=Math.max(0,t-(selection<0?.07*o.id:0));
        const q=Math.sin(13*sec)*Math.exp(-5.2*sec);
        g.uniform2f(pivot,o.x,o.y);g.uniform1f(tilt,q*(o.id>1?.085:.14));g.uniform1f(up,Math.abs(q)*18);
        g.drawArrays(g.TRIANGLES,o.start,o.count)
      }
      if(t<1.3)requestAnimationFrame(step);else g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
    }
    requestAnimationFrame(step)
  }
}
