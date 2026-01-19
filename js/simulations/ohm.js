/**
 * SimuLab - Ohm's Law Simulation
 * Electric circuit with animated electrons
 */

class OhmSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        this.voltage = 12;
        this.resistance = 100;
        this.time = 0;
        this.electrons = [];
        
        this.colorCodes = {
            0: '#000000', 1: '#8B4513', 2: '#FF0000', 3: '#FFA500', 4: '#FFFF00',
            5: '#008000', 6: '#0000FF', 7: '#8B00FF', 8: '#808080', 9: '#FFFFFF'
        };
        this.colorNames = ['Hitam', 'Coklat', 'Merah', 'Oranye', 'Kuning', 'Hijau', 'Biru', 'Violet', 'Abu', 'Putih'];
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => { this.resizeCanvas(); this.initElectrons(); });
        this.initElectrons();
        this.setupControls();
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = this.canvas.parentElement.clientWidth;
        this.canvas.height = this.canvas.parentElement.clientHeight;
    }
    
    initElectrons() {
        this.electrons = [];
        for (let i = 0; i < 20; i++) {
            this.electrons.push({ x: Math.random() * this.canvas.width, y: 0, phase: Math.random() * Math.PI * 2 });
        }
    }
    
    setupControls() {
        this.bindSlider('voltageSlider', 'voltageValue', (v) => { this.voltage = parseFloat(v); return `${v} V`; });
        this.bindSlider('resistanceSlider', 'resistanceValue', (v) => { this.resistance = parseFloat(v); return `${v} Ω`; });
        
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.resistance = parseInt(btn.dataset.r);
                document.getElementById('resistanceSlider').value = this.resistance;
                document.getElementById('resistanceValue').textContent = this.resistance + ' Ω';
            });
        });
    }
    
    bindSlider(id, valueId, handler) {
        document.getElementById(id).addEventListener('input', (e) => {
            document.getElementById(valueId).textContent = handler(e.target.value);
        });
    }
    
    calculateValues() {
        const current = this.voltage / this.resistance;
        const power = this.voltage * current;
        const energy = power * this.time;
        
        document.getElementById('currentValue').textContent = (current * 1000).toFixed(1) + ' mA';
        document.getElementById('powerValue').textContent = power.toFixed(2) + ' W';
        document.getElementById('energyValue').textContent = energy.toFixed(1) + ' J';
        
        // Bulb
        const brightness = Math.min(1, current * 5);
        const bulb = document.getElementById('bulbIcon');
        bulb.style.background = `hsl(45, 100%, ${30 + brightness * 60}%)`;
        bulb.style.boxShadow = brightness > 0.3 ? `0 0 ${brightness * 30}px hsl(45, 100%, 70%)` : 'none';
        
        let status = brightness > 0.7 ? 'Terang' : brightness > 0.4 ? 'Normal' : brightness > 0.1 ? 'Redup' : 'Mati';
        document.getElementById('bulbStatus').textContent = status;
        document.getElementById('brightnessPercent').textContent = Math.round(brightness * 100) + '%';
        
        this.updateResistorBands();
    }
    
    updateResistorBands() {
        let value = this.resistance, multiplier = 0;
        while (value >= 100) { value /= 10; multiplier++; }
        const d1 = Math.floor(value / 10), d2 = Math.floor(value % 10);
        
        document.getElementById('band1').style.background = this.colorCodes[d1];
        document.getElementById('band2').style.background = this.colorCodes[d2];
        document.getElementById('band3').style.background = this.colorCodes[multiplier];
        document.getElementById('bandLabel').textContent = `${this.colorNames[d1]} - ${this.colorNames[d2]} - ${this.colorNames[multiplier]} = ${this.resistance}Ω`;
    }
    
    animate() {
        this.time += 0.016;
        this.draw();
        this.calculateValues();
        requestAnimationFrame(() => this.animate());
    }
    
    draw() {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2, cy = this.canvas.height / 2;
        const wireWidth = 300, wireHeight = 200;
        
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Background & grid
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1;
        for (let x = 0; x < this.canvas.width; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.canvas.height); ctx.stroke(); }
        for (let y = 0; y < this.canvas.height; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.canvas.width, y); ctx.stroke(); }
        
        // Circuit wires
        ctx.strokeStyle = '#1E40AF';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        
        const path = [
            [cx - wireWidth/2, cy - wireHeight/2], [cx + wireWidth/2, cy - wireHeight/2],
            [cx + wireWidth/2, cy + wireHeight/2], [cx - wireWidth/2, cy + wireHeight/2],
            [cx - wireWidth/2, cy - wireHeight/2]
        ];
        
        ctx.beginPath();
        ctx.moveTo(path[0][0], path[0][1]);
        for (let i = 1; i < path.length; i++) ctx.lineTo(path[i][0], path[i][1]);
        ctx.stroke();
        
        this.drawBattery(cx - wireWidth/2 - 10, cy);
        this.drawResistor(cx + wireWidth/2 + 10, cy);
        this.drawAmmeter(cx, cy + wireHeight/2 + 10);
        this.drawElectrons(cx, cy, wireWidth, wireHeight);
        
        // Labels
        ctx.fillStyle = '#1E3A8A';
        ctx.font = 'bold 16px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('V = ' + this.voltage + ' V', cx - wireWidth/2 - 50, cy - 60);
        ctx.fillText('R = ' + this.resistance + ' Ω', cx + wireWidth/2 + 50, cy - 60);
    }
    
    drawBattery(x, y) {
        const ctx = this.ctx;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#1E40AF';
        ctx.lineWidth = 2;
        ctx.fillRect(x - 25, y - 40, 20, 80);
        ctx.strokeRect(x - 25, y - 40, 20, 80);
        
        ctx.fillStyle = '#FBBF24';
        const fillHeight = (this.voltage / 24) * 70;
        ctx.fillRect(x - 23, y + 38 - fillHeight, 16, fillHeight);
    }
    
    drawResistor(x, y) {
        const ctx = this.ctx;
        ctx.fillStyle = '#D2B48C';
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x - 10, y - 30, 30, 60, 5);
        ctx.fill();
        ctx.stroke();
        
        let value = this.resistance, multiplier = 0;
        while (value >= 100) { value /= 10; multiplier++; }
        const d1 = Math.floor(value / 10), d2 = Math.floor(value % 10);
        
        ctx.fillStyle = this.colorCodes[d1];
        ctx.fillRect(x - 5, y - 20, 20, 8);
        ctx.fillStyle = this.colorCodes[d2];
        ctx.fillRect(x - 5, y - 8, 20, 8);
        ctx.fillStyle = this.colorCodes[multiplier];
        ctx.fillRect(x - 5, y + 4, 20, 8);
    }
    
    drawAmmeter(x, y) {
        const ctx = this.ctx;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#1E40AF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = '#1E40AF';
        ctx.font = 'bold 20px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('A', x, y + 7);
    }
    
    drawElectrons(cx, cy, wireWidth, wireHeight) {
        const ctx = this.ctx;
        const current = this.voltage / this.resistance;
        const speed = current * 50;
        const pathLength = 2 * wireWidth + 2 * wireHeight;
        
        this.electrons.forEach(e => {
            e.phase += speed * 0.001;
            let pos = (e.phase % (Math.PI * 2)) / (Math.PI * 2) * pathLength;
            
            let ex, ey;
            if (pos < wireWidth) {
                ex = cx - wireWidth/2 + pos;
                ey = cy - wireHeight/2;
            } else if (pos < wireWidth + wireHeight) {
                ex = cx + wireWidth/2;
                ey = cy - wireHeight/2 + (pos - wireWidth);
            } else if (pos < 2 * wireWidth + wireHeight) {
                ex = cx + wireWidth/2 - (pos - wireWidth - wireHeight);
                ey = cy + wireHeight/2;
            } else {
                ex = cx - wireWidth/2;
                ey = cy + wireHeight/2 - (pos - 2 * wireWidth - wireHeight);
            }
            
            const gradient = ctx.createRadialGradient(ex, ey, 0, ex, ey, 10);
            gradient.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
            gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(ex, ey, 10, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#3B82F6';
            ctx.beginPath();
            ctx.arc(ex, ey, 4, 0, Math.PI * 2);
            ctx.fill();
        });
    }
}

window.addEventListener('load', () => new OhmSimulation('simCanvas'));
