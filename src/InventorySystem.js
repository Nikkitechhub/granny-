
export class InventorySystem {
  constructor(maxSlots = 5) {
    this.maxSlots = maxSlots;
    this.items = [];
    this.listeners = new Set();
  }

  addItem(item) {
    if (!item || !item.id) return false;

    if (this.items.some(existing => existing.id === item.id)) {
      return false;
    }

    if (this.items.length >= this.maxSlots) {
      return false;
    }

    this.items.push({
      id: item.id,
      name: item.name || item.id,
      type: item.type || "item",
      description: item.description || "",
      quantity: Math.max(1, item.quantity || 1)
    });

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
    return this.items.find(item => item.id === id) || null;
  }

  getItems() {
    return this.items.map(item => ({ ...item }));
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
    const snapshot = this.getItems();

    this.listeners.forEach(callback => callback(snapshot));
  }

  save() {
    return this.getItems();
  }

  load(items = []) {
    this.items = items
      .filter(item => item && item.id)
      .slice(0, this.maxSlots)
      .map(item => ({
        id: item.id,
        name: item.name || item.id,
        type: item.type || "item",
        description: item.description || "",
        quantity: Math.max(1, item.quantity || 1)
      }));

    this.notify();
  }
}
