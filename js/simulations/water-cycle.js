/**
 * Water Cycle Simulation
 * Animated visualization of the water cycle with interactive elements
 */

class WaterCycleSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Animation particles
        this.waterParticles = [];
        this.cloudParticles = [];
        this.rainParticles = [];
        this.snowParticles = [];

        // Water cycle stages
        this.stages = [
            { id: 'evaporation', name: 'Evaporasi', description: 'Air berubah menjadi uap dari panas matahari', x: 0.15, y: 0.7 },
            { id: 'condensation', name: 'Kondensasi', description: 'Uap air mendingin dan membentuk awan', x: 0.35, y: 0.3 },
            { id: 'precipitation', name: 'Presipitasi', description: 'Air jatuh sebagai hujan atau salju', x: 0.65, y: 0.3 },
            { id: 'collection', name: 'Akumulasi', description: 'Air mengalir ke sungai dan laut', x: 0.85, y: 0.7 }
        ];

        this.selectedStage = null;
        this.showLabels = true;
        this.animationSpeed = 1;

        // Sun animation
        this.sunAngle = 0;

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.initParticles();
        this.setupControls();
        this.setupCanvasInteraction();
        this.animate();
    }

    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        this.canvas.width = wrapper.clientWidth;
        this.canvas.height = wrapper.clientHeight || 400;
    }

    initParticles() {
        // Water evaporation particles
        for (let i = 0; i < 50; i++) {
            this.waterParticles.push({
                x: Math.random() * this.canvas.width * 0.3,
                y: this.canvas.height * 0.7 + Math.random() * 50,
                vx: (Math.random() - 0.3) * 2,
                vy: -Math.random() * 2 - 1,
                size: Math.random() * 4 + 2,
                alpha: Math.random() * 0.5 + 0.3
            });
        }

        // Cloud particles
        for (let i = 0; i < 30; i++) {
            this.cloudParticles.push({
                x: this.canvas.width * 0.4 + Math.random() * this.canvas.width * 0.3,
                y: this.canvas.height * 0.15 + Math.random() * 50,
                size: Math.random() * 30 + 20
            });
        }
    }

    setupControls() {
        // Toggle labels
        const labelToggle = document.getElementById('toggleLabels');
        if (labelToggle) {
            labelToggle.addEventListener('click', () => {
                this.showLabels = !this.showLabels;
                labelToggle.textContent = this.showLabels ? 'Sembunyikan Label' : 'Tampilkan Label';
            });
        }

        // Speed control
        const speedSlider = document.getElementById('speedSlider');
        if (speedSlider) {
            speedSlider.addEventListener('input', (e) => {
                this.animationSpeed = parseFloat(e.target.value);
            });
        }

        // Stage info buttons
        this.stages.forEach((stage, index) => {
            const btn = document.getElementById(`stage${index}`);
            if (btn) {
                btn.addEventListener('click', () => {
                    this.selectedStage = this.selectedStage === stage ? null : stage;
                    this.updateInfoPanel();
                });
            }
        });
    }

    setupCanvasInteraction() {
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) / this.canvas.width;
            const y = (e.clientY - rect.top) / this.canvas.height;

            // Check if clicking near a stage
            this.stages.forEach(stage => {
                const dist = Math.sqrt(Math.pow(x - stage.x, 2) + Math.pow(y - stage.y, 2));
                if (dist < 0.1) {
                    this.selectedStage = this.selectedStage === stage ? null : stage;
                    this.updateInfoPanel();
                }
            });
        });

        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) / this.canvas.width;
            const y = (e.clientY - rect.top) / this.canvas.height;

            let hovering = false;
            this.stages.forEach(stage => {
                const dist = Math.sqrt(Math.pow(x - stage.x, 2) + Math.pow(y - stage.y, 2));
                if (dist < 0.1) hovering = true;
            });

            this.canvas.style.cursor = hovering ? 'pointer' : 'default';
        });
    }

    updateInfoPanel() {
        const nameEl = document.getElementById('stageName');
        const descEl = document.getElementById('stageDescription');

        if (this.selectedStage && nameEl && descEl) {
            nameEl.textContent = this.selectedStage.name;
            descEl.textContent = this.selectedStage.description;
        } else if (nameEl && descEl) {
            nameEl.textContent = 'Siklus Air';
            descEl.textContent = 'Klik pada tahapan untuk detail';
        }
    }

    animate() {
        this.sunAngle += 0.01 * this.animationSpeed;

        // Update evaporation particles
        this.waterParticles.forEach(p => {
            p.x += p.vx * this.animationSpeed;
            p.y += p.vy * this.animationSpeed;

            // Reset if reached cloud level
            if (p.y < this.canvas.height * 0.3) {
                p.x = Math.random() * this.canvas.width * 0.3;
                p.y = this.canvas.height * 0.7 + Math.random() * 50;
            }
        });

        // Generate rain
        if (Math.random() < 0.3 * this.animationSpeed) {
            this.rainParticles.push({
                x: this.canvas.width * 0.5 + Math.random() * this.canvas.width * 0.3,
                y: this.canvas.height * 0.25,
                vy: Math.random() * 3 + 2,
                length: Math.random() * 10 + 5
            });
        }

        // Update rain
        this.rainParticles = this.rainParticles.filter(p => {
            p.y += p.vy * this.animationSpeed;
            return p.y < this.canvas.height * 0.75;
        });

        this.draw();
        requestAnimationFrame(() => this.animate());
    }

    draw() {
        const { width, height } = this.canvas;

        // Clear canvas
        // Sky gradient
        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, height);
        skyGradient.addColorStop(0, '#38BDF8');
        skyGradient.addColorStop(1, '#BAE6FD');
        this.ctx.fillStyle = skyGradient;
        this.ctx.fillRect(0, 0, width, height);

        // Sun
        this.drawSun();

        // Mountains
        this.drawMountains();

        // Ocean
        this.drawOcean();

        // Land
        this.drawLand();

        // Evaporation effect
        this.drawEvaporation();

        // Clouds
        this.drawClouds();

        // Rain
        this.drawRain();

        // Rivers/flow
        this.drawWaterFlow();

        // Stage indicators
        if (this.showLabels) {
            this.drawStageIndicators();
        }
    }

    drawSun() {
        const sunX = this.canvas.width * 0.2;
        const sunY = this.canvas.height * 0.15;

        // Sun rays
        this.ctx.save();
        this.ctx.translate(sunX, sunY);
        this.ctx.rotate(this.sunAngle);

        this.ctx.strokeStyle = '#FCD34D';
        this.ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
            this.ctx.rotate(Math.PI / 6);
            this.ctx.beginPath();
            this.ctx.moveTo(35, 0);
            this.ctx.lineTo(50, 0);
            this.ctx.stroke();
        }

        this.ctx.restore();

        // Sun body
        const sunGradient = this.ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 35);
        sunGradient.addColorStop(0, '#FEF08A');
        sunGradient.addColorStop(1, '#F59E0B');
        this.ctx.fillStyle = sunGradient;
        this.ctx.beginPath();
        this.ctx.arc(sunX, sunY, 35, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawMountains() {
        this.ctx.fillStyle = '#94A3B8';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.canvas.height * 0.75);
        this.ctx.lineTo(this.canvas.width * 0.25, this.canvas.height * 0.45);
        this.ctx.lineTo(this.canvas.width * 0.4, this.canvas.height * 0.6);
        this.ctx.lineTo(this.canvas.width * 0.55, this.canvas.height * 0.4);
        this.ctx.lineTo(this.canvas.width * 0.75, this.canvas.height * 0.65);
        this.ctx.lineTo(this.canvas.width, this.canvas.height * 0.5);
        this.ctx.lineTo(this.canvas.width, this.canvas.height * 0.75);
        this.ctx.closePath();
        this.ctx.fill();

        // Snow caps
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width * 0.2, this.canvas.height * 0.52);
        this.ctx.lineTo(this.canvas.width * 0.25, this.canvas.height * 0.45);
        this.ctx.lineTo(this.canvas.width * 0.3, this.canvas.height * 0.52);
        this.ctx.closePath();
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width * 0.5, this.canvas.height * 0.47);
        this.ctx.lineTo(this.canvas.width * 0.55, this.canvas.height * 0.4);
        this.ctx.lineTo(this.canvas.width * 0.6, this.canvas.height * 0.47);
        this.ctx.closePath();
        this.ctx.fill();
    }

    drawOcean() {
        const oceanY = this.canvas.height * 0.75;

        // Ocean gradient
        const oceanGradient = this.ctx.createLinearGradient(0, oceanY, 0, this.canvas.height);
        oceanGradient.addColorStop(0, '#0EA5E9');
        oceanGradient.addColorStop(1, '#0369A1');
        this.ctx.fillStyle = oceanGradient;
        this.ctx.fillRect(0, oceanY, this.canvas.width, this.canvas.height - oceanY);

        // Waves
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 5; i++) {
            const waveY = oceanY + 10 + i * 15;
            const offset = Math.sin(this.sunAngle * 2 + i) * 10;

            this.ctx.beginPath();
            this.ctx.moveTo(0, waveY);
            for (let x = 0; x <= this.canvas.width; x += 20) {
                this.ctx.lineTo(x, waveY + Math.sin((x + offset) * 0.02) * 5);
            }
            this.ctx.lineTo(this.canvas.width, waveY + 20);
            this.ctx.lineTo(0, waveY + 20);
            this.ctx.closePath();
            this.ctx.fill();
        }
    }

    drawLand() {
        this.ctx.fillStyle = '#86EFAC';
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width * 0.6, this.canvas.height * 0.75);
        this.ctx.quadraticCurveTo(
            this.canvas.width * 0.7,
            this.canvas.height * 0.65,
            this.canvas.width * 0.85,
            this.canvas.height * 0.7
        );
        this.ctx.lineTo(this.canvas.width, this.canvas.height * 0.72);
        this.ctx.lineTo(this.canvas.width, this.canvas.height * 0.75);
        this.ctx.closePath();
        this.ctx.fill();
    }

    drawEvaporation() {
        this.waterParticles.forEach(p => {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Rising arrows
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        const arrowAnim = (Math.sin(this.sunAngle * 2) + 1) / 2;

        for (let i = 0; i < 3; i++) {
            const ax = this.canvas.width * 0.1 + i * 40;
            const ay = this.canvas.height * 0.65 - arrowAnim * 20;

            this.ctx.beginPath();
            this.ctx.moveTo(ax, ay + 20);
            this.ctx.lineTo(ax, ay);
            this.ctx.lineTo(ax - 5, ay + 8);
            this.ctx.moveTo(ax, ay);
            this.ctx.lineTo(ax + 5, ay + 8);
            this.ctx.stroke();
        }
    }

    drawClouds() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';

        this.cloudParticles.forEach(p => {
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Main cloud cluster
        this.ctx.fillStyle = '#FFFFFF';
        this.drawCloudShape(this.canvas.width * 0.5, this.canvas.height * 0.2, 1);
        this.drawCloudShape(this.canvas.width * 0.6, this.canvas.height * 0.22, 0.8);
        this.drawCloudShape(this.canvas.width * 0.4, this.canvas.height * 0.22, 0.8);
    }

    drawCloudShape(x, y, scale) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, 30 * scale, 0, Math.PI * 2);
        this.ctx.arc(x + 25 * scale, y - 10 * scale, 25 * scale, 0, Math.PI * 2);
        this.ctx.arc(x + 50 * scale, y, 30 * scale, 0, Math.PI * 2);
        this.ctx.arc(x + 25 * scale, y + 10 * scale, 20 * scale, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawRain() {
        this.ctx.strokeStyle = '#60A5FA';
        this.ctx.lineWidth = 2;

        this.rainParticles.forEach(p => {
            this.ctx.beginPath();
            this.ctx.moveTo(p.x, p.y);
            this.ctx.lineTo(p.x, p.y + p.length);
            this.ctx.stroke();
        });
    }

    drawWaterFlow() {
        // River from land to ocean
        this.ctx.strokeStyle = '#0EA5E9';
        this.ctx.lineWidth = 8;
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width * 0.75, this.canvas.height * 0.72);
        this.ctx.quadraticCurveTo(
            this.canvas.width * 0.8,
            this.canvas.height * 0.75,
            this.canvas.width * 0.85,
            this.canvas.height * 0.78
        );
        this.ctx.stroke();

        // Flow animation
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        const flowOffset = (this.sunAngle * 20) % 20;
        for (let i = 0; i < 3; i++) {
            const t = ((i / 3) * 0.1 + flowOffset / this.canvas.width);
            const x = this.canvas.width * (0.75 + t * 0.1);
            const y = this.canvas.height * 0.72 + t * 0.06;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 4, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawStageIndicators() {
        this.stages.forEach(stage => {
            const x = stage.x * this.canvas.width;
            const y = stage.y * this.canvas.height;
            const isSelected = this.selectedStage === stage;

            // Indicator circle
            this.ctx.fillStyle = isSelected ? '#F59E0B' : 'rgba(255, 255, 255, 0.8)';
            this.ctx.strokeStyle = isSelected ? '#B45309' : '#64748B';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 20, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();

            // Stage number
            this.ctx.fillStyle = '#1E293B';
            this.ctx.font = 'bold 14px Inter, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText((this.stages.indexOf(stage) + 1).toString(), x, y);

            // Stage label
            this.ctx.fillStyle = '#1E293B';
            this.ctx.font = '12px Inter, sans-serif';
            this.ctx.fillText(stage.name, x, y + 35);
        });
    }
}

// Initialize simulation
window.addEventListener('load', () => {
    window.simulation = new WaterCycleSimulation('simCanvas');
});
