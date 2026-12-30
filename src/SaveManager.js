
export class SaveManager {
  constructor(saveKey = "granny3d_save") {
    this.saveKey = saveKey;
  }

  save(data) {
    try {
      const saveData = {
        version: 1,
        savedAt: Date.now(),
        ...data
      };

      localStorage.setItem(
        this.saveKey,
        JSON.stringify(saveData)
      );

      return true;
    } catch (error) {
      console.error("Game save failed:", error);
      return false;
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(this.saveKey);

      if (!raw) return null;

      const data = JSON.parse(raw);

      if (!data || data.version !== 1) {
        return null;
      }

      return data;
    } catch (error) {
      console.error("Game load failed:", error);
      return null;
    }
  }

  hasSave() {
    return this.load() !== null;
  }

  deleteSave() {
    try {
      localStorage.removeItem(this.saveKey);
      return true;
    } catch (error) {
      console.error("Could not delete save:", error);
      return false;
    }
  }

  saveGame(player, inventory, puzzleManager, extra = {}) {
    return this.save({
      playerPosition: {
        x: player.position.x,
        y: player.position.y,
        z: player.position.z
      },
      inventory: inventory.save(),
      completedPuzzles: puzzleManager.save(),
      ...extra
    });
  }

  loadGame(player, inventory, puzzleManager) {
    const data = this.load();

    if (!data) return null;

    if (data.playerPosition) {
      player.position.set(
        data.playerPosition.x,
        data.playerPosition.y,
        data.playerPosition.z
      );

      player.updateCamera?.();
    }

    inventory.load(data.inventory || []);

    puzzleManager.load(
      data.completedPuzzles || []
    );

    return data;
  }
}
