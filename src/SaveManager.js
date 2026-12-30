export class SaveManager {
    constructor(key = "granny3d_save") {
        this.key = key;
    }

    saveGame(player, inventory, puzzleManager, extra = {}) {
        const data = {
            player: {
                x: player.position.x,
                y: player.position.y,
                z: player.position.z,
                yaw: player.yaw,
                pitch: player.pitch
            },
            inventory: inventory.getItems(),
            puzzles: puzzleManager.save(),
            extra
        };

        try {
            localStorage.setItem(this.key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error("Save failed:", error);
            return false;
        }
    }

    loadGame() {
        try {
            const saved = localStorage.getItem(this.key);
            return saved ? JSON.parse(saved) : null;
        } catch (error) {
            console.error("Load failed:", error);
            return null;
        }
    }

    applySave(data, player, inventory, puzzleManager) {
        if (!data) return false;

        if (data.player) {
            player.position.set(
                data.player.x,
                data.player.y,
                data.player.z
            );

            player.yaw = data.player.yaw ?? 0;
            player.pitch = data.player.pitch ?? 0;
            player.updateCameraRotation();
        }

        inventory.load(data.inventory ?? []);
        puzzleManager.load(data.puzzles ?? []);

        return true;
    }

    deleteSave() {
        localStorage.removeItem(this.key);
    }

    hasSave() {
        return localStorage.getItem(this.key) !== null;
    }
}
