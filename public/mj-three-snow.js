/* Transparent, non-interactive 3D snowfall. No accumulation or background tint. */
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const mobile=matchMedia('(max-width: 700px)');
if(!motion.matches&&!navigator.connection?.saveData){
  try{
    const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
    const renderer=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'});
    renderer.setClearColor(0x000000,0);
    const canvas=renderer.domElement;
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:900;pointer-events:none;display:block;opacity:1;';
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,100);
    camera.position.z=20;
    const max=120,positions=new Float32Array(max*3),sizes=new Float32Array(max),phase=new Float32Array(max),speed=new Float32Array(max);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
    geometry.setAttribute('aSize',new T.BufferAttribute(sizes,1));
    const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pixelRatio:{value:1}},vertexShader:`attribute float aSize; uniform float pixelRatio; varying float vAlpha; void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*pixelRatio*20.0/(-mv.z),1.0,5.8*pixelRatio);vAlpha=clamp(0.85-(-mv.z)*0.018,0.28,0.68);}`,fragmentShader:`varying float vAlpha;void main(){float d=length(gl_PointCoord-vec2(0.5));float a=1.0-smoothstep(0.24,0.5,d);gl_FragColor=vec4(vec3(1.0),a*vAlpha);}`});
    const flakes=new T.Points(geometry,material);flakes.frustumCulled=false;scene.add(flakes);
    let count=0,frame=0,last=0,paint=0,wind=0,targetWind=0,lost=false;
    function bounds(z){const halfY=Math.tan(T.MathUtils.degToRad(camera.fov/2))*(camera.position.z-z);return [halfY*camera.aspect,halfY];}
    function reset(i,initial){const k=i*3,z=-7+Math.random()*14,[x,y]=bounds(z);positions[k]=(Math.random()*2-1)*x;positions[k+1]=initial?(Math.random()*2-1)*y:y+.3;positions[k+2]=z;sizes[i]=1.2+Math.random()*2.7;phase[i]=Math.random()*Math.PI*2;speed[i]=.28+Math.random()*.55;}
    function resize(){const w=innerWidth,h=innerHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile.matches?1:1.5));renderer.setSize(w,h,false);material.uniforms.pixelRatio.value=renderer.getPixelRatio();camera.aspect=w/h;camera.updateProjectionMatrix();count=mobile.matches?42:100;geometry.setDrawRange(0,count);for(let i=0;i<max;i++)reset(i,true);geometry.attributes.position.needsUpdate=true;renderer.render(scene,camera);}
    function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;paint=0;}
    function tick(t){if(document.hidden||motion.matches||lost){stop();return;}frame=requestAnimationFrame(tick);if(t-paint<(mobile.matches?32:24))return;const dt=last?Math.min((t-last)/1000,.06):0;last=t;paint=t;wind+=(targetWind-wind)*.035;for(let i=0;i<count;i++){const k=i*3,[x,y]=bounds(positions[k+2]);positions[k]+=(Math.sin(t*.0008+phase[i])*.24+wind)*dt;positions[k+1]-=speed[i]*dt;if(positions[k+1]<-y-.35)reset(i,false);if(positions[k]>x+.35)positions[k]=-x;if(positions[k]<-x-.35)positions[k]=x;}geometry.attributes.position.needsUpdate=true;renderer.render(scene,camera);}
    function sync(){stop();canvas.style.display=motion.matches||lost?'none':'block';if(!document.hidden&&!motion.matches&&!lost)frame=requestAnimationFrame(tick);}
    document.body.appendChild(canvas);resize();sync();
    window.addEventListener('resize',resize,{passive:true});
    window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')targetWind=(e.clientX/Math.max(innerWidth,1)-.5)*.65;},{passive:true});
    document.addEventListener('visibilitychange',sync);motion.addEventListener?.('change',sync);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;sync();});
    canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize();sync();});
  }catch(e){/* Unsupported WebGL or CDN failure: no visual changes. */}
}
