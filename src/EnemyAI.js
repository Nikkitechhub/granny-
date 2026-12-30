import * as THREE from "three";

export class EnemyAI {
    constructor(scene, player, options = {}) {
        this.scene = scene;
        this.player = player;
        this.speed = options.speed ?? 1.5;
        this.detectionRange = options.detectionRange ?? 9;
        this.attackRange = options.attackRange ?? 1.4;
        this.active = false;
        this.onPlayerCaught = () => {};

        this.group = new THREE.Group();

        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.55, 1.5, 12),
            new THREE.MeshStandardMaterial({ color: 0x781717 })
        );
        body.position.y = 1.2;
        this.group.add(body);

        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.4, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0xb8a19a })
        );
        head.position.y = 2.15;
        this.group.add(head);

        const eyesMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });

        for (const x of [-0.15, 0.15]) {
            const eye = new THREE.Mesh(
                new THREE.SphereGeometry(0.055, 8, 8),
                eyesMaterial
            );
            eye.position.set(x, 2.18, 0.34);
            this.group.add(eye);
        }

        this.group.position.set(-8, 0, -8);
        scene.add(this.group);
    }

    onCaught(callback) {
        this.onPlayerCaught = callback;
    }

    setActive(value) {
        this.active = value;
    }

    reset(position = new THREE.Vector3(-8, 0, -8)) {
        this.group.position.copy(position);
        this.active = true;
    }

    update(delta) {
        if (!this.active) return;

        const target = this.player.position ?? this.player.camera?.position;
        if (!target) return;

        const direction = new THREE.Vector3(
            target.x - this.group.position.x,
            0,
            target.z - this.group.position.z
        );

        const distance = direction.length();

        if (distance > this.detectionRange) return;

        if (distance <= this.attackRange) {
            this.active = false;
            this.onPlayerCaught();
            return;
        }

        direction.normalize();
        this.group.position.addScaledVector(direction, this.speed * delta);
        this.group.lookAt(target.x, 0, target.z);
    }

    destroy() {
        this.scene.remove(this.group);
    }
}
