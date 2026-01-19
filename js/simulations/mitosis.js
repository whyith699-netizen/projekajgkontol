/**
 * Cell Division (Mitosis) Simulation
 * Animated visualization of mitosis stages
 */

class MitosisSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Cell properties
        this.cellRadius = 120;
        this.nucleusRadius = 50;
        this.chromosomes = [];

        // Animation
        this.time = 0;
        this.speed = 0.3;

        // Stages: interphase, prophase, metaphase, anaphase, telophase, cytokinesis
        this.currentStage = 'interphase';
        this.stageProgress = 0; // 0 to 1 within current stage

        this.stages = [
            { id: 'interphase', name: 'Interphase', description: 'Sel tumbuh dan DNA direplikasi', duration: 3 },
            { id: 'prophase', name: 'Profase', description: 'Kromatin mengkondensasi menjadi kromosom', duration: 3 },
            { id: 'metaphase', name: 'Metafase', description: 'Kromosom berbaris di tengah sel', duration: 2.5 },
            { id: 'anaphase', name: 'Anafase', description: 'Kromatid saudara terpisah', duration: 2.5 },
            { id: 'telophase', name: 'Telofase', description: 'Dua nukleus baru terbentuk', duration: 3 },
            { id: 'cytokinesis', name: 'Sitokinesis', description: 'Sitoplasma terbagi menjadi dua', duration: 2 }
        ];

        this.stageIndex = 0;
        this.autoPlay = true;

        // Initialize chromosomes
        this.initChromosomes();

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

        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
    }

    initChromosomes() {
        this.chromosomes = [];
        const numPairs = 4;

        for (let i = 0; i < numPairs; i++) {
            this.chromosomes.push({
                id: i,
                x: 0,
                y: (i - numPairs/2) * 15,
                angle: Math.random() * Math.PI * 2,
                color: `hsl(${(i * 60) % 360}, 70%, 50%)`,
                sisterSeparation: 0, // 0 = together, 1 = fully separated
                condensed: 0 // 0 = chromatin, 1 = condensed chromosomes
            });
        }
    }

    setupControls() {
        // Stage selector
        const stageSelect = document.getElementById('stageSelect');
        if (stageSelect) {
            this.stages.forEach((stage, index) => {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = stage.name;
                stageSelect.appendChild(option);
            });

            stageSelect.addEventListener('change', (e) => {
                this.jumpToStage(parseInt(e.target.value));
            });
        }

        // Play/Pause
        const playBtn = document.getElementById('playPause');
        if (playBtn) {
            playBtn.addEventListener('click', () => this.togglePlay());
        }

        // Speed control
        const speedSlider = document.getElementById('speedSlider');
        if (speedSlider) {
            speedSlider.addEventListener('input', (e) => {
                this.speed = parseFloat(e.target.value) * 0.5;
            });
        }

        // Step buttons
        const prevBtn = document.getElementById('prevStage');
        const nextBtn = document.getElementById('nextStage');
        if (prevBtn) prevBtn.addEventListener('click', () => this.prevStage());
        if (nextBtn) nextBtn.addEventListener('click', () => this.nextStage());

        // Reset
        const resetBtn = document.getElementById('resetMitosis');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.reset());
        }
    }

    togglePlay() {
        this.autoPlay = !this.autoPlay;
        const btn = document.getElementById('playPause');
        if (btn) {
            btn.innerHTML = this.autoPlay ?
                '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Jeda' :
                '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><polygon points="5 3 19 12 5 21 5 3"/></svg> Putar';
        }
    }

    jumpToStage(index) {
        this.stageIndex = index;
        this.currentStage = this.stages[index].id;
        this.stageProgress = 0;
        this.autoPlay = false;
    }

    nextStage() {
        this.stageIndex = (this.stageIndex + 1) % this.stages.length;
        this.currentStage = this.stages[this.stageIndex].id;
        this.stageProgress = 0;
    }

    prevStage() {
        this.stageIndex = (this.stageIndex - 1 + this.stages.length) % this.stages.length;
        this.currentStage = this.stages[this.stageIndex].id;
        this.stageProgress = 0;
    }

    reset() {
        this.stageIndex = 0;
        this.currentStage = 'interphase';
        this.stageProgress = 0;
        this.initChromosomes();
        this.autoPlay = true;
    }

    animate() {
        if (this.autoPlay) {
            this.time += 0.016 * this.speed;
            const currentStage = this.stages[this.stageIndex];
            const stageDuration = currentStage.duration;

            this.stageProgress += 0.016 * this.speed / stageDuration;

            if (this.stageProgress >= 1) {
                this.stageProgress = 0;
                this.stageIndex = (this.stageIndex + 1) % this.stages.length;
                this.currentStage = this.stages[this.stageIndex].id;
            }
        }

        this.draw();
        this.updateUI();
        requestAnimationFrame(() => this.animate());
    }

    draw() {
        const { width, height } = this.canvas;

        // Clear canvas
        this.ctx.fillStyle = '#F8FAFC';
        this.ctx.fillRect(0, 0, width, height);

        // Draw based on current stage
        switch (this.currentStage) {
            case 'interphase':
                this.drawInterphase();
                break;
            case 'prophase':
                this.drawProphase();
                break;
            case 'metaphase':
                this.drawMetaphase();
                break;
            case 'anaphase':
                this.drawAnaphase();
                break;
            case 'telophase':
                this.drawTelophase();
                break;
            case 'cytokinesis':
                this.drawCytokinesis();
                break;
        }
    }

    drawCell(radius = this.cellRadius, nucleus = true) {
        // Cell membrane
        this.ctx.fillStyle = 'rgba(16, 185, 129, 0.3)';
        this.ctx.strokeStyle = '#10B981';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Cytoplasm texture
        this.ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2 + this.time;
            const dist = radius * 0.7;
            const x = this.centerX + Math.cos(angle) * dist;
            const y = this.centerY + Math.sin(angle) * dist;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 5, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Nucleus
        if (nucleus) {
            this.ctx.fillStyle = 'rgba(99, 102, 241, 0.4)';
            this.ctx.strokeStyle = '#6366F1';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(this.centerX, this.centerY, this.nucleusRadius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        }
    }

    drawInterphase() {
        this.drawCell();

        // Draw chromatin (loose DNA)
        this.ctx.strokeStyle = '#6366F1';
        this.ctx.lineWidth = 2;
        this.chromosomes.forEach((chrom, i) => {
            const angle = chrom.angle + this.time * 0.5;
            const x = this.centerX + Math.cos(angle) * 30;
            const y = this.centerY + Math.sin(angle) * 30;

            this.ctx.beginPath();
            this.ctx.moveTo(x - 10, y - 10);
            this.ctx.bezierCurveTo(x, y - 15, x, y + 15, x + 10, y + 10);
            this.ctx.stroke();
        });

        // Nucleolus
        this.ctx.fillStyle = '#8B5CF6';
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 15, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawProphase() {
        this.drawCell();

        // Chromosomes condensing
        this.chromosomes.forEach((chrom, i) => {
            const condensed = Math.min(1, this.stageProgress * 2);
            const angle = chrom.angle + (this.stageProgress * Math.PI);

            const x = this.centerX + Math.cos(angle) * (20 + condensed * 20);
            const y = this.centerY + chrom.y * (1 - condensed * 0.5);

            this.drawChromosome(x, y, chrom.color, condensed);

            if (condensed < 0.5) {
                // Draw chromatin transitioning
                this.ctx.strokeStyle = '#6366F1';
                this.ctx.lineWidth = 2;
                this.ctx.globalAlpha = 1 - condensed * 2;
                this.ctx.beginPath();
                this.ctx.arc(this.centerX, this.centerY, 25 + i * 10, 0, Math.PI * 2);
                this.ctx.stroke();
                this.ctx.globalAlpha = 1;
            }
        });

        // Nuclear envelope breaking down
        if (this.stageProgress > 0.5) {
            this.ctx.strokeStyle = '#6366F1';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.arc(this.centerX, this.centerY, this.nucleusRadius, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
    }

    drawMetaphase() {
        this.drawCell(this.cellRadius, false);

        // Spindle fibers
        this.drawSpindleFibers();

        // Chromosomes aligned at metaphase plate
        this.chromosomes.forEach((chrom, i) => {
            const targetY = this.centerY + chrom.y;
            const x = this.centerX;

            // Animate to center
            const startX = this.centerX + Math.cos(chrom.angle) * 50;
            const progress = this.easeInOut(this.stageProgress);
            const currentX = startX + (x - startX) * progress;

            this.drawChromosomePair(currentX, targetY, chrom.color);
        });
    }

    drawAnaphase() {
        this.drawCell(this.cellRadius, false);

        // Spindle fibers
        this.drawSpindleFibers();

        // Chromosomes separating
        this.chromosomes.forEach((chrom, i) => {
            const separation = this.stageProgress * 80;
            const y = this.centerY + chrom.y;

            // Left chromatid
            this.drawSingleChromatid(this.centerX - separation, y, chrom.color);

            // Right chromatid
            this.drawSingleChromatid(this.centerX + separation, y, chrom.color);
        });
    }

    drawTelophase() {
        // Two nuclei forming
        const separation = this.stageProgress * 100;

        // Left cell part
        this.ctx.fillStyle = 'rgba(16, 185, 129, 0.3)';
        this.ctx.strokeStyle = '#10B981';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.ellipse(this.centerX - separation/2, this.centerY, this.cellRadius * 0.8, this.cellRadius, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Right cell part
        this.ctx.beginPath();
        this.ctx.ellipse(this.centerX + separation/2, this.centerY, this.cellRadius * 0.8, this.cellRadius, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Nuclear envelopes reforming
        [this.centerX - separation, this.centerX + separation].forEach((x, i) => {
            this.ctx.fillStyle = 'rgba(99, 102, 241, 0.4)';
            this.ctx.strokeStyle = '#6366F1';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(x, this.centerY, this.nucleusRadius * 0.8, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        });

        // Chromosomes in each nucleus
        this.chromosomes.forEach((chrom, i) => {
            const y = this.centerY + chrom.y * 0.5;

            this.drawSingleChromatid(this.centerX - separation, y, chrom.color, 0.6);
            this.drawSingleChromatid(this.centerX + separation, y, chrom.color, 0.6);
        });
    }

    drawCytokinesis() {
        const progress = this.stageProgress;
        const separation = 100 + progress * 80;

        // Cleavage furrow deepening
        this.ctx.fillStyle = 'rgba(16, 185, 129, 0.3)';
        this.ctx.strokeStyle = '#10B981';
        this.ctx.lineWidth = 3;

        // Left daughter cell
        this.ctx.beginPath();
        this.ctx.ellipse(this.centerX - separation/2 - 30, this.centerY, this.cellRadius * 0.7, this.cellRadius * 0.9, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Right daughter cell
        this.ctx.beginPath();
        this.ctx.ellipse(this.centerX + separation/2 + 30, this.centerY, this.cellRadius * 0.7, this.cellRadius * 0.9, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Nuclei
        [this.centerX - separation/2 - 30, this.centerX + separation/2 + 30].forEach(x => {
            this.ctx.fillStyle = 'rgba(99, 102, 241, 0.4)';
            this.ctx.strokeStyle = '#6366F1';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(x, this.centerY, this.nucleusRadius * 0.7, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
        });

        // Chromosomes (decondensing)
        this.chromosomes.forEach((chrom, i) => {
            const y = this.centerY + chrom.y * 0.4;
            this.drawSingleChromatid(this.centerX - separation/2 - 30, y, chrom.color, 0.5);
            this.drawSingleChromatid(this.centerX + separation/2 + 30, y, chrom.color, 0.5);
        });
    }

    drawSpindleFibers() {
        this.ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
        this.ctx.lineWidth = 1;

        // Centrosomes
        const centrosomeY = this.cellRadius * 0.8;

        // Top spindle
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, this.centerY - centrosomeY);
        this.ctx.lineTo(this.centerX, this.centerY);
        this.ctx.stroke();

        // Bottom spindle
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, this.centerY + centrosomeY);
        this.ctx.lineTo(this.centerX, this.centerY);
        this.ctx.stroke();

        // Centrosomes
        this.ctx.fillStyle = '#F59E0B';
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY - centrosomeY, 12, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY + centrosomeY, 12, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawChromosome(x, y, color, condensed = 1) {
        const scale = 0.5 + condensed * 0.5;

        this.ctx.fillStyle = color;
        this.ctx.strokeStyle = '#1E293B';
        this.ctx.lineWidth = 1;

        // X shape chromosome
        this.ctx.beginPath();
        this.ctx.moveTo(x - 15 * scale, y - 15 * scale);
        this.ctx.lineTo(x + 15 * scale, y + 15 * scale);
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.moveTo(x + 15 * scale, y - 15 * scale);
        this.ctx.lineTo(x - 15 * scale, y + 15 * scale);
        this.ctx.stroke();

        // Centromere
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 4 * scale, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();
    }

    drawChromosomePair(x, y, color) {
        // Draw as paired chromatids
        this.drawSingleChromatid(x - 5, y, color);
        this.drawSingleChromatid(x + 5, y, color);

        // Centromere connection
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = '#1E293B';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
    }

    drawSingleChromatid(x, y, color, scale = 1) {
        this.ctx.fillStyle = color;
        this.ctx.strokeStyle = '#1E293B';
        this.ctx.lineWidth = 1;

        this.ctx.beginPath();
        this.ctx.ellipse(x, y, 6 * scale, 12 * scale, Math.PI / 4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();
    }

    easeInOut(t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    updateUI() {
        const stageSelect = document.getElementById('stageSelect');
        if (stageSelect) {
            stageSelect.value = this.stageIndex;
        }

        const stageName = document.getElementById('stageName');
        if (stageName) {
            stageName.textContent = this.stages[this.stageIndex].name;
        }

        const stageDesc = document.getElementById('stageDescription');
        if (stageDesc) {
            stageDesc.textContent = this.stages[this.stageIndex].description;
        }

        const progressFill = document.getElementById('stageProgress');
        if (progressFill) {
            progressFill.style.width = `${this.stageProgress * 100}%`;
        }
    }
}

// Initialize simulation
window.addEventListener('load', () => {
    window.simulation = new MitosisSimulation('simCanvas');
});
