/**
 * Statistics Visualizer Simulation
 * Visualizes statistical data with various chart types and calculates statistics
 */

class StatisticsVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Data
        this.data = [12, 19, 8, 15, 22, 10, 18, 14, 20, 16];
        this.labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

        // Chart settings
        this.chartType = 'bar'; // bar, line, pie
        this.chartColors = [
            '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
            '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
        ];

        // Animation
        this.animationProgress = 0;
        this.isAnimating = false;

        this.init();
    }

    init() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        this.setupControls();
        this.startAnimation();
    }

    resizeCanvas() {
        const wrapper = this.canvas.parentElement;
        this.canvas.width = wrapper.clientWidth;
        this.canvas.height = wrapper.clientHeight || 400;
        this.draw();
    }

    setupControls() {
        // Chart type buttons
        const chartButtons = {
            'barChart': 'bar',
            'lineChart': 'line',
            'pieChart': 'pie'
        };

        Object.entries(chartButtons).forEach(([id, type]) => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => {
                    this.chartType = type;
                    this.updateActiveButton();
                    this.startAnimation();
                });
            }
        });

        // Data input
        const dataInput = document.getElementById('dataInput');
        if (dataInput) {
            dataInput.value = this.data.join(', ');
            dataInput.addEventListener('change', () => {
                const newData = dataInput.value.split(',').map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
                if (newData.length > 0) {
                    this.data = newData;
                    this.updateLabels();
                    this.startAnimation();
                }
            });
        }

        // Add data point
        const addBtn = document.getElementById('addData');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addDataPoint());
        }

        // Remove data point
        const removeBtn = document.getElementById('removeData');
        if (removeBtn) {
            removeBtn.addEventListener('click', () => this.removeDataPoint());
        }

        // Random data
        const randomBtn = document.getElementById('randomData');
        if (randomBtn) {
            randomBtn.addEventListener('click', () => this.generateRandomData());
        }

        this.updateActiveButton();
    }

    updateActiveButton() {
        document.querySelectorAll('.chart-type-btn').forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        });

        const activeMap = {
            'bar': 'barChart',
            'line': 'lineChart',
            'pie': 'pieChart'
        };

        const activeBtn = document.getElementById(activeMap[this.chartType]);
        if (activeBtn) {
            activeBtn.classList.remove('btn-secondary');
            activeBtn.classList.add('btn-primary');
        }
    }

    updateLabels() {
        this.labels = this.data.map((_, i) => String.fromCharCode(65 + (i % 26)));
        const dataInput = document.getElementById('dataInput');
        if (dataInput) {
            dataInput.value = this.data.join(', ');
        }
    }

    addDataPoint() {
        const newValue = Math.floor(Math.random() * 30) + 5;
        this.data.push(newValue);
        this.updateLabels();
        this.startAnimation();
    }

    removeDataPoint() {
        if (this.data.length > 2) {
            this.data.pop();
            this.updateLabels();
            this.startAnimation();
        }
    }

    generateRandomData() {
        const count = Math.floor(Math.random() * 8) + 5;
        this.data = Array.from({ length: count }, () => Math.floor(Math.random() * 30) + 5);
        this.updateLabels();
        this.startAnimation();
    }

    startAnimation() {
        this.animationProgress = 0;
        this.isAnimating = true;
    }

    animate() {
        if (this.isAnimating) {
            this.animationProgress += 0.05;
            if (this.animationProgress >= 1) {
                this.animationProgress = 1;
                this.isAnimating = false;
            }
        }

        this.draw();

        // Update statistics display
        this.updateStatsDisplay();

        requestAnimationFrame(() => this.animate());
    }

    draw() {
        const { width, height } = this.canvas;

        // Clear canvas
        this.ctx.fillStyle = '#F8FAFC';
        this.ctx.fillRect(0, 0, width, height);

        switch (this.chartType) {
            case 'bar':
                this.drawBarChart(width, height);
                break;
            case 'line':
                this.drawLineChart(width, height);
                break;
            case 'pie':
                this.drawPieChart(width, height);
                break;
        }
    }

    drawBarChart(width, height) {
        const padding = 60;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        const barWidth = chartWidth / this.data.length * 0.7;
        const gap = chartWidth / this.data.length * 0.3;
        const maxValue = Math.max(...this.data) * 1.2;

        // Draw axes
        this.drawAxes(padding, chartWidth, chartHeight, maxValue);

        // Draw bars
        this.data.forEach((value, index) => {
            const x = padding + index * (barWidth + gap) + gap / 2;
            const barHeight = (value / maxValue) * chartHeight * this.easeOutCubic(this.animationProgress);
            const y = padding + chartHeight - barHeight;

            // Bar shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            this.ctx.fillRect(x + 3, y + 3, barWidth, barHeight);

            // Bar
            this.ctx.fillStyle = this.chartColors[index % this.chartColors.length];
            this.ctx.fillRect(x, y, barWidth, barHeight);

            // Value label
            if (this.animationProgress > 0.8) {
                this.ctx.fillStyle = '#334155';
                this.ctx.font = '12px Inter, sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(value.toString(), x + barWidth / 2, y - 8);
            }

            // X-axis label
            this.ctx.fillStyle = '#64748B';
            this.ctx.fillText(this.labels[index], x + barWidth / 2, padding + chartHeight + 20);
        });
    }

    drawLineChart(width, height) {
        const padding = 60;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        const pointGap = chartWidth / (this.data.length - 1 || 1);
        const maxValue = Math.max(...this.data) * 1.2;

        // Draw axes
        this.drawAxes(padding, chartWidth, chartHeight, maxValue);

        // Draw line
        this.ctx.beginPath();
        this.ctx.strokeStyle = '#3B82F6';
        this.ctx.lineWidth = 3;

        const points = this.data.map((value, index) => ({
            x: padding + index * pointGap,
            y: padding + chartHeight - (value / maxValue) * chartHeight
        }));

        points.forEach((point, index) => {
            const animatedY = padding + chartHeight - (padding + chartHeight - point.y) * this.easeOutCubic(this.animationProgress);

            if (index === 0) {
                this.ctx.moveTo(point.x, animatedY);
            } else {
                this.ctx.lineTo(point.x, animatedY);
            }
        });

        this.ctx.stroke();

        // Draw area under line
        this.ctx.lineTo(points[points.length - 1].x, padding + chartHeight);
        this.ctx.lineTo(points[0].x, padding + chartHeight);
        this.ctx.closePath();
        this.ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
        this.ctx.fill();

        // Draw points
        points.forEach((point, index) => {
            const animatedY = padding + chartHeight - (padding + chartHeight - point.y) * this.easeOutCubic(this.animationProgress);

            // Outer circle
            this.ctx.beginPath();
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.arc(point.x, animatedY, 8, 0, Math.PI * 2);
            this.ctx.fill();

            // Inner circle
            this.ctx.beginPath();
            this.ctx.fillStyle = this.chartColors[index % this.chartColors.length];
            this.ctx.arc(point.x, animatedY, 5, 0, Math.PI * 2);
            this.ctx.fill();

            // Value label
            if (this.animationProgress > 0.8) {
                this.ctx.fillStyle = '#334155';
                this.ctx.font = '12px Inter, sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(this.data[index].toString(), point.x, animatedY - 15);
            }

            // X-axis label
            this.ctx.fillStyle = '#64748B';
            this.ctx.fillText(this.labels[index], point.x, padding + chartHeight + 20);
        });
    }

    drawPieChart(width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 3;
        const total = this.data.reduce((a, b) => a + b, 0);

        let startAngle = -Math.PI / 2;

        this.data.forEach((value, index) => {
            const sliceAngle = (value / total) * Math.PI * 2 * this.easeOutCubic(this.animationProgress);

            // Draw slice
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            this.ctx.closePath();

            this.ctx.fillStyle = this.chartColors[index % this.chartColors.length];
            this.ctx.fill();

            // Draw slice border
            this.ctx.strokeStyle = '#FFFFFF';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // Draw label
            if (this.animationProgress > 0.8 && sliceAngle > 0.2) {
                const labelAngle = startAngle + sliceAngle / 2;
                const labelRadius = radius * 0.7;
                const labelX = centerX + Math.cos(labelAngle) * labelRadius;
                const labelY = centerY + Math.sin(labelAngle) * labelRadius;

                this.ctx.fillStyle = '#FFFFFF';
                this.ctx.font = 'bold 14px Inter, sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(`${Math.round(value / total * 100)}%`, labelX, labelY);
            }

            // Draw legend item
            const legendX = width - 120;
            const legendY = 50 + index * 25;

            this.ctx.fillStyle = this.chartColors[index % this.chartColors.length];
            this.ctx.fillRect(legendX, legendY, 15, 15);

            this.ctx.fillStyle = '#334155';
            this.ctx.font = '12px Inter, sans-serif';
            this.ctx.textAlign = 'left';
            this.ctx.textBaseline = 'top';
            this.ctx.fillText(`${this.labels[index]}: ${value}`, legendX + 22, legendY);

            startAngle += sliceAngle;
        });
    }

    drawAxes(padding, chartWidth, chartHeight, maxValue) {
        this.ctx.strokeStyle = '#CBD5E1';
        this.ctx.lineWidth = 1;

        // Y axis
        this.ctx.beginPath();
        this.ctx.moveTo(padding, padding);
        this.ctx.lineTo(padding, padding + chartHeight);
        this.ctx.stroke();

        // X axis
        this.ctx.beginPath();
        this.ctx.moveTo(padding, padding + chartHeight);
        this.ctx.lineTo(padding + chartWidth, padding + chartHeight);
        this.ctx.stroke();

        // Y axis labels
        this.ctx.fillStyle = '#64748B';
        this.ctx.font = '11px Inter, sans-serif';
        this.ctx.textAlign = 'right';

        for (let i = 0; i <= 5; i++) {
            const value = Math.round((maxValue / 5) * i);
            const y = padding + chartHeight - (chartHeight / 5) * i;

            // Grid line
            this.ctx.strokeStyle = '#E2E8F0';
            this.ctx.beginPath();
            this.ctx.moveTo(padding, y);
            this.ctx.lineTo(padding + chartWidth, y);
            this.ctx.stroke();

            // Label
            this.ctx.fillStyle = '#64748B';
            this.ctx.fillText(value.toString(), padding - 10, y + 4);
        }
    }

    updateStatsDisplay() {
        const stats = this.calculateStatistics();

        const updateElement = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        updateElement('statMean', stats.mean.toFixed(2));
        updateElement('statMedian', stats.median.toFixed(2));
        updateElement('statMode', stats.mode.join(', ') || '-');
        updateElement('statStdDev', stats.stdDev.toFixed(2));
        updateElement('statVariance', stats.variance.toFixed(2));
        updateElement('statMin', stats.min);
        updateElement('statMax', stats.max);
        updateElement('statRange', stats.range);
        updateElement('statSum', stats.sum);
        updateElement('statCount', stats.count);
    }

    calculateStatistics() {
        const sortedData = [...this.data].sort((a, b) => a - b);
        const n = this.data.length;
        const sum = this.data.reduce((a, b) => a + b, 0);
        const mean = sum / n;

        // Median
        let median;
        if (n % 2 === 0) {
            median = (sortedData[n / 2 - 1] + sortedData[n / 2]) / 2;
        } else {
            median = sortedData[Math.floor(n / 2)];
        }

        // Mode
        const frequency = {};
        this.data.forEach(value => {
            frequency[value] = (frequency[value] || 0) + 1;
        });
        const maxFreq = Math.max(...Object.values(frequency));
        const mode = Object.keys(frequency)
            .filter(key => frequency[key] === maxFreq)
            .map(Number)
            .sort((a, b) => a - b);

        // Standard Deviation
        const variance = this.data.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / n;
        const stdDev = Math.sqrt(variance);

        return {
            mean,
            median,
            mode,
            stdDev,
            variance,
            min: sortedData[0],
            max: sortedData[n - 1],
            range: sortedData[n - 1] - sortedData[0],
            sum,
            count: n
        };
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }
}

// Initialize simulation
window.addEventListener('load', () => {
    window.simulation = new StatisticsVisualizer('simCanvas');
    window.simulation.animate();
});
