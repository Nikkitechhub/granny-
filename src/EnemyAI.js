
import * as THREE from "three";

export class EnemyAI {
  constructor(scene, player, options = {}) {
    this.scene = scene;
    this.player = player;

    this.speed = options.speed ?? 1.8;
    this.chaseSpeed = options.chaseSpeed ?? 2.8;
    this.detectionRange = options.detectionRange ?? 9;
    this.attackRange = options.attackRange ?? 1.5;

    this.active = false;
    this.state = "patrol";
    this.damageCooldown = 0;

    this.group = new THREE.Group();
    this.createEnemy();

    this.scene.add(this.group);

    this.patrolPoints = [
      new THREE.Vector3(-8, 0, -8),
      new THREE.Vector3(8, 0, -8),
      new THREE.Vector3(8, 0, 8),
      new THREE.Vector3(-8, 0, 8)
    ];

    this.patrolIndex = 0;
  }

  createEnemy() {
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.4, 1, 4, 8),
      new THREE.MeshStandardMaterial({
        color: 0x292020,
        roughness: 1
      })
    );

    body.position.y = 1.15;
    body.castShadow = true;
    this.group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0x8a7770
      })
    );

    head.position.y = 2;
    head.castShadow = true;
    this.group.add(head);

    const eyeMaterial = new THREE.MeshBasicMaterial({
      color: 0xff2222
    });

    for (const x of [-0.12, 0.12]) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 8, 8),
        eyeMaterial
      );

      eye.position.set(x, 2.03, 0.27);
      this.group.add(eye);
    }
  }

  setActive(value) {
    this.active = value;
  }

  update(delta) {
    if (!this.active || !this.player) return;

    const playerPosition = this.player.position;
    const enemyPosition = this.group.position;

    const distance = enemyPosition.distanceTo(
      new THREE.Vector3(
        playerPosition.x,
        0,
        playerPosition.z
      )
    );

    if (distance < this.detectionRange) {
      this.state = "chase";
      this.moveTowards(playerPosition, this.chaseSpeed, delta);
    } else {
      this.state = "patrol";
      this.patrol(delta);
    }

    this.damageCooldown = Math.max(
      0,
      this.damageCooldown - delta
    );

    if (
      distance < this.attackRange &&
      this.damageCooldown <= 0
    ) {
      this.damageCooldown = 1.5;
      this.onPlayerCaught?.();
    }
  }

  moveTowards(target, speed, delta) {
    const direction = new THREE.Vector3(
      target.x - this.group.position.x,
      0,
      target.z - this.group.position.z
    );

    if (direction.lengthSq() < 0.001) return;

    direction.normalize();

    this.group.position.addScaledVector(
      direction,
      speed * delta
    );

    this.group.rotation.y = Math.atan2(
      direction.x,
      direction.z
    );
  }

  patrol(delta) {
    const target = this.patrolPoints[this.patrolIndex];

    this.moveTowards(target, this.speed, delta);

    const distance = this.group.position.distanceTo(target);

    if (distance < 0.5) {
      this.patrolIndex =
        (this.patrolIndex + 1) % this.patrolPoints.length;
    }
  }

  onCaught(callback) {
    this.onPlayerCaught = callback;
  }

  reset(position = new THREE.Vector3(-8, 0, -8)) {
    this.group.position.copy(position);
    this.patrolIndex = 0;
    this.state = "patrol";
    this.damageCooldown = 0;
  }

  destroy() {
    this.scene.remove(this.group);

    this.group.traverse(object => {
      object.geometry?.dispose();

      if (Array.isArray(object.material)) {
        object.material.forEach(material => material.dispose());
      } else {
        object.material?.dispose();
      }
    });
  }
}
