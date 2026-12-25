// Orthographic globe. All map and node geometry is stored in Earth coordinates.
// Camera-space +Z points toward the viewer, +Y points north before projection.
const rotation = (() => {
  const TAU = Math.PI * 2, rad = Math.PI/180, radius = 428
  const tilt = 22*rad, ct = Math.cos(tilt), st = Math.sin(tilt)
  const period = 96000
  const clamp = x => Math.max(0, Math.min(1,x))
  const smooth = x => { x=clamp(x); return x*x*(3-2*x) }
  function position(lon,lat) {
    const p = lat*rad, l = lon*rad
    return [Math.sin(l)*Math.cos(p), Math.sin(p), Math.cos(l)*Math.cos(p)]
  }
  function decode(data) {
    const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
    const view=new DataView(bytes.buffer)
    let offset=0
    const read=()=>{const v=view.getUint16(offset,true); offset+=2; return v}
    const layers=[]
    while(offset<bytes.length){
      const paths=[]
      for(let n=read();n;n=read()){
        const array=new Float32Array(3*n)
        for(let i=0;i<n;i++) array.set(position(read()/60-180,90-read()/60),3*i)
        paths.push(array)
      }
      layers.push(paths)
    }
    return layers
  }
  function graticule() {
    const paths=[]
    for(let lon=-180;lon<180;lon+=15){
      const line=[]
      for(let lat=-90;lat<=90;lat+=3)line.push(...position(lon,lat))
      paths.push(new Float32Array(line))
    }
    for(let lat=-75;lat<=75;lat+=15){
      const line=[]
      for(let lon=-180;lon<=180;lon+=3)line.push(...position(lon,lat))
      paths.push(new Float32Array(line))
    }
    return paths
  }
  const lines=[graticule(),...decode(reliefData)]
  const styles=[[1.05,.21],[1.04,.28],[1.36,.41],[1.23,.74],[1.65,.88],[2.12,1]]
  const sites=[[-72,41],[-47,-12],[10,51],[0,9],[26,-26],[73,22],[80,57],
    [-122,38],[139,36],[151,-33],[-158,21],[175,-18],[-149,60],[-72,-34],[105,1]]
    .map(([lon,lat])=>position(lon,lat))
  // A fixed grazing light, below and to the left. Evaluate once at the output
  // resolution, independent of the surface rotation and its geographic features.
  function illumination(size) {
    const out=document.createElement('canvas')
    out.width=out.height=size
    const c=out.getContext('2d')
    const pixels=c.createImageData(size,size), data=pixels.data
    const r=radius*size/1000
    for(let j=0,k=0;j<size;j++){
      const y=(j+.5-size/2)/r
      for(let i=0;i<size;i++,k+=4){
        const x=(i+.5-size/2)/r, d=Math.sqrt(x*x+y*y)
        if(d>1.17||d<.62)continue
        const incidence=(y*.69-x*.724)/d
        const side=smooth((incidence+.09)/1.07)
        const edge=Math.abs(1-d)
        const rim=Math.exp(-edge*85)*smooth((incidence+.15)/.84)
        if(d>1) {
          const halo=side*(.63*Math.exp(-edge*26)+.36*Math.exp(-edge*108))
          data[k]=255; data[k+1]=191+56*rim; data[k+2]=13+82*rim
          data[k+3]=255*halo*(1-smooth((d-1.10)/.068))
        } else {
          const z=Math.sqrt(1-d*d)
          const light=smooth((incidence*d-1.24*z+.08)/.74)
          const warmth=side*Math.exp(-edge*11)
          const gold=clamp(.83*light+.30*warmth+.22*rim)
          const shade=.78*smooth((d-.7)/.3)*(1-gold)
          const alpha=gold+shade
          if(alpha===0)continue
          const a=gold/alpha
          data[k]=255*a;data[k+1]=(181+51*light+20*rim)*a;data[k+2]=(5+15*light+122*rim**3)*a
          data[k+3]=255*alpha
        }
      }
    }
    c.putImageData(pixels,0,0)
    return out
  }
  function project(v,s,c) {
    const z=c*v[2]-s*v[0]
    return [radius*(c*v[0]+s*v[2]),radius*(st*z-ct*v[1]),ct*z+st*v[1]]
  }
  // Stroke each elevation band once. Clip at the horizon in camera space,
  // and smooth the spherical polyline with quadratic segments.
  function relief(ctx,paths,s,c){
    ctx.beginPath()
    for(const a of paths){
      let active=false,px=0,py=0,pz=0
      for(let i=0;i<a.length;i+=3){
        const depth=c*a[i+2]-s*a[i], z=ct*depth+st*a[i+1]
        if(z<0&&!active){pz=z;continue}
        const x=radius*(c*a[i]+s*a[i+2]),y=radius*(st*depth-ct*a[i+1])
        if(z>=0){
          if(!active){
            if(i>0){
              const d=c*a[i-1]-s*a[i-3],t=z/(z-pz)
              const lastX=radius*(c*a[i-3]+s*a[i-1]),lastY=radius*(st*d-ct*a[i-2])
              ctx.moveTo(x+(lastX-x)*t,y+(lastY-y)*t)
              ctx.lineTo(x,y)
            }else ctx.moveTo(x,y)
          }else ctx.quadraticCurveTo(px,py,(px+x)*.5,(py+y)*.5)
          active=true
        }else{
          const t=pz/(pz-z)
          ctx.quadraticCurveTo(px,py,px+(x-px)*t,py+(y-py)*t)
          active=false
        }
        px=x;py=y;pz=z
      }
      if(active)ctx.lineTo(px,py)
    }
    ctx.stroke()
  }
  function drawNodes(ctx,s,c,time){
    sites.forEach((v,i)=>{
      const [x,y,z]=project(v,s,c)
      if(z<=0)return
      const visibility=smooth(z/.2)
      const pulse=(time/3600+i*.381966)%1
      ctx.save()
      ctx.translate(x,y)
      ctx.globalAlpha=visibility
      const size=.64+.36*Math.sqrt(z)
      ctx.scale(size,size)
      const glow=ctx.createRadialGradient(0,0,0,0,0,46)
      for(const [t,col] of [[0,'#fff'],[.18,'#fff653'],[.32,'#ffde00bd'],[.54,'#ffd60048'],[1,'#ffbd0000']])glow.addColorStop(t,col)
      ctx.fillStyle=glow;ctx.fillRect(-46,-46,92,92)
      ctx.strokeStyle='#ffea37';ctx.lineWidth=1.5
      for(const r of [16,23]){
        ctx.globalAlpha=visibility*(r===16?1:.64)
        ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()
      }
      ctx.globalAlpha=visibility*.55*(1-pulse)**2
      ctx.beginPath();ctx.arc(0,0,23+29*pulse,0,TAU);ctx.stroke()
      ctx.globalAlpha=visibility
      ctx.fillStyle='#fffef1';ctx.beginPath();ctx.arc(0,0,7.6,0,TAU);ctx.fill()
      ctx.restore()
    })
  }
  let elapsed=0,dispose=()=>{}
  function mount(canvas){
    dispose()
    if(!canvas)return
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let light,raf=0,previous=0,inView=false,dead=false
    function draw(){
      if(!light)return
      const w=canvas.width,scale=w/1000
      const angle=elapsed*TAU/period-6*rad,s=Math.sin(angle),c=Math.cos(angle)
      ctx.setTransform(scale,0,0,scale,w/2,w/2)
      ctx.clearRect(-500,-500,1000,1000)
      ctx.beginPath();ctx.arc(0,0,radius,0,TAU)
      ctx.fillStyle='#000';ctx.fill()
      ctx.lineJoin=ctx.lineCap='round'
      ctx.strokeStyle='#fff'
      for(let i=0;i<lines.length;i++){
        ctx.lineWidth=styles[i][0];ctx.globalAlpha=styles[i][1]
        relief(ctx,lines[i],s,c)
      }
      ctx.globalAlpha=1
      ctx.drawImage(light,-500,-500,1000,1000)
      const rim=ctx.createLinearGradient(-300,300,300,-300)
      rim.addColorStop(0,'#fffbb0');rim.addColorStop(.42,'#ffe536')
      rim.addColorStop(.59,'#ffffff74');rim.addColorStop(1,'#ffffff48')
      ctx.strokeStyle=rim;ctx.lineWidth=1.65
      ctx.beginPath();ctx.arc(0,0,radius,0,TAU);ctx.stroke()
      drawNodes(ctx,s,c,elapsed)
    }
    function frame(t){
      if(previous)elapsed+=Math.min(80,t-previous)
      previous=t
      draw()
      raf=requestAnimationFrame(frame)
    }
    function sync(){
      cancelAnimationFrame(raf);previous=0
      if(!dead&&inView&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(frame)
    }
    function resize(){
      const w=Math.min(1600,Math.round(canvas.clientWidth*Math.max(1.6,Math.min(devicePixelRatio,2.5))))
      if(!w||(light&&canvas.width===w))return
      canvas.width=canvas.height=w
      light=illumination(w)
      draw()
    }
    const sizeObserver=new ResizeObserver(resize)
    const visibility=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()})
    sizeObserver.observe(canvas);visibility.observe(canvas)
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',sync)
    resize()
    dispose=()=>{
      dead=true;cancelAnimationFrame(raf)
      sizeObserver.disconnect();visibility.disconnect()
      document.removeEventListener('visibilitychange',sync)
      reduced.removeEventListener('change',sync)
      light=null;dispose=()=>{}
    }
  }
  return {mount}
})()
