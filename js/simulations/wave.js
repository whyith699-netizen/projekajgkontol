/**
 * SimuLab - Wave Simulation
 * Interactive wave physics with superposition
 */

class WaveSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Wave parameters
        this.wave1 = { amp: 50, freq: 1, wavelength: 100 };
        this.wave2 = { amp: 50, freq: 1.5, wavelength: 80, enabled: false };
        
        // State
        this.isPlaying = true;
        this.time = 0;
        this.particles = [];
        
        // Display options
        this.showSum = true;
        this.showParticles = true;
        this.showEnvelope = false;
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupControls();
        this.updateInfo();
        this.animate();
    }
    
    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        this.canvas.width = wrapper.clientWidth;
        this.canvas.height = wrapper.clientHeight;
        this.initParticles();
    }
    
    initParticles() {
        this.particles = [];
        for (let i = 0; i < 30; i++) {
            this.particles.push({
                x: (i / 30) * this.canvas.width,
                baseY: this.canvas.height / 2
            });
        }
    }
    
    setupControls() {
        // Wave 1 controls
        this.bindSlider('amp1Slider', 'amp1Value', (v) => {
            this.wave1.amp = parseFloat(v);
            return `${v} px`;
        });
        this.bindSlider('freq1Slider', 'freq1Value', (v) => {
            this.wave1.freq = parseFloat(v);
            this.updateInfo();
            return `${parseFloat(v).toFixed(1)} Hz`;
        });
        this.bindSlider('wave1Slider', 'wave1Value', (v) => {
            this.wave1.wavelength = parseFloat(v);
            this.updateInfo();
            return `${v} px`;
        });
        
        // Wave 2 controls
        this.bindSlider('amp2Slider', 'amp2Value', (v) => {
            this.wave2.amp = parseFloat(v);
            return `${v} px`;
        });
        this.bindSlider('freq2Slider', 'freq2Value', (v) => {
            this.wave2.freq = parseFloat(v);
            return `${parseFloat(v).toFixed(1)} Hz`;
        });
        this.bindSlider('wave2Slider', 'wave2Value', (v) => {
            this.wave2.wavelength = parseFloat(v);
            return `${v} px`;
        });
        
        // Checkboxes
        document.getElementById('wave2Enable').addEventListener('change', (e) => {
            this.wave2.enabled = e.target.checked;
            document.getElementById('wave2Controls').style.opacity = e.target.checked ? '1' : '0.5';
            document.getElementById('wave2Controls').style.pointerEvents = e.target.checked ? 'auto' : 'none';
        });
        
        document.getElementById('showSum').addEventListener('change', (e) => this.showSum = e.target.checked);
        document.getElementById('showParticles').addEventListener('change', (e) => this.showParticles = e.target.checked);
        document.getElementById('showEnvelope').addEventListener('change', (e) => this.showEnvelope = e.target.checked);
        
        // Buttons
        document.getElementById('playBtn').addEventListener('click', () => {
            this.isPlaying = !this.isPlaying;
            document.getElementById('playBtn').textContent = this.isPlaying ? '⏸️ Pause' : '▶️ Play';
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.time = 0;
            this.isPlaying = true;
            document.getElementById('playBtn').textContent = '⏸️ Pause';
        });
    }
    
    bindSlider(sliderId, valueId, formatter) {
        const slider = document.getElementById(sliderId);
        const display = document.getElementById(valueId);
        slider.addEventListener('input', (e) => {
            display.textContent = formatter(e.target.value);
        });
    }
    
    updateInfo() {
        const period = 1 / this.wave1.freq;
        const speed = this.wave1.freq * this.wave1.wavelength;
        document.getElementById('periodValue').textContent = period.toFixed(2) + ' s';
        document.getElementById('speedValue').textContent = speed.toFixed(0) + ' px/s';
    }
    
    getWaveY(x, wave, t) {
        const k = (2 * Math.PI) / wave.wavelength;
        const omega = 2 * Math.PI * wave.freq;
        return wave.amp * Math.sin(k * x - omega * t);
    }
    
    animate() {
        if (this.isPlaying) this.time += 0.016;
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
    
    draw() {
        const ctx = this.ctx;
        const centerY = this.canvas.height / 2;
        
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Background
        const bgGradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        bgGradient.addColorStop(0, '#1E293B');
        bgGradient.addColorStop(1, '#0F172A');
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawGrid();
        this.drawAxis(centerY);
        this.drawWave(this.wave1, '#3B82F6', 3);
        
        if (this.wave2.enabled) {
            this.drawWave(this.wave2, '#F97316', 3);
            if (this.showSum) this.drawSuperposition(centerY);
        }
        
        if (this.showEnvelope) this.drawEnvelope(centerY);
        if (this.showParticles) this.drawParticles(centerY);
        this.drawLabels();
    }
    
    drawGrid() {
        const ctx = this.ctx;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        
        for (let x = 0; x < this.canvas.width; x += 50) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.canvas.height); ctx.stroke();
        }
        for (let y = 0; y < this.canvas.height; y += 50) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.canvas.width, y); ctx.stroke();
        }
    }
    
    drawAxis(centerY) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.moveTo(0, centerY);
        ctx.lineTo(this.canvas.width, centerY);
        ctx.stroke();
    }
    
    drawWave(wave, color, lineWidth) {
        const ctx = this.ctx;
        const centerY = this.canvas.height / 2;
        
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        
        for (let x = 0; x <= this.canvas.width; x++) {
            const y = centerY - this.getWaveY(x, wave, this.time);
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    drawSuperposition(centerY) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = 3;
        
        for (let x = 0; x <= this.canvas.width; x++) {
            const y1 = this.getWaveY(x, this.wave1, this.time);
            const y2 = this.getWaveY(x, this.wave2, this.time);
            const y = centerY - (y1 + y2);
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    drawEnvelope(centerY) {
        const ctx = this.ctx;
        const maxAmp = this.wave2.enabled ? this.wave1.amp + this.wave2.amp : this.wave1.amp;
        
        ctx.strokeStyle = 'rgba(147, 51, 234, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        
        ctx.beginPath();
        ctx.moveTo(0, centerY - maxAmp);
        ctx.lineTo(this.canvas.width, centerY - maxAmp);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, centerY + maxAmp);
        ctx.lineTo(this.canvas.width, centerY + maxAmp);
        ctx.stroke();
        
        ctx.setLineDash([]);
    }
    
    drawParticles(centerY) {
        const ctx = this.ctx;
        
        this.particles.forEach(p => {
            let totalY = this.getWaveY(p.x, this.wave1, this.time);
            if (this.wave2.enabled) totalY += this.getWaveY(p.x, this.wave2, this.time);
            
            const y = centerY - totalY;
            
            const gradient = ctx.createRadialGradient(p.x, y, 0, p.x, y, 15);
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.beginPath();
            ctx.fillStyle = gradient;
            ctx.arc(p.x, y, 15, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.beginPath();
            ctx.fillStyle = '#FFFFFF';
            ctx.arc(p.x, y, 5, 0, Math.PI * 2);
            ctx.fill();
        });
    }
    
    drawLabels() {
        const ctx = this.ctx;
        ctx.font = '14px Inter';
        
        ctx.fillStyle = '#3B82F6';
        ctx.fillText('● Gelombang 1', 20, 30);
        
        if (this.wave2.enabled) {
            ctx.fillStyle = '#F97316';
            ctx.fillText('● Gelombang 2', 20, 50);
            if (this.showSum) {
                ctx.fillStyle = '#22C55E';
                ctx.fillText('● Superposisi', 20, 70);
            }
        }
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillText(`t = ${this.time.toFixed(2)}s`, this.canvas.width - 100, 30);
    }
}

// Initialize on load
window.addEventListener('load', () => new WaveSimulation('simCanvas'));
