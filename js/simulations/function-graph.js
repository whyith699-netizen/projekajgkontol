/**
 * Function Grapher Simulation
 * Visualizes mathematical functions including linear, quadratic, and trigonometric
 */

class FunctionGrapher {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // View parameters
        this.scaleX = 50; // pixels per unit
        this.scaleY = 50;
        this.offsetX = 0;
        this.offsetY = 0;

        // Functions to graph
        this.functions = [
            { expression: 'sin(x)', color: '#3B82F6', visible: true },
            { expression: 'x', color: '#10B981', visible: false },
            { expression: 'x^2', color: '#F59E0B', visible: false }
        ];

        // Interaction state
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.traceX = null;
        this.showGrid = true;
        this.showLabels = true;

        // Preset functions
        this.presets = [
            { name: 'Linear (y = x)', expression: 'x' },
            { name: 'Kuadrat (y = x²)', expression: 'x^2' },
            { name: 'Kubik (y = x³)', expression: 'x^3' },
            { name: 'Sinus (y = sin(x))', expression: 'sin(x)' },
            { name: 'Cosinus (y = cos(x))', expression: 'cos(x)' },
            { name: 'Tangen (y = tan(x))', expression: 'tan(x)' },
            { name: 'Eksponen (y = eˣ)', expression: 'e^x' },
            { name: 'Log (y = ln(x))', expression: 'ln(x)' },
            { name: 'Akar (y = √x)', expression: 'sqrt(x)' },
            { name: 'Absolut (y = |x|)', expression: 'abs(x)' }
        ];

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.setupControls();
        this.setupCanvasInteraction();
        this.animate();
    }

    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        this.canvas.width = wrapper.clientWidth;
        this.canvas.height = wrapper.clientHeight || 400;

        this.offsetX = this.canvas.width / 2;
        this.offsetY = this.canvas.height / 2;

        this.draw();
    }

    setupControls() {
        // Add function button
        const addBtn = document.getElementById('addFunction');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addFunction());
        }

        // Clear all button
        const clearBtn = document.getElementById('clearFunctions');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearAll());
        }

        // Reset view button
        const resetBtn = document.getElementById('resetView');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetView());
        }

        // Toggle grid
        const gridToggle = document.getElementById('toggleGrid');
        if (gridToggle) {
            gridToggle.addEventListener('click', () => {
                this.showGrid = !this.showGrid;
                this.draw();
            });
        }

        // Preset selector
        const presetSelect = document.getElementById('presetSelect');
        if (presetSelect) {
            this.presets.forEach(preset => {
                const option = document.createElement('option');
                option.value = preset.expression;
                option.textContent = preset.name;
                presetSelect.appendChild(option);
            });

            presetSelect.addEventListener('change', () => {
                if (presetSelect.value) {
                    this.addFunction(presetSelect.value);
                    presetSelect.value = '';
                }
            });
        }

        // Zoom controls
        const zoomIn = document.getElementById('zoomIn');
        const zoomOut = document.getElementById('zoomOut');
        if (zoomIn) zoomIn.addEventListener('click', () => this.zoom(1.2));
        if (zoomOut) zoomOut.addEventListener('click', () => this.zoom(0.8));

        this.renderFunctionList();
    }

    setupCanvasInteraction() {
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.lastX = e.clientX;
            this.lastY = e.clientY;
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const dx = e.clientX - this.lastX;
                const dy = e.clientY - this.lastY;
                this.offsetX += dx;
                this.offsetY += dy;
                this.lastX = e.clientX;
                this.lastY = e.clientY;
                this.draw();
            }

            // Update trace position
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            this.traceX = (x - this.offsetX) / this.scaleX;
            this.updateTraceInfo();
        });

        this.canvas.addEventListener('mouseup', () => {
            this.isDragging = false;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.isDragging = false;
            this.traceX = null;
            this.updateTraceInfo();
        });

        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
            this.zoom(zoomFactor);
        });
    }

    zoom(factor) {
        this.scaleX *= factor;
        this.scaleY *= factor;

        // Limit zoom
        this.scaleX = Math.max(10, Math.min(200, this.scaleX));
        this.scaleY = Math.max(10, Math.min(200, this.scaleY));

        this.updateZoomDisplay();
        this.draw();
    }

    resetView() {
        this.scaleX = 50;
        this.scaleY = 50;
        this.offsetX = this.canvas.width / 2;
        this.offsetY = this.canvas.height / 2;
        this.updateZoomDisplay();
        this.draw();
    }

    updateZoomDisplay() {
        const zoomDisplay = document.getElementById('zoomDisplay');
        if (zoomDisplay) {
            zoomDisplay.textContent = `${Math.round(this.scaleX / 50 * 100)}%`;
        }
    }

    addFunction(expression = 'x') {
        const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
        const color = colors[this.functions.length % colors.length];

        this.functions.push({
            expression: expression,
            color: color,
            visible: true
        });

        this.renderFunctionList();
        this.draw();
    }

    removeFunction(index) {
        this.functions.splice(index, 1);
        this.renderFunctionList();
        this.draw();
    }

    toggleFunction(index) {
        this.functions[index].visible = !this.functions[index].visible;
        this.renderFunctionList();
        this.draw();
    }

    updateFunction(index, expression) {
        this.functions[index].expression = expression;
        this.draw();
    }

    clearAll() {
        this.functions = [];
        this.renderFunctionList();
        this.draw();
    }

    renderFunctionList() {
        const list = document.getElementById('functionList');
        if (!list) return;

        list.innerHTML = this.functions.map((func, index) => `
            <div class="function-item" data-index="${index}">
                <div class="function-header">
                    <span class="function-color" style="background: ${func.color}"></span>
                    <input type="text" class="function-input" value="${func.expression}"
                           onchange="simulation.updateFunction(${index}, this.value)">
                    <button class="function-toggle" onclick="simulation.toggleFunction(${index})">
                        ${func.visible ? '👁️' : '👁️‍🗨️'}
                    </button>
                    <button class="function-remove" onclick="simulation.removeFunction(${index})">✕</button>
                </div>
            </div>
        `).join('');
    }

    updateTraceInfo() {
        const info = document.getElementById('traceInfo');
        if (!info) return;

        if (this.traceX === null) {
            info.textContent = 'Arahkan kursor ke grafik';
            return;
        }

        const values = this.functions
            .filter(f => f.visible)
            .map(f => {
                const y = this.evaluate(f.expression, this.traceX);
                return `${f.expression} = ${y !== null ? y.toFixed(3) : 'undefined'}`;
            });

        info.innerHTML = `x = ${this.traceX.toFixed(3)}<br>` + values.join('<br>');
    }

    /**
     * Parse and evaluate a mathematical expression
     */
    evaluate(expression, x) {
        try {
            // Replace common math notation with JavaScript equivalents
            let expr = expression
                .replace(/\^/g, '**')
                .replace(/sin/g, 'Math.sin')
                .replace(/cos/g, 'Math.cos')
                .replace(/tan/g, 'Math.tan')
                .replace(/sqrt/g, 'Math.sqrt')
                .replace(/abs/g, 'Math.abs')
                .replace(/ln/g, 'Math.log')
                .replace(/log/g, 'Math.log10')
                .replace(/e\^/g, 'Math.exp');

            // Evaluate the expression
            const result = eval(expr);

            if (isNaN(result) || !isFinite(result)) return null;
            return result;
        } catch (e) {
            return null;
        }
    }

    draw() {
        const { width, height } = this.canvas;

        // Clear canvas
        this.ctx.fillStyle = '#F8FAFC';
        this.ctx.fillRect(0, 0, width, height);

        // Draw grid
        if (this.showGrid) {
            this.drawGrid();
        }

        // Draw axes
        this.drawAxes();

        // Draw functions
        this.functions.forEach(func => {
            if (func.visible) {
                this.drawFunction(func);
            }
        });

        // Draw trace point
        if (this.traceX !== null) {
            this.drawTracePoint();
        }
    }

    drawGrid() {
        const { width, height } = this.canvas;

        this.ctx.strokeStyle = '#E2E8F0';
        this.ctx.lineWidth = 1;

        // Vertical lines
        for (let x = this.offsetX % this.scaleX; x < width; x += this.scaleX) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, height);
            this.ctx.stroke();
        }

        // Horizontal lines
        for (let y = this.offsetY % this.scaleY; y < height; y += this.scaleY) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(width, y);
            this.ctx.stroke();
        }
    }

    drawAxes() {
        const { width, height } = this.canvas;

        this.ctx.strokeStyle = '#475569';
        this.ctx.lineWidth = 2;

        // X axis
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.offsetY);
        this.ctx.lineTo(width, this.offsetY);
        this.ctx.stroke();

        // Y axis
        this.ctx.beginPath();
        this.ctx.moveTo(this.offsetX, 0);
        this.ctx.lineTo(this.offsetX, height);
        this.ctx.stroke();

        // Draw labels
        if (this.showLabels) {
            this.ctx.fillStyle = '#64748B';
            this.ctx.font = '12px Inter, sans-serif';
            this.ctx.textAlign = 'center';

            // X axis labels
            for (let i = -20; i <= 20; i++) {
                if (i === 0) continue;
                const x = this.offsetX + i * this.scaleX;
                if (x >= 0 && x <= width) {
                    this.ctx.fillText(i.toString(), x, this.offsetY + 15);
                }
            }

            // Y axis labels
            this.ctx.textAlign = 'right';
            for (let i = -20; i <= 20; i++) {
                if (i === 0) continue;
                const y = this.offsetY - i * this.scaleY;
                if (y >= 0 && y <= height) {
                    this.ctx.fillText(i.toString(), this.offsetX - 8, y + 4);
                }
            }

            // Origin
            this.ctx.textAlign = 'right';
            this.ctx.fillText('O', this.offsetX - 8, this.offsetY + 15);
        }
    }

    drawFunction(func) {
        const { width, height } = this.canvas;

        this.ctx.strokeStyle = func.color;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();

        let started = false;

        // Draw from left to right
        for (let px = 0; px < width; px++) {
            const x = (px - this.offsetX) / this.scaleX;
            const y = this.evaluate(func.expression, x);

            if (y === null) {
                started = false;
                continue;
            }

            const py = this.offsetY - y * this.scaleY;

            // Skip points way outside canvas
            if (py < -height || py > height * 2) {
                started = false;
                continue;
            }

            if (!started) {
                this.ctx.moveTo(px, py);
                started = true;
            } else {
                // Check for discontinuities (like tan(x))
                const prevX = (px - 1 - this.offsetX) / this.scaleX;
                const prevY = this.evaluate(func.expression, prevX);
                const prevPy = this.offsetY - prevY * this.scaleY;

                if (Math.abs(py - prevPy) > height) {
                    started = false;
                    this.ctx.moveTo(px, py);
                } else {
                    this.ctx.lineTo(px, py);
                }
            }
        }

        this.ctx.stroke();
    }

    drawTracePoint() {
        this.functions.forEach(func => {
            if (!func.visible) return;

            const y = this.evaluate(func.expression, this.traceX);
            if (y === null) return;

            const px = this.offsetX + this.traceX * this.scaleX;
            const py = this.offsetY - y * this.scaleY;

            this.ctx.fillStyle = func.color;
            this.ctx.beginPath();
            this.ctx.arc(px, py, 6, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        });
    }

    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize simulation
window.addEventListener('load', () => {
    window.simulation = new FunctionGrapher('simCanvas');
});
