import {
  Scene,
  WebGLRenderer,
  HemisphereLight,
  DirectionalLight,
  Box3,
  Vector3,
  PerspectiveCamera,
  Group,
  AnimationMixer,
  SkeletonHelper,
  SphereGeometry,
  MeshBasicMaterial,
  Mesh,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
export async function model(url, name) {
  const { scene: fighter, animations } = await new GLTFLoader().loadAsync(url);
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "Animated model of " + name + ". Drag or use arrow keys to rotate.");
  const scene = new Scene(),
    turn = new Group(),
    camera = new PerspectiveCamera(30, 1, 0.01, 100);
  const bounds = new Box3().setFromObject(fighter, true),
    size = bounds.getSize(new Vector3());
  fighter.position.sub(bounds.getCenter(new Vector3()));
  turn.add(fighter);
  scene.add(turn);
  turn.rotation.set(0.05, -0.24, 0);
  const sun = new DirectionalLight(0xfff2e4, 2.1),
    rim = new DirectionalLight(0xffe17b, 2.65);
  sun.position.set(2, 4, 5);
  rim.position.set(-4, 2, -6);
  scene.add(sun, rim, new HemisphereLight(0xffffff, 0xffeaff, 1.86));
  const mixer = new AnimationMixer(fighter);
  mixer.clipAction(animations[0]).play();
  const helper = new SkeletonHelper(fighter);
  helper.visible = false;
  helper.material.vertexColors = false;
  helper.material.color.setHex(0x02f4ff);
  helper.material.depthTest = false;
  helper.renderOrder = 7;
  scene.add(helper);
  const dotGeo = new SphereGeometry(size.y * 0.014, 8, 6),
    dotMat = new MeshBasicMaterial({
      color: 0xffea00,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
  const dots = helper.bones.map((b) => {
    const m = new Mesh(dotGeo, dotMat);
    m.renderOrder = 9;
    m.visible = false;
    scene.add(m);
    return m;
  });
  let start = null,
    frame,
    visible = true,
    disposed = false,
    playing = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    then = 0;
  function draw() {
    if (disposed) return;
    if (helper.visible) {
      fighter.updateWorldMatrix(true, true);
      helper.bones.forEach((b, i) => b.getWorldPosition(dots[i].position));
    }
    renderer.render(scene, camera);
  }
  function tick(now) {
    if (!playing || !visible || disposed) return;
    mixer.update(Math.min(0.05, (now - then) / 1000));
    then = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    then = performance.now();
    if (visible && playing) frame = requestAnimationFrame(tick);
  }
  const watch = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    schedule();
  });
  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = Math.max(size.y, Math.hypot(size.x, size.z) / camera.aspect) * 2.59;
    camera.updateProjectionMatrix();
    draw();
  });
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    start = [e.clientX, turn.rotation.y];
  };
  canvas.onpointermove = (e) => {
    if (start && canvas.hasPointerCapture(e.pointerId)) {
      turn.rotation.y = start[1] + ((e.clientX - start[0]) * 6) / canvas.clientWidth;
      draw();
    }
  };
  canvas.onlostpointercapture = () => {
    start = null;
  };
  canvas.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    turn.rotation.y += e.key === "ArrowLeft" ? -0.34 : 0.34;
    draw();
  };
  return {
    count: dots.length,
    running: () => playing,
    toggleMotion() {
      playing = !playing;
      schedule();
      return playing;
    },
    toggleRig() {
      helper.visible = !helper.visible;
      for (const m of dots) m.visible = helper.visible;
      draw();
      return helper.visible;
    },
    mount(el) {
      el.replaceChildren(canvas);
      resize.observe(el);
      watch.observe(el);
      schedule();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      mixer.stopAllAction();
      helper.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      fighter.traverse((m) => {
        if (!m.isMesh) return;
        m.geometry.dispose();
        for (const t of Object.values(m.material)) if (t?.isTexture) t.dispose();
        m.material.dispose();
        m.skeleton?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
