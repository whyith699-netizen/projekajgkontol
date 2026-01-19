/**
 * Moon Phases Simulation
 * 3D visualization of moon phases with date control
 */

class MoonPhasesSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Moon properties
        this.moonRadius = 100;
        this.phaseAngle = 0; // 0 = New Moon, π = Full Moon
        this.targetPhaseAngle = 0;
        this.animating = false;

        // Earth position
        this.earthAngle = 0;

        // Stars background
        this.stars = [];
        this.initStars();

        // Phase data
        this.phases = [
            { angle: 0, name: 'New Moon', indonesia: 'Bulan Baru', icon: '🌑' },
            { angle: Math.PI / 8, name: 'Waxing Crescent', indonesia: 'Sabit Membesar', icon: '🌒' },
            { angle: Math.PI / 4, name: 'First Quarter', indonesia: 'Kuarter Pertama', icon: '🌓' },
            { angle: 3 * Math.PI / 8, name: 'Waxing Gibbous', indonesia: 'Besar Membesar', icon: '🌔' },
            { angle: Math.PI / 2, name: 'Waxing Gibbous', indonesia: 'Besar Membesar', icon: '🌔' },
            { angle: 5 * Math.PI / 8, name: 'Waxing Gibbous', indonesia: 'Besar Membesar', icon: '🌔' },
            { angle: 3 * Math.PI / 4, name: 'Waxing Gibbous', indonesia: 'Besar Membesar', icon: '🌔' },
            { angle: Math.PI, name: 'Full Moon', indonesia: 'Bulan Purnama', icon: '🌕' },
            { angle: 9 * Math.PI / 8, name: 'Waning Gibbous', indonesia: 'Besar Mengecil', icon: '🌖' },
            { angle: 5 * Math.PI / 4, name: 'Last Quarter', indonesia: 'Kuarter Terakhir', icon: '🌗' },
            { angle: 11 * Math.PI / 8, name: 'Waning Crescent', indonesia: 'Sabit Mengecil', icon: '🌘' }
        ];

        this.currentDate = new Date();
        this.daysIntoCycle = this.getDaysIntoCycle(this.currentDate);

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.setupControls();
        this.animate();
    }

    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        this.canvas.width = wrapper.clientWidth;
        this.canvas.height = wrapper.clientHeight || 400;
    }

    initStars() {
        for (let i = 0; i < 200; i++) {
            this.stars.push({
                x: Math.random() * 2000,
                y: Math.random() * 1000,
                size: Math.random() * 1.5 + 0.5,
                brightness: Math.random()
            });
        }
    }

    getDaysIntoCycle(date) {
        // Known new moon: January 11, 2024
        const knownNewMoon = new Date('2024-01-11T11:57:00Z');
        const lunarMonth = 29.53 * 24 * 60 * 60 * 1000; // ~29.53 days

        const diff = date.getTime() - knownNewMoon.getTime();
        return (diff % lunarMonth) / lunarMonth;
    }

    getPhaseFromDays(days) {
        return days * 2 * Math.PI;
    }

    getDaysFromPhase(angle) {
        return (angle / (2 * Math.PI));
    }

    getDateFromPhase(phaseAngle) {
        const knownNewMoon = new Date('2024-01-11T11:57:00Z');
        const lunarMonth = 29.53 * 24 * 60 * 60 * 1000;
        const days = this.getDaysFromPhase(phaseAngle);

        return new Date(knownNewMoon.getTime() + days * lunarMonth);
    }

    setupControls() {
        // Phase slider
        const phaseSlider = document.getElementById('phaseSlider');
        if (phaseSlider) {
            phaseSlider.value = this.daysIntoCycle;
            phaseSlider.addEventListener('input', (e) => {
                const days = parseFloat(e.target.value);
                this.phaseAngle = this.getPhaseFromDays(days);
                this.targetPhaseAngle = this.phaseAngle;
                this.currentDate = this.getDateFromPhase(this.phaseAngle);
                this.updateDateDisplay();
            });
        }

        // Date input
        const dateInput = document.getElementById('dateInput');
        if (dateInput) {
            dateInput.valueAsDate = this.currentDate;
            dateInput.addEventListener('change', (e) => {
                if (e.target.valueAsDate) {
                    this.currentDate = e.target.valueAsDate;
                    this.daysIntoCycle = this.getDaysIntoCycle(this.currentDate);
                    this.phaseAngle = this.getPhaseFromDays(this.daysIntoCycle);
                    this.targetPhaseAngle = this.phaseAngle;
                    if (phaseSlider) phaseSlider.value = this.daysIntoCycle;
                    this.updateDateDisplay();
                }
            });
        }

        // Phase buttons
        this.phases.forEach((phase, index) => {
            const btn = document.getElementById(`phase${index}`);
            if (btn) {
                btn.addEventListener('click', () => {
                    this.targetPhaseAngle = phase.angle;
                    this.animating = true;
                    this.daysIntoCycle = this.getDaysFromPhase(phase.angle);
                    this.currentDate = this.getDateFromPhase(phase.angle);
                    if (phaseSlider) phaseSlider.value = this.daysIntoCycle;
                    if (dateInput) dateInput.valueAsDate = this.currentDate;
                    this.updateDateDisplay();
                });
            }
        });

        // Today button
        const todayBtn = document.getElementById('todayBtn');
        if (todayBtn) {
            todayBtn.addEventListener('click', () => {
                this.currentDate = new Date();
                this.daysIntoCycle = this.getDaysIntoCycle(this.currentDate);
                this.phaseAngle = this.getPhaseFromDays(this.daysIntoCycle);
                this.targetPhaseAngle = this.phaseAngle;
                if (phaseSlider) phaseSlider.value = this.daysIntoCycle;
                if (dateInput) dateInput.valueAsDate = this.currentDate;
                this.updateDateDisplay();
            });
        }

        // Animate button
        const animateBtn = document.getElementById('animateBtn');
        if (animateBtn) {
            animateBtn.addEventListener('click', () => {
                this.animating = !this.animating;
                animateBtn.textContent = this.animating ? '⏸ Jeda' : '▶ Animasi';
            });
        }

        this.updateDateDisplay();
    }

    updateDateDisplay() {
        const dateDisplay = document.getElementById('dateDisplay');
        const phaseName = document.getElementById('phaseName');

        if (dateDisplay) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateDisplay.textContent = this.currentDate.toLocaleDateString('id-ID', options);
        }

        if (phaseName) {
            const currentPhase = this.getCurrentPhase();
            phaseName.innerHTML = `${currentPhase.icon} ${currentPhase.indonesia}`;
        }
    }

    getCurrentPhase() {
        // Normalize angle to 0-2π
        let angle = this.phaseAngle % (2 * Math.PI);
        if (angle < 0) angle += 2 * Math.PI;

        // Find closest phase
        let closest = this.phases[0];
        let minDiff = Math.abs(angle - closest.angle);

        for (const phase of this.phases) {
            const diff = Math.abs(angle - phase.angle);
            if (diff < minDiff) {
                minDiff = diff;
                closest = phase;
            }
        }

        return closest;
    }

    animate() {
        // Animate phase transition
        if (this.animating || Math.abs(this.targetPhaseAngle - this.phaseAngle) > 0.01) {
            const diff = this.targetPhaseAngle - this.phaseAngle;
            this.phaseAngle += diff * 0.05;
        }

        // Auto-animate through cycle
        if (this.animating && Math.abs(this.targetPhaseAngle - this.phaseAngle) < 0.01) {
            this.targetPhaseAngle += 0.01;
            if (this.targetPhaseAngle > 2 * Math.PI) {
                this.targetPhaseAngle -= 2 * Math.PI;
            }
            this.daysIntoCycle = this.getDaysFromPhase(this.targetPhaseAngle);
            this.currentDate = this.getDateFromPhase(this.targetPhaseAngle);

            const phaseSlider = document.getElementById('phaseSlider');
            const dateInput = document.getElementById('dateInput');
            if (phaseSlider) phaseSlider.value = this.daysIntoCycle;
            if (dateInput) dateInput.valueAsDate = this.currentDate;

            this.updateDateDisplay();
        }

        this.draw();
        requestAnimationFrame(() => this.animate());
    }

    draw() {
        const { width, height } = this.canvas;

        // Space background
        const bgGradient = this.ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, width);
        bgGradient.addColorStop(0, '#1E293B');
        bgGradient.addColorStop(1, '#0F172A');
        this.ctx.fillStyle = bgGradient;
        this.ctx.fillRect(0, 0, width, height);

        // Draw stars
        this.ctx.fillStyle = '#FFFFFF';
        this.stars.forEach(star => {
            this.ctx.globalAlpha = 0.3 + star.brightness * 0.7;
            this.ctx.beginPath();
            this.ctx.arc(star.x % width, star.y % height, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1;

        // Draw moon
        this.drawMoon(width / 2, height / 2, this.moonRadius);

        // Draw phase info
        this.drawPhaseInfo(width, height);
    }

    drawMoon(x, y, radius) {
        const phase = this.phaseAngle;

        // Moon base
        this.ctx.fillStyle = '#D4D4D8';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();

        // Shadow for phase
        const illumination = (Math.cos(phase) + 1) / 2;

        if (illumination < 0.5) {
            // Waxing (light growing from right)
            this.drawWaxingPhase(x, y, radius, illumination);
        } else {
            // Waning (light shrinking from right)
            this.drawWaningPhase(x, y, radius, illumination);
        }

        // Moon craters (subtle)
        this.drawCraters(x, y, radius, illumination);

        // Moon glow
        const glowGradient = this.ctx.createRadialGradient(x, y, radius * 0.9, x, y, radius * 1.2);
        glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
        glowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        this.ctx.fillStyle = glowGradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius * 1.2, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawWaxingPhase(x, y, radius, illumination) {
        const shadowWidth = (0.5 - illumination) * 2 * radius;

        // Dark side (left)
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, Math.PI * 0.5, Math.PI * 1.5);
        this.ctx.fill();

        // Shadow curve
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, Math.abs(shadowWidth), radius, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Bright part (right crescent when illumination is low)
        if (illumination > 0) {
            this.ctx.fillStyle = '#FAFAF9';
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius, -Math.PI * 0.5, Math.PI * 0.5);
            this.ctx.fill();
        }
    }

    drawWaningPhase(x, y, radius, illumination) {
        const shadowWidth = (illumination - 0.5) * 2 * radius;

        // Bright part (right)
        this.ctx.fillStyle = '#FAFAF9';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, -Math.PI * 0.5, Math.PI * 0.5);
        this.ctx.fill();

        // Shadow curve
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, shadowWidth, radius, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Dark part (left)
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, Math.PI * 0.5, Math.PI * 1.5);
        this.ctx.fill();
    }

    drawCraters(x, y, radius, illumination) {
        const craters = [
            { x: 0.2, y: 0.3, r: 0.15 },
            { x: -0.3, y: 0.2, r: 0.1 },
            { x: 0.1, y: -0.4, r: 0.12 },
            { x: -0.2, y: -0.2, r: 0.08 },
            { x: 0.4, y: 0.1, r: 0.06 }
        ];

        const phase = this.phaseAngle % (2 * Math.PI);
        const isLit = (cx) => {
            const angle = Math.atan2(0, cx); // Simplified
            return Math.cos(phase + angle) > 0;
        };

        this.ctx.fillStyle = 'rgba(161, 161, 170, 0.3)';

        craters.forEach(crater => {
            const cx = x + crater.x * radius;
            const cy = y + crater.y * radius;
            const cr = crater.r * radius;

            this.ctx.beginPath();
            this.ctx.arc(cx, cy, cr, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawPhaseInfo(width, height) {
        const illumination = (Math.cos(this.phaseAngle) + 1) / 2;
        const percent = Math.round(illumination * 100);

        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '16px Inter, sans-serif';
        this.ctx.textAlign = 'center';

        // Illumination percentage
        this.ctx.fillText(`Iluminasi: ${percent}%`, width / 2, height - 60);

        // Moon age (days into cycle)
        const moonAge = Math.round(this.daysIntoCycle * 29.53);
        this.ctx.fillText(`Umur Bulan: ${moonAge} hari`, width / 2, height - 35);
    }
}

// Initialize simulation
window.addEventListener('load', () => {
    window.simulation = new MoonPhasesSimulation('simCanvas');
});
