/**
 * SimuLab Storage Manager
 * LocalStorage wrapper with error handling and data validation
 */

const StorageManager = {
    // Storage keys
    KEYS: {
        USER: 'simulab_user',
        USERS: 'simulab_users',
        PROGRESS: 'simulab_progress',
        PREFERENCES: 'simulab_preferences',
        THEME: 'simulab_theme',
        LANGUAGE: 'simulab_language'
    },

    /**
     * Get item from localStorage with error handling
     */
    get(key) {
        try {
            const item = localStorage.getItem(key);
            if (item === null) return null;
            return JSON.parse(item);
        } catch (error) {
            console.error(`Storage get error for key "${key}":`, error);
            return null;
        }
    },

    /**
     * Set item in localStorage with error handling
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Storage set error for key "${key}":`, error);
            return false;
        }
    },

    /**
     * Remove item from localStorage
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Storage remove error for key "${key}":`, error);
            return false;
        }
    },

    /**
     * Clear all SimuLab data from localStorage
     */
    clear() {
        try {
            Object.values(this.KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Storage clear error:', error);
            return false;
        }
    },

    /**
     * Check if storage is available
     */
    isAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    },

    /**
     * Get storage usage info
     */
    getUsage() {
        let total = 0;
        let simulabSize = 0;

        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                const size = (localStorage[key].length + key.length) * 2;
                total += size;
                if (Object.values(this.KEYS).includes(key)) {
                    simulabSize += size;
                }
            }
        }

        return {
            total: total,
            simulab: simulabSize,
            simulabKB: (simulabSize / 1024).toFixed(2)
        };
    },

    /**
     * Export all SimuLab data
     */
    exportData() {
        const data = {};
        Object.entries(this.KEYS).forEach(([name, key]) => {
            const value = this.get(key);
            if (value !== null) {
                data[name] = value;
            }
        });
        return data;
    },

    /**
     * Import data
     */
    importData(data) {
        try {
            Object.entries(data).forEach(([name, value]) => {
                const key = this.KEYS[name];
                if (key) {
                    this.set(key, value);
                }
            });
            return true;
        } catch (error) {
            console.error('Storage import error:', error);
            return false;
        }
    }
};

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}
