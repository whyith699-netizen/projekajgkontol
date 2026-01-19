/**
 * pH Lab Simulation
 * Interactive acid-base chemistry lab with color indicators
 */

class PHLab {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Lab state
        this.ph = 7; // Neutral
        this.volume = 100; // mL
        this.temperature = 25; // Celsius
        this.indicator = 'universal'; // universal, litmus, phenolphthalein, bromothymol

        // Animation
        this.bubbles = [];
        this.particles = [];
        this.targetPH = 7;
        this.animatingPH = false;

        // Chemical solutions
        this.solutions = [
            { name: 'HCl', ph: 1, color: '#DC2626', label: 'Asam Klorida' },
            { name: 'CH₃COOH', ph: 3, color: '#F59E0B', label: 'Asam Asetat' },
            { name: 'H₂O', ph: 7, color: '#3B82F6', label: 'Air Murni' },
            { name: 'NaHCO₃', ph: 9, color: '#10B981', label: 'Natrium Bikarbonat' },
            { name: 'NaOH', ph: 13, color: '#8B5CF6', label: 'Natrium Hidroksida' }
        ];

        // pH color scale
        this.phColors = {
            0: '#EE0000', 1: '#FF0000', 2: '#FF3300', 3: '#FF6600',
            4: '#FF9900', 5: '#FFCC00', 6: '#FFFF00', 7: '#00FF00',
            8: '#00FF66', 9: '#00FFCC', 10: '#00CCFF', 11: '#0099FF',
            12: '#0066FF', 13: '#0033FF', 14: '#0000FF'
        };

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
        this.draw();
    }

    setupControls() {
        // pH slider
        const phSlider = document.getElementById('phSlider');
        if (phSlider) {
            phSlider.addEventListener('input', (e) => {
                this.targetPH = parseFloat(e.target.value);
                this.animatingPH = true;
            });
        }

        // Solution buttons
        this.solutions.forEach((sol, index) => {
            const btn = document.getElementById(`sol${index}`);
            if (btn) {
                btn.addEventListener('click', () => {
                    this.targetPH = sol.ph;
                    this.animatingPH = true;
                    this.addParticles(sol.color, 20);
                });
            }
        });

        // Indicator buttons
        const indicators = ['universal', 'litmus', 'phenolphthalein', 'bromothymol'];
        indicators.forEach(ind => {
            const btn = document.getElementById(`${ind}Indicator`);
            if (btn) {
                btn.addEventListener('click', () => {
                    this.indicator = ind;
                    this.updateIndicatorButtons();
                });
            }
        });

        // Reset button
        const resetBtn = document.getElementById('resetPH');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.targetPH = 7;
                this.animatingPH = true;
            });
        }
    }

    updateIndicatorButtons() {
        document.querySelectorAll('.indicator-btn').forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        });

        const activeBtn = document.getElementById(`${this.indicator}Indicator`);
        if (activeBtn) {
            activeBtn.classList.remove('btn-secondary');
            activeBtn.classList.add('btn-primary');
        }
    }

    addParticles(color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: this.canvas.width / 2 + (Math.random() - 0.5) * 100,
                y: this.canvas.height * 0.7,
                vx: (Math.random() - 0.5) * 2,
                vy: -Math.random() * 3 - 1,
                size: Math.random() * 4 + 2,
                color: color,
                life: 1
            });
        }
    }

    getPHColor(ph) {
        const phRounded = Math.round(ph);
        const clamped = Math.max(0, Math.min(14, phRounded));

        switch (this.indicator) {
            case 'litmus':
                if (ph < 4.5) return '#DC2626'; // Red
                if (ph > 8.3) return '#2563EB'; // Blue
                return '#7C3AED'; // Purple (neutral-ish)

            case 'phenolphthalein':
                if (ph > 8.2) return '#F472B6'; // Pink
                return '#F8FAFC'; // Colorless

            case 'bromothymol':
                if (ph < 6.0) return '#FBBF24'; // Yellow
                if (ph > 7.6) return '#3B82F6'; // Blue
                return '#84CC16'; // Green

            case 'universal':
            default:
                return this.phColors[clamped];
        }
    }

    getPHLabel(ph) {
        if (ph < 2) return 'Sangat Asam';
        if (ph < 4) return 'Asam';
        if (ph < 6) return 'Agak Asam';
        if (ph < 7.5) return 'Netral';
        if (ph < 10) return 'Agak Basa';
        if (ph < 12) return 'Basa';
        return 'Sangat Basa';
    }

    animate() {
        // Animate pH transition
        if (this.animatingPH) {
            const diff = this.targetPH - this.ph;
            if (Math.abs(diff) < 0.01) {
                this.ph = this.targetPH;
                this.animatingPH = false;
            } else {
                this.ph += diff * 0.05;
            }
        }

        // Update particles
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.05; // Gravity
            p.life -= 0.01;
            return p.life > 0 && p.y < this.canvas.height * 0.8;
        });

        // Add reaction bubbles
        if (Math.abs(this.targetPH - this.ph) > 0.5 && Math.random() < 0.1) {
            this.bubbles.push({
                x: this.canvas.width / 2 + (Math.random() - 0.5) * 150,
                y: this.canvas.height * 0.75,
                size: Math.random() * 8 + 4,
                speed: Math.random() * 2 + 1
            });
        }

        // Update bubbles
        this.bubbles = this.bubbles.filter(b => {
            b.y -= b.speed;
            b.size *= 0.99;
            return b.size > 1 && b.y > this.canvas.height * 0.35;
        });

        this.draw();
        requestAnimationFrame(() => this.animate());
    }

    draw() {
        const { width, height } = this.canvas;

        // Clear canvas
        this.ctx.fillStyle = '#F8FAFC';
        this.ctx.fillRect(0, 0, width, height);

        // Draw lab bench
        this.ctx.fillStyle = '#94A3B8';
        this.ctx.fillRect(0, height * 0.8, width, height * 0.2);

        // Draw beaker
        this.drawBeaker(width / 2, height * 0.7, 150, 120);

        // Draw pH scale
        this.drawPHScale(width - 100, height / 2);

        // Update info display
        this.updateInfoDisplay();
    }

    drawBeaker(x, y, w, h) {
        const liquidColor = this.getPHColor(this.ph);
        const liquidHeight = h * 0.7;

        // Beaker outline
        this.ctx.strokeStyle = '#64748B';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(x - w/2, y);
        this.ctx.lineTo(x - w/2, y + h);
        this.ctx.lineTo(x + w/2, y + h);
        this.ctx.lineTo(x + w/2, y);
        this.ctx.stroke();

        // Beaker lip
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, w/2, 10, 0, 0, Math.PI * 2);
        this.ctx.stroke();

        // Liquid
        const liquidY = y + h - liquidHeight;

        this.ctx.fillStyle = liquidColor;
        this.ctx.globalAlpha = 0.7;
        this.ctx.beginPath();
        this.ctx.moveTo(x - w/2 + 5, liquidY);
        this.ctx.lineTo(x - w/2 + 5, y + h - 5);
        this.ctx.quadraticCurveTo(x, y + h, x + w/2 - 5, y + h - 5);
        this.ctx.lineTo(x + w/2 - 5, liquidY);
        this.ctx.fill();
        this.ctx.globalAlpha = 1;

        // Liquid surface (ellipse)
        this.ctx.fillStyle = liquidColor;
        this.ctx.globalAlpha = 0.5;
        this.ctx.beginPath();
        this.ctx.ellipse(x, liquidY, w/2 - 5, 8, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 1;

        // Bubbles in liquid
        this.bubbles.forEach(b => {
            this.ctx.beginPath();
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            this.ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Particles
        this.particles.forEach(p => {
            this.ctx.beginPath();
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life;
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1;

        // Beaker markings
        this.ctx.strokeStyle = '#94A3B8';
        this.ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
            const markY = y + h - (h / 5) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(x + w/2 - 20, markY);
            this.ctx.lineTo(x + w/2, markY);
            this.ctx.stroke();
        }

        // pH label on beaker
        this.ctx.fillStyle = '#1E293B';
        this.ctx.font = 'bold 24px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`pH ${this.ph.toFixed(1)}`, x, y + h + 30);
    }

    drawPHScale(x, y) {
        const scaleHeight = 300;
        const scaleWidth = 40;

        // Background
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillRect(x - scaleWidth/2, y - scaleHeight/2, scaleWidth, scaleHeight);
        this.ctx.strokeStyle = '#CBD5E1';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(x - scaleWidth/2, y - scaleHeight/2, scaleWidth, scaleHeight);

        // Color gradient
        for (let i = 0; i <= 14; i++) {
            const py = y + scaleHeight/2 - (i / 14) * scaleHeight;
            this.ctx.fillStyle = this.phColors[i];
            this.ctx.fillRect(x - scaleWidth/2 + 2, py - scaleHeight/14 + 1, scaleWidth - 4, scaleHeight/14 - 1);
        }

        // pH indicator
        const indicatorY = y + scaleHeight/2 - (this.ph / 14) * scaleHeight;
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.moveTo(x - scaleWidth/2 - 5, indicatorY);
        this.ctx.lineTo(x + scaleWidth/2 + 5, indicatorY);
        this.ctx.lineTo(x, indicatorY + 10);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.strokeStyle = '#1E293B';
        this.ctx.stroke();

        // Labels
        this.ctx.fillStyle = '#64748B';
        this.ctx.font = '10px Inter, sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.fillText('14', x + scaleWidth/2 + 8, y - scaleHeight/2 + 4);
        this.ctx.fillText('7', x + scaleWidth/2 + 8, y + 4);
        this.ctx.fillText('0', x + scaleWidth/2 + 8, y + scaleHeight/2 + 4);

        // Label
        this.ctx.save();
        this.ctx.translate(x + scaleWidth/2 + 35, y);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.textAlign = 'center';
        this.ctx.font = '12px Inter, sans-serif';
        this.ctx.fillText('Skala pH', 0, 0);
        this.ctx.restore();
    }

    updateInfoDisplay() {
        const phValue = document.getElementById('phValue');
        const phLabel = document.getElementById('phLabel');
        const ionConc = document.getElementById('ionConcentration');
        const hydroxideConc = document.getElementById('hydroxideConcentration');

        if (phValue) phValue.textContent = this.ph.toFixed(2);
        if (phLabel) {
            phLabel.textContent = this.getPHLabel(this.ph);
            phLabel.style.color = this.getPHColor(this.ph);
        }

        if (ionConc) {
            const h = Math.pow(10, -this.ph);
            ionConc.textContent = h < 0.001 ? h.toExponential(2) : h.toFixed(4);
        }

        if (hydroxideConc) {
            const oh = Math.pow(10, this.ph - 14);
            hydroxideConc.textContent = oh < 0.001 ? oh.toExponential(2) : oh.toFixed(4);
        }
    }
}

// Initialize simulation
window.addEventListener('load', () => {
    window.simulation = new PHLab('simCanvas');
});
