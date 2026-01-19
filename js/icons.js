/**
 * SimuLab SVG Icons Library
 * Clean, scalable icons for the simulation platform
 */

const SimuLabIcons = {
    // Logo & Brand
    flask: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 3h6v7l4.5 7a3 3 0 0 1-2.5 4.5H7a3 3 0 0 1-2.5-4.5L9 10V3z"/>
        <path d="M9 3h6"/>
        <path d="M6 14h12"/>
    </svg>`,
    
    // Navigation
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 12H5"/>
        <polyline points="12 19 5 12 12 5"/>
    </svg>`,
    
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8"/>
        <path d="M21 21l-4.35-4.35"/>
    </svg>`,
    
    filter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
    </svg>`,
    
    // Categories
    physics: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <ellipse cx="12" cy="12" rx="10" ry="4"/>
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/>
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>
    </svg>`,
    
    math: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/>
        <path d="M17 14v6M14 17h6"/>
    </svg>`,
    
    chemistry: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 2v6.5l-4 7a3 3 0 0 0 2.5 5h7a3 3 0 0 0 2.5-5l-4-7V2"/>
        <path d="M8.5 2h7"/>
        <path d="M7 14.5h10"/>
    </svg>`,
    
    biology: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 22c-4-3-8-7-8-12a8 8 0 0 1 16 0c0 5-4 9-8 12z"/>
        <path d="M12 6v10"/>
        <path d="M9 9l3 3 3-3"/>
    </svg>`,
    
    earth: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M2 12h20"/>
        <path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/>
    </svg>`,
    
    // Simulations
    projectile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="19" cy="5" r="3"/>
        <path d="M2 20Q10 10 22 5" stroke-dasharray="2 2"/>
        <path d="M3 17l3-3"/>
    </svg>`,
    
    wave: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 12c2-3 4-6 6-3s4 6 6 3 4-6 6-3 2 3 2 3"/>
    </svg>`,
    
    gravity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="4" fill="currentColor"/>
        <circle cx="12" cy="12" r="9"/>
        <circle cx="19" cy="8" r="2"/>
    </svg>`,
    
    pendulum: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="4" r="2"/>
        <line x1="12" y1="6" x2="17" y2="18"/>
        <circle cx="17" cy="18" r="4"/>
        <path d="M8 18c0-3 4-6 9-2" stroke-dasharray="2 2"/>
    </svg>`,
    
    friction: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="4" y="8" width="10" height="8" rx="1"/>
        <path d="M2 16h20"/>
        <path d="M16 12h4"/>
        <path d="M18 10l2 2-2 2"/>
    </svg>`,
    
    electricity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>`,
    
    buoyancy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 12h20"/>
        <rect x="7" y="8" width="10" height="8" rx="1"/>
        <path d="M12 16v4"/>
        <path d="M9 20h6"/>
    </svg>`,
    
    energy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 18c0 0 3-6 6-6s3 6 6 6 3-6 6-6"/>
        <circle cx="6" cy="12" r="3"/>
    </svg>`,
    
    collision: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="6" cy="12" r="4"/>
        <circle cx="18" cy="12" r="4"/>
        <path d="M10 10l2-2 2 2"/>
        <path d="M10 14l2 2 2-2"/>
    </svg>`,
    
    lens: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2C8 2 6 7 6 12s2 10 6 10 6-5 6-10-2-10-6-10z"/>
        <path d="M2 12h4"/>
        <path d="M18 12h4"/>
    </svg>`,
    
    sound: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
        <path d="M15 9a4 4 0 0 1 0 6"/>
        <path d="M18 6a8 8 0 0 1 0 12"/>
    </svg>`,
    
    thermal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 9a4 4 0 0 0-2 7.5"/>
        <path d="M12 3v2"/>
        <path d="M6.6 18.4l-1.4 1.4"/>
        <path d="M20 12h-2"/>
        <path d="M17.4 18.4l1.4 1.4"/>
        <path d="M4 12H2"/>
        <path d="M12 21a9 9 0 0 0 2-17.8"/>
    </svg>`,
    
    // UI Elements
    play: `<svg viewBox="0 0 24 24" fill="currentColor">
        <polygon points="5 3 19 12 5 21 5 3"/>
    </svg>`,
    
    pause: `<svg viewBox="0 0 24 24" fill="currentColor">
        <rect x="6" y="4" width="4" height="16"/>
        <rect x="14" y="4" width="4" height="16"/>
    </svg>`,
    
    reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
        <path d="M3 3v5h5"/>
    </svg>`,
    
    fire: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 22c4-2 8-6 8-11a8 8 0 0 0-16 0c0 5 4 9 8 11z"/>
        <path d="M12 22a4 4 0 0 0 4-4c0-3-4-6-4-6s-4 3-4 6a4 4 0 0 0 4 4z"/>
    </svg>`,
    
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
    </svg>`,
    
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 16v-4"/>
        <path d="M12 8h.01"/>
    </svg>`,
    
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 3v18h18"/>
        <path d="M18 9l-5 5-4-4-6 6"/>
    </svg>`,
    
    formula: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 4h16"/>
        <path d="M4 12h8"/>
        <path d="M4 20h16"/>
        <path d="M16 12l4 4-4 4"/>
    </svg>`,
    
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 9H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h2"/>
        <path d="M18 9h2a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-2"/>
        <path d="M4 22h16"/>
        <path d="M10 22V9a2 2 0 0 0-2-2H6V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3h-2a2 2 0 0 0-2 2v13"/>
    </svg>`,
    
    star: `<svg viewBox="0 0 24 24" fill="currentColor">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>`,
    
    newBadge: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/>
        <path d="M2 17l10 5 10-5"/>
        <path d="M2 12l10 5 10-5"/>
    </svg>`,
    
    target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <circle cx="12" cy="12" r="6"/>
        <circle cx="12" cy="12" r="2"/>
    </svg>`,
    
    heart: `<svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>`,

    // New simulation icons
    functionGraph: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 18v-6a2 2 0 0 1 2-2V8a2 2 0 0 1 2-2h6"/><path d="M11 3v6"/><path d="M16 21V9"/><path d="M21 12v-9"/>
    </svg>`,

    statistics: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 3v18h18"/><path d="M7 12l4 4-4 4"/><path d="M17 9l-5 5-4-4"/>
    </svg>`,

    periodic: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="7" height="18" rx="1"/>
        <rect x="11" y="3" width="7" height="18" rx="1"/>
        <rect x="7" y="6" width="4" height="12" rx="1"/>
        <circle cx="9" cy="8" r="1"/>
        <circle cx="9" cy="11" r="1"/>
        <circle cx="9" cy="14" r="1"/>
        <circle cx="13" cy="8" r="1"/>
        <circle cx="13" cy="11" r="1"/>
        <circle cx="13" cy="14" r="1"/>
    </svg>`,

    phLab: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 22s8-4 8-14V2"/><path d="M12 2c-4 0-8 4-8 14"/>
        <circle cx="12" cy="12" r="2"/>
        <path d="M12 16v-4"/><path d="M8 12h8"/>
    </svg>`,

    dna: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2C7.03 2 3 6.03 3 11s4.03 9 9 9 9-4.03 9-9-4.03-9-9z"/>
        <path d="M12 2v20"/><path d="M12 2v20"/><path d="M12 2v20"/>
        <path d="M7 12h10"/><path d="M17 12h-4M7 12s4-8 4-8"/>
    </svg>`,

    mitosis: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10" fill-opacity="0.1"/>
        <circle cx="12" cy="12" r="6" fill-opacity="0.1"/>
        <circle cx="12" cy="12" r="2"/>
        <ellipse cx="12" cy="12" rx="10" ry="6"/>
        <ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(45 12 12)"/>
    </svg>`,

    waterCycle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2v2"/><path d="M12 6v2"/><path d="M12 10v2"/>
        <path d="M12 14v6"/><path d="M8 17l-4 3"/><path d="M16 17l4 3"/>
        <path d="M20 14l-6-3"/><path d="M4 14l6-3"/>
        <circle cx="12" cy="20" r="2"/>
    </svg>`,

    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <path d="M2 12h20"/>
        <path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10"/>
    </svg>`
};

// Helper function to insert icon
function icon(name, size = 24, className = '') {
    const svg = SimuLabIcons[name];
    if (!svg) return '';
    return `<span class="icon ${className}" style="width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center;">${svg}</span>`;
}

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SimuLabIcons, icon };
}
