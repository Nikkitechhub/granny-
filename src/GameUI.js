
export class GameUI {
  constructor() {
    this.health = 100;
    this.stamina = 100;

    this.elements = {
      health: document.getElementById("healthBar"),
      stamina: document.getElementById("staminaBar"),
      prompt: document.getElementById("interactionPrompt"),
      inventory: document.getElementById("inventorySlots"),
      objective: document.getElementById("objectiveText")
    };
  }

  setHealth(value) {
    this.health = Math.max(0, Math.min(100, value));

    if (this.elements.health) {
      this.elements.health.style.width =
        `${this.health}%`;
    }
  }

  setStamina(value) {
    this.stamina = Math.max(0, Math.min(100, value));

    if (this.elements.stamina) {
      this.elements.stamina.style.width =
        `${this.stamina}%`;
    }
  }

  showPrompt(message) {
    if (!this.elements.prompt) return;

    this.elements.prompt.textContent = message;
    this.elements.prompt.style.display = message
      ? "block"
      : "none";
  }

  hidePrompt() {
    this.showPrompt("");
  }

  setObjective(message) {
    if (this.elements.objective) {
      this.elements.objective.textContent = message;
    }
  }

  renderInventory(items = []) {
    const container = this.elements.inventory;

    if (!container) return;

    container.replaceChildren();

    items.forEach((item, index) => {
      const slot = document.createElement("div");

      slot.className = "inventory-slot";
      slot.textContent = item.name;
      slot.dataset.index = String(index);
      slot.title = item.description || item.name;

      container.appendChild(slot);
    });
  }

  bindInventory(inventory) {
    return inventory.subscribe(items => {
      this.renderInventory(items);
    });
  }

  bindMobileControls(player, callbacks = {}) {
    const joystick = document.getElementById("mobileJoystick");
    const stick = document.getElementById("joystickStick");
    const lookArea = document.getElementById("gameContainer");

    if (!joystick || !stick || !lookArea) {
      return () => {};
    }

    const keys = player.keys;
    let joystickPointer = null;
    let lookPointer = null;
    let previousLookX = 0;
    let previousLookY = 0;

    const setMovement = (dx, dy) => {
      const threshold = 12;

      keys["KeyW"] = dy < -threshold;
      keys["KeyS"] = dy > threshold;
      keys["KeyA"] = dx < -threshold;
      keys["KeyD"] = dx > threshold;

      const max = 35;
      stick.style.transform =
        `translate(${Math.max(-max, Math.min(max, dx))}px, ${Math.max(-max, Math.min(max, dy))}px)`;
    };

    const onJoystickDown = event => {
      event.preventDefault();
      joystickPointer = event.pointerId;
      joystick.setPointerCapture(event.pointerId);
      updateJoystick(event);
    };

    const updateJoystick = event => {
      const rect = joystick.getBoundingClientRect();

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      setMovement(
        event.clientX - centerX,
        event.clientY - centerY
      );
    };

    const onJoystickMove = event => {
      if (event.pointerId !== joystickPointer) return;
      updateJoystick(event);
    };

    const onJoystickUp = event => {
      if (event.pointerId !== joystickPointer) return;

      joystickPointer = null;
      setMovement(0, 0);
    };

    const onLookDown = event => {
      if (event.pointerType === "mouse") return;
      if (joystick.contains(event.target)) return;

      lookPointer = event.pointerId;
      previousLookX = event.clientX;
      previousLookY = event.clientY;
    };

    const onLookMove = event => {
      if (event.pointerId !== lookPointer) return;

      const dx = event.clientX - previousLookX;
      const dy = event.clientY - previousLookY;

      previousLookX = event.clientX;
      previousLookY = event.clientY;

      player.yaw -= dx * player.mouseSensitivity;
      player.pitch -= dy * player.mouseSensitivity;

      player.pitch = Math.max(
        -Math.PI / 2 + 0.05,
        Math.min(Math.PI / 2 - 0.05, player.pitch)
      );

      player.updateCamera();
    };

    const onLookUp = event => {
      if (event.pointerId === lookPointer) {
        lookPointer = null;
      }
    };

    joystick.addEventListener("pointerdown", onJoystickDown);
    joystick.addEventListener("pointermove", onJoystickMove);
    joystick.addEventListener("pointerup", onJoystickUp);
    joystick.addEventListener("pointercancel", onJoystickUp);

    lookArea.addEventListener("pointerdown", onLookDown);
    lookArea.addEventListener("pointermove", onLookMove);
    lookArea.addEventListener("pointerup", onLookUp);
    lookArea.addEventListener("pointercancel", onLookUp);

    const interactButton = document.getElementById("mobileInteract");
    const sprintButton = document.getElementById("mobileSprint");
    const flashlightButton = document.getElementById("mobileFlashlight");

    const onInteract = () => callbacks.onInteract?.();

    const onSprintDown = () => {
      keys["ShiftLeft"] = true;
    };

    const onSprintUp = () => {
      keys["ShiftLeft"] = false;
    };

    const onFlashlight = () => callbacks.onFlashlight?.();

    interactButton?.addEventListener("click", onInteract);
    sprintButton?.addEventListener("pointerdown", onSprintDown);
    sprintButton?.addEventListener("pointerup", onSprintUp);
    sprintButton?.addEventListener("pointercancel", onSprintUp);
    sprintButton?.addEventListener("pointerleave", onSprintUp);
    flashlightButton?.addEventListener("click", onFlashlight);

    return () => {
      joystick.removeEventListener("pointerdown", onJoystickDown);
      joystick.removeEventListener("pointermove", onJoystickMove);
      joystick.removeEventListener("pointerup", onJoystickUp);
      joystick.removeEventListener("pointercancel", onJoystickUp);

      lookArea.removeEventListener("pointerdown", onLookDown);
      lookArea.removeEventListener("pointermove", onLookMove);
      lookArea.removeEventListener("pointerup", onLookUp);
      lookArea.removeEventListener("pointercancel", onLookUp);

      interactButton?.removeEventListener("click", onInteract);
      sprintButton?.removeEventListener("pointerdown", onSprintDown);
      sprintButton?.removeEventListener("pointerup", onSprintUp);
      sprintButton?.removeEventListener("pointercancel", onSprintUp);
      sprintButton?.removeEventListener("pointerleave", onSprintUp);
      flashlightButton?.removeEventListener("click", onFlashlight);

      keys["KeyW"] = false;
      keys["KeyA"] = false;
      keys["KeyS"] = false;
      keys["KeyD"] = false;
      keys["ShiftLeft"] = false;
    };
  }
}
