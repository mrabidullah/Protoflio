(() => {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || !window.THREE) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  const lowPower = Number(navigator.hardwareConcurrency || 8) <= 4 || Boolean(navigator.connection?.saveData);
  if (mobile || lowPower || reducedMotion) { canvas.hidden = true; return; }
  let renderer, scene, camera, frame = 0, observer, resizeObserver, raf = 0, visible = true, disposed = false;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.7));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, canvas.clientWidth / Math.max(canvas.clientHeight, 1), .1, 100);
    camera.position.set(0, 0, 8.5);
    scene.add(new THREE.AmbientLight(0xd2d8cc, 1.25));
    const key = new THREE.DirectionalLight(0xf1d6a5, 3.1); key.position.set(-3, 5, 6); scene.add(key);
    const fill = new THREE.PointLight(0x77968b, 16, 12); fill.position.set(3, -1, 4); scene.add(fill);

    const sculpture = new THREE.Group(); scene.add(sculpture);
    const bronze = new THREE.MeshPhysicalMaterial({ color: 0xb99a6b, metalness: .78, roughness: .24, clearcoat: .7, clearcoatRoughness: .22 });
    const green = new THREE.MeshPhysicalMaterial({ color: 0x617e73, metalness: .63, roughness: .28, clearcoat: .65 });
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.03, .27, 144, 18, 2, 3), bronze);
    knot.rotation.set(.25, .15, -.2); sculpture.add(knot);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.65, .012, 8, 160), new THREE.MeshStandardMaterial({ color: 0xc6a574, metalness: .7, roughness: .35, transparent: true, opacity: .58 }));
    ring.rotation.set(1.05, .25, -.35); sculpture.add(ring);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(.25, 32, 24), green); orb.position.set(1.75, .68, .2); sculpture.add(orb);
    const orb2 = new THREE.Mesh(new THREE.SphereGeometry(.11, 24, 18), bronze); orb2.position.set(-1.75, -.75, -.2); sculpture.add(orb2);
    const particleCount = mobile ? 50 : 105;
    const positions = new Float32Array(particleCount * 3);
    for (let i=0;i<particleCount;i++) { positions[i*3]=(Math.random()-.5)*6.5; positions[i*3+1]=(Math.random()-.5)*5.4; positions[i*3+2]=(Math.random()-.5)*2.5-1; }
    const pointsGeometry = new THREE.BufferGeometry(); pointsGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const points = new THREE.Points(pointsGeometry,new THREE.PointsMaterial({ color:0xc6a574,size:mobile?.018:.023,transparent:true,opacity:.56,sizeAttenuation:true })); scene.add(points);

    const resize = () => { if(disposed)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);render(); };
    const render = () => { if(disposed||!visible||document.hidden)return; if(!reducedMotion){frame+=.005;sculpture.rotation.y=frame*.44;sculpture.rotation.x=.1+Math.sin(frame*.55)*.075;ring.rotation.z=-frame*.18;orb.position.y=.68+Math.sin(frame*.8)*.12;points.rotation.y=frame*.035;}renderer.render(scene,camera);if(!reducedMotion)raf=requestAnimationFrame(render); };
    let mouseX=0,mouseY=0;
    const onPointer = e => { const rect=canvas.getBoundingClientRect();mouseX=(e.clientX-rect.left)/rect.width-.5;mouseY=(e.clientY-rect.top)/rect.height-.5;if(!reducedMotion){camera.position.x=mouseX*.48;camera.position.y=-mouseY*.32;camera.lookAt(0,0,0);} };
    const onLeave=()=>{camera.position.x=0;camera.position.y=0;camera.lookAt(0,0,0);};
    canvas.addEventListener('pointermove',onPointer,{passive:true});canvas.addEventListener('pointerleave',onLeave);
    observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)render();},{threshold:0});observer.observe(canvas);
    resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);
    const onVisibility=()=>{if(!document.hidden&&visible)render();else if(raf)cancelAnimationFrame(raf);};
    const cleanup=()=>{if(disposed)return;disposed=true;if(raf)cancelAnimationFrame(raf);observer?.disconnect();resizeObserver?.disconnect();canvas.removeEventListener('pointermove',onPointer);canvas.removeEventListener('pointerleave',onLeave);document.removeEventListener('visibilitychange',onVisibility);scene.traverse(object=>{object.geometry?.dispose();if(Array.isArray(object.material))object.material.forEach(material=>material.dispose());else object.material?.dispose();});renderer.dispose();};
    document.addEventListener('visibilitychange',onVisibility);window.addEventListener('pagehide',cleanup,{once:true});
    render();
  } catch (error) {
    canvas.hidden = true;
    console.warn('3D hero scene unavailable; using the CSS hero background.', error);
  }
})();
