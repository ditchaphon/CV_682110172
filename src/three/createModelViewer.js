import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ไฟล์นี้เป็นส่วนเทคนิคของตัวแสดง 3D: โหลด GLB / กล้อง / แสง / การคลิก
// การแก้สี รูปทรง โต๊ะ และอาคาร ให้แก้ไฟล์ .blend ไม่ต้องแก้ที่นี่

// โหลด assets/models/<name>.js (สร้างตอน build) ครั้งเดียวต่อโมเดล แล้วจำไว้ใช้ซ้ำ
const modelRequests = {};
function loadModel(name) {
  modelRequests[name] ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `assets/models/${name}.js`;
    script.onload = () => {
      const base64 = window.portfolioModels?.[name];
      if (!base64) return reject(new Error(`ไม่พบโมเดล ${name}`));
      delete window.portfolioModels[name];
      resolve(Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)));
    };
    script.onerror = () => {
      delete modelRequests[name];
      reject(new Error(`โหลด ${script.src} ไม่สำเร็จ`));
    };
    document.head.append(script);
  });
  return modelRequests[name];
}

export function createModelViewer(container, config, night, onPick) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute(
    "aria-label",
    "หมุนโมเดลด้วยการลาก ซูมด้วยสองนิ้ว หรือล้อเมาส์เมื่อเปิดเต็มจอ",
  );
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-20, 20, 20, -20, 0.1, 1200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.enableZoom = Boolean(container.closest(".is-expanded"));
  controls.listenToKeyEvents(renderer.domElement);
  scene.add(
    new THREE.HemisphereLight(
      night ? 0xa5bedc : 0xffffff,
      0x8d8875,
      night ? 0.8 : 2.2,
    ),
  );
  const sun = new THREE.DirectionalLight(
    night ? 0x9ebee5 : 0xffeed6,
    night ? 0.8 : 3.3,
  );
  sun.position.set(-35, 65, 35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.001;
  scene.add(sun);

  const labelLayer = document.createElement("div");
  labelLayer.className = "model-labels";
  container.append(labelLayer);
  const labels = config.labels.map((label) => {
    const button = document.createElement("button");
    button.className = "model-label";
    button.type = "button";
    button.textContent = label.text;
    button.addEventListener("click", () => onPick(label.id));
    labelLayer.append(button);
    // Blender ใช้ Z เป็นความสูง แต่ Three.js ใช้ Y
    return {
      button,
      position: new THREE.Vector3(
        label.position[0],
        label.position[2],
        -label.position[1],
      ),
    };
  });

  let model = null;
  let disposed = false;
  let frame = 0;
  let modelHeight = 40;
  let fitWidth = 40;
  let fitHeight = 40;
  let needsRender = true;
  let visible = true;
  controls.addEventListener("change", () => {
    needsRender = true;
  });
  const projected = new THREE.Vector3();
  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height);
    const aspect = width / height;
    const extent = Math.max(fitHeight * 1.2, (fitWidth / aspect) * 1.08);
    camera.left = (-extent * aspect) / 2;
    camera.right = (extent * aspect) / 2;
    camera.top = extent / 2;
    camera.bottom = -extent / 2;
    camera.updateProjectionMatrix();
    controls.enableZoom = Boolean(container.closest(".is-expanded"));
    needsRender = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  // เริ่มโหลดโมเดลเมื่อเมืองใกล้เข้ามาในจอ ไม่ให้หน่วงการเปิดหน้าแรก
  let markSeen;
  const seen = new Promise((resolve) => (markSeen = resolve));
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) markSeen();
      needsRender = true;
    },
    { rootMargin: "400px 0px" },
  );
  visibilityObserver.observe(container);

  function disposeModel(object) {
    object.traverse((child) => {
      child.geometry?.dispose();
      const materials = child.material
        ? Array.isArray(child.material)
          ? child.material
          : [child.material]
        : [];
      materials.forEach((material) => material.dispose());
    });
  }

  const ready = seen
    .then(() => loadModel(config.model))
    .then(
      (binary) =>
        new Promise((resolve, reject) => {
          if (disposed) return resolve();
          new GLTFLoader().parse(
            binary.buffer,
            "",
            (gltf) => {
              if (disposed) {
                disposeModel(gltf.scene);
                return;
              }
              model = gltf.scene;
              model.traverse((object) => {
                if (!object.isMesh) return;
                object.castShadow = true;
                object.receiveShadow = true;
                if (night && object.material.name === "glass") {
                  object.material.emissive.setHex(0xffc968);
                  object.material.emissiveIntensity = 1.4;
                }
              });
              scene.add(model);
              const bounds = new THREE.Box3().setFromObject(model);
              const size = bounds.getSize(new THREE.Vector3());
              const center = bounds.getCenter(new THREE.Vector3());
              modelHeight = Math.max(size.x, size.z) * 1.16;
              controls.target.copy(center);
              camera.position
                .copy(center)
                .add(
                  new THREE.Vector3(1, 1.05, 1.35).multiplyScalar(modelHeight),
                );
              sun.target.position.copy(center);
              scene.add(sun.target);
              const shadowSize = modelHeight * 0.65;
              Object.assign(sun.shadow.camera, {
                left: -shadowSize,
                right: shadowSize,
                top: shadowSize,
                bottom: -shadowSize,
                near: 0.1,
                far: modelHeight * 5,
              });
              sun.shadow.camera.updateProjectionMatrix();
              controls.update();
              // วัดขอบเขตตามมุมกล้องจริง เพื่อไม่ให้ห้องถูกตัดขอบบนมือถือ
              camera.updateMatrixWorld();
              const corners = [];
              for (const x of [bounds.min.x, bounds.max.x])
                for (const y of [bounds.min.y, bounds.max.y])
                  for (const z of [bounds.min.z, bounds.max.z])
                    corners.push(
                      new THREE.Vector3(x, y, z).applyMatrix4(
                        camera.matrixWorldInverse,
                      ),
                    );
              const screenBounds = new THREE.Box3()
                .setFromPoints(corners)
                .getSize(new THREE.Vector3());
              fitWidth = screenBounds.x;
              fitHeight = screenBounds.y;
              controls.saveState();
              resize();
              resolve();
            },
            reject,
          );
        }),
    );

  const raycaster = new THREE.Raycaster();
  let down = { x: 0, y: 0 };
  renderer.domElement.addEventListener("pointerdown", (event) => {
    down = { x: event.clientX, y: event.clientY };
  });
  renderer.domElement.addEventListener("pointerup", (event) => {
    if (
      !model ||
      Math.hypot(event.clientX - down.x, event.clientY - down.y) > 5
    )
      return;
    const rect = renderer.domElement.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      (-(event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(model, true)[0];
    if (!hit) return;
    const roomProject = hit.object.name.match(/^Project_(\d)/);
    if (roomProject) return onPick(roomProject[1]);
    const landmark = config.labels.find((label) =>
      hit.object.name.toLowerCase().startsWith(label.id + "__"),
    );
    if (landmark) onPick(landmark.id);
  });

  function render() {
    frame = requestAnimationFrame(render);
    if (document.hidden || disposed || !visible) return;
    controls.update();
    // โมเดลอยู่นิ่งไม่ต้องวาดซ้ำทุกเฟรม ช่วยลดการทำงานของ GPU
    if (!needsRender) return;
    needsRender = false;
    renderer.render(scene, camera);
    labels.forEach(({ button, position }) => {
      projected.copy(position).project(camera);
      const x = ((projected.x + 1) * container.clientWidth) / 2;
      const y = ((1 - projected.y) * container.clientHeight) / 2;
      button.hidden =
        !model ||
        projected.z > 1 ||
        x < 25 ||
        x > container.clientWidth - 25 ||
        y < 85 ||
        y > container.clientHeight - 75;
      button.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    });
  }
  resize();
  render();

  return {
    ready,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibilityObserver.disconnect();
      controls.dispose();
      if (model) disposeModel(model);
      renderer.dispose();
      renderer.domElement.remove();
      labelLayer.remove();
    },
  };
}
