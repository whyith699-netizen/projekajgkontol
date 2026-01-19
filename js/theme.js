/**
 * SimuLab Theme Manager
 * Handles light/dark mode switching
 */

const ThemeManager = {
    themes: ['light', 'dark'],
    currentTheme: 'light',

    /**
     * Initialize theme manager
     */
    init() {
        // Get saved theme or use system preference
        const savedTheme = StorageManager.get(StorageManager.KEYS.THEME);
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        this.currentTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        this.applyTheme();

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!StorageManager.get(StorageManager.KEYS.THEME)) {
                this.currentTheme = e.matches ? 'dark' : 'light';
                this.applyTheme();
            }
        });

        this.updateToggleButtons();
    },

    /**
     * Set theme
     */
    setTheme(theme) {
        if (!this.themes.includes(theme)) return;

        this.currentTheme = theme;
        StorageManager.set(StorageManager.KEYS.THEME, theme);
        this.applyTheme();
        this.updateToggleButtons();
    },

    /**
     * Toggle between light and dark mode
     */
    toggle() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
        return newTheme;
    },

    /**
     * Apply theme to document
     */
    applyTheme() {
        const html = document.documentElement;

        // Remove all theme classes
        this.themes.forEach(theme => {
            html.classList.remove(theme + '-mode');
        });

        // Add current theme class
        html.classList.add(this.currentTheme + '-mode');

        // Update data attribute for CSS selectors
        html.setAttribute('data-theme', this.currentTheme);

        // Update meta theme-color for mobile browsers
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', this.currentTheme === 'dark' ? '#1E293B' : '#1E3A8A');
        }
    },

    /**
     * Get current theme
     */
    getTheme() {
        return this.currentTheme;
    },

    /**
     * Check if dark mode is active
     */
    isDark() {
        return this.currentTheme === 'dark';
    },

    /**
     * Update toggle button UI
     */
    updateToggleButtons() {
        const toggles = document.querySelectorAll('.theme-toggle');

        toggles.forEach(toggle => {
            const icon = toggle.querySelector('.theme-icon');
            if (icon) {
                if (this.currentTheme === 'dark') {
                    icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`;
                } else {
                    icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
                }
            }
        });
    },

    /**
     * Setup toggle button event listeners
     */
    setupToggle(selector = '.theme-toggle') {
        const toggles = document.querySelectorAll(selector);

        toggles.forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggle();
            });
        });

        this.updateToggleButtons();
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    ThemeManager.setupToggle();
});

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}
