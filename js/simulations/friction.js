/**
 * SimuLab - Friction Simulation
 * Static and kinetic friction visualization
 */

class FrictionSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Physics
        this.mass = 10;
        this.appliedForce = 0;
        this.staticCoef = 0.1;
        this.kineticCoef = 0.03;
        this.gravity = 9.8;
        
        // State
        this.position = 100;
        this.velocity = 0;
        this.isMoving = false;
        this.currentSurface = 'ice';
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupControls();
        this.updateForces();
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight;
    }
    
    setupControls() {
        this.bindSlider('massSlider', 'massValue', (v) => { this.mass = parseFloat(v); this.updateForces(); return `${v} kg`; });
        this.bindSlider('forceSlider', 'forceValue', (v) => { this.appliedForce = parseFloat(v); this.updateForces(); return `${v} N`; });
        
        document.querySelectorAll('.surface-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.surface-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.staticCoef = parseFloat(btn.dataset.us);
                this.kineticCoef = parseFloat(btn.dataset.uk);
                this.currentSurface = btn.dataset.surface;
                this.velocity = 0;
                this.isMoving = false;
                this.updateForces();
            });
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.position = 100;
            this.velocity = 0;
            this.isMoving = false;
        });
    }
    
    bindSlider(id, valueId, handler) {
        document.getElementById(id).addEventListener('input', (e) => {
            document.getElementById(valueId).textContent = handler(e.target.value);
        });
    }
    
    updateForces() {
        const normalForce = this.mass * this.gravity;
        const maxStaticFriction = this.staticCoef * normalForce;
        const kineticFriction = this.kineticCoef * normalForce;
        
        document.getElementById('normalForce').textContent = normalForce.toFixed(1) + ' N';
        document.getElementById('staticFriction').textContent = maxStaticFriction.toFixed(1) + ' N';
        document.getElementById('kineticFriction').textContent = kineticFriction.toFixed(1) + ' N';
        
        if (!this.isMoving && this.appliedForce > maxStaticFriction) {
            this.isMoving = true;
        }
        
        const netForce = this.isMoving ? this.appliedForce - (this.velocity > 0 ? kineticFriction : 0) : 0;
        document.getElementById('netForce').textContent = netForce.toFixed(1) + ' N';
        document.getElementById('motionStatus').textContent = this.isMoving ? 'BERGERAK' : 'DIAM';
        document.getElementById('motionStatus').style.color = this.isMoving ? 'var(--warning)' : 'var(--success)';
    }
    
    simulate() {
        const dt = 0.016;
        const normalForce = this.mass * this.gravity;
        
        if (this.isMoving) {
            const kineticFriction = this.kineticCoef * normalForce;
            const frictionForce = this.velocity > 0 ? -kineticFriction : kineticFriction;
            const netForce = this.appliedForce + (this.velocity !== 0 ? frictionForce : 0);
            const acceleration = netForce / this.mass;
            
            this.velocity += acceleration * dt;
            
            if (this.appliedForce < kineticFriction && Math.abs(this.velocity) < 0.5) {
                this.velocity = 0;
                this.isMoving = false;
            }
            
            if (this.velocity < 0 && this.appliedForce >= 0) {
                this.velocity = 0;
                this.isMoving = false;
            }
            
            this.position += this.velocity * dt * 20;
            
            if (this.position > this.canvas.width - 150) {
                this.position = 100;
            }
            
            document.getElementById('velocityValue').textContent = this.velocity.toFixed(2) + ' m/s';
            document.getElementById('accelValue').textContent = (netForce / this.mass).toFixed(2) + ' m/s²';
        } else {
            document.getElementById('velocityValue').textContent = '0 m/s';
            document.getElementById('accelValue').textContent = '0 m/s²';
        }
    }
    
    animate() {
        this.simulate();
        this.updateForces();
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
    
    draw() {
        const ctx = this.ctx;
        const groundY = this.canvas.height - 100;
        
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Sky
        ctx.fillStyle = '#E0F4FF';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Ground
        ctx.fillStyle = this.getSurfaceColor();
        ctx.fillRect(0, groundY, this.canvas.width, 100);
        
        // Box
        const boxWidth = 80 + this.mass;
        const boxHeight = 60 + this.mass * 0.5;
        const boxX = this.position;
        const boxY = groundY - boxHeight;
        
        this.drawBox(boxX, boxY, boxWidth, boxHeight, groundY);
        this.drawForceArrows(boxX, boxY, boxWidth, boxHeight, groundY);
    }
    
    getSurfaceColor() {
        const colors = { ice: '#B3E5FC', wood: '#D7CCC8', concrete: '#9E9E9E', rubber: '#37474F' };
        return colors[this.currentSurface] || '#9E9E9E';
    }
    
    drawBox(x, y, w, h, groundY) {
        const ctx = this.ctx;
        
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x + 10, groundY - 5, w, 10);
        
        // Box body
        const grad = ctx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0, '#8B4513');
        grad.addColorStop(1, '#654321');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);
        
        // Highlight
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(x, y, w, 10);
        
        // Label
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 16px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(this.mass + ' kg', x + w/2, y + h/2 + 5);
    }
    
    drawForceArrows(boxX, boxY, boxWidth, boxHeight, groundY) {
        const ctx = this.ctx;
        const arrowY = boxY + boxHeight / 2;
        
        // Applied force
        if (this.appliedForce > 0) {
            this.drawArrow(boxX - 10, arrowY, boxX - 10 - this.appliedForce * 0.5, arrowY, '#3B82F6', 'F=' + this.appliedForce + 'N');
        }
        
        // Friction
        if (this.isMoving && this.velocity > 0) {
            const fk = this.kineticCoef * this.mass * this.gravity;
            this.drawArrow(boxX + boxWidth + 10, arrowY, boxX + boxWidth + 10 + fk * 0.5, arrowY, '#EF4444', 'fk=' + fk.toFixed(1) + 'N');
        }
        
        // Normal
        this.drawArrow(boxX + boxWidth/2, boxY - 10, boxX + boxWidth/2, boxY - 50, '#22C55E', 'N');
        
        // Weight
        this.drawArrow(boxX + boxWidth/2, boxY + boxHeight + 10, boxX + boxWidth/2, boxY + boxHeight + 50, '#F59E0B', 'W');
    }
    
    drawArrow(x1, y1, x2, y2, color, label) {
        const ctx = this.ctx;
        const headLength = 10;
        const angle = Math.atan2(y2 - y1, x2 - x1);
        
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - headLength * Math.cos(angle - Math.PI/6), y2 - headLength * Math.sin(angle - Math.PI/6));
        ctx.lineTo(x2 - headLength * Math.cos(angle + Math.PI/6), y2 - headLength * Math.sin(angle + Math.PI/6));
        ctx.closePath();
        ctx.fill();
        
        if (label) {
            ctx.fillStyle = color;
            ctx.font = 'bold 12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(label, (x1 + x2) / 2, y1 - 10);
        }
    }
}

window.addEventListener('load', () => new FrictionSimulation('simCanvas'));
