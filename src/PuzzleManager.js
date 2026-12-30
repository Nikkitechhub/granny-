export class PuzzleManager {
    constructor(inventory) {
        this.inventory = inventory;
        this.puzzles = new Map();
        this.solved = new Set();
        this.listeners = new Set();
    }

    registerPuzzle(id, options = {}) {
        this.puzzles.set(id, {
            requiredItems: options.requiredItems ?? [],
            requiredPuzzles: options.requiredPuzzles ?? [],
            onSolve: options.onSolve ?? (() => {})
        });
    }

    canSolve(id) {
        const puzzle = this.puzzles.get(id);
        if (!puzzle || this.solved.has(id)) return false;

        const hasItems = puzzle.requiredItems.every(
            item => this.inventory.hasItem(item)
        );

        const hasPuzzles = puzzle.requiredPuzzles.every(
            puzzleId => this.solved.has(puzzleId)
        );

        return hasItems && hasPuzzles;
    }

    solve(id) {
        if (!this.canSolve(id)) return false;

        const puzzle = this.puzzles.get(id);
        this.solved.add(id);
        puzzle.onSolve();
        this.notify();

        return true;
    }

    isSolved(id) {
        return this.solved.has(id);
    }

    subscribe(callback) {
        this.listeners.add(callback);
        callback([...this.solved]);
        return () => this.listeners.delete(callback);
    }

    notify() {
        const solved = [...this.solved];
        this.listeners.forEach(callback => callback(solved));
    }

    save() {
        return [...this.solved];
    }

    load(data = []) {
        this.solved = new Set(data);
        this.notify();
    }

    reset() {
        this.solved.clear();
        this.notify();
    }
}
