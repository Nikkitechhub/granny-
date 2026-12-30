import * as THREE from "three";

export class WorldEngine {
    constructor(container = document.body, options = {}) {
        this.container = container;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x080808);
        this.scene.fog = new THREE.FogExp2(0x080808, 0.035);

        this.camera = new THREE.PerspectiveCamera(
            75,
            container.clientWidth / container.clientHeight,
            0.1,
            100
        );

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(this.renderer.domElement);

        this.clock = new THREE.Clock();
        this.callbacks = new Set();
        this.running = false;
        this.walls = [];

        this.createLighting();

        if (options.createFloor !== false) this.createFloor();
        if (options.createHouse !== false) this.createHouse();

        window.addEventListener("resize", () => this.handleResize());
    }

    createLighting() {
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.35));

        const light = new THREE.DirectionalLight(0xffffff, 0.6);
        light.position.set(5, 10, 5);
        light.castShadow = true;
        this.scene.add(light);
    }

    createFloor() {
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(24, 24),
            new THREE.MeshStandardMaterial({ color: 0x292521 })
        );

        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);
    }

    addWall(x, y, z, width, height, depth) {
        const wall = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            new THREE.MeshStandardMaterial({
                color: 0x39332d,
                roughness: 0.95
            })
        );

        wall.position.set(x, y, z);
        wall.castShadow = true;
        wall.receiveShadow = true;

        this.scene.add(wall);
        this.walls.push(wall);
        return wall;
    }

    createHouse() {
        this.addWall(-12, 2, 0, 0.5, 4, 24);
        this.addWall(12, 2, 0, 0.5, 4, 24);
        this.addWall(0, 2, 12, 24, 4, 0.5);

        // Front wall has an opening for the exit door.
        this.addWall(-6, 2, -12, 12, 4, 0.5);
        this.addWall(6, 2, -12, 12, 4, 0.5);
        this.addWall(0, 3.7, -12, 3, 0.6, 0.5);

        this.addWall(-5, 2, 0, 0.3, 4, 10);
        this.addWall(5, 2, -2, 0.3, 4, 10);
        this.addWall(0, 2, -4, 10, 4, 0.3);
    }

    add(object) {
        this.scene.add(object);
        return object;
    }

    remove(object) {
        this.scene.remove(object);
    }

    onUpdate(callback) {
        this.callbacks.add(callback);
        return () => this.callbacks.delete(callback);
    }

    start() {
        if (this.running) return;
        this.running = true;
        this.clock.start();
        this.animate();
    }

    animate() {
        if (!this.running) return;

        requestAnimationFrame(() => this.animate());

        const delta = Math.min(this.clock.getDelta(), 0.05);

        for (const callback of this.callbacks) {
            callback(delta);
        }

        this.renderer.render(this.scene, this.camera);
    }

    stop() {
        this.running = false;
    }

    handleResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    destroy() {
        this.stop();
        this.renderer.dispose();
        this.container.removeChild(this.renderer.domElement);
    }
}
