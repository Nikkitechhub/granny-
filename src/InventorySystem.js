export class InventorySystem {
    constructor(maxSlots = 4) {
        this.maxSlots = maxSlots;
        this.items = [];
        this.listeners = new Set();
    }

    addItem(item) {
        if (!item?.id) return false;

        const existing = this.items.find(x => x.id === item.id);

        if (existing) {
            existing.quantity = (existing.quantity || 1) + (item.quantity || 1);
        } else {
            if (this.items.length >= this.maxSlots) return false;

            this.items.push({
                id: item.id,
                name: item.name ?? item.id,
                type: item.type ?? "item",
                description: item.description ?? "",
                quantity: item.quantity ?? 1
            });
        }

        this.notify();
        return true;
    }

    removeItem(id) {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1) return false;

        this.items.splice(index, 1);
        this.notify();
        return true;
    }

    hasItem(id) {
        return this.items.some(item => item.id === id);
    }

    getItem(id) {
        return this.items.find(item => item.id === id) ?? null;
    }

    getItems() {
        return [...this.items];
    }

    clear() {
        this.items = [];
        this.notify();
    }

    subscribe(callback) {
        this.listeners.add(callback);
        callback(this.getItems());

        return () => this.listeners.delete(callback);
    }

    notify() {
        const items = this.getItems();
        this.listeners.forEach(callback => callback(items));
    }

    save() {
        return JSON.stringify(this.items);
    }

    load(data) {
        try {
            const items = typeof data === "string" ? JSON.parse(data) : data;
            this.items = Array.isArray(items) ? items.slice(0, this.maxSlots) : [];
            this.notify();
        } catch {
            this.clear();
        }
    }
}
