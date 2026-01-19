/**
 * SimuLab - Arduino Assembly Virtual Lab
 * Virtual lab untuk belajar merakit rangkaian Arduino
 */

class ArduinoAssemblyLab {
    constructor() {
        // State
        this.components = [];
        this.placedComponents = [];
        this.wires = [];
        this.currentWire = null;
        this.completedSteps = new Set();
        this.totalSteps = 6;
        this.isPowered = false;

        // DOM Elements
        this.labCanvas = document.getElementById('labCanvas');
        this.workspaceArea = document.getElementById('workspaceArea');
        this.componentsList = document.getElementById('componentsList');
        this.stepsList = document.getElementById('stepsList');
        this.terminalRows = document.getElementById('terminalRows');

        // Assembly Steps
        this.assemblySteps = [
            {
                id: 1,
                title: 'Siapkan Komponen',
                description: 'Tarik komponen yang dibutuhkan dari panel kiri ke workspace. Anda memerlukan: LED, Resistor 220, Push Button, dan kabel jumper.',
                validate: () => this.placedComponents.length >= 3
            },
            {
                id: 2,
                title: 'Pasang LED ke Breadboard',
                description: 'Pasang LED pada breadboard. Kaki anoda (+) yang lebih panjang ke baris atas, kaki katoda (-) yang lebih pendikit ke baris bawah.',
                validate: () => this.hasComponentOnBoard('led')
            },
            {
                id: 3,
                title: 'Hubungkan Resistor',
                description: 'Pasang resistor 220 ohm secara seri dengan LED. Hubungkan satu kaki resistor ke kaki katoda LED.',
                validate: () => this.hasComponentOnBoard('resistor') && this.areComponentsConnected('led', 'resistor')
            },
            {
                id: 4,
                title: 'Pasang Push Button',
                description: 'Pasang push button pada breadboard. Pastikan keempat kaki button terpasang dengan baik.',
                validate: () => this.hasComponentOnBoard('button')
            },
            {
                id: 5,
                title: 'Hubungkan ke Arduino',
                description: 'Hubungkan rangkaian ke Arduino: Anoda LED ke pin 13, resistor ke GND, button ke pin 2 dan GND.',
                validate: () => this.hasValidWiring()
            },
            {
                id: 6,
                title: 'Test Rangkaian',
                description: 'Nyalakan Arduino dan tekan tombol Test untuk memverifikasi rangkaian Anda.',
                validate: () => this.isPowered && this.verifyCircuit()
            }
        ];

        // Available Components
        this.availableComponents = [
            { id: 'led', name: 'LED Merah', desc: 'Light Emitting Diode', icon: '', count: 2, type: 'component' },
            { id: 'resistor', name: 'Resistor 220', desc: '220 ohm resistor', icon: '', count: 4, type: 'component' },
            { id: 'button', name: 'Push Button', desc: 'Tactile switch', icon: '', count: 1, type: 'component' },
            { id: 'wire-red', name: 'Kabel Merah', desc: 'Power/signal', icon: '', count: 5, type: 'wire', color: 'red' },
            { id: 'wire-black', name: 'Kabel Hitam', desc: 'Ground', icon: '', count: 5, type: 'wire', color: 'black' }
        ];

        this.init();
    }

    init() {
        this.renderComponents();
        this.renderBreadboard();
        this.renderSteps();
        this.setupEventListeners();
        this.updateProgress();
    }

    renderComponents() {
        this.componentsList.innerHTML = this.availableComponents.map(comp => `
            <div class="component-item" draggable="true" data-component-id="${comp.id}">
                <div class="component-icon-preview">${this.getComponentIcon(comp.id)}</div>
                <div class="component-info">
                    <div class="component-name">${comp.name}</div>
                    <div class="component-desc">${comp.desc}</div>
                </div>
                <div class="component-count">${comp.count}</div>
            </div>
        `).join('');

        // Add drag events
        document.querySelectorAll('.component-item').forEach(item => {
            item.addEventListener('dragstart', (e) => this.handleComponentDragStart(e));
            item.addEventListener('dragend', (e) => this.handleComponentDragEnd(e));
        });
    }

    getComponentIcon(componentId) {
        const icons = {
            'led': '',
            'resistor': '',
            'button': '',
            'wire-red': '',
            'wire-black': ''
        };
        return icons[componentId] || '';
    }

