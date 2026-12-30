export class GameUI {
    constructor() {
        this.healthBar = document.getElementById("healthBar");
        this.staminaBar = document.getElementById("staminaBar");
        this.inventorySlots = document.getElementById("inventorySlots");
        this.objectiveText = document.getElementById("objectiveText");
        this.interactionMessage = document.getElementById("interactionMessage");
    }

    setHealth(value) {
        if (this.healthBar) {
            this.healthBar.style.width = `${Math.max(0, Math.min(100, value))}%`;
        }
    }

    setStamina(value) {
        if (this.staminaBar) {
            this.staminaBar.style.width = `${Math.max(0, Math.min(100, value))}%`;
        }
    }

    setObjective(text) {
        if (this.objectiveText) this.objectiveText.textContent = text;
    }

    showPrompt(text) {
        if (!this.interactionMessage) return;
        this.interactionMessage.textContent = text;
        this.interactionMessage.classList.remove("hidden");
    }

    hidePrompt() {
        this.interactionMessage?.classList.add("hidden");
    }

    renderInventory(items = []) {
        if (!this.inventorySlots) return;

        this.inventorySlots.innerHTML = "";

        for (let i = 0; i < 4; i++) {
            const slot = document.createElement("div");
            slot.className = "inventory-slot";
            slot.textContent = items[i]?.name ?? i + 1;
            this.inventorySlots.appendChild(slot);
        }
    }

    bindInventory(inventory) {
        return inventory.subscribe(items => this.renderInventory(items));
    }

    bindMobileControls(player, interactCallback) {
        const controls = document.getElementById("mobileControls");
        if (!controls) return;

        const isTouch = window.matchMedia("(pointer: coarse)").matches;
        if (!isTouch) return;

        controls.classList.remove("hidden");
        player.mobileControlEnabled = true;

        const keyMap = {
            forward: "KeyW",
            backward: "KeyS",
            left: "KeyA",
            right: "KeyD"
        };

        controls.querySelectorAll("[data-control]").forEach(button => {
            const key = keyMap[button.dataset.control];
            if (!key) return;

            const start = event => {
                event.preventDefault();
                player.keys[key] = true;
            };

            const stop = event => {
                event.preventDefault();
                player.keys[key] = false;
            };

            button.addEventListener("pointerdown", start);
            button.addEventListener("pointerup", stop);
            button.addEventListener("pointerleave", stop);
            button.addEventListener("pointercancel", stop);
        });

        document.getElementById("mobileInteract")
            ?.addEventListener("click", interactCallback);
    }
}
