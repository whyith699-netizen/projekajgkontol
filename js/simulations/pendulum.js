/**
 * SimuLab - Pendulum Simulation
 * Simple harmonic motion with energy visualization
 */

class PendulumSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Parameters
        this.length = 200; // cm
        this.mass = 1.0;
        this.initialAngle = 30;
        this.gravity = 9.8;
        this.damping = 0;
        
        // State
        this.angle = 30 * Math.PI / 180;
        this.angularVelocity = 0;
        this.isPlaying = true;
        this.trail = [];
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupControls();
        this.updatePeriod();
        this.reset();
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight;
    }
    
    setupControls() {
        this.bindSlider('lengthSlider', 'lengthValue', (v) => { this.length = parseFloat(v); this.updatePeriod(); return `${v} cm`; });
        this.bindSlider('massSlider', 'massValue', (v) => { this.mass = parseFloat(v); return `${parseFloat(v).toFixed(1)} kg`; });
        this.bindSlider('angleSlider', 'angleValue', (v) => { this.initialAngle = parseFloat(v); this.reset(); return `${v}°`; });
        this.bindSlider('gravitySlider', 'gravityValue', (v) => { this.gravity = parseFloat(v); this.updatePeriod(); return `${parseFloat(v).toFixed(1)} m/s²`; });
        this.bindSlider('dampingSlider', 'dampingValue', (v) => { this.damping = parseFloat(v); return `${Math.round(v * 1000)}%`; });
        
        document.getElementById('playBtn').addEventListener('click', () => {
            this.isPlaying = !this.isPlaying;
            document.getElementById('playBtn').textContent = this.isPlaying ? '⏸️ Pause' : '▶️ Play';
        });
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
    }
    
    bindSlider(id, valueId, handler) {
        document.getElementById(id).addEventListener('input', (e) => {
            document.getElementById(valueId).textContent = handler(e.target.value);
        });
    }
    
    updatePeriod() {
        const L = this.length / 100;
        const T = 2 * Math.PI * Math.sqrt(L / this.gravity);
        const f = 1 / T;
        document.getElementById('periodValue').textContent = T.toFixed(2) + ' s';
        document.getElementById('freqValue').textContent = f.toFixed(2) + ' Hz';
    }
    
    reset() {
        this.angle = this.initialAngle * Math.PI / 180;
        this.angularVelocity = 0;
        this.trail = [];
        this.isPlaying = true;
        document.getElementById('playBtn').textContent = '⏸️ Pause';
    }
    
    simulate() {
        if (!this.isPlaying) return;
        
        const dt = 0.016;
        const L = this.length / 100;
        const angularAccel = -(this.gravity / L) * Math.sin(this.angle);
        
        this.angularVelocity += angularAccel * dt;
        this.angularVelocity *= (1 - this.damping);
        this.angle += this.angularVelocity * dt;
    }
    
    animate() {
        this.simulate();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
    
    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Background
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#FEF3C7');
        gradient.addColorStop(1, '#FDE68A');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        const pivotX = this.canvas.width / 2;
        const pivotY = 80;
        const scale = Math.min(this.canvas.width, this.canvas.height) / 500;
        const ropeLength = this.length * scale;
        
        const bobX = pivotX + Math.sin(this.angle) * ropeLength;
        const bobY = pivotY + Math.cos(this.angle) * ropeLength;
        
        // Trail
        this.trail.push({ x: bobX, y: bobY });
        if (this.trail.length > 100) this.trail.shift();
        
        this.drawTrail();
        this.drawPivot(pivotX, pivotY);
        this.drawRope(pivotX, pivotY, bobX, bobY);
        this.drawBob(bobX, bobY, pivotY + ropeLength);
        this.drawAngleArc(pivotX, pivotY);
        this.updateData(pivotY + ropeLength);
    }
    
    drawTrail() {
        if (this.trail.length < 2) return;
        const ctx = this.ctx;
        
        for (let i = 0; i < this.trail.length - 1; i++) {
            ctx.globalAlpha = i / this.trail.length;
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(234, 88, 12, 0.3)';
            ctx.lineWidth = 2;
            ctx.moveTo(this.trail[i].x, this.trail[i].y);
            ctx.lineTo(this.trail[i + 1].x, this.trail[i + 1].y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }
    
    drawPivot(x, y) {
        const ctx = this.ctx;
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawRope(x1, y1, x2, y2) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 3;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    
    drawBob(x, y, groundY) {
        const ctx = this.ctx;
        const bobRadius = 20 + this.mass * 5;
        
        // Shadow
        ctx.beginPath();
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.ellipse(x, groundY + 20, 25, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Bob gradient
        const grad = ctx.createRadialGradient(x - 5, y - 5, 0, x, y, bobRadius);
        grad.addColorStop(0, '#F59E0B');
        grad.addColorStop(0.7, '#D97706');
        grad.addColorStop(1, '#B45309');
        
        ctx.beginPath();
        ctx.fillStyle = grad;
        ctx.arc(x, y, bobRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Highlight
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.arc(x - bobRadius/3, y - bobRadius/3, bobRadius/3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawAngleArc(pivotX, pivotY) {
        const ctx = this.ctx;
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(pivotX, pivotY + 60);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, 40, Math.PI/2 - this.angle, Math.PI/2);
        ctx.stroke();
    }
    
    updateData(groundY) {
        const angleDeg = this.angle * 180 / Math.PI;
        const L = this.length / 100;
        const velocity = this.angularVelocity * L;
        const h = L * (1 - Math.cos(this.angle));
        const PE = this.mass * this.gravity * h;
        const KE = 0.5 * this.mass * velocity * velocity;
        const totalE = PE + KE;
        
        document.getElementById('currentAngle').textContent = angleDeg.toFixed(1) + '°';
        document.getElementById('currentVel').textContent = Math.abs(velocity).toFixed(2) + ' m/s';
        document.getElementById('keValue').textContent = KE.toFixed(2) + ' J';
        document.getElementById('peValue').textContent = PE.toFixed(2) + ' J';
        document.getElementById('totalEValue').textContent = totalE.toFixed(2) + ' J';
        
        const maxE = this.mass * this.gravity * L * (1 - Math.cos(this.initialAngle * Math.PI / 180)) || 1;
        document.getElementById('keBar').style.width = (KE / maxE * 100) + '%';
        document.getElementById('peBar').style.width = (PE / maxE * 100) + '%';
    }
}

window.addEventListener('load', () => new PendulumSimulation('simCanvas'));