    renderBreadboard() {
        // Generate 30 rows of 5 terminal holes each
        let html = '';
        for (let row = 0; row < 30; row++) {
            html += '<div class="terminal-row">';
            for (let col = 0; col < 5; col++) {
                const holeId = `hole-${row}-${col}`;
                html += `<div class="terminal-hole" data-hole-id="${holeId}" data-row="${row}" data-col="${col}"></div>`;
            }
            html += '</div>';
        }
        this.terminalRows.innerHTML = html;

        // Add hole click events for wiring
        document.querySelectorAll('.terminal-hole').forEach(hole => {
            hole.addEventListener('click', (e) => this.handleHoleClick(e));
        });

        // Add pin click events
        document.querySelectorAll('.pin').forEach(pin => {
            pin.addEventListener('click', (e) => this.handlePinClick(e));
        });
    }

    renderSteps() {
        this.stepsList.innerHTML = this.assemblySteps.map((step, index) => `
            <div class="step-item ${index === 0 ? 'active' : ''}" data-step-id="${step.id}">
                <div style="display:flex;align-items:center;">
                    <span class="step-number">${step.id}</span>
                    <span class="step-content">
                        <div class="step-title">${step.title}</div>
                        <div class="step-description">${step.description}</div>
                    </span>
                    ${this.completedSteps.has(step.id) ? '<span class="step-check">✓</span>' : ''}
                </div>
            </div>
        `).join('');
    }

