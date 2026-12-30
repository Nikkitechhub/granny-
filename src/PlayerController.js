
import * as THREE from "three";

export class PlayerController {
  constructor(camera, container, collidableObjects = []) {
    this.camera = camera;
    this.container = container;
    this.collidableObjects = collidableObjects;

    this.position = new THREE.Vector3(0, 1.7, 9);
    this.velocity = new THREE.Vector3();

    this.yaw = 0;
    this.pitch = 0;

    this.moveSpeed = 4;
    this.sprintSpeed = 6;
    this.mouseSensitivity = 0.002;

    this.keys = {};
    this.isLocked = false;

    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 3.5;

    this.center = new THREE.Vector2(0, 0);
    this.interactables = [];
    this.currentTarget = null;

    this.setupEvents();
    this.updateCamera();
  }

  setupEvents() {
    this.onKeyDown = (event) => {
      this.keys[event.code] = true;
    };

    this.onKeyUp = (event) => {
      this.keys[event.code] = false;
    };

    this.onMouseMove = (event) => {
      if (!this.isLocked) return;

      this.yaw -= event.movementX * this.mouseSensitivity;
      this.pitch -= event.movementY * this.mouseSensitivity;

      this.pitch = THREE.MathUtils.clamp(
        this.pitch,
        -Math.PI / 2 + 0.05,
        Math.PI / 2 - 0.05
      );

      this.updateCamera();
    };

    this.onPointerLockChange = () => {
      this.isLocked =
        document.pointerLockElement === this.container;
    };

    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    document.addEventListener("mousemove", this.onMouseMove);
    document.addEventListener(
      "pointerlockchange",
      this.onPointerLockChange
    );
  }

  updateCamera() {
    this.camera.position.copy(this.position);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  lockPointer() {
    if (!this.container) return;

    try {
      const result = this.container.requestPointerLock?.();
      result?.catch?.(() => {});
    } catch (error) {
      console.warn("Pointer lock unavailable:", error);
    }
  }

  unlockPointer() {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  registerInteractable(object, data) {
    object.userData.interactionData = data;

    if (!this.interactables.includes(object)) {
      this.interactables.push(object);
    }
  }

  unregisterInteractable(object) {
    this.interactables = this.interactables.filter(
      item => item !== object
    );
  }

  getTarget() {
    this.raycaster.setFromCamera(this.center, this.camera);

    const objects = [
      ...this.collidableObjects,
      ...this.interactables
    ];

    const hits = this.raycaster.intersectObjects(objects, true);

    for (const hit of hits) {
      let object = hit.object;

      while (object) {
        const data = object.userData?.interactionData;

        if (data) {
          return {
            object,
            data,
            distance: hit.distance
          };
        }

        object = object.parent;
      }

      // First solid object blocks anything behind it.
      return null;
    }

    return null;
  }

  updatePicking() {
    this.currentTarget = this.getTarget();
    return this.currentTarget;
  }

  interact() {
    const target = this.updatePicking();

    if (!target) return false;

    if (typeof target.data.action === "function") {
      target.data.action();
      return true;
    }

    return false;
  }

  canMoveTo(nextPosition) {
    const playerBox = new THREE.Box3().setFromCenterAndSize(
      nextPosition,
      new THREE.Vector3(0.6, 1.7, 0.6)
    );

    for (const object of this.collidableObjects) {
      const objectBox = new THREE.Box3().setFromObject(object);

      if (playerBox.intersectsBox(objectBox)) {
        return false;
      }
    }

    return true;
  }

  update(delta) {
    if (!this.isLocked) return;

    const forward = new THREE.Vector3(
      -Math.sin(this.yaw),
      0,
      -Math.cos(this.yaw)
    );

    const right = new THREE.Vector3(
      Math.cos(this.yaw),
      0,
      -Math.sin(this.yaw)
    );

    const direction = new THREE.Vector3();

    if (this.keys["KeyW"]) direction.add(forward);
    if (this.keys["KeyS"]) direction.sub(forward);
    if (this.keys["KeyD"]) direction.add(right);
    if (this.keys["KeyA"]) direction.sub(right);

    if (direction.lengthSq() > 0) {
      direction.normalize();

      const speed = this.keys["ShiftLeft"]
        ? this.sprintSpeed
        : this.moveSpeed;

      const movement = direction.multiplyScalar(speed * delta);

      const nextPosition = this.position.clone();
      nextPosition.x += movement.x;

      if (this.canMoveTo(nextPosition)) {
        this.position.x = nextPosition.x;
      }

      nextPosition.copy(this.position);
      nextPosition.z += movement.z;

      if (this.canMoveTo(nextPosition)) {
        this.position.z = nextPosition.z;
      }
    }

    this.updateCamera();
    this.updatePicking();
  }

  destroy() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    document.removeEventListener("mousemove", this.onMouseMove);
    document.removeEventListener(
      "pointerlockchange",
      this.onPointerLockChange
    );

    this.unlockPointer();
  }
}
