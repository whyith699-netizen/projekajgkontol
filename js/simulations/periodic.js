/**
 * Periodic Table Interactive Simulation
 * Interactive periodic table with element details and electron configuration
 */

class PeriodicTable {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Periodic table data (first 54 elements for display)
        this.elements = this.getElementsData();

        // Layout
        this.cellWidth = 52;
        this.cellHeight = 52;
        this.padding = 4;
        this.offsetX = 30;
        this.offsetY = 30;

        // Interaction
        this.hoveredElement = null;
        this.selectedElement = null;

        // View mode
        this.showElectronConfig = false;
        this.colorMode = 'category'; // category, mass, number

        // Category colors
        this.categoryColors = {
            'nonmetal': '#3B82F6',
            'noble-gas': '#8B5CF6',
            'alkali': '#EF4444',
            'alkaline': '#F97316',
            'metal': '#F59E0B',
            'metalloid': '#10B981',
            'halogen': '#06B6D4',
            'lanthanide': '#EC4899',
            'actinide': '#6366F1'
        };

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
        this.canvas.height = wrapper.clientHeight || 500;

        // Scale cells to fit
        const tableWidth = 19 * (this.cellWidth + this.padding);
        const tableHeight = 11 * (this.cellHeight + this.padding);
        const scaleX = (this.canvas.width - 60) / tableWidth;
        const scaleY = (this.canvas.height - 60) / tableHeight;
        const scale = Math.min(scaleX, scaleY, 1.2);

        this.cellWidth = 52 * scale;
        this.cellHeight = 52 * scale;

