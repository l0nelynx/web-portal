// Orthographic globe. All map and node geometry is stored in Earth coordinates.
// Camera-space +Z points toward the viewer, +Y points north before projection.
const rotation = (() => {
  const TAU = Math.PI * 2, rad = Math.PI/180, radius = 428
  const tilt = 22*rad, ct = Math.cos(tilt), st = Math.sin(tilt)
  const period = 112000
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
  // A uniform cubic B-spline expressed as Bézier spans. Wrap the control
  // points of closed contours, so their tangents and curvature match at the seam.
  // Orthographic projection is linear, so these controls can be built just once.
  function spline(a){
    const end=a.length-3
    const loop=a[0]===a[end] && a[1]===a[end+1] && a[2]===a[end+2]
    const b=new Float32Array(3+3*end)
    for(let i=0;i<=end;i+=3){
      const k=i*3
      for(let j=0;j<3;j++){
        const p=a[i+j]
        const prev=i>0?a[i-3+j]:loop?a[end-3+j]:2*p-a[3+j]
        const next=i<end?a[i+3+j]:loop?a[3+j]:2*p-a[end-3+j]
        b[k+j]=(prev+4*p+next)/6
        if(i<end){
          b[k+3+j]=(2*p+next)/3
          b[k+6+j]=(p+2*next)/3
        }
      }
      // Keep joins on the sphere and preserve their shared tangent.
      const fix=1/Math.hypot(b[k],b[k+1],b[k+2])-1
      for(let j=0;j<3;j++){
        const d=fix*b[k+j]
        b[k+j]+=d
        if(i>0)b[k-3+j]+=d
        if(i<end)b[k+3+j]+=d
      }
    }
    return b
  }
  const lines=[graticule(),...decode(reliefData)].map(layer=>layer.map(spline))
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
  function relief(ctx,paths,s,c){
    // Project the cubic control points with the same rotation as the nodes.
    const xx=radius*c,xz=radius*s,yx=-radius*st*s,yy=-radius*ct,yz=radius*st*c
    ctx.beginPath()
    for(const a of paths){
      let pz=ct*(c*a[2]-s*a[0])+st*a[1]
      let px=xx*a[0]+xz*a[2],py=yx*a[0]+yy*a[1]+yz*a[2]
      if(pz>=0)ctx.moveTo(px,py)
      for(let i=9;i<a.length;i+=9){
        const z=ct*(c*a[i+2]-s*a[i])+st*a[i+1]
        const x=xx*a[i]+xz*a[i+2],y=yx*a[i]+yy*a[i+1]+yz*a[i+2]
        if(z>=0&&pz>=0){
          ctx.bezierCurveTo(
            xx*a[i-6]+xz*a[i-4], yx*a[i-6]+yy*a[i-5]+yz*a[i-4],
            xx*a[i-3]+xz*a[i-1], yx*a[i-3]+yy*a[i-2]+yz*a[i-1],
            x,y)
        }else if(z>=0||pz>=0){
          // Intersect the short boundary span with the camera's horizon.
          const t=pz/(pz-z),hx=px+(x-px)*t,hy=py+(y-py)*t
          if(pz<0){ctx.moveTo(hx,hy);ctx.lineTo(x,y)}
          else ctx.lineTo(hx,hy)
        }
        px=x;py=y;pz=z
      }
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
      const halo=38
      const glow=ctx.createRadialGradient(0,0,0,0,0,halo)
      for(const [t,col] of [[0,'#ffe997'],[.20,'#ffdc50bd'],[.38,'#ffd63868'],[.65,'#ffcb2222'],[1,'#ffc01a00']])glow.addColorStop(t,col)
      ctx.fillStyle=glow;ctx.fillRect(-halo,-halo,2*halo,2*halo)
      ctx.strokeStyle='#f4d964';ctx.lineWidth=1.5
      for(const r of [16,23]){
        ctx.globalAlpha=visibility*(r===16 ? .65 : .33)
        ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()
      }
      ctx.globalAlpha=visibility*.26*(1-pulse)**2
      ctx.beginPath();ctx.arc(0,0,23+29*pulse,0,TAU);ctx.stroke()
      ctx.globalAlpha=visibility
      ctx.fillStyle='#fff0a5';ctx.beginPath();ctx.arc(0,0,7.2,0,TAU);ctx.fill()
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
    // Each 2:1 pass samples the centres of four adjacent source pixels.
    // Avoid fractional browser scaling of thin, continuously moving isolines.
    const surface=()=>document.createElement('canvas').getContext('2d')
    const hi=surface(),mid=surface()
    let light,raf=0,previous=0,inView=false,dead=false
    function draw(){
      if(!light)return
      const w=hi.canvas.width,scale=w/1000
      const angle=elapsed*TAU/period-6*rad,s=Math.sin(angle),c=Math.cos(angle)
      hi.setTransform(scale,0,0,scale,w/2,w/2)
      hi.clearRect(-500,-500,1000,1000)
      hi.beginPath();hi.arc(0,0,radius,0,TAU)
      hi.fillStyle='#000';hi.fill()
      hi.lineJoin=hi.lineCap='round'
      hi.strokeStyle='#fff'
      for(let i=0;i<lines.length;i++){
        hi.lineWidth=styles[i][0];hi.globalAlpha=styles[i][1]
        relief(hi,lines[i],s,c)
      }
      hi.globalAlpha=1
      const m=mid.canvas.width
      let paint=hi
      if(m>0){
        mid.setTransform(1,0,0,1,0,0)
        mid.clearRect(0,0,m,m)
        mid.drawImage(hi.canvas,0,0,m,m)
        mid.setTransform(m/1000,0,0,m/1000,m/2,m/2)
        paint=mid
      }
      paint.drawImage(light,-500,-500,1000,1000)
      const rim=paint.createLinearGradient(-300,300,300,-300)
      rim.addColorStop(0,'#fffbb0');rim.addColorStop(.42,'#ffe536')
      rim.addColorStop(.59,'#ffffff74');rim.addColorStop(1,'#ffffff48')
      paint.strokeStyle=rim;paint.lineWidth=1.65
      paint.beginPath();paint.arc(0,0,radius,0,TAU);paint.stroke()
      drawNodes(paint,s,c,elapsed)
      ctx.clearRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(paint.canvas,0,0,canvas.width,canvas.height)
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
      const w=Math.min(1440,Math.round(canvas.getBoundingClientRect().width*devicePixelRatio))
      if(!w||(light&&canvas.width===w))return
      canvas.width=canvas.height=w
      const factor=w<=650?4:2
      hi.canvas.width=hi.canvas.height=w*factor
      // The 2x path needs no intermediate canvas. Release it on large screens.
      mid.canvas.width=mid.canvas.height=factor===4?2*w:0
      light=illumination(2*w)
      draw()
    }
    const sizeObserver=new ResizeObserver(resize)
    const visibility=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()})
    sizeObserver.observe(canvas);visibility.observe(canvas)
    window.addEventListener('resize',resize)
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',sync)
    resize()
    dispose=()=>{
      dead=true;cancelAnimationFrame(raf)
      sizeObserver.disconnect();visibility.disconnect()
      window.removeEventListener('resize',resize)
      document.removeEventListener('visibilitychange',sync)
      reduced.removeEventListener('change',sync)
      light=null;dispose=()=>{}
    }
  }
  return {mount}
})()
