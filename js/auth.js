/**
 * SimuLab Authentication Manager
 * Simple localStorage-based authentication system
 */

const AuthManager = {
    currentUser: null,

    /**
     * Initialize auth manager
     */
    init() {
        const user = StorageManager.get(StorageManager.KEYS.USER);
        if (user) {
            this.currentUser = user;
        }
        this.updateUI();
    },

    /**
     * Register a new user
     */
    register(name, email, password) {
        // Validate inputs
        if (!name || name.trim().length < 2) {
            return { success: false, error: 'Name must be at least 2 characters' };
        }
        if (!email || !this.isValidEmail(email)) {
            return { success: false, error: 'Please enter a valid email address' };
        }
        if (!password || password.length < 4) {
            return { success: false, error: 'Password must be at least 4 characters' };
        }

        // Get existing users
        const users = StorageManager.get(StorageManager.KEYS.USERS) || [];

        // Check if email already exists
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
            return { success: false, error: 'An account with this email already exists' };
        }

        // Create new user
        const newUser = {
            id: this.generateId(),
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: this.hashPassword(password), // Simple hash for demo
            createdAt: new Date().toISOString()
        };

        // Save user
        users.push(newUser);
        StorageManager.set(StorageManager.KEYS.USERS, users);

        // Auto-login after registration
        return this.login(email, password);
    },

    /**
     * Login with email and password
     */
    login(email, password) {
        if (!email || !password) {
            return { success: false, error: 'Please enter email and password' };
        }

        const users = StorageManager.get(StorageManager.KEYS.USERS) || [];
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!user) {
            return { success: false, error: 'No account found with this email' };
        }

        if (user.password !== this.hashPassword(password)) {
            return { success: false, error: 'Incorrect password' };
        }

        // Set current user (without password)
        this.currentUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: user.createdAt
        };

        // Save current user session
        StorageManager.set(StorageManager.KEYS.USER, this.currentUser);

        // Initialize user data if needed
        this.initializeUserData(user.id);

        this.updateUI();
        return { success: true, user: this.currentUser };
    },

    /**
     * Logout current user
     */
    logout() {
        this.currentUser = null;
        StorageManager.remove(StorageManager.KEYS.USER);
        this.updateUI();

        // Redirect to home if not on login page
        if (!window.location.pathname.endsWith('login.html')) {
            window.location.href = 'index.html';
        }
    },

    /**
     * Login with Firebase (Google Sign-In)
     * @param {Object} userData - Firebase user object
     */
    loginWithFirebase(userData) {
        if (!userData || !userData.email) {
            return { success: false, error: 'Firebase authentication failed' };
        }

        // Get existing users
        const users = StorageManager.get(StorageManager.KEYS.USERS) || [];

        // Check if user already exists with this Firebase UID
        let user = users.find(u => u.firebaseUid === userData.uid);

        // If not found by Firebase UID, check if email exists and link it
        if (!user) {
            const existingUserByEmail = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
            if (existingUserByEmail) {
                // Link Firebase account to existing user
                existingUserByEmail.firebaseUid = userData.uid;
                existingUserByEmail.provider = 'firebase';
                if (userData.photoURL) existingUserByEmail.picture = userData.photoURL;
                if (userData.displayName) existingUserByEmail.name = userData.displayName;
                user = existingUserByEmail;
                StorageManager.set(StorageManager.KEYS.USERS, users);
            } else {
                // Create new user with Firebase credentials
                user = {
                    id: this.generateId(),
                    firebaseUid: userData.uid,
                    name: userData.displayName || userData.email.split('@')[0],
                    email: userData.email.toLowerCase().trim(),
                    picture: userData.photoURL || null,
                    emailVerified: userData.emailVerified || false,
                    provider: 'firebase',
                    createdAt: new Date().toISOString()
                };
                users.push(user);
                StorageManager.set(StorageManager.KEYS.USERS, users);
            }
        } else {
            // Update existing user data from Firebase
            if (userData.displayName) user.name = userData.displayName;
            if (userData.photoURL) user.picture = userData.photoURL;
            user.emailVerified = userData.emailVerified || false;
            StorageManager.set(StorageManager.KEYS.USERS, users);
        }

        // Set current user (without sensitive data)
        this.currentUser = {
            id: user.id,
            firebaseUid: user.firebaseUid,
            name: user.name,
            email: user.email,
            picture: user.picture,
            emailVerified: user.emailVerified,
            provider: user.provider || 'firebase',
            createdAt: user.createdAt
        };

        // Save current user session
        StorageManager.set(StorageManager.KEYS.USER, this.currentUser);

        // Initialize user data if needed
        this.initializeUserData(user.id);

        this.updateUI();
        return { success: true, user: this.currentUser };
    },

    /**
     * Login with Google (Direct OAuth - for compatibility)
     * @param {string} googleId - Google user ID
     * @param {string} email - User's email
     * @param {string} name - User's name
     * @param {string} picture - Profile picture URL
     */
    loginWithGoogle(googleId, email, name, picture) {
        if (!googleId || !email) {
            return { success: false, error: 'Google authentication failed' };
        }

        // Get existing users
        const users = StorageManager.get(StorageManager.KEYS.USERS) || [];

        // Check if user already exists with this Google ID
        let user = users.find(u => u.googleId === googleId);

        // If not found by Google ID, check if email exists and link it
        if (!user) {
            const existingUserByEmail = users.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (existingUserByEmail) {
                // Link Google account to existing user
                existingUserByEmail.googleId = googleId;
                if (picture) existingUserByEmail.picture = picture;
                user = existingUserByEmail;
                StorageManager.set(StorageManager.KEYS.USERS, users);
            } else {
                // Create new user with Google credentials
                user = {
                    id: this.generateId(),
                    googleId: googleId,
                    name: name || email.split('@')[0],
                    email: email.toLowerCase().trim(),
                    picture: picture || null,
                    provider: 'google',
                    createdAt: new Date().toISOString()
                };
                users.push(user);
                StorageManager.set(StorageManager.KEYS.USERS, users);
            }
        }

        // Set current user (without sensitive data)
        this.currentUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            picture: user.picture,
            provider: user.provider || 'google',
            createdAt: user.createdAt
        };

        // Save current user session
        StorageManager.set(StorageManager.KEYS.USER, this.currentUser);

        // Initialize user data if needed
        this.initializeUserData(user.id);

        this.updateUI();
        return { success: true, user: this.currentUser };
    },

    /**
     * Get current user
     */
    getUser() {
        return this.currentUser;
    },

    /**
     * Check if user is logged in
     */
    isLoggedIn() {
        return this.currentUser !== null;
    },

    /**
     * Update user profile
     */
    updateProfile(updates) {
        if (!this.currentUser) {
            return { success: false, error: 'Not logged in' };
        }

        const users = StorageManager.get(StorageManager.KEYS.USERS) || [];
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (userIndex === -1) {
            return { success: false, error: 'User not found' };
        }

        // Update allowed fields
        const allowedUpdates = ['name'];
        allowedUpdates.forEach(field => {
            if (updates[field]) {
                users[userIndex][field] = updates[field];
                this.currentUser[field] = updates[field];
            }
        });

        // Save updated users list
        StorageManager.set(StorageManager.KEYS.USERS, users);

        // Update current user session
        StorageManager.set(StorageManager.KEYS.USER, this.currentUser);

        this.updateUI();
        return { success: true };
    },

    /**
     * Initialize user data (progress, preferences, etc.)
     */
    initializeUserData(userId) {
        const progress = StorageManager.get(StorageManager.KEYS.PROGRESS) || {};
        const preferences = StorageManager.get(StorageManager.KEYS.PREFERENCES) || {};

        if (!progress[userId]) {
            progress[userId] = {};
            StorageManager.set(StorageManager.KEYS.PROGRESS, progress);
        }

        if (!preferences[userId]) {
            preferences[userId] = {
                theme: 'light',
                language: 'id'
            };
            StorageManager.set(StorageManager.KEYS.PREFERENCES, preferences);
        }
    },

    /**
     * Update UI based on auth state
     */
    updateUI() {
        const navBtns = document.querySelectorAll('.auth-button');
        const userMenu = document.querySelectorAll('.user-menu');
        const userAvatar = document.querySelectorAll('.user-avatar');

        if (this.isLoggedIn()) {
            navBtns.forEach(btn => {
                btn.textContent = this.currentUser.name;
                btn.href = 'dashboard.html';
            });
            userMenu.forEach(menu => {
                menu.style.display = 'block';
            });
            // Update user avatar if profile picture exists
            if (this.currentUser.picture) {
                userAvatar.forEach(avatar => {
                    avatar.src = this.currentUser.picture;
                    avatar.style.display = 'block';
                });
            }
        } else {
            navBtns.forEach(btn => {
                btn.textContent = 'Masuk';
                btn.href = 'login.html';
            });
            userMenu.forEach(menu => {
                menu.style.display = 'none';
            });
            userAvatar.forEach(avatar => {
                avatar.style.display = 'none';
            });
        }
    },

    /**
     * Simple password hash (for demo only - not secure for production)
     */
    hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(36);
    },

    /**
     * Generate unique user ID
     */
    generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    /**
     * Validate email format
     */
    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    /**
     * Require authentication - redirect to login if not authenticated
     */
    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.href);
            return false;
        }
        return true;
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    AuthManager.init();
});

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}
