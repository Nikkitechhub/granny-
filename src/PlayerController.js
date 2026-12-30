import * as THREE from "three";

export class PlayerController {
    constructor(camera, container, collidableObjects = []) {
        this.camera = camera;
        this.container = container;
        this.collidableObjects = collidableObjects;

        this.position = camera.position;
        this.speed = 4;
        this.sprintSpeed = 6;
        this.mouseSensitivity = 0.002;

        this.yaw = 0;
        this.pitch = 0;
        this.keys = {};
        this.isLocked = false;
        this.mobileControlEnabled = false;
        this.interactables = [];

        this.onMouseMove = event => {
            if (!this.isLocked) return;

            this.yaw -= event.movementX * this.mouseSensitivity;
            this.pitch -= event.movementY * this.mouseSensitivity;

            this.pitch = THREE.MathUtils.clamp(
                this.pitch, -1.4, 1.4
            );

            this.updateCameraRotation();
        };

        this.onLockChange = () => {
            this.isLocked =
                document.pointerLockElement === this.container;
        };

        document.addEventListener("mousemove", this.onMouseMove);
        document.addEventListener("pointerlockchange", this.onLockChange);
    }

    updateCameraRotation() {
        this.camera.rotation.order = "YXZ";
        this.camera.rotation.y = this.yaw;
        this.camera.rotation.x = this.pitch;
    }

    lockPointer() {
        this.container.requestPointerLock?.();
    }

    unlockPointer() {
        document.exitPointerLock?.();
    }

    registerInteractable(object) {
        this.interactables.push(object);
    }

    unregisterInteractable(object) {
        this.interactables = this.interactables.filter(item => item !== object);
    }

    getTarget(distance = 3.5) {
        const raycaster = new THREE.Raycaster();
        raycaster.far = distance;
        raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

        const hits = raycaster.intersectObjects(
            [...this.collidableObjects, ...this.interactables],
            true
        );

        if (!hits.length) return null;

        let object = hits[0].object;

        while (object) {
            if (object.userData.interactionData) {
                return {
                    object,
                    data: object.userData.interactionData,
                    distance: hits[0].distance
                };
            }
            object = object.parent;
        }

        return null;
    }

    interact() {
        const target = this.getTarget();
        if (target?.data?.action) target.data.action();
        return target;
    }

    canMoveTo(x, z, radius = 0.4) {
        const box = new THREE.Box3(
            new THREE.Vector3(x - radius, 0, z - radius),
            new THREE.Vector3(x + radius, 2, z + radius)
        );

        for (const object of this.collidableObjects) {
            if (box.intersectsBox(new THREE.Box3().setFromObject(object))) {
                return false;
            }
        }

        return x > -11.4 && x < 11.4 && z > -11.4 && z < 11.4;
    }

    update(delta) {
        if (!this.isLocked && !this.mobileControlEnabled) return;

        const forward = new THREE.Vector3(
            -Math.sin(this.yaw), 0, -Math.cos(this.yaw)
        );

        const right = new THREE.Vector3(
            Math.cos(this.yaw), 0, -Math.sin(this.yaw)
        );

        const movement = new THREE.Vector3();

        if (this.keys.KeyW) movement.add(forward);
        if (this.keys.KeyS) movement.sub(forward);
        if (this.keys.KeyD) movement.add(right);
        if (this.keys.KeyA) movement.sub(right);

        if (movement.lengthSq() === 0) return;

        movement.normalize();

        const speed = this.keys.ShiftLeft
            ? this.sprintSpeed
            : this.speed;

        movement.multiplyScalar(speed * delta);

        const nextX = this.position.x + movement.x;
        const nextZ = this.position.z + movement.z;

        if (this.canMoveTo(nextX, this.position.z)) {
            this.position.x = nextX;
        }

        if (this.canMoveTo(this.position.x, nextZ)) {
            this.position.z = nextZ;
        }
    }

    destroy() {
        document.removeEventListener("mousemove", this.onMouseMove);
        document.removeEventListener("pointerlockchange", this.onLockChange);
    }
}
