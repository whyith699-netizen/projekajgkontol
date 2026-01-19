/**
 * SimuLab Simulations Data
 * Data semua simulasi yang tersedia
 */

const simulationsData = [
    // Fisika
    { id: 'projectile', name: 'Gerak Parabola', category: 'physics', type: 'interactive', file: 'sims/projectile.html' },
    { id: 'wave', name: 'Gelombang', category: 'physics', type: 'interactive', file: 'sims/wave.html' },
    { id: 'gravity', name: 'Gravitasi & Orbit', category: 'physics', type: 'interactive', file: 'sims/gravity.html' },
    { id: 'pendulum', name: 'Bandul Sederhana', category: 'physics', type: 'interactive', file: 'sims/pendulum.html' },
    { id: 'friction', name: 'Gaya Gesek', category: 'physics', type: 'interactive', file: 'sims/friction.html' },
    { id: 'ohm', name: 'Hukum Ohm', category: 'physics', type: 'interactive', file: 'sims/ohm.html' },
    { id: 'collision', name: 'Tumbukan', category: 'physics', type: 'interactive', file: 'sims/collision.html' },
    { id: 'sound', name: 'Gelombang Bunyi', category: 'physics', type: 'interactive', file: 'sims/sound.html' },
    { id: 'thermal', name: 'Perpindahan Kalor', category: 'physics', type: 'interactive', file: 'sims/thermal.html' },

    // Matematika
    { id: 'function-graph', name: 'Grafik Fungsi', category: 'math', type: 'interactive', file: 'sims/function-graph.html' },
    { id: 'statistics', name: 'Statistika', category: 'math', type: 'interactive', file: 'sims/statistics.html' },

    // Kimia
    { id: 'ph-lab', name: 'Laboratorium Fosfor', category: 'chemistry', type: 'interactive', file: 'sims/ph-lab.html' },
    { id: 'periodic', name: 'Tabel Periodik', category: 'chemistry', type: 'interactive', file: 'sims/periodic.html' },

    // Biologi
    { id: 'dna', name: 'Struktur DNA', category: 'biology', type: 'interactive', file: 'sims/dna.html' },
    { id: 'mitosis', name: 'Mitosis', category: 'biology', type: 'interactive', file: 'sims/mitosis.html' },

    // Bumi & Luar Angkasa
    { id: 'moon', name: 'Fase Bulan', category: 'earth', type: 'interactive', file: 'sims/moon.html' },
    { id: 'water-cycle', name: 'Daur Air', category: 'earth', type: 'interactive', file: 'sims/water-cycle.html' },

    // Komputer - Virtual Lab
    { id: 'arduino-assembly', name: 'Perakitan Arduino', category: 'computer', type: 'virtual-lab', file: 'sims/arduino-assembly.html' },

    // Lain-lain
    { id: 'buoyancy', name: 'Hukum Archimedes', category: 'physics', type: 'interactive', file: 'sims/buoyancy.html' },
    { id: 'energy', name: 'Transformasi Energi', category: 'physics', type: 'interactive', file: 'sims/energy.html' },
    { id: 'lens', name: 'Lensa Pembias', category: 'physics', type: 'interactive', file: 'sims/lens.html' }
];

/**
 * Category Labels (Indonesian)
 */
const categoryLabels = {
    physics: 'Fisika',
    math: 'Matematika',
    chemistry: 'Kimia',
    biology: 'Biologi',
    earth: 'Bumi & Luar Angkasa',
    computer: 'Komputer'
};

/**
 * Category Colors
 */
const categoryColors = {
    physics: { primary: '#3b82f6', bg: '#dbeafe' },
    math: { primary: '#8b5cf6', bg: '#ede9fe' },
    chemistry: { primary: '#10b981', bg: '#d1fae5' },
    biology: { primary: '#ef4444', bg: '#fee2e2' },
    earth: { primary: '#f59e0b', bg: '#fef3c7' },
    computer: { primary: '#06b6d4', bg: '#cffafe' }
};

/**
 * Get all simulations
 */
function getAllSimulations() {
    return simulationsData;
}

/**
 * Get simulations by category
 */
function getSimulationsByCategory(category) {
    return simulationsData.filter(sim => sim.category === category);
}

/**
 * Count simulations by category
 */
function countSimulationsByCategory() {
    const counts = {
        physics: 0,
        math: 0,
        chemistry: 0,
        biology: 0,
        earth: 0,
        computer: 0
    };

    simulationsData.forEach(sim => {
        if (counts.hasOwnProperty(sim.category)) {
            counts[sim.category]++;
        }
    });

    return counts;
}

/**
 * Update category card counts automatically
 */
function updateCategoryCounts() {
    const counts = countSimulationsByCategory();

    console.log('SimuLab: Updating category counts...', counts);

    // Update category cards on index.html
    const categoryCards = document.querySelectorAll('.category-card');
    console.log('Found category cards:', categoryCards.length);

    categoryCards.forEach(card => {
        if (card.classList.contains('physics')) {
            const countBadge = card.querySelector('.category-count');
            if (countBadge) {
                countBadge.textContent = `${counts.physics} Simulasi`;
                console.log('Updated physics:', counts.physics);
            }
        } else if (card.classList.contains('math')) {
            const countBadge = card.querySelector('.category-count');
            if (countBadge) countBadge.textContent = `${counts.math} Simulasi`;
        } else if (card.classList.contains('chemistry')) {
            const countBadge = card.querySelector('.category-count');
            if (countBadge) countBadge.textContent = `${counts.chemistry} Simulasi`;
        } else if (card.classList.contains('biology')) {
            const countBadge = card.querySelector('.category-count');
            if (countBadge) countBadge.textContent = `${counts.biology} Simulasi`;
        } else if (card.classList.contains('earth')) {
            const countBadge = card.querySelector('.category-count');
            if (countBadge) countBadge.textContent = `${counts.earth} Simulasi`;
        } else if (card.classList.contains('computer')) {
            const countBadge = card.querySelector('.category-count');
            if (countBadge) countBadge.textContent = `${counts.computer} Virtual Lab`;
        }
    });
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        simulationsData,
        categoryLabels,
        categoryColors,
        getAllSimulations,
        getSimulationsByCategory,
        countSimulationsByCategory,
        updateCategoryCounts
    };
}

/**
 * Type Labels
 */
const typeLabels = {
    'interactive': 'Simulasi Interaktif',
    'virtual-lab': 'Virtual Lab'
};

/**
 * Get type label
 */
function getTypeLabel(type) {
    return typeLabels[type] || type;
}
