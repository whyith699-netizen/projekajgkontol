/**
 * DNA Replication Simulation
 * Animated visualization of DNA double helix and replication process
 */

class DNAReplication {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // DNA structure
        this.basePairs = [];
        this.numBasePairs = 40;
        this.helixHeight = 0;
        this.helixWidth = 80;
        this.twists = 3;

        // Animation
        this.time = 0;
        this.rotationAngle = 0;
        this.speed = 0.02;

        // Replication state
        this.isReplicating = false;
        this.replicationProgress = 0; // 0 to 1
        this.forkPosition = 0; // Position of replication fork

        // Nucleotide colors
        this.colors = {
            A: '#EF4444', // Adenine - Red
            T: '#3B82F6', // Thymine - Blue
            G: '#F59E0B', // Guanine - Orange
            C: '#10B981', // Cytosine - Green
            backbone: '#6366F1'
        };

        // Stage descriptions
        this.stages = [
            { name: 'Struktur DNA Normal', description: 'DNA double helix dengan base pair terhubung' },
            { name: 'Unwinding', description: 'Enzim helikase membuka double helix' },
            { name: 'Primer Binding', description: 'Primer RNA menempel pada template strand' },
            { name: 'Elongation', description: 'DNA polymerase menambahkan nukleotida baru' },
            { name: 'Replication Complete', description: 'Dua molekul DNA identik terbentuk' }
        ];

