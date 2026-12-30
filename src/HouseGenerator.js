
import * as THREE from "three";

export class HouseGenerator {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();

    this.walls = [];
    this.doors = [];
    this.furniture = [];

    this.wallMaterial = new THREE.MeshStandardMaterial({
      color: 0x51483f,
      roughness: 0.95
    });

    this.floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x292522,
      roughness: 1
    });

    this.buildHouse();
    this.scene.add(this.group);
  }

  createBox(width, height, depth, material, position) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      material
    );

    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    this.group.add(mesh);
    return mesh;
  }

  addWall(x, y, z, width, height, depth) {
    const wall = this.createBox(
      width,
      height,
      depth,
      this.wallMaterial,
      [x, y, z]
    );

    this.walls.push(wall);
    return wall;
  }

  buildHouse() {
    const floor = this.createBox(
      24, 0.2, 24,
      this.floorMaterial,
      [0, -0.1, 0]
    );

    this.addWall(0, 2, -12, 24, 4, 0.4);
    this.addWall(0, 2, 12, 24, 4, 0.4);
    this.addWall(-12, 2, 0, 0.4, 4, 24);
    this.addWall(12, 2, 0, 0.4, 4, 24);

    this.addWall(-5, 2, 0, 0.3, 4, 10);
    this.addWall(5, 2, -2, 0.3, 4, 10);
    this.addWall(0, 2, -4, 10, 4, 0.3);

    return floor;
  }

  addDoor(position, options = {}) {
    const door = this.createBox(
      options.width || 1.5,
      options.height || 2.8,
      options.depth || 0.15,
      new THREE.MeshStandardMaterial({
        color: options.color || 0x493020
      }),
      position
    );

    door.userData.isDoor = true;
    door.userData.locked = options.locked ?? true;

    this.doors.push(door);
    return door;
  }

  addFurniture(position, size, color = 0x342b26) {
    const furniture = this.createBox(
      size[0],
      size[1],
      size[2],
      new THREE.MeshStandardMaterial({ color }),
      position
    );

    this.furniture.push(furniture);
    return furniture;
  }

  getColliders() {
    return [
      ...this.walls,
      ...this.furniture
    ];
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
