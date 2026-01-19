/**
 * SimuLab - Projectile Motion Simulation
 * Physics engine for projectile trajectory calculation
 */

class ProjectileSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Physics parameters
        this.angle = 45;
        this.velocity = 30;
        this.gravity = 9.8;
        
        // Scale and offsets
        this.SCALE = 5;
        this.GROUND_OFFSET = 60;
        
        // State
        this.isRunning = false;
        this.animationId = null;
        this.projectile = null;
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupControls();
        this.draw();
    }
    
    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        this.canvas.width = wrapper.clientWidth;
        this.canvas.height = wrapper.clientHeight;
        this.draw();
    }
    
    setupControls() {
        // Sliders
        this.bindSlider('angleSlider', 'angleValue', (v) => {
            this.angle = parseFloat(v);
            return `${v}°`;
        });
        
        this.bindSlider('velocitySlider', 'velocityValue', (v) => {
            this.velocity = parseFloat(v);
            return `${v} m/s`;
        });
        
        this.bindSlider('gravitySlider', 'gravityValue', (v) => {
            this.gravity = parseFloat(v);
            return `${v} m/s²`;
        });
        
        // Buttons
        document.getElementById('fireBtn').addEventListener('click', () => this.fire());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
    }
    
    bindSlider(sliderId, valueId, formatter) {
        const slider = document.getElementById(sliderId);
        const display = document.getElementById(valueId);
        
        slider.addEventListener('input', (e) => {
            display.textContent = formatter(e.target.value);
            this.draw();
        });
    }
    
    fire() {
        if (this.isRunning) {
            this.isRunning = false;
            document.getElementById('fireBtn').textContent = '🚀 Tembak!';
            cancelAnimationFrame(this.animationId);
            return;
        }
        
        const groundY = this.canvas.height - this.GROUND_OFFSET;
        const angleRad = (this.angle * Math.PI) / 180;
        const vx = this.velocity * Math.cos(angleRad);
        const vy = -this.velocity * Math.sin(angleRad);
        
        this.projectile = new Projectile(50, groundY, vx, vy, this.SCALE, this.gravity);
        this.isRunning = true;
        document.getElementById('fireBtn').textContent = '⏸️ Pause';
        
        this.animate();
    }
    
    reset() {
        this.isRunning = false;
        cancelAnimationFrame(this.animationId);
        this.projectile = null;
        document.getElementById('fireBtn').textContent = '🚀 Tembak!';
        
        // Reset displays
        ['dataTime', 'dataHeight', 'dataDistance', 'dataVelocity'].forEach(id => {
            document.getElementById(id).textContent = '0.00' + (id === 'dataTime' ? ' s' : id === 'dataVelocity' ? ' m/s' : ' m');
        });
        
        ['maxHeight', 'maxRange', 'flightTime', 'maxVelocity'].forEach(id => {
            document.getElementById(id).textContent = '-- ' + (id === 'flightTime' ? 's' : id === 'maxVelocity' ? 'm/s' : 'm');
        });
        
        this.draw();
    }
    
    animate() {
        if (!this.isRunning || !this.projectile) return;
        
        const dt = 0.016;
        this.projectile.update(dt);
        
        // Update displays
        document.getElementById('dataTime').textContent = this.projectile.time.toFixed(2) + ' s';
        document.getElementById('dataHeight').textContent = this.projectile.getHeight().toFixed(2) + ' m';
        document.getElementById('dataDistance').textContent = this.projectile.getDistance().toFixed(2) + ' m';
        document.getElementById('dataVelocity').textContent = this.projectile.getCurrentSpeed().toFixed(2) + ' m/s';
        
        if (this.projectile.hasLanded()) {
            this.isRunning = false;
            document.getElementById('fireBtn').textContent = '🚀 Tembak!';
            
            document.getElementById('maxHeight').textContent = this.projectile.maxHeightReached.toFixed(2) + ' m';
            document.getElementById('maxRange').textContent = this.projectile.getDistance().toFixed(2) + ' m';
            document.getElementById('flightTime').textContent = this.projectile.time.toFixed(2) + ' s';
            document.getElementById('maxVelocity').textContent = this.velocity.toFixed(2) + ' m/s';
        }
        
        this.draw();
        
        if (this.isRunning) {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }
    
    draw() {
        const ctx = this.ctx;
        const groundY = this.canvas.height - this.GROUND_OFFSET;
        
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Sky gradient
        const skyGradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        skyGradient.addColorStop(0, '#87CEEB');
        skyGradient.addColorStop(0.7, '#E0F4FF');
        skyGradient.addColorStop(1, '#98D8AA');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Ground
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(0, groundY, this.canvas.width, this.GROUND_OFFSET);
        
        this.drawGrid(groundY);
        this.drawLauncher(groundY);
        
        if (!this.isRunning && !this.projectile) {
            this.drawTrajectoryPrediction(groundY);
        }
        
        if (this.projectile) {
            this.drawTrail();
            this.drawProjectile(groundY);
        }
        
        this.drawDistanceMarkers(groundY);
    }
    
    drawGrid(groundY) {
        const ctx = this.ctx;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        
        for (let x = 50; x < this.canvas.width; x += 20 * this.SCALE) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, groundY);
            ctx.stroke();
        }
        
        for (let y = groundY; y > 0; y -= 10 * this.SCALE) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.canvas.width, y);
            ctx.stroke();
        }
    }
    
    drawLauncher(groundY) {
        const ctx = this.ctx;
        const launcherX = 50;
        const launcherY = groundY;
        const launcherLength = 40;
        const angleRad = (this.angle * Math.PI) / 180;
        
        // Base
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.arc(launcherX, launcherY, 20, 0, Math.PI, true);
        ctx.fill();
        
        // Cannon barrel
        ctx.save();
        ctx.translate(launcherX, launcherY);
        ctx.rotate(-angleRad);
        ctx.fillStyle = '#333';
        ctx.fillRect(0, -8, launcherLength, 16);
        ctx.fillStyle = '#222';
        ctx.fillRect(launcherLength - 5, -10, 8, 20);
        ctx.restore();
        
        // Angle arc
        ctx.beginPath();
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 2;
        ctx.arc(launcherX, launcherY, 30, -angleRad, 0);
        ctx.stroke();
        
        ctx.fillStyle = '#1E3A8A';
        ctx.font = 'bold 14px Inter';
        ctx.fillText(`${this.angle}°`, launcherX + 35, launcherY - 10);
    }
    
    drawTrajectoryPrediction(groundY) {
        const ctx = this.ctx;
        const angleRad = (this.angle * Math.PI) / 180;
        const vx = this.velocity * Math.cos(angleRad);
        const vy = this.velocity * Math.sin(angleRad);
        
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 5]);
        
        let t = 0, x = 50, y = groundY;
        ctx.moveTo(x, y);
        
        while (y <= groundY && x < this.canvas.width) {
            t += 0.05;
            x = 50 + vx * t * this.SCALE;
            y = groundY - (vy * t - 0.5 * this.gravity * t * t) * this.SCALE;
            if (y <= groundY) ctx.lineTo(x, y);
        }
        
        ctx.stroke();
        ctx.setLineDash([]);
        
        if (x < this.canvas.width) {
            ctx.beginPath();
            ctx.fillStyle = 'rgba(59, 130, 246, 0.3)';
            ctx.arc(x, groundY, 10, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawTrail() {
        if (!this.projectile || this.projectile.trail.length < 2) return;
        
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(234, 88, 12, 0.6)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        ctx.moveTo(this.projectile.trail[0].x, this.projectile.trail[0].y);
        for (let i = 1; i < this.projectile.trail.length; i++) {
            ctx.lineTo(this.projectile.trail[i].x, this.projectile.trail[i].y);
        }
        ctx.stroke();
    }
    
    drawProjectile(groundY) {
        if (!this.projectile) return;
        
        const ctx = this.ctx;
        const p = this.projectile;
        
        // Shadow
        ctx.beginPath();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.ellipse(p.x, groundY - 3, 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Ball gradient
        const ballGradient = ctx.createRadialGradient(p.x - 5, p.y - 5, 2, p.x, p.y, 20);
        ballGradient.addColorStop(0, '#FF6B6B');
        ballGradient.addColorStop(0.5, '#EE5A5A');
        ballGradient.addColorStop(1, '#CC4444');
        
        ctx.beginPath();
        ctx.fillStyle = ballGradient;
        ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Highlight
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.arc(p.x - 5, p.y - 5, 5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawDistanceMarkers(groundY) {
        const ctx = this.ctx;
        ctx.fillStyle = '#333';
        ctx.font = '12px Inter';
        ctx.textAlign = 'center';
        
        for (let d = 0; d <= 200; d += 20) {
            const x = 50 + d * this.SCALE;
            if (x < this.canvas.width) {
                ctx.fillText(`${d}m`, x, groundY + 20);
            }
        }
    }
}

// Projectile class
class Projectile {
    constructor(x, y, vx, vy, scale, gravity) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.scale = scale;
        this.gravity = gravity;
        this.time = 0;
        this.startY = y;
        this.maxHeightReached = 0;
        this.trail = [];
    }
    
    update(dt) {
        this.time += dt;
        this.x += this.vx * dt * this.scale;
        this.vy += this.gravity * dt;
        this.y += this.vy * dt * this.scale;
        
        const currentHeight = (this.startY - this.y) / this.scale;
        if (currentHeight > this.maxHeightReached) {
            this.maxHeightReached = currentHeight;
        }
        
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > 500) this.trail.shift();
    }
    
    getCurrentSpeed() {
        return Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    }
    
    getHeight() {
        return Math.max(0, (this.startY - this.y) / this.scale);
    }
    
    getDistance() {
        return (this.x - 50) / this.scale;
    }
    
    hasLanded() {
        return this.y >= this.startY;
    }
}

// Initialize on load
window.addEventListener('load', () => {
    new ProjectileSimulation('simCanvas');
});
