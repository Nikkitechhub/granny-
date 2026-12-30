
export class PuzzleManager {
  constructor(inventory) {
    this.inventory = inventory;
    this.puzzles = new Map();
    this.completed = new Set();
    this.listeners = new Set();
  }

  registerPuzzle(id, config) {
    if (!id || !config) return false;

    this.puzzles.set(id, {
      requiredItems: config.requiredItems || [],
      requiredPuzzles: config.requiredPuzzles || [],
      solved: false,
      onSolve: config.onSolve || null
    });

    return true;
  }

  canSolve(id) {
    const puzzle = this.puzzles.get(id);

    if (!puzzle || puzzle.solved) return false;

    const hasItems = puzzle.requiredItems.every(item =>
      this.inventory.hasItem(item)
    );

    const hasPrerequisites = puzzle.requiredPuzzles.every(
      requiredId => this.completed.has(requiredId)
    );

    return hasItems && hasPrerequisites;
  }

  solve(id) {
    const puzzle = this.puzzles.get(id);

    if (!puzzle || !this.canSolve(id)) return false;

    puzzle.solved = true;
    this.completed.add(id);

    if (typeof puzzle.onSolve === "function") {
      puzzle.onSolve();
    }

    this.notify(id);
    return true;
  }

  isSolved(id) {
    return this.completed.has(id);
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify(id) {
    this.listeners.forEach(callback => callback(id));
  }

  save() {
    return [...this.completed];
  }

  load(completed = []) {
    this.completed = new Set(completed);

    for (const [id, puzzle] of this.puzzles) {
      puzzle.solved = this.completed.has(id);
    }
  }

  reset() {
    this.completed.clear();

    for (const puzzle of this.puzzles.values()) {
      puzzle.solved = false;
    }
  }
}