        this.currentStage = 0;

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.generateBasePairs();
        this.setupControls();
        this.animate();
    }

    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        this.canvas.width = wrapper.clientWidth;
        this.canvas.height = wrapper.clientHeight || 400;

        this.helixHeight = this.canvas.height * 0.7;
        this.centerX = this.canvas.width / 2;
        this.centerY = this.canvas.height / 2;
    }

    generateBasePairs() {
        this.basePairs = [];
        const bases = ['A', 'T', 'G', 'C'];
        const complements = { A: 'T', T: 'A', G: 'C', C: 'G' };

        for (let i = 0; i < this.numBasePairs; i++) {
            const base = bases[Math.floor(Math.random() * 4)];
            this.basePairs.push({
                base1: base,
                base2: complements[base],
                y: (i / this.numBasePairs) * this.helixHeight
            });
        }
    }

    setupControls() {
        // Play/Pause
        const playBtn = document.getElementById('playPause');
        if (playBtn) {
            playBtn.addEventListener('click', () => this.togglePlay());
        }

        // Start replication
        const replicateBtn = document.getElementById('startReplication');
        if (replicateBtn) {
            replicateBtn.addEventListener('click', () => this.startReplication());
        }

        // Reset
        const resetBtn = document.getElementById('resetDNA');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.reset());
        }

        // Speed control
        const speedSlider = document.getElementById('speedSlider');
        if (speedSlider) {
            speedSlider.addEventListener('input', (e) => {
                this.speed = parseFloat(e.target.value) * 0.02;
            });
        }
    }

    togglePlay() {
        const btn = document.getElementById('playPause');
        if (this.speed > 0) {
            this.speed = 0;
            if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><polygon points="5 3 19 12 5 21 5 3"/></svg> Putar';
        } else {
            this.speed = 0.02;
            if (btn) btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> Jeda';
        }
    }

    startReplication() {
        if (!this.isReplicating) {
            this.isReplicating = true;
            this.replicationProgress = 0;
            this.forkPosition = 0;
            this.currentStage = 1;
        }
    }

    reset() {
        this.isReplicating = false;
        this.replicationProgress = 0;
        this.forkPosition = 0;
        this.currentStage = 0;
        this.time = 0;
        this.generateBasePairs();
    }

    animate() {
        this.time += this.speed;
        this.rotationAngle = this.time * 2;

        if (this.isReplicating) {
            this.replicationProgress += this.speed * 0.5;
            this.forkPosition = this.replicationProgress * this.numBasePairs;

            if (this.replicationProgress >= 1) {
                this.replicationProgress = 1;
                this.forkPosition = this.numBasePairs;
                this.currentStage = 4;
            } else if (this.replicationProgress > 0.6) {
                this.currentStage = 3;
            } else if (this.replicationProgress > 0.2) {
                this.currentStage = 2;
            }

            // Auto-reset after completion
            if (this.replicationProgress >= 1 && this.speed > 0) {
                setTimeout(() => {
                    if (this.replicationProgress >= 1) {
                        this.reset();
                    }
                }, 2000);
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

        // Draw title
        this.ctx.fillStyle = '#1E293B';
        this.ctx.font = 'bold 18px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(this.stages[this.currentStage].name, width / 2, 25);

        // Draw DNA
        this.drawDNA();
    }

    drawDNA() {
        const startY = (this.canvas.height - this.helixHeight) / 2;
        const endY = startY + this.helixHeight;

        // Calculate replication fork region
        const forkY = startY + (this.forkPosition / this.numBasePairs) * this.helixHeight;

        for (let i = 0; i < this.numBasePairs; i++) {
            const pair = this.basePairs[i];
            const y = startY + pair.y;

            // Calculate twist angle at this position
            const twistAngle = (i / this.numBasePairs) * this.twists * Math.PI * 2 + this.rotationAngle;

            // Determine if this pair is being replicated
            const isReplicated = i < this.forkPosition;
            const isAtFork = Math.abs(i - this.forkPosition) < 2;

            // Calculate x positions for the two strands
            const separation = isAtFork ? this.helixWidth * (2 - Math.abs(i - this.forkPosition)) : this.helixWidth;
            const x1 = this.centerX + Math.sin(twistAngle) * separation;
            const x2 = this.centerX - Math.sin(twistAngle) * separation;

            // Calculate z-depth for layering
            const z1 = Math.cos(twistAngle);
            const z2 = -Math.cos(twistAngle);

            // Store drawing data
            pair.drawData = { x1, x2, y, z1, z2, separation, isReplicated, isAtFork };
        }

        // Sort by z-depth and draw
        const drawList = [];
        this.basePairs.forEach((pair, i) => {
            if (pair.drawData) {
                // Strand 1
                drawList.push({ ...pair.drawData, strand: 1, pairIndex: i });
                // Strand 2
                drawList.push({ ...pair.drawData, strand: 2, pairIndex: i });
            }
        });

        drawList.sort((a, b) => (a.strand === 1 ? a.z1 : a.z2) - (b.strand === 1 ? b.z1 : b.z2));

        drawList.forEach(item => {
            this.drawNucleotide(item);
        });

        // Draw replication fork indicator
        if (this.isReplicating && this.forkPosition < this.numBasePairs) {
            this.ctx.fillStyle = '#F59E0B';
            this.ctx.beginPath();
            this.ctx.arc(this.centerX, forkY, 15, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = 'bold 12px Inter, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('⚡', this.centerX, forkY + 4);
        }
    }

    drawNucleotide(item) {
        const pair = this.basePairs[item.pairIndex];
        const x = item.strand === 1 ? item.x1 : item.x2;
        const base = item.strand === 1 ? pair.base1 : pair.base2;
        const color = this.colors[base];

        // Draw backbone
        this.ctx.fillStyle = this.colors.backbone;
        this.ctx.beginPath();
        this.ctx.arc(x, item.y, 8, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw base
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x, item.y, 6, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw base letter
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 8px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(base, x, item.y);

        // Draw hydrogen bond if not at fork
        if (!item.isAtFork && !item.isReplicated) {
            this.ctx.strokeStyle = '#94A3B8';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([2, 2]);
            this.ctx.beginPath();
            this.ctx.moveTo(item.x1, item.y);
            this.ctx.lineTo(item.x2, item.y);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
    }

    updateUI() {
        // Update stage description
        const descEl = document.getElementById('stageDescription');
        if (descEl) {
            descEl.textContent = this.stages[this.currentStage].description;
        }

        // Update progress bar
        const progressEl = document.getElementById('replicationProgress');
        if (progressEl) {
            progressEl.style.width = `${this.replicationProgress * 100}%`;
        }

        // Update percentage
        const percentEl = document.getElementById('replicationPercent');
        if (percentEl) {
            percentEl.textContent = `${Math.round(this.replicationProgress * 100)}%`;
        }

        // Update base pair count
        const countEl = document.getElementById('basePairCount');
        if (countEl) {
            countEl.textContent = this.numBasePairs;
        }
    }
}

// Initialize simulation
window.addEventListener('load', () => {
    window.simulation = new DNAReplication('simCanvas');
});