        this.draw();
    }

    setupControls() {
        // Color mode buttons
        const colorModes = ['category', 'mass', 'number'];
        colorModes.forEach(mode => {
            const btn = document.getElementById(`${mode}Color`);
            if (btn) {
                btn.addEventListener('click', () => {
                    this.colorMode = mode;
                    this.updateColorButtons();
                    this.draw();
                });
            }
        });

        // Toggle electron config
        const electronToggle = document.getElementById('toggleElectron');
        if (electronToggle) {
            electronToggle.addEventListener('click', () => {
                this.showElectronConfig = !this.showElectronConfig;
                electronToggle.textContent = this.showElectronConfig ? 'Sembunyikan' : 'Tampilkan';
                this.draw();
            });
        }

        // Search input
        const searchInput = document.getElementById('elementSearch');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                const query = searchInput.value.toLowerCase();
                if (query) {
                    const found = this.elements.find(e =>
                        e.symbol.toLowerCase() === query ||
                        e.name.toLowerCase().includes(query) ||
                        e.number.toString() === query
                    );
                    if (found) {
                        this.selectedElement = found;
                        this.updateInfoPanel();
                        this.draw();
                    }
                }
            });
        }
    }

    updateColorButtons() {
        document.querySelectorAll('.color-mode-btn').forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        });

        const activeBtn = document.getElementById(`${this.colorMode}Color`);
        if (activeBtn) {
            activeBtn.classList.remove('btn-secondary');
            activeBtn.classList.add('btn-primary');
        }
    }

    setupCanvasInteraction() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const element = this.getElementAtPosition(x, y);

            if (element !== this.hoveredElement) {
                this.hoveredElement = element;
                this.canvas.style.cursor = element ? 'pointer' : 'default';
            }
        });

        this.canvas.addEventListener('click', (e) => {
            if (this.hoveredElement) {
                this.selectedElement = this.hoveredElement;
                this.updateInfoPanel();
                this.draw();
            }
        });
    }

    getElementAtPosition(x, y) {
        for (const element of this.elements) {
            const ex = this.offsetX + element.col * (this.cellWidth + this.padding);
            const ey = this.offsetY + element.row * (this.cellHeight + this.padding);

            if (x >= ex && x <= ex + this.cellWidth &&
                y >= ey && y <= ey + this.cellHeight) {
                return element;
            }
        }
        return null;
    }

    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }

    draw() {
        const { width, height } = this.canvas;

        // Clear canvas
        this.ctx.fillStyle = '#F8FAFC';
        this.ctx.fillRect(0, 0, width, height);

        // Draw title
        this.ctx.fillStyle = '#1E293B';
        this.ctx.font = 'bold 20px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Tabel Periodik Unsur', width / 2, 20);

        // Draw elements
        this.elements.forEach(element => {
            this.drawElement(element);
        });

        // Draw legend
        this.drawLegend();

        // Draw tooltip for hovered element
        if (this.hoveredElement) {
            this.drawTooltip(this.hoveredElement);
        }
    }

    drawElement(element) {
        const x = this.offsetX + element.col * (this.cellWidth + this.padding);
        const y = this.offsetY + element.row * (this.cellHeight + this.padding);

        // Get color based on mode
        let color;
        switch (this.colorMode) {
            case 'mass':
                const massRatio = Math.min(element.mass / 250, 1);
                color = `hsl(${210 + massRatio * 30}, 70%, ${45 + massRatio * 20}%)`;
                break;
            case 'number':
                const numRatio = element.number / 118;
                color = `hsl(${220 + numRatio * 40}, 70%, ${50 + numRatio * 15}%)`;
                break;
            default:
                color = this.categoryColors[element.category] || '#64748B';
        }

        // Draw cell background
        const isSelected = this.selectedElement && this.selectedElement.number === element.number;
        const isHovered = this.hoveredElement && this.hoveredElement.number === element.number;

        if (isSelected) {
            this.ctx.fillStyle = '#FCD34D';
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            this.ctx.shadowBlur = 10;
        } else if (isHovered) {
            this.ctx.fillStyle = this.lightenColor(color, 30);
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
            this.ctx.shadowBlur = 8;
        } else {
            this.ctx.fillStyle = color;
            this.ctx.shadowColor = 'transparent';
            this.ctx.shadowBlur = 0;
        }

        this.ctx.fillRect(x, y, this.cellWidth, this.cellHeight);
        this.ctx.shadowBlur = 0;

        // Draw border
        this.ctx.strokeStyle = isSelected ? '#B45309' : 'rgba(0, 0, 0, 0.2)';
        this.ctx.lineWidth = isSelected ? 2 : 1;
        this.ctx.strokeRect(x, y, this.cellWidth, this.cellHeight);

        // Draw symbol
        const fontSize = Math.max(12, this.cellWidth * 0.4);
        this.ctx.fillStyle = this.getContrastColor(color);
        this.ctx.font = `bold ${fontSize}px Inter, sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(element.symbol, x + this.cellWidth / 2, y + this.cellHeight / 2);

        // Draw atomic number
        const smallFontSize = Math.max(8, this.cellWidth * 0.25);
        this.ctx.font = `${smallFontSize}px Inter, sans-serif`;
        this.ctx.fillText(element.number.toString(), x + this.cellWidth / 2, y + smallFontSize + 2);

        // Draw electron shells if enabled
        if (this.showElectronConfig && this.cellWidth > 35) {
            const shellCount = element.electronShells.length;
            this.ctx.fillStyle = this.getContrastColor(color);
            this.ctx.font = `${smallFontSize}px Inter, sans-serif`;
            this.ctx.fillText(shellCount.toString(), x + this.cellWidth - 6, y + this.cellHeight - 6);
        }
    }

    drawLegend() {
        const legendX = this.offsetX;
        const legendY = this.offsetY + 12 * (this.cellHeight + this.padding);

        if (this.colorMode === 'category') {
            const categories = [
                { key: 'alkali', label: 'Logam Alkali' },
                { key: 'alkaline', label: 'Logam Alkali Tanah' },
                { key: 'metal', label: 'Logam Transisi' },
                { key: 'metalloid', label: 'Metaloid' },
                { key: 'nonmetal', label: 'Non-logam' },
                { key: 'halogen', label: 'Halogen' },
                { key: 'noble-gas', label: 'Gas Mulia' }
            ];

            this.ctx.font = '11px Inter, sans-serif';
            this.ctx.textAlign = 'left';

            let x = legendX;
            let y = legendY;

            categories.forEach((cat, i) => {
                if (i > 0 && i % 4 === 0) {
                    x = legendX;
                    y += 22;
                }

                this.ctx.fillStyle = this.categoryColors[cat.key];
                this.ctx.fillRect(x, y, 14, 14);

                this.ctx.fillStyle = '#475569';
                this.ctx.fillText(cat.label, x + 18, y + 11);

                x += 110;
            });
        } else if (this.colorMode === 'mass') {
            this.ctx.font = '11px Inter, sans-serif';
            this.ctx.textAlign = 'left';

            const gradientX = legendX;
            const gradientY = legendY;
            const gradientWidth = 200;
            const gradientHeight = 14;

            const gradient = this.ctx.createLinearGradient(gradientX, 0, gradientX + gradientWidth, 0);
            gradient.addColorStop(0, '#3B82F6');
            gradient.addColorStop(1, '#F59E0B');

            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(gradientX, gradientY, gradientWidth, gradientHeight);

            this.ctx.fillStyle = '#475569';
            this.ctx.fillText('Massa Atom (1 → 250)', gradientX, gradientY + 26);
        }
    }

    drawTooltip(element) {
        const padding = 10;
        const tooltipWidth = 180;
        const tooltipHeight = 130;
        const x = Math.min(this.hoverX || 0, this.canvas.width - tooltipWidth - 10);
        const y = Math.min((this.hoverY || 0) + 20, this.canvas.height - tooltipHeight - 10);

        // Draw background
        this.ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
        this.ctx.beginPath();
        this.ctx.roundRect(x, y, tooltipWidth, tooltipHeight, 8);
        this.ctx.fill();

        // Draw content
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 24px Inter, sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(element.symbol, x + padding, y + 30);

        this.ctx.font = '14px Inter, sans-serif';
        this.ctx.fillText(element.name, x + padding + 35, y + 25);
        this.ctx.fillText(`No. Atom: ${element.number}`, x + padding, y + 50);
        this.ctx.fillText(`Massa: ${element.mass} u`, x + padding, y + 70);
        this.ctx.fillText(`Konfigurasi: ${element.electronShells.join('-')}`, x + padding, y + 90);
        this.ctx.fillText(`Kategori: ${element.categoryName}`, x + padding, y + 110);
    }

    updateInfoPanel() {
        if (!this.selectedElement) return;

        const element = this.selectedElement;

        const setText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        setText('infoSymbol', element.symbol);
        setText('infoName', element.name);
        setText('infoNumber', element.number);
        setText('infoMass', element.mass);
        setText('infoCategory', element.categoryName);
        setText('infoElectron', element.electronShells.join(', '));
        setText('infoState', element.state);
        setText('infoYear', element.year);
    }

    lightenColor(color, amount) {
        const hex = color.replace('#', '');
        const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + amount);
        const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + amount);
        const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + amount);
        return `rgb(${r}, ${g}, ${b})`;
    }

    getContrastColor(hex) {
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return luminance > 0.5 ? '#1E293B' : '#FFFFFF';
    }

    getElementsData() {
        return [
            // Period 1
            { number: 1, symbol: 'H', name: 'Hidrogen', mass: 1.008, col: 0, row: 0, category: 'nonmetal', categoryName: 'Non-logam', electronShells: [1], state: 'Gas', year: '1766' },
            { number: 2, symbol: 'He', name: 'Helium', mass: 4.003, col: 17, row: 0, category: 'noble-gas', categoryName: 'Gas Mulia', electronShells: [2], state: 'Gas', year: '1868' },
            // Period 2
            { number: 3, symbol: 'Li', name: 'Litium', mass: 6.941, col: 0, row: 1, category: 'alkali', categoryName: 'Logam Alkali', electronShells: [2, 1], state: 'Padat', year: '1817' },
            { number: 4, symbol: 'Be', name: 'Berilium', mass: 9.012, col: 1, row: 1, category: 'alkaline', categoryName: 'Logam Alkali Tanah', electronShells: [2, 2], state: 'Padat', year: '1798' },
            { number: 5, symbol: 'B', name: 'Boron', mass: 10.81, col: 12, row: 1, category: 'metalloid', categoryName: 'Metaloid', electronShells: [2, 3], state: 'Padat', year: '1808' },
            { number: 6, symbol: 'C', name: 'Karbon', mass: 12.01, col: 13, row: 1, category: 'nonmetal', categoryName: 'Non-logam', electronShells: [2, 4], state: 'Padat', year: 'Kuno' },
            { number: 7, symbol: 'N', name: 'Nitrogen', mass: 14.01, col: 14, row: 1, category: 'nonmetal', categoryName: 'Non-logam', electronShells: [2, 5], state: 'Gas', year: '1772' },
            { number: 8, symbol: 'O', name: 'Oksigen', mass: 16.00, col: 15, row: 1, category: 'nonmetal', categoryName: 'Non-logam', electronShells: [2, 6], state: 'Gas', year: '1774' },
            { number: 9, symbol: 'F', name: 'Fluorin', mass: 19.00, col: 16, row: 1, category: 'halogen', categoryName: 'Halogen', electronShells: [2, 7], state: 'Gas', year: '1886' },
            { number: 10, symbol: 'Ne', name: 'Neon', mass: 20.18, col: 17, row: 1, category: 'noble-gas', categoryName: 'Gas Mulia', electronShells: [2, 8], state: 'Gas', year: '1898' },
            // Period 3
            { number: 11, symbol: 'Na', name: 'Natrium', mass: 22.99, col: 0, row: 2, category: 'alkali', categoryName: 'Logam Alkali', electronShells: [2, 8, 1], state: 'Padat', year: '1807' },
            { number: 12, symbol: 'Mg', name: 'Magnesium', mass: 24.31, col: 1, row: 2, category: 'alkaline', categoryName: 'Logam Alkali Tanah', electronShells: [2, 8, 2], state: 'Padat', year: '1755' },
            { number: 13, symbol: 'Al', name: 'Aluminium', mass: 26.98, col: 12, row: 2, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 3], state: 'Padat', year: '1825' },
            { number: 14, symbol: 'Si', name: 'Silikon', mass: 28.09, col: 13, row: 2, category: 'metalloid', categoryName: 'Metaloid', electronShells: [2, 8, 4], state: 'Padat', year: '1824' },
            { number: 15, symbol: 'P', name: 'Fosfor', mass: 30.97, col: 14, row: 2, category: 'nonmetal', categoryName: 'Non-logam', electronShells: [2, 8, 5], state: 'Padat', year: '1669' },
            { number: 16, symbol: 'S', name: 'Belerang', mass: 32.06, col: 15, row: 2, category: 'nonmetal', categoryName: 'Non-logam', electronShells: [2, 8, 6], state: 'Padat', year: 'Kuno' },
            { number: 17, symbol: 'Cl', name: 'Klorin', mass: 35.45, col: 16, row: 2, category: 'halogen', categoryName: 'Halogen', electronShells: [2, 8, 7], state: 'Gas', year: '1774' },
            { number: 18, symbol: 'Ar', name: 'Argon', mass: 39.95, col: 17, row: 2, category: 'noble-gas', categoryName: 'Gas Mulia', electronShells: [2, 8, 8], state: 'Gas', year: '1894' },
            // Period 4
            { number: 19, symbol: 'K', name: 'Kalium', mass: 39.10, col: 0, row: 3, category: 'alkali', categoryName: 'Logam Alkali', electronShells: [2, 8, 8, 1], state: 'Padat', year: '1807' },
            { number: 20, symbol: 'Ca', name: 'Kalsium', mass: 40.08, col: 1, row: 3, category: 'alkaline', categoryName: 'Logam Alkali Tanah', electronShells: [2, 8, 8, 2], state: 'Padat', year: '1808' },
            { number: 21, symbol: 'Sc', name: 'Skandium', mass: 44.96, col: 2, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 9, 2], state: 'Padat', year: '1879' },
            { number: 22, symbol: 'Ti', name: 'Titanium', mass: 47.87, col: 3, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 10, 2], state: 'Padat', year: '1791' },
            { number: 23, symbol: 'V', name: 'Vanadium', mass: 50.94, col: 4, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 11, 2], state: 'Padat', year: '1801' },
            { number: 24, symbol: 'Cr', name: 'Kromium', mass: 52.00, col: 5, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 13, 1], state: 'Padat', year: '1797' },
            { number: 25, symbol: 'Mn', name: 'Mangan', mass: 54.94, col: 6, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 13, 2], state: 'Padat', year: '1774' },
            { number: 26, symbol: 'Fe', name: 'Besi', mass: 55.85, col: 7, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 14, 2], state: 'Padat', year: 'Kuno' },
            { number: 27, symbol: 'Co', name: 'Kobalt', mass: 58.93, col: 8, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 15, 2], state: 'Padat', year: '1735' },
            { number: 28, symbol: 'Ni', name: 'Nikel', mass: 58.69, col: 9, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 16, 2], state: 'Padat', year: '1751' },
            { number: 29, symbol: 'Cu', name: 'Tembaga', mass: 63.55, col: 10, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 1], state: 'Padat', year: 'Kuno' },
            { number: 30, symbol: 'Zn', name: 'Seng', mass: 65.38, col: 11, row: 3, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 2], state: 'Padat', year: '1746' },
            { number: 31, symbol: 'Ga', name: 'Galium', mass: 69.72, col: 12, row: 3, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 3], state: 'Padat', year: '1875' },
            { number: 32, symbol: 'Ge', name: 'Germanium', mass: 72.63, col: 13, row: 3, category: 'metalloid', categoryName: 'Metaloid', electronShells: [2, 8, 18, 4], state: 'Padat', year: '1886' },
            { number: 33, symbol: 'As', name: 'Arsenik', mass: 74.92, col: 14, row: 3, category: 'metalloid', categoryName: 'Metaloid', electronShells: [2, 8, 18, 5], state: 'Padat', year: 'Kuno' },
            { number: 34, symbol: 'Se', name: 'Selenium', mass: 78.97, col: 15, row: 3, category: 'nonmetal', categoryName: 'Non-logam', electronShells: [2, 8, 18, 6], state: 'Padat', year: '1817' },
            { number: 35, symbol: 'Br', name: 'Bromin', mass: 79.90, col: 16, row: 3, category: 'halogen', categoryName: 'Halogen', electronShells: [2, 8, 18, 7], state: 'Cair', year: '1826' },
            { number: 36, symbol: 'Kr', name: 'Kripton', mass: 83.80, col: 17, row: 3, category: 'noble-gas', categoryName: 'Gas Mulia', electronShells: [2, 8, 18, 8], state: 'Gas', year: '1898' },
            // Period 5
            { number: 37, symbol: 'Rb', name: 'Rubidium', mass: 85.47, col: 0, row: 4, category: 'alkali', categoryName: 'Logam Alkali', electronShells: [2, 8, 18, 8, 1], state: 'Padat', year: '1861' },
            { number: 38, symbol: 'Sr', name: 'Strontium', mass: 87.62, col: 1, row: 4, category: 'alkaline', categoryName: 'Logam Alkali Tanah', electronShells: [2, 8, 18, 8, 2], state: 'Padat', year: '1790' },
            { number: 39, symbol: 'Y', name: 'Itrium', mass: 88.91, col: 2, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 9, 2], state: 'Padat', year: '1794' },
            { number: 40, symbol: 'Zr', name: 'Zirkonium', mass: 91.22, col: 3, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 10, 2], state: 'Padat', year: '1789' },
            { number: 41, symbol: 'Nb', name: 'Niobium', mass: 92.91, col: 4, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 12, 1], state: 'Padat', year: '1801' },
            { number: 42, symbol: 'Mo', name: 'Molibdenum', mass: 95.95, col: 5, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 13, 1], state: 'Padat', year: '1781' },
            { number: 43, symbol: 'Tc', name: 'Teknesium', mass: 98, col: 6, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 13, 2], state: 'Padat', year: '1937' },
            { number: 44, symbol: 'Ru', name: 'Rutenium', mass: 101.07, col: 7, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 15, 1], state: 'Padat', year: '1844' },
            { number: 45, symbol: 'Rh', name: 'Rodium', mass: 102.91, col: 8, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 16, 1], state: 'Padat', year: '1803' },
            { number: 46, symbol: 'Pd', name: 'Paladium', mass: 106.42, col: 9, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 18], state: 'Padat', year: '1803' },
            { number: 47, symbol: 'Ag', name: 'Perak', mass: 107.87, col: 10, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 18, 1], state: 'Padat', year: 'Kuno' },
            { number: 48, symbol: 'Cd', name: 'Kadmium', mass: 112.41, col: 11, row: 4, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 18, 2], state: 'Padat', year: '1817' },
            { number: 49, symbol: 'In', name: 'Indium', mass: 114.82, col: 12, row: 4, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 18, 3], state: 'Padat', year: '1863' },
            { number: 50, symbol: 'Sn', name: 'Timah', mass: 118.71, col: 13, row: 4, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 18, 4], state: 'Padat', year: 'Kuno' },
            { number: 51, symbol: 'Sb', name: 'Antimon', mass: 121.76, col: 14, row: 4, category: 'metalloid', categoryName: 'Metaloid', electronShells: [2, 8, 18, 18, 5], state: 'Padat', year: 'Kuno' },
            { number: 52, symbol: 'Te', name: 'Telurium', mass: 127.60, col: 15, row: 4, category: 'metalloid', categoryName: 'Metaloid', electronShells: [2, 8, 18, 18, 6], state: 'Padat', year: '1783' },
            { number: 53, symbol: 'I', name: 'Yodium', mass: 126.90, col: 16, row: 4, category: 'halogen', categoryName: 'Halogen', electronShells: [2, 8, 18, 18, 7], state: 'Padat', year: '1811' },
            { number: 54, symbol: 'Xe', name: 'Xenon', mass: 131.29, col: 17, row: 4, category: 'noble-gas', categoryName: 'Gas Mulia', electronShells: [2, 8, 18, 18, 8], state: 'Gas', year: '1898' },
            // Period 6
            { number: 55, symbol: 'Cs', name: 'Sesium', mass: 132.91, col: 0, row: 5, category: 'alkali', categoryName: 'Logam Alkali', electronShells: [2, 8, 18, 18, 8, 1], state: 'Padat', year: '1860' },
            { number: 56, symbol: 'Ba', name: 'Barium', mass: 137.33, col: 1, row: 5, category: 'alkaline', categoryName: 'Logam Alkali Tanah', electronShells: [2, 8, 18, 18, 8, 2], state: 'Padat', year: '1808' },
            { number: 57, symbol: 'La', name: 'Lantanum', mass: 138.91, col: 2, row: 5, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 18, 9, 2], state: 'Padat', year: '1839' },
            { number: 72, symbol: 'Hf', name: 'Hafnium', mass: 178.49, col: 3, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 10, 2], state: 'Padat', year: '1923' },
            { number: 73, symbol: 'Ta', name: 'Tantalum', mass: 180.95, col: 4, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 11, 2], state: 'Padat', year: '1802' },
            { number: 74, symbol: 'W', name: 'Tungsten', mass: 183.84, col: 5, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 12, 2], state: 'Padat', year: '1783' },
            { number: 75, symbol: 'Re', name: 'Renium', mass: 186.21, col: 6, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 13, 2], state: 'Padat', year: '1925' },
            { number: 76, symbol: 'Os', name: 'Osmium', mass: 190.23, col: 7, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 14, 2], state: 'Padat', year: '1803' },
            { number: 77, symbol: 'Ir', name: 'Iridium', mass: 192.22, col: 8, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 15, 2], state: 'Padat', year: '1803' },
            { number: 78, symbol: 'Pt', name: 'Platinum', mass: 195.08, col: 9, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 17, 1], state: 'Padat', year: '1735' },
            { number: 79, symbol: 'Au', name: 'Emas', mass: 196.97, col: 10, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 18, 1], state: 'Padat', year: 'Kuno' },
            { number: 80, symbol: 'Hg', name: 'Raksa', mass: 200.59, col: 11, row: 5, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 18, 2], state: 'Cair', year: 'Kuno' },
            { number: 81, symbol: 'Tl', name: 'Talium', mass: 204.38, col: 12, row: 5, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 32, 18, 3], state: 'Padat', year: '1861' },
            { number: 82, symbol: 'Pb', name: 'Timbal', mass: 207.2, col: 13, row: 5, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 32, 18, 4], state: 'Padat', year: 'Kuno' },
            { number: 83, symbol: 'Bi', name: 'Bismut', mass: 208.98, col: 14, row: 5, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 32, 18, 5], state: 'Padat', year: 'Kuno' },
            { number: 84, symbol: 'Po', name: 'Polonium', mass: 209, col: 15, row: 5, category: 'metalloid', categoryName: 'Metaloid', electronShells: [2, 8, 18, 32, 18, 6], state: 'Padat', year: '1898' },
            { number: 85, symbol: 'At', name: 'Astatin', mass: 210, col: 16, row: 5, category: 'halogen', categoryName: 'Halogen', electronShells: [2, 8, 18, 32, 18, 7], state: 'Padat', year: '1940' },
            { number: 86, symbol: 'Rn', name: 'Radon', mass: 222, col: 17, row: 5, category: 'noble-gas', categoryName: 'Gas Mulia', electronShells: [2, 8, 18, 32, 18, 8], state: 'Gas', year: '1900' },
            // Period 7
            { number: 87, symbol: 'Fr', name: 'Fransium', mass: 223, col: 0, row: 6, category: 'alkali', categoryName: 'Logam Alkali', electronShells: [2, 8, 18, 32, 18, 8, 1], state: 'Padat', year: '1939' },
            { number: 88, symbol: 'Ra', name: 'Radium', mass: 226, col: 1, row: 6, category: 'alkaline', categoryName: 'Logam Alkali Tanah', electronShells: [2, 8, 18, 32, 18, 8, 2], state: 'Padat', year: '1898' },
            { number: 89, symbol: 'Ac', name: 'Aktinium', mass: 227, col: 2, row: 6, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 18, 9, 2], state: 'Padat', year: '1899' },
            { number: 104, symbol: 'Rf', name: 'Ruterfordium', mass: 267, col: 3, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 10, 2], state: 'Padat', year: '1969' },
            { number: 105, symbol: 'Db', name: 'Dubnium', mass: 268, col: 4, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 11, 2], state: 'Padat', year: '1970' },
            { number: 106, symbol: 'Sg', name: 'Seaborgium', mass: 271, col: 5, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 12, 2], state: 'Padat', year: '1974' },
            { number: 107, symbol: 'Bh', name: 'Bohrium', mass: 270, col: 6, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 13, 2], state: 'Padat', year: '1981' },
            { number: 108, symbol: 'Hs', name: 'Hasium', mass: 277, col: 7, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 14, 2], state: 'Padat', year: '1984' },
            { number: 109, symbol: 'Mt', name: 'Meitnerium', mass: 276, col: 8, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 15, 2], state: 'Padat', year: '1982' },
            { number: 110, symbol: 'Ds', name: 'Darmstadtium', mass: 281, col: 9, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 16, 2], state: 'Padat', year: '1994' },
            { number: 111, symbol: 'Rg', name: 'Roentgenium', mass: 280, col: 10, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 17, 2], state: 'Padat', year: '1994' },
            { number: 112, symbol: 'Cn', name: 'Kopernikium', mass: 285, col: 11, row: 6, category: 'metal', categoryName: 'Logam Transisi', electronShells: [2, 8, 18, 32, 32, 18, 2], state: 'Padat', year: '1996' },
            { number: 113, symbol: 'Nh', name: 'Nihonium', mass: 284, col: 12, row: 6, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 32, 32, 18, 3], state: 'Padat', year: '2004' },
            { number: 114, symbol: 'Fl', name: 'Flerovium', mass: 289, col: 13, row: 6, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 32, 32, 18, 4], state: 'Padat', year: '1998' },
            { number: 115, symbol: 'Mc', name: 'Moskovium', mass: 288, col: 14, row: 6, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 32, 32, 18, 5], state: 'Padat', year: '2003' },
            { number: 116, symbol: 'Lv', name: 'Livermorium', mass: 293, col: 15, row: 6, category: 'metal', categoryName: 'Logam', electronShells: [2, 8, 18, 32, 32, 18, 6], state: 'Padat', year: '2000' },
            { number: 117, symbol: 'Ts', name: 'Tenesin', mass: 294, col: 16, row: 6, category: 'halogen', categoryName: 'Halogen', electronShells: [2, 8, 18, 32, 32, 18, 7], state: 'Padat', year: '2010' },
            { number: 118, symbol: 'Og', name: 'Oganeson', mass: 294, col: 17, row: 6, category: 'noble-gas', categoryName: 'Gas Mulia', electronShells: [2, 8, 18, 32, 32, 18, 8], state: 'Gas', year: '2002' },
            // Lanthanides (Row 8)
            { number: 58, symbol: 'Ce', name: 'Serium', mass: 140.12, col: 3, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 19, 9, 2], state: 'Padat', year: '1803' },
            { number: 59, symbol: 'Pr', name: 'Praseodimium', mass: 140.91, col: 4, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 21, 8, 2], state: 'Padat', year: '1885' },
            { number: 60, symbol: 'Nd', name: 'Neodimium', mass: 144.24, col: 5, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 22, 8, 2], state: 'Padat', year: '1885' },
            { number: 61, symbol: 'Pm', name: 'Prometium', mass: 145, col: 6, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 23, 8, 2], state: 'Padat', year: '1945' },
            { number: 62, symbol: 'Sm', name: 'Samarium', mass: 150.36, col: 7, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 24, 8, 2], state: 'Padat', year: '1879' },
            { number: 63, symbol: 'Eu', name: 'Europium', mass: 151.96, col: 8, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 25, 8, 2], state: 'Padat', year: '1901' },
            { number: 64, symbol: 'Gd', name: 'Gadolinium', mass: 157.25, col: 9, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 25, 9, 2], state: 'Padat', year: '1880' },
            { number: 65, symbol: 'Tb', name: 'Terbium', mass: 158.93, col: 10, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 27, 8, 2], state: 'Padat', year: '1843' },
            { number: 66, symbol: 'Dy', name: 'Disprosium', mass: 162.50, col: 11, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 28, 8, 2], state: 'Padat', year: '1886' },
            { number: 67, symbol: 'Ho', name: 'Holmium', mass: 164.93, col: 12, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 29, 8, 2], state: 'Padat', year: '1878' },
            { number: 68, symbol: 'Er', name: 'Erbium', mass: 167.26, col: 13, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 30, 8, 2], state: 'Padat', year: '1843' },
            { number: 69, symbol: 'Tm', name: 'Tulium', mass: 168.93, col: 14, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 31, 8, 2], state: 'Padat', year: '1879' },
            { number: 70, symbol: 'Yb', name: 'Iterbium', mass: 173.05, col: 15, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 32, 8, 2], state: 'Padat', year: '1878' },
            { number: 71, symbol: 'Lu', name: 'Lutesium', mass: 174.97, col: 16, row: 8, category: 'lanthanide', categoryName: 'Lantanida', electronShells: [2, 8, 18, 32, 9, 2], state: 'Padat', year: '1907' },
            // Actinides (Row 9)
            { number: 90, symbol: 'Th', name: 'Torium', mass: 232.04, col: 3, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 18, 10, 2], state: 'Padat', year: '1829' },
            { number: 91, symbol: 'Pa', name: 'Protaktinium', mass: 231.04, col: 4, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 20, 9, 2], state: 'Padat', year: '1913' },
            { number: 92, symbol: 'U', name: 'Uranium', mass: 238.03, col: 5, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 21, 9, 2], state: 'Padat', year: '1789' },
            { number: 93, symbol: 'Np', name: 'Neptunium', mass: 237, col: 6, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 22, 9, 2], state: 'Padat', year: '1940' },
            { number: 94, symbol: 'Pu', name: 'Plutonium', mass: 244, col: 7, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 24, 8, 2], state: 'Padat', year: '1940' },
            { number: 95, symbol: 'Am', name: 'Amerisium', mass: 243, col: 8, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 25, 8, 2], state: 'Padat', year: '1944' },
            { number: 96, symbol: 'Cm', name: 'Kurium', mass: 247, col: 9, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 25, 9, 2], state: 'Padat', year: '1944' },
            { number: 97, symbol: 'Bk', name: 'Berkelium', mass: 247, col: 10, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 27, 8, 2], state: 'Padat', year: '1949' },
            { number: 98, symbol: 'Cf', name: 'Kalifornium', mass: 251, col: 11, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 28, 8, 2], state: 'Padat', year: '1950' },
            { number: 99, symbol: 'Es', name: 'Einsteinium', mass: 252, col: 12, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 29, 8, 2], state: 'Padat', year: '1952' },
            { number: 100, symbol: 'Fm', name: 'Fermium', mass: 257, col: 13, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 30, 8, 2], state: 'Padat', year: '1952' },
            { number: 101, symbol: 'Md', name: 'Mendelevium', mass: 258, col: 14, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 31, 8, 2], state: 'Padat', year: '1955' },
            { number: 102, symbol: 'No', name: 'Nobelium', mass: 259, col: 15, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 32, 8, 2], state: 'Padat', year: '1958' },
            { number: 103, symbol: 'Lr', name: 'Lawrensium', mass: 262, col: 16, row: 9, category: 'actinide', categoryName: 'Aktinida', electronShells: [2, 8, 18, 32, 32, 8, 3], state: 'Padat', year: '1961' }
        ];
    }
}

// Initialize simulation
window.addEventListener('load', () => {
    window.simulation = new PeriodicTable('simCanvas');
});
