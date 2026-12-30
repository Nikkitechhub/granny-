import * as THREE from "three";

export class LightingSystem {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.enabled = false;

        this.flashlight = new THREE.SpotLight(
            0xffffff,
            3,
            18,
            Math.PI / 7,
            0.35,
            1
        );

        this.flashlight.position.set(0, 0, 0);
        this.flashlight.target.position.set(0, 0, -1);

        camera.add(this.flashlight);
        camera.add(this.flashlight.target);

        this.flashlight.visible = false;
    }

    toggleFlashlight() {
        this.enabled = !this.enabled;
        this.flashlight.visible = this.enabled;
        return this.enabled;
    }

    setFlashlight(value) {
        this.enabled = Boolean(value);
        this.flashlight.visible = this.enabled;
    }

    addRoomLight(position, color = 0xffcc88, intensity = 1) {
        const light = new THREE.PointLight(color, intensity, 10);
        light.position.copy(position);
        this.scene.add(light);
        return light;
    }

    flicker(light, duration = 1000) {
        const original = light.intensity;
        const start = performance.now();

        const interval = setInterval(() => {
            light.intensity = Math.random() * original;

            if (performance.now() - start >= duration) {
                clearInterval(interval);
                light.intensity = original;
            }
        }, 80);
    }

    setRoomLights(lights, enabled) {
        lights.forEach(light => {
            light.visible = enabled;
        });
    }

    destroy() {
        this.camera.remove(this.flashlight);
        this.camera.remove(this.flashlight.target);
    }
}
