
import * as THREE from "three";

export class LightingSystem {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    this.flashlightOn = false;
    this.flickerEnabled = false;
    this.flickerTimer = 0;

    this.flashlight = new THREE.SpotLight(
      0xe5edff,
      0,
      18,
      Math.PI / 7,
      0.4,
      1.5
    );

    this.flashlight.position.set(0, 0, 0);
    this.flashlight.target.position.set(0, 0, -1);

    this.camera.add(this.flashlight);
    this.camera.add(this.flashlight.target);

    this.scene.add(this.camera);

    this.flashlight.castShadow = true;
    this.flashlight.shadow.mapSize.set(512, 512);

    this.roomLights = [];
  }

  toggleFlashlight() {
    this.flashlightOn = !this.flashlightOn;
    this.flashlight.intensity =
      this.flashlightOn ? 4 : 0;

    return this.flashlightOn;
  }

  setFlashlight(value) {
    this.flashlightOn = Boolean(value);
    this.flashlight.intensity =
      this.flashlightOn ? 4 : 0;
  }

  addRoomLight(position, color = 0xffcc88, intensity = 1) {
    const light = new THREE.PointLight(
      color,
      intensity,
      10
    );

    light.position.copy(position);
    light.castShadow = true;

    this.scene.add(light);
    this.roomLights.push(light);

    return light;
  }

  setFlicker(value) {
    this.flickerEnabled = Boolean(value);
  }

  update(delta) {
    if (!this.flickerEnabled) return;

    this.flickerTimer -= delta;

    if (this.flickerTimer <= 0) {
      this.flickerTimer = 0.05 + Math.random() * 0.3;

      for (const light of this.roomLights) {
        light.intensity =
          Math.random() > 0.3 ? 1 : 0.1;
      }
    }
  }

  setRoomLights(value) {
    this.roomLights.forEach(light => {
      light.visible = Boolean(value);
    });
  }

  destroy() {
    this.camera.remove(this.flashlight);
    this.camera.remove(this.flashlight.target);

    this.roomLights.forEach(light => {
      this.scene.remove(light);
    });

    this.roomLights = [];
  }
}
