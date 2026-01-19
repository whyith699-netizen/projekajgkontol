/**
 * SimuLab - Gravity & Orbit Simulation
 * N-body gravitational physics
 */

class GravitySimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Physics
        this.G = 1.0;
        this.timeScale = 1.0;
        this.bodies = [];
        
        // UI State
        this.isPlaying = true;
        this.isDragging = false;
        this.dragStart = null;
        this.dragEnd = null;
        this.newMass = 1000;
        this.newVelocity = 2.0;
        
        // Display
        this.showTrails = true;
        this.showVectors = false;
        this.showLabels = true;
        this.stars = [];
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => { this.resizeCanvas(); this.initStars(); });
        this.initStars();
        this.setupControls();
        this.loadPreset('solar');
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight;
    }
    
    initStars() {
        this.stars = [];
        for (let i = 0; i < 200; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2,
                brightness: Math.random()
            });
        }
    }
    
    setupControls() {
        this.bindSlider('massSlider', 'massValue', (v) => { this.newMass = parseFloat(v); return v; });
        this.bindSlider('velSlider', 'velValue', (v) => { this.newVelocity = parseFloat(v); return parseFloat(v).toFixed(1); });
        this.bindSlider('timeSlider', 'timeValue', (v) => { this.timeScale = parseFloat(v); return `${parseFloat(v).toFixed(1)}x`; });
        this.bindSlider('gSlider', 'gValue', (v) => { this.G = parseFloat(v); return parseFloat(v).toFixed(1); });
        
        document.getElementById('showTrails').addEventListener('change', (e) => {
            this.showTrails = e.target.checked;
            if (!this.showTrails) this.bodies.forEach(b => b.trail = []);
        });
        document.getElementById('showVectors').addEventListener('change', (e) => this.showVectors = e.target.checked);
        document.getElementById('showLabels').addEventListener('change', (e) => this.showLabels = e.target.checked);
        
        document.getElementById('playBtn').addEventListener('click', () => {
            this.isPlaying = !this.isPlaying;
            document.getElementById('playBtn').textContent = this.isPlaying ? '⏸️ Pause' : '▶️ Play';
        });
        document.getElementById('clearBtn').addEventListener('click', () => this.bodies = []);
        
        // Mouse handlers
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', () => this.onMouseUp());
    }
    
    bindSlider(id, valueId, handler) {
        document.getElementById(id).addEventListener('input', (e) => {
            document.getElementById(valueId).textContent = handler(e.target.value);
        });
    }
    
    onMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.dragStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        this.dragEnd = { ...this.dragStart };
        this.isDragging = true;
    }
    
    onMouseMove(e) {
        if (this.isDragging) {
            const rect = this.canvas.getBoundingClientRect();
            this.dragEnd = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }
    }
    
    onMouseUp() {
        if (this.isDragging && this.dragStart && this.dragEnd) {
            const dx = this.dragEnd.x - this.dragStart.x;
            const dy = this.dragEnd.y - this.dragStart.y;
            const speed = Math.sqrt(dx * dx + dy * dy) * 0.02 * this.newVelocity;
            const angle = Math.atan2(dy, dx);
            
            const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
            this.bodies.push(new CelestialBody(
                this.dragStart.x, this.dragStart.y,
                Math.cos(angle) * speed, Math.sin(angle) * speed,
                this.newMass, colors[this.bodies.length % colors.length],
                'Planet ' + (this.bodies.length + 1)
            ));
        }
        this.isDragging = false;
        this.dragStart = null;
        this.dragEnd = null;
    }
    
    loadPreset(preset) {
        this.bodies = [];
        const cx = this.canvas.width / 2, cy = this.canvas.height / 2;
        
        const presets = {
            earth: [
                { x: cx, y: cy, vx: 0, vy: 0, mass: 30000, color: '#4169E1', name: 'Bumi' },
                { x: cx + 150, y: cy, vx: 0, vy: -3.5, mass: 1000, color: '#C0C0C0', name: 'Bulan' }
            ],
            solar: [
                { x: cx, y: cy, vx: 0, vy: 0, mass: 50000, color: '#FFD700', name: 'Matahari' },
                { x: cx + 100, y: cy, vx: 0, vy: -4.5, mass: 500, color: '#A0522D', name: 'Merkurius' },
                { x: cx + 180, y: cy, vx: 0, vy: -3.5, mass: 1200, color: '#DEB887', name: 'Venus' },
                { x: cx + 260, y: cy, vx: 0, vy: -3, mass: 1500, color: '#4169E1', name: 'Bumi' },
                { x: cx + 350, y: cy, vx: 0, vy: -2.5, mass: 800, color: '#CD5C5C', name: 'Mars' }
            ],
            binary: [
                { x: cx - 80, y: cy, vx: 0, vy: -2, mass: 20000, color: '#FFD700', name: 'Star A' },
                { x: cx + 80, y: cy, vx: 0, vy: 2, mass: 20000, color: '#FF6B6B', name: 'Star B' }
            ]
        };
        
        (presets[preset] || []).forEach(p => {
            this.bodies.push(new CelestialBody(p.x, p.y, p.vx, p.vy, p.mass, p.color, p.name));
        });
    }
    
    calculateGravity() {
        this.bodies.forEach(b => { b.ax = 0; b.ay = 0; });
        
        for (let i = 0; i < this.bodies.length; i++) {
            for (let j = i + 1; j < this.bodies.length; j++) {
                const b1 = this.bodies[i], b2 = this.bodies[j];
                const dx = b2.x - b1.x, dy = b2.y - b1.y;
                const distSq = dx * dx + dy * dy;
                const dist = Math.sqrt(distSq);
                
                if (dist < b1.radius + b2.radius) continue;
                
                const force = this.G * b1.mass * b2.mass / distSq;
                const ax = force * dx / dist, ay = force * dy / dist;
                
                b1.ax += ax / b1.mass; b1.ay += ay / b1.mass;
                b2.ax -= ax / b2.mass; b2.ay -= ay / b2.mass;
            }
        }
    }
    
    animate() {
        if (this.isPlaying) {
            const dt = 0.016 * this.timeScale * 10;
            this.calculateGravity();
            this.bodies.forEach(b => b.update(dt, this.showTrails));
            this.bodies = this.bodies.filter(b => 
                b.x > -500 && b.x < this.canvas.width + 500 &&
                b.y > -500 && b.y < this.canvas.height + 500
            );
        }
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
    
    draw() {
        const ctx = this.ctx;
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawStars();
        this.bodies.forEach(b => b.draw(ctx, this.showTrails, this.showVectors, this.showLabels));
        this.drawDragPreview();
        this.updateStats();
    }
    
    drawStars() {
        this.stars.forEach(star => {
            const flicker = 0.5 + Math.sin(Date.now() / 1000 + star.brightness * 10) * 0.3;
            this.ctx.beginPath();
            this.ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness * flicker})`;
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    drawDragPreview() {
        if (!this.isDragging || !this.dragStart || !this.dragEnd) return;
        const ctx = this.ctx;
        
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.setLineDash([5, 5]);
        ctx.arc(this.dragStart.x, this.dragStart.y, Math.max(5, Math.sqrt(this.newMass) / 5), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.beginPath();
        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = 2;
        ctx.moveTo(this.dragStart.x, this.dragStart.y);
        ctx.lineTo(this.dragEnd.x, this.dragEnd.y);
        ctx.stroke();
    }
    
    updateStats() {
        document.getElementById('bodyCount').textContent = this.bodies.length;
        const totalEnergy = this.bodies.reduce((sum, b) => sum + b.getKineticEnergy(), 0);
        document.getElementById('totalEnergy').textContent = (totalEnergy / 1000).toFixed(1) + 'k';
    }
}

class CelestialBody {
    constructor(x, y, vx, vy, mass, color, name = '') {
        this.x = x; this.y = y; this.vx = vx; this.vy = vy;
        this.mass = mass; this.color = color; this.name = name;
        this.radius = Math.max(5, Math.sqrt(mass) / 5);
        this.trail = []; this.maxTrail = 500;
        this.ax = 0; this.ay = 0;
    }
    
    update(dt, showTrails) {
        this.vx += this.ax * dt; this.vy += this.ay * dt;
        this.x += this.vx * dt; this.y += this.vy * dt;
        if (showTrails) {
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > this.maxTrail) this.trail.shift();
        }
    }
    
    draw(ctx, showTrails, showVectors, showLabels) {
        // Trail
        if (showTrails && this.trail.length > 1) {
            for (let i = 0; i < this.trail.length - 1; i++) {
                ctx.globalAlpha = (i / this.trail.length) * 0.5;
                ctx.beginPath();
                ctx.strokeStyle = this.color + '40';
                ctx.lineWidth = 1;
                ctx.moveTo(this.trail[i].x, this.trail[i].y);
                ctx.lineTo(this.trail[i + 1].x, this.trail[i + 1].y);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
        }
        
        // Velocity vector
        if (showVectors) {
            ctx.beginPath();
            ctx.strokeStyle = '#22C55E';
            ctx.lineWidth = 2;
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x + this.vx * 10, this.y + this.vy * 10);
            ctx.stroke();
        }
        
        // Body glow
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.5, this.color + '80');
        gradient.addColorStop(1, this.color + '00');
        ctx.beginPath(); ctx.fillStyle = gradient;
        ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2); ctx.fill();
        
        // Body core
        ctx.beginPath(); ctx.fillStyle = this.color;
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); ctx.fill();
        
        // Highlight
        ctx.beginPath(); ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.arc(this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.4, 0, Math.PI * 2); ctx.fill();
        
        // Label
        if (showLabels && this.name) {
            ctx.fillStyle = '#FFFFFF'; ctx.font = '12px Inter'; ctx.textAlign = 'center';
            ctx.fillText(this.name, this.x, this.y + this.radius + 15);
        }
    }
    
    getKineticEnergy() { return 0.5 * this.mass * (this.vx ** 2 + this.vy ** 2); }
}

// Make loadPreset accessible globally for HTML onclick
window.loadPreset = null;
window.addEventListener('load', () => {
    const sim = new GravitySimulation('simCanvas');
    window.loadPreset = (p) => sim.loadPreset(p);
});
