
(() => {
  "use strict";
  const section = document.querySelector("#pn-studio");
  const canvas = document.querySelector("#pn-studio-canvas");
  const stage = document.querySelector(".pn-studio-stage");
  if (!section || !canvas || !stage) return;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = navigator.connection?.saveData;
  if (saveData || !("WebGLRenderingContext" in window)) return;
  let started = false;
  let visible = true;
  async function start() {
    if (started) return;
    started = true;
    try {
      const THREE = await import("https://esm.sh/three@0.181.2");
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
      camera.position.set(7, 5, 10);
      camera.lookAt(0, 0, 0);
      const group = new THREE.Group();
      scene.add(group);
      const orange = new THREE.MeshPhysicalMaterial({ color: 0xff751c, metalness: .56, roughness: .23, clearcoat: .68, clearcoatRoughness: .19 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x292b31, metalness: .77, roughness: .32 });
      const blocks = [
        [-2,2],[-2,1],[-2,0],[-2,-1],[-2,-2],
        [-1,1], [0,0], [1,-1],
        [2,2],[2,1],[2,0],[2,-1],[2,-2]
      ];
      const geo = new THREE.BoxGeometry(.83,.83,.68);
      blocks.forEach(([x,y],i) => {
        const mesh = new THREE.Mesh(geo, i===2 || i===6 || i===10 ? dark : orange);
        mesh.position.set(x*.82,y*.82,Math.sin((i+1)*2.4)*.11);
        mesh.rotation.y = (i%3-1)*.045;
        group.add(mesh);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.08}));
        edges.position.copy(mesh.position);
        edges.rotation.copy(mesh.rotation);
        group.add(edges);
      });
      scene.add(new THREE.AmbientLight(0xe8f0ff,1.45));
      const key = new THREE.DirectionalLight(0xffb37b,4.3); key.position.set(-4,7,9); scene.add(key);
      const rim = new THREE.DirectionalLight(0x6d9dff,3); rim.position.set(5,0,-6); scene.add(rim);
      let targetX = -.14, targetY = -.35, pointerDown = false, lastX = 0, lastY = 0;
      canvas.addEventListener("pointerdown",e=>{pointerDown=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
      canvas.addEventListener("pointermove",e=>{if(!pointerDown)return;targetY += (e.clientX-lastX)*.008;targetX = Math.max(-.8,Math.min(.8,targetX+(e.clientY-lastY)*.006));lastX=e.clientX;lastY=e.clientY;});
      canvas.addEventListener("pointerup",()=>{pointerDown=false;});
      canvas.addEventListener("pointercancel",()=>{pointerDown=false;});
      const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
      const observer=new ResizeObserver(resize);observer.observe(stage);resize();
      stage.classList.add("is-ready");
      let last=0;
      renderer.setAnimationLoop(time=>{
        if(document.hidden || !visible) return;
        if(reduceMotion.matches && last) return;
        const delta=last?Math.min((time-last)/1000,.05):0;last=time;
        if(!pointerDown && !reduceMotion.matches) targetY+=delta*.13;
        group.rotation.y+=(targetY-group.rotation.y)*.07;
        group.rotation.x+=(targetX-group.rotation.x)*.07;
        renderer.render(scene,camera);
      });
      document.addEventListener("visibilitychange",()=>{last=0; if(!document.hidden && visible) renderer.render(scene,camera);});
      reduceMotion.addEventListener("change",()=>{last=0;renderer.render(scene,camera);});
      new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;if(visible)renderer.render(scene,camera);}).observe(section);
    } catch (err) {
      console.warn("PixelNorte 3D: modo gráfico alternativo activo", err);
    }
  }
  if ("IntersectionObserver" in window) {
    const load = new IntersectionObserver(([entry]) => {
      if(entry.isIntersecting){load.disconnect();start();}
    },{rootMargin:"240px"});
    load.observe(section);
  } else start();
})();
