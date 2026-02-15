export class LockManager {
    private static instance: LockManager;
    private locks: Map<string, boolean> = new Map();

    private constructor() { }

    public static getInstance(): LockManager {
        if (!LockManager.instance) {
            LockManager.instance = new LockManager();
        }
        return LockManager.instance;
    }

    public acquireLock(docId: string): boolean {
        if (this.locks.get(docId)) {
            return false; // Already locked
        }
        this.locks.set(docId, true);
        return true;
    }

    public releaseLock(docId: string): void {
        this.locks.delete(docId);
    }

    public isLocked(docId: string): boolean {
        return !!this.locks.get(docId);
    }
}
