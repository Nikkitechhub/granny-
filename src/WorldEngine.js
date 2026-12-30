
import * as THREE from "three";

export class WorldEngine {
  constructor(container = document.body) {
    this.container = container;
    this.scene = new THREE.Scene();

    this.scene.background = new THREE.Color(0x080808);
    this.scene.fog = new THREE.FogExp2(0x080808, 0.025);

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );

    this.camera.position.set(0, 1.7, 9);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5)
    );

    this.renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;

    this.container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();
    this.updateCallbacks = new Set();

    this.walls = [];
    this.isRunning = false;
    this.animationFrame = null;

    this.createLighting();
    this.createFloor();
    this.createHouse();

    this.onResize = this.handleResize.bind(this);
    window.addEventListener("resize", this.onResize);
  }

  createLighting() {
    const ambient = new THREE.AmbientLight(
      0x536078,
      0.35
    );

    this.scene.add(ambient);

    const moonLight = new THREE.DirectionalLight(
      0x7186a8,
      0.45
    );

    moonLight.position.set(-8, 12, -5);
    moonLight.castShadow = true;

    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.left = -20;
    moonLight.shadow.camera.right = 20;
    moonLight.shadow.camera.top = 20;
    moonLight.shadow.camera.bottom = -20;

    this.scene.add(moonLight);
  }

  createFloor() {
    const geometry = new THREE.PlaneGeometry(24, 24);

    const material = new THREE.MeshStandardMaterial({
      color: 0x292522,
      roughness: 0.95,
      metalness: 0
    });

    const floor = new THREE.Mesh(geometry, material);

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;

    this.scene.add(floor);
    this.floor = floor;
  }

  createHouse() {
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0x48413b,
      roughness: 0.95
    });

    // Outer walls
    this.addWall(0, 2, -12, 24, 4, 0.5, wallMaterial);
    this.addWall(0, 2, 12, 24, 4, 0.5, wallMaterial);
    this.addWall(-12, 2, 0, 0.5, 4, 24, wallMaterial);
    this.addWall(12, 2, 0, 0.5, 4, 24, wallMaterial);

    // Interior walls
    this.addWall(-5, 2, 0, 0.3, 4, 10, wallMaterial);
    this.addWall(5, 2, -2, 0.3, 4, 10, wallMaterial);
    this.addWall(0, 2, -4, 10, 4, 0.3, wallMaterial);
  }

  addWall(
    x,
    y,
    z,
    width,
    height,
    depth,
    material = null
  ) {
    const geometry = new THREE.BoxGeometry(
      width,
      height,
      depth
    );

    const wallMaterial = material ||
      new THREE.MeshStandardMaterial({
        color: 0x48413b,
        roughness: 0.95
      });

    const wall = new THREE.Mesh(
      geometry,
      wallMaterial
    );

    wall.position.set(x, y, z);
    wall.castShadow = true;
    wall.receiveShadow = true;

    this.scene.add(wall);
    this.walls.push(wall);

    return wall;
  }

  add(object) {
    this.scene.add(object);
    return object;
  }

  remove(object) {
    this.scene.remove(object);
  }

  setPlayerCamera(position, rotation) {
    this.camera.position.copy(position);
    this.camera.rotation.copy(rotation);
  }

  onUpdate(callback) {
    this.updateCallbacks.add(callback);

    return () => {
      this.updateCallbacks.delete(callback);
    };
  }

  start() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.clock.start();

    const animate = () => {
      if (!this.isRunning) return;

      this.animationFrame = requestAnimationFrame(animate);

      const delta = Math.min(
        this.clock.getDelta(),
        0.05
      );

      for (const callback of this.updateCallbacks) {
        callback(delta);
      }

      this.renderer.render(
        this.scene,
        this.camera
      );
    };

    animate();
  }

  stop() {
    this.isRunning = false;

    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  handleResize() {
    const width = this.container.clientWidth ||
      window.innerWidth;

    const height = this.container.clientHeight ||
      window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.5)
    );
  }

  destroy() {
    this.stop();

    window.removeEventListener(
      "resize",
      this.onResize
    );

    this.updateCallbacks.clear();

    this.renderer.dispose();

    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(
        this.renderer.domElement
      );
    }
  }
}
