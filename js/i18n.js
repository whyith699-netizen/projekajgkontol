/**
 * SimuLab i18n Translation System
 * Manages multi-language support for the platform
 */

const i18n = {
    currentLang: 'id',

    translations: {},

    /**
     * Initialize i18n system
     */
    init() {
        // Load saved language preference
        const savedLang = StorageManager.get(StorageManager.KEYS.LANGUAGE);
        if (savedLang && (savedLang === 'id' || savedLang === 'en')) {
            this.currentLang = savedLang;
        }

        this.loadTranslations(this.currentLang);
        this.applyLanguage();
        this.setupToggle();
    },

    /**
     * Load translation files
     */
    loadTranslations(lang) {
        // Translations are embedded for now to avoid async loading
        if (lang === 'id') {
            this.translations = this.getIndonesianTranslations();
        } else {
            this.translations = this.getEnglishTranslations();
        }
    },

    /**
     * Get translation for a key
     */
    t(key, params = {}) {
        let text = this.translations[key] || key;

        // Replace placeholders with params
        Object.keys(params).forEach(param => {
            text = text.replace(`{${param}}`, params[param]);
        });

        return text;
    },

    /**
     * Set language
     */
    setLanguage(lang) {
        if (lang !== 'id' && lang !== 'en') return;

        this.currentLang = lang;
        StorageManager.set(StorageManager.KEYS.LANGUAGE, lang);
        this.loadTranslations(lang);
        this.applyLanguage();
        this.updateToggle();
    },

    /**
     * Toggle language
     */
    toggle() {
        const newLang = this.currentLang === 'id' ? 'en' : 'id';
        this.setLanguage(newLang);
    },

    /**
     * Apply language to page
     */
    applyLanguage() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (key) {
                const translation = this.t(key);
                // Use innerHTML to support HTML in translations (like <span>)
                if (translation.includes('<')) {
                    el.innerHTML = translation;
                } else {
                    el.textContent = translation;
                }
            }
        });

        // Update lang attributes
        document.querySelectorAll('[lang]').forEach(el => {
            el.setAttribute('lang', this.currentLang);
        });

        // Update html lang attribute
        document.documentElement.lang = this.currentLang;
    },

    /**
     * Setup language toggle
     */
    setupToggle() {
        const toggles = document.querySelectorAll('.lang-toggle, #langToggle');

        toggles.forEach(toggle => {
            // Remove old listeners
            const newToggle = toggle.cloneNode(true);
            toggle.parentNode.replaceChild(newToggle, toggle);

            newToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggle();
            });
        });

        this.updateToggle();
    },

    /**
     * Update toggle button display
     */
    updateToggle() {
        const toggles = document.querySelectorAll('.lang-toggle, #langToggle');
        toggles.forEach(toggle => {
            const flag = toggle.querySelector('.lang-flag');
            const code = toggle.querySelector('.lang-code');
            const text = toggle.querySelector('.lang-text');
            
            if (this.currentLang === 'id') {
                if (flag) flag.textContent = '🇮🇩';
                if (code) code.textContent = 'ID';
                if (text) text.textContent = 'ID';
            } else {
                if (flag) flag.textContent = '🇬🇧';
                if (code) code.textContent = 'EN';
                if (text) text.textContent = 'EN';
            }
        });
    },

    /**
     * Get current language
     */
    getLang() {
        return this.currentLang;
    },

    /**
     * Indonesian translations
     */
    getIndonesianTranslations() {
        return {
            // Navigation
            'nav.simulations': 'Simulasi',
            'nav.about': 'Tentang',
            'nav.help': 'Bantuan',
            'nav.login': 'Masuk',
            'nav.dashboard': 'Dashboard',

            // Home page
            'home.title': 'Interactive <span>Simulations</span> for Science & Math',
            'home.subtitle': 'Pelajari konsep Fisika, Matematika, Kimia, dan Biologi melalui simulasi interaktif yang menarik dan mudah dipahami.',
            'home.btn': 'Jelajahi Simulasi',

            // Stats
            'stats.simulations': 'Simulasi Interaktif',
            'stats.subjects': 'Mata Pelajaran',
            'stats.users': 'Pengguna Aktif',

            // Categories
            'cat.title': 'Pilih Kategori',
            'cat.physics': 'FISIKA',
            'cat.math': 'MATEMATIKA',
            'cat.chemistry': 'KIMIA',
            'cat.biology': 'BIOLOGI',
            'cat.earth': 'BUMI & LUAR ANGKASA',

            // Auth
            'auth.login': 'Masuk',
            'auth.register': 'Daftar',
            'auth.name': 'Nama Lengkap',
            'auth.email': 'Email',
            'auth.password': 'Kata Sandi',
            'auth.confirmPassword': 'Konfirmasi Kata Sandi',
            'auth.forgot': 'Lupa Password?',
            'auth.alreadyHave': 'Sudah punya akun?',
            'auth.noAccount': 'Belum punya akun?',
            'auth.loginTitle': 'Masuk ke SimuLab',
            'auth.loginSubtitle': 'Lanjutkan pembelajaran sains Anda',
            'auth.registerTitle': 'Daftar Akun Baru',
            'auth.registerSubtitle': 'Mulai perjalanan pembelajaran sains Anda',
            'auth.registerNow': 'Daftar Sekarang',
            'auth.loginNow': 'Masuk Sekarang',
            'auth.googleLogin': 'Masuk dengan Google',
            'auth.googleRegister': 'Daftar dengan Google',
            'auth.orContinueWith': 'atau lanjut dengan',
            'auth.or': 'atau',

            // Dashboard
            'dash.welcome': 'Selamat Datang',
            'dash.stats.completed': 'Simulasi Selesai',
            'dash.stats.inProgress': 'Sedang Berjalan',
            'dash.stats.totalTime': 'Menit Belajar',
            'dash.stats.avgScore': 'Rata-rata Skor',

            // Controls
            'ctrl.play': 'Putar',
            'ctrl.pause': 'Jeda',
            'ctrl.reset': 'Reset',
            'ctrl.start': 'Mulai',
            'ctrl.stop': 'Berhenti',
            'ctrl.next': 'Selanjutnya',
            'ctrl.prev': 'Sebelumnya',
            'ctrl.submit': 'Kirim',
            'ctrl.back': 'Kembali',

            // Quiz
            'quiz.title': 'Kuis',
            'quiz.score': 'Skor',
            'quiz.progress': 'Progres',
            'quiz.correct': 'Benar!',
            'quiz.incorrect': 'Salah',
            'quiz.next': 'Selanjutnya',
            'quiz.finish': 'Selesai',
            'quiz.explanation': 'Penjelasan',

            // Progress
            'prog.completed': 'Selesai',
            'prog.inProgress': 'Sedang Berjalan',
            'prog.notStarted': 'Belum Dimulai',
            'prog.timeSpent': 'Waktu Belajar',

            // Buttons
            'btn.export': 'Export',
            'btn.exportCSV': 'Export CSV',
            'btn.exportPDF': 'Export PDF',
            'btn.favorite': 'Favorit',
            'btn.unfavorite': 'Hapus Favorit',

            // Messages
            'msg.loginRequired': 'Silakan login terlebih dahulu.',
            'msg.saved': 'Berhasil disimpan!',
            'msg.error': 'Terjadi kesalahan.',
            'msg.success': 'Berhasil!',

            // Page - Simulations
            'page.allSimulations': 'Semua Simulasi',
            'page.allSimulationsSubtitle': 'Temukan simulasi interaktif untuk membantu belajar sains'
        };
    },

    /**
     * English translations
     */
    getEnglishTranslations() {
        return {
            // Navigation
            'nav.simulations': 'Simulations',
            'nav.about': 'About',
            'nav.help': 'Help',
            'nav.login': 'Login',
            'nav.dashboard': 'Dashboard',

            // Home page
            'home.title': 'Interactive <span>Simulations</span> for Science & Math',
            'home.subtitle': 'Learn concepts of Physics, Math, Chemistry, and Biology through engaging and easy-to-understand interactive simulations.',
            'home.btn': 'Explore Simulations',

            // Stats
            'stats.simulations': 'Interactive Simulations',
            'stats.subjects': 'Subjects',
            'stats.users': 'Active Users',

            // Categories
            'cat.title': 'Choose Category',
            'cat.physics': 'PHYSICS',
            'cat.math': 'MATHEMATICS',
            'cat.chemistry': 'CHEMISTRY',
            'cat.biology': 'BIOLOGY',
            'cat.earth': 'EARTH & SPACE',

            // Auth
            'auth.login': 'Login',
            'auth.register': 'Register',
            'auth.name': 'Full Name',
            'auth.email': 'Email',
            'auth.password': 'Password',
            'auth.confirmPassword': 'Confirm Password',
            'auth.forgot': 'Forgot Password?',
            'auth.alreadyHave': 'Already have an account?',
            'auth.noAccount': "Don't have an account?",
            'auth.loginTitle': 'Login to SimuLab',
            'auth.loginSubtitle': 'Continue your science learning journey',
            'auth.registerTitle': 'Create New Account',
            'auth.registerSubtitle': 'Start your science learning journey',
            'auth.registerNow': 'Register Now',
            'auth.loginNow': 'Login Now',
            'auth.googleLogin': 'Sign in with Google',
            'auth.googleRegister': 'Sign up with Google',
            'auth.orContinueWith': 'or continue with',
            'auth.or': 'or',

            // Dashboard
            'dash.welcome': 'Welcome',
            'dash.stats.completed': 'Simulations Completed',
            'dash.stats.inProgress': 'In Progress',
            'dash.stats.totalTime': 'Learning Minutes',
            'dash.stats.avgScore': 'Average Score',

            // Controls
            'ctrl.play': 'Play',
            'ctrl.pause': 'Pause',
            'ctrl.reset': 'Reset',
            'ctrl.start': 'Start',
            'ctrl.stop': 'Stop',
            'ctrl.next': 'Next',
            'ctrl.prev': 'Previous',
            'ctrl.submit': 'Submit',
            'ctrl.back': 'Back',

            // Quiz
            'quiz.title': 'Quiz',
            'quiz.score': 'Score',
            'quiz.progress': 'Progress',
            'quiz.correct': 'Correct!',
            'quiz.incorrect': 'Incorrect',
            'quiz.next': 'Next',
            'quiz.finish': 'Finish',
            'quiz.explanation': 'Explanation',

            // Progress
            'prog.completed': 'Completed',
            'prog.inProgress': 'In Progress',
            'prog.notStarted': 'Not Started',
            'prog.timeSpent': 'Time Spent',

            // Buttons
            'btn.export': 'Export',
            'btn.exportCSV': 'Export CSV',
            'btn.exportPDF': 'Export PDF',
            'btn.favorite': 'Favorite',
            'btn.unfavorite': 'Unfavorite',

            // Messages
            'msg.loginRequired': 'Please login to continue.',
            'msg.saved': 'Successfully saved!',
            'msg.error': 'An error occurred.',
            'msg.success': 'Success!',

            // Page - Simulations
            'page.allSimulations': 'All Simulations',
            'page.allSimulationsSubtitle': 'Discover interactive simulations to help learn science'
        };
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    i18n.init();
});

// Export
window.i18n = i18n;
