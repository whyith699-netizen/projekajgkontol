/**
 * Progress Tracker
 * Tracks user progress on simulations
 */

const ProgressTracker = {
    // Track time spent on simulation
    startTime: null,
    simId: null,

    /**
     * Start tracking a simulation session
     */
    startSession(simId) {
        this.simId = simId;
        this.startTime = Date.now();
    },

    /**
     * End session and save progress
     */
    endSession() {
        if (!this.startTime || !this.simId) return;

        const duration = (Date.now() - this.startTime) / 1000 / 60; // in minutes

        const user = AuthManager.getUser();
        if (!user) return;

        const allProgress = StorageManager.get(StorageManager.KEYS.PROGRESS) || {};
        const userProgress = allProgress[user.id] || {};

        const existing = userProgress[this.simId] || { time: 0, completed: false, score: 0 };

        userProgress[this.simId] = {
            time: existing.time + duration,
            completed: existing.completed,
            score: existing.score,
            lastVisited: new Date().toISOString()
        };

        // Mark as completed if spent more than 2 minutes
        if (userProgress[this.simId].time >= 2) {
            userProgress[this.simId].completed = true;
        }

        allProgress[user.id] = userProgress;
        StorageManager.set(StorageManager.KEYS.PROGRESS, allProgress);

        this.startTime = null;
        this.simId = null;
    },

    /**
     * Get progress for a specific simulation
     */
    getProgress(simId) {
        const user = AuthManager.getUser();
        if (!user) return null;

        const allProgress = StorageManager.get(StorageManager.KEYS.PROGRESS) || {};
        const userProgress = allProgress[user.id] || {};

        return userProgress[simId] || { time: 0, completed: false, score: 0 };
    },

    /**
     * Get all user progress
     */
    getAllProgress() {
        const user = AuthManager.getUser();
        if (!user) return {};

        const allProgress = StorageManager.get(StorageManager.KEYS.PROGRESS) || {};
        return allProgress[user.id] || {};
    },

    /**
     * Update quiz score for a simulation
     */
    updateQuizScore(simId, score) {
        const user = AuthManager.getUser();
        if (!user) return;

        const allProgress = StorageManager.get(StorageManager.KEYS.PROGRESS) || {};
        const userProgress = allProgress[user.id] || {};

        const existing = userProgress[simId] || { time: 0, completed: false, score: 0 };

        // Keep the highest score
        userProgress[simId] = {
            ...existing,
            score: Math.max(existing.score, score),
            completed: true
        };

        allProgress[user.id] = userProgress;
        StorageManager.set(StorageManager.KEYS.PROGRESS, allProgress);
    },

    /**
     * Mark simulation as favorite
     */
    toggleFavorite(simId) {
        const user = AuthManager.getUser();
        if (!user) return;

        const allPrefs = StorageManager.get(StorageManager.KEYS.PREFERENCES) || {};
        const userPrefs = allPrefs[user.id] || {};

        if (!userPrefs.favorites) {
            userPrefs.favorites = [];
        }

        const index = userPrefs.favorites.indexOf(simId);
        if (index > -1) {
            userPrefs.favorites.splice(index, 1);
        } else {
            userPrefs.favorites.push(simId);
        }

        allPrefs[user.id] = userPrefs;
        StorageManager.set(StorageManager.KEYS.PREFERENCES, allPrefs);

        return userPrefs.favorites.includes(simId);
    },

    /**
     * Check if simulation is favorited
     */
    isFavorite(simId) {
        const user = AuthManager.getUser();
        if (!user) return false;

        const allPrefs = StorageManager.get(StorageManager.KEYS.PREFERENCES) || {};
        const userPrefs = allPrefs[user.id] || {};

        return userPrefs.favorites?.includes(simId) || false;
    },

    /**
     * Get favorites
     */
    getFavorites() {
        const user = AuthManager.getUser();
        if (!user) return [];

        const allPrefs = StorageManager.get(StorageManager.KEYS.PREFERENCES) || {};
        const userPrefs = allPrefs[user.id] || {};

        return userPrefs.favorites || [];
    },

    /**
     * Get user statistics
     */
    getStats() {
        const progress = this.getAllProgress();
        const sims = Object.keys(progress);

        return {
            totalSims: sims.length,
            completed: sims.filter(s => progress[s].completed).length,
            totalTime: Object.values(progress).reduce((sum, s) => sum + (s.time || 0), 0),
            avgScore: sims.length > 0
                ? Object.values(progress).reduce((sum, s) => sum + (s.score || 0), 0) / sims.length
                : 0
        };
    }
};

// Auto-track on page load and unload
document.addEventListener('DOMContentLoaded', () => {
    // Get sim ID from URL path
    const path = window.location.pathname;
    const simMatch = path.match(/\/sims\/([^\/]+)\.html/);

    if (simMatch) {
        const simId = simMatch[1];
        ProgressTracker.startSession(simId);
    }
});

window.addEventListener('beforeunload', () => {
    ProgressTracker.endSession();
});

// Export
window.ProgressTracker = ProgressTracker;