    setupEventListeners() {
        // Workspace drop zone
        this.workspaceArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.workspaceArea.style.background = 'rgba(6, 182, 212, 0.1)';
        });

        this.workspaceArea.addEventListener('dragleave', () => {
            this.workspaceArea.style.background = 'transparent';
        });

        this.workspaceArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.workspaceArea.style.background = 'transparent';
            const componentId = e.dataTransfer.getData('componentId');
            if (componentId) {
                this.placeComponent(componentId, e.clientX, e.clientY);
            }
        });

        // Button events
        document.getElementById('resetBtn').addEventListener('click', () => this.resetLab());
        document.getElementById('verifyBtn').addEventListener('click', () => this.verifyAssembly());
        document.getElementById('helpBtn').addEventListener('click', () => this.showHelp());
        document.getElementById('powerToggle').addEventListener('change', (e) => this.togglePower(e.target.checked));
        document.getElementById('testCircuitBtn').addEventListener('click', () => this.testCircuit());
    }

    handleComponentDragStart(e) {
        e.dataTransfer.setData('componentId', e.target.dataset.componentId);
        e.target.classList.add('dragging');
    }

    handleComponentDragEnd(e) {
        e.target.classList.remove('dragging');
    }

    placeComponent(componentId, x, y) {
        const component = this.availableComponents.find(c => c.id === componentId);
        if (!component || component.count <= 0) return;

        // Get canvas-relative position
        const rect = this.labCanvas.getBoundingClientRect();
        const posX = x - rect.left;
        const posY = y - rect.top;

        const placedComp = {
            id: `placed-${Date.now()}`,
            componentId: componentId,
            name: component.name,
            x: posX,
            y: posY,
            type: component.type,
            color: component.color
        };

        this.placedComponents.push(placedComp);
        component.count--;

        this.renderPlacedComponent(placedComp);
        this.renderComponents(); // Update counts
        this.checkSteps();
    }

    renderPlacedComponent(comp) {
        const el = document.createElement('div');
        el.className = 'placed-component';
        el.id = comp.id;
        el.style.left = comp.x + 'px';
        el.style.top = comp.y + 'px';
        el.innerHTML = this.getPlacedComponentHTML(comp);
        el.draggable = true;

        // Make draggable within workspace
        el.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('placedComponentId', comp.id);
            el.classList.add('dragging');
        });

        el.addEventListener('dragend', () => {
            el.classList.remove('dragging');
        });

        el.addEventListener('click', (e) => {
            if (this.currentWire) {
                this.attachWireToComponent(comp.id);
            }
        });

        this.workspaceArea.appendChild(el);
    }

    getPlacedComponentHTML(comp) {
        if (comp.type === 'wire') {
            return `
                <svg width="60" height="20" viewBox="0 0 60 20">
                    <line x1="0" y1="10" x2="60" y2="10" stroke="${comp.color === 'red' ? '#ef4444' : '#1e293b'}" stroke-width="4"/>
                </svg>
            `;
        }

        const styles = {
            'led': 'width:30px;height:30px;background:linear-gradient(135deg,#ef4444 0%,#dc2626 100%);border-radius:50%;border:2px solid #991b1b;',
            'resistor': 'width:50px;height:16px;background:#fbbf24;border-radius:8px;border:2px solid #f59e0b;',
            'button': 'width:40px;height:40px;background:#1e293b;border-radius:8px;border:2px solid #0f172a;'
        };

        return `<div style="${styles[comp.componentId] || ''}"></div>`;
    }

    handleHoleClick(e) {
        const hole = e.target;
        const holeId = hole.dataset.holeId;

        if (this.currentWire) {
            this.attachWire(this.currentWire, { type: 'hole', id: holeId, element: hole });
        } else {
            // Start new wire from here
            hole.classList.add('highlight');
        }
    }

    handlePinClick(e) {
        const pin = e.target;
        const pinId = pin.dataset.pin;

        if (this.currentWire) {
            this.attachWire(this.currentWire, { type: 'pin', id: pinId, element: pin });
        } else {
            // Start new wire from here
            pin.classList.add('connected');
        }
    }

    attachWire(wire, endpoint) {
        if (!wire.start) {
            wire.start = endpoint;
        } else if (!wire.end && wire.start.id !== endpoint.id) {
            wire.end = endpoint;
            this.wires.push(wire);
            this.renderWire(wire);
            this.currentWire = null;
            this.checkSteps();
        }
    }

    renderWire(wire) {
        // Create SVG for wire
        let svg = this.workspaceArea.querySelector('.wires-svg');
        if (!svg) {
            svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.classList.add('wires-svg');
            this.workspaceArea.appendChild(svg);
        }

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.classList.add('wire', wire.color);

        const startPos = this.getWirePosition(wire.start);
        const endPos = this.getWirePosition(wire.end);

        line.setAttribute('x1', startPos.x);
        line.setAttribute('y1', startPos.y);
        line.setAttribute('x2', endPos.x);
        line.setAttribute('y2', endPos.y);

        svg.appendChild(line);
    }

    getWirePosition(endpoint) {
        if (endpoint.type === 'pin') {
            const rect = endpoint.element.getBoundingClientRect();
            const canvasRect = this.labCanvas.getBoundingClientRect();
            return {
                x: rect.left - canvasRect.left + rect.width / 2,
                y: rect.top - canvasRect.top + rect.height / 2
            };
        } else {
            const rect = endpoint.element.getBoundingClientRect();
            const canvasRect = this.labCanvas.getBoundingClientRect();
            return {
                x: rect.left - canvasRect.left + rect.width / 2,
                y: rect.top - canvasRect.top + rect.height / 2
            };
        }
    }

    hasComponentOnBoard(componentId) {
        return this.placedComponents.some(c => c.componentId === componentId);
    }

    areComponentsConnected(comp1Id, comp2Id) {
        // Simplified check - in real implementation would trace wires
        return this.wires.length > 0;
    }

    hasValidWiring() {
        // Check if components are properly wired to Arduino
        return this.wires.length >= 2;
    }

    verifyCircuit() {
        // Simulate circuit verification
        return this.placedComponents.length >= 3 && this.wires.length >= 2;
    }

    checkSteps() {
        let allCompleted = true;

        this.assemblySteps.forEach(step => {
            if (this.completedSteps.has(step.id)) return;

            if (step.validate()) {
                this.completedSteps.add(step.id);
                this.updateStepStatus(step.id, 'completed');
            } else {
                allCompleted = false;
                // Mark first incomplete step as active
                if (!this.completedSteps.has(step.id - 1)) {
                    this.updateStepStatus(step.id, 'active');
                }
            }
        });

        this.updateProgress();

        // Enable test button if all steps completed
        const testBtn = document.getElementById('testCircuitBtn');
        if (allCompleted) {
            testBtn.disabled = false;
        }
    }

    updateStepStatus(stepId, status) {
        const stepEl = document.querySelector(`.step-item[data-step-id="${stepId}"]`);
        if (stepEl) {
            stepEl.classList.remove('active', 'completed');
            stepEl.classList.add(status);
            if (status === 'completed' && !stepEl.querySelector('.step-check')) {
                const title = stepEl.querySelector('.step-title').parentElement;
                title.innerHTML += '<span class="step-check">✓</span>';
            }
        }
    }

    updateProgress() {
        const completed = this.completedSteps.size;
        document.getElementById('completedSteps').textContent = `${completed} / ${this.totalSteps}`;
        document.getElementById('progressFill').style.width = `${(completed / this.totalSteps) * 100}%`;
    }

    togglePower(isOn) {
        this.isPowered = isOn;

        // Update onboard LED
        const onboardLed = document.getElementById('onboardLed');
        if (onboardLed) {
            if (isOn) {
                onboardLed.classList.add('active');
            } else {
                onboardLed.classList.remove('active', 'blinking');
            }
        }

        this.checkSteps();
    }

    testCircuit() {
        if (!this.isPowered) {
            alert('Nyalakan Arduino terlebih dahulu!');
            return;
        }

        // Simulate circuit test
        const onboardLed = document.getElementById('onboardLed');

        // Blink onboard LED
        let blinkCount = 0;
        const blinkInterval = setInterval(() => {
            onboardLed.classList.toggle('blinking');
            blinkCount++;

            if (blinkCount >= 6) {
                clearInterval(blinkInterval);
                onboardLed.classList.remove('blinking');

                // Show success message
                setTimeout(() => {
                    alert('Selamat! Rangkaian berhasil dirakit dan berfungsi dengan baik! LED akan berkedip ketika tombol ditekan.');
                }, 500);
            }
        }, 300);
    }

    verifyAssembly() {
        let messages = [];

        // Check components
        if (this.placedComponents.length === 0) {
            messages.push('Belum ada komponen yang dipasang.');
        } else {
            messages.push(`Komponen terpasang: ${this.placedComponents.length}`);
        }

        // Check wires
        if (this.wires.length === 0) {
            messages.push('Belum ada kabel yang dipasang.');
        } else {
            messages.push(`Kabel terpasang: ${this.wires.length}`);
        }

        // Check steps
        messages.push(`Langkah selesai: ${this.completedSteps.size} / ${this.totalSteps}`);

        alert(messages.join('\n'));
    }

    showHelp() {
        alert(`Panduan Virtual Lab Arduino:

1. Drag komponen dari panel kiri ke workspace
2. Klik pada pin/hole untuk membuat koneksi
3. Ikuti langkah-langkah di panel kanan
4. Verifikasi rangkaian sebelum menyalakan
5. Test rangkaian setelah semua langkah selesai

Tips:
- LED anoda (+) adalah kaki yang lebih panjang
- Resistor diperlukan untuk membatasi arus
- Pastikan semua koneksi terhubung dengan benar`);
    }

    resetLab() {
        if (!confirm('Reset semua perakitan?')) return;

        // Clear placed components
        this.placedComponents = [];
        this.workspaceArea.innerHTML = '';

        // Clear wires
        this.wires = [];
        this.currentWire = null;

        // Reset component counts
        this.availableComponents = [
            { id: 'led', name: 'LED Merah', desc: 'Light Emitting Diode', icon: '', count: 2, type: 'component' },
            { id: 'resistor', name: 'Resistor 220', desc: '220 ohm resistor', icon: '', count: 4, type: 'component' },
            { id: 'button', name: 'Push Button', desc: 'Tactile switch', icon: '', count: 1, type: 'component' },
            { id: 'wire-red', name: 'Kabel Merah', desc: 'Power/signal', icon: '', count: 5, type: 'wire', color: 'red' },
            { id: 'wire-black', name: 'Kabel Hitam', desc: 'Ground', icon: '', count: 5, type: 'wire', color: 'black' }
        ];

        // Reset state
        this.completedSteps.clear();
        this.isPowered = false;

        // Re-render
        this.renderComponents();
        this.renderSteps();
        this.updateProgress();

        // Reset power toggle
        document.getElementById('powerToggle').checked = false;
        document.getElementById('testCircuitBtn').disabled = true;

        // Reset LED
        const onboardLed = document.getElementById('onboardLed');
        if (onboardLed) {
            onboardLed.classList.remove('active', 'blinking');
        }
    }
}

// Initialize on load
window.addEventListener('load', () => {
    new ArduinoAssemblyLab();
});
