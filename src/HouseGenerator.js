import * as THREE from "three";

export class HouseGenerator {
    constructor(scene, options = {}) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.colliders = [];
        this.material = new THREE.MeshStandardMaterial({
            color: 0x39332d,
            roughness: 0.95
        });

        this.scene.add(this.group);

        if (options.build !== false) {
            this.buildHouse();
        }
    }

    addBox(x, y, z, width, height, depth, color = null) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            color
                ? new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
                : this.material
        );

        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        this.group.add(mesh);
        this.colliders.push(mesh);
        return mesh;
    }

    buildHouse() {
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(24, 24),
            new THREE.MeshStandardMaterial({ color: 0x292521 })
        );

        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.group.add(floor);

        this.addBox(-12, 2, 0, 0.5, 4, 24);
        this.addBox(12, 2, 0, 0.5, 4, 24);
        this.addBox(0, 2, 12, 24, 4, 0.5);

        // Exit doorway opening.
       this.addBox(-6.75, 2, -12, 10.5, 4, 0.5);
       this.addBox(6.75, 2, -12, 10.5, 4, 0.5);
       this.addBox(0, 3.7, -12, 3, 0.6, 0.5); 

        this.addBox(-5, 2, 0, 0.3, 4, 10);
        this.addBox(5, 2, -2, 0.3, 4, 10);
        this.addBox(0, 2, -4, 10, 4, 0.3);
    }

    addFurniture(x, y, z, width, height, depth, color = 0x493020) {
        return this.addBox(x, y, z, width, height, depth, color);
    }

    addDoor(x, y, z, width = 2.2, height = 4) {
        return this.addBox(x, y, z, width, height, 0.3, 0x503020);
    }

    getColliders() {
        return [...this.colliders];
    }

    destroy() {
        this.scene.remove(this.group);
    }
}
