/**
 * Export Utility
 * Handles PDF and CSV export functionality
 */

const ExportManager = {
    /**
     * Export user progress as CSV
     */
    exportProgressCSV() {
        const user = AuthManager.getUser();
        if (!user) {
            alert('Silakan login terlebih dahulu');
            return;
        }

        const progress = ProgressTracker.getAllProgress();
        const simulations = [
            { id: 'projectile', name: 'Gerak Parabola', category: 'Fisika' },
            { id: 'pendulum', name: 'Bandul Sederhana', category: 'Fisika' },
            { id: 'wave', name: 'Gelombang', category: 'Fisika' },
            { id: 'friction', name: 'Gaya Gesek', category: 'Fisika' },
            { id: 'gravity', name: 'Gravitasi & Orbit', category: 'Fisika' },
            { id: 'ohm', name: 'Hukum Ohm', category: 'Fisika' },
            { id: 'buoyancy', name: 'Gaya Apung', category: 'Fisika' },
            { id: 'collision', name: 'Tumbukan', category: 'Fisika' },
            { id: 'energy', name: 'Kekekalan Energi', category: 'Fisika' },
            { id: 'lens', name: 'Lensa & Cermin', category: 'Fisika' },
            { id: 'sound', name: 'Gelombang Bunyi', category: 'Fisika' },
            { id: 'thermal', name: 'Perpindahan Kalor', category: 'Fisika' },
            { id: 'function-graph', name: 'Grafik Fungsi', category: 'Matematika' },
            { id: 'statistics', name: 'Statistik Visual', category: 'Matematika' },
            { id: 'periodic', name: 'Tabel Periodik', category: 'Kimia' },
            { id: 'ph-lab', name: 'Laboratorium pH', category: 'Kimia' },
            { id: 'dna', name: 'Replikasi DNA', category: 'Biologi' },
            { id: 'mitosis', name: 'Pembelahan Sel', category: 'Biologi' },
            { id: 'water-cycle', name: 'Siklus Air', category: 'Bumi & Luar Angkasa' },
            { id: 'moon', name: 'Fase Bulan', category: 'Bumi & Luar Angkasa' }
        ];

        // Create CSV content
        let csv = 'Nama Simulasi,Kategori,Selesai,Skor Quiz,Waktu (menit),Terakhir Dikunjungi\n';

        simulations.forEach(sim => {
            const simProgress = progress[sim.id] || { completed: false, score: 0, time: 0, lastVisited: '-' };
            csv += `"${sim.name}","${sim.category}",${simProgress.completed ? 'Ya' : 'Tidak'},${simProgress.score}%,${Math.round(simProgress.time)},${simProgress.lastVisited || '-'}\n`;
        });

        // Add summary row
        const stats = ProgressTracker.getStats();
        csv += `\n"Total Simulasi","${stats.totalSims}"\n`;
        csv += `"Selesai","${stats.completed}"\n`;
        csv += `"Total Waktu (menit)","${Math.round(stats.totalTime)}"\n`;
        csv += `"Rata-rata Skor","${Math.round(stats.avgScore)}%"\n`;

        // Download
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `simulab_progress_${user.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    },

    /**
     * Export progress as printable HTML (PDF-like)
     */
    exportProgressHTML() {
        const user = AuthManager.getUser();
        if (!user) {
            alert('Silakan login terlebih dahulu');
            return;
        }

        const progress = ProgressTracker.getAllProgress();
        const simulations = [
            { id: 'projectile', name: 'Gerak Parabola', category: 'Fisika' },
            { id: 'pendulum', name: 'Bandul Sederhana', category: 'Fisika' },
            { id: 'wave', name: 'Gelombang', category: 'Fisika' },
            { id: 'friction', name: 'Gaya Gesek', category: 'Fisika' },
            { id: 'gravity', name: 'Gravitasi & Orbit', category: 'Fisika' },
            { id: 'ohm', name: 'Hukum Ohm', category: 'Fisika' },
            { id: 'buoyancy', name: 'Gaya Apung', category: 'Fisika' },
            { id: 'collision', name: 'Tumbukan', category: 'Fisika' },
            { id: 'energy', name: 'Kekekalan Energi', category: 'Fisika' },
            { id: 'lens', name: 'Lensa & Cermin', category: 'Fisika' },
            { id: 'sound', name: 'Gelombang Bunyi', category: 'Fisika' },
            { id: 'thermal', name: 'Perpindahan Kalor', category: 'Fisika' },
            { id: 'function-graph', name: 'Grafik Fungsi', category: 'Matematika' },
            { id: 'statistics', name: 'Statistik Visual', category: 'Matematika' },
            { id: 'periodic', name: 'Tabel Periodik', category: 'Kimia' },
            { id: 'ph-lab', name: 'Laboratorium pH', category: 'Kimia' },
            { id: 'dna', name: 'Replikasi DNA', category: 'Biologi' },
            { id: 'mitosis', name: 'Pembelahan Sel', category: 'Biologi' },
            { id: 'water-cycle', name: 'Siklus Air', category: 'Bumi & Luar Angkasa' },
            { id: 'moon', name: 'Fase Bulan', category: 'Bumi & Luar Angkasa' }
        ];

        const stats = ProgressTracker.getStats();

        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Laporan Progres - SimuLab</title>
    <style>
        body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
        h1 { color: #1E3A8A; border-bottom: 3px solid #3B82F6; padding-bottom: 10px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .user-info { background: #F1F5F9; padding: 15px; border-radius: 8px; }
        .stats { display: flex; gap: 20px; margin: 20px 0; }
        .stat-box { background: #DBEAFE; padding: 15px; border-radius: 8px; text-align: center; flex: 1; }
        .stat-value { font-size: 24px; font-weight: bold; color: #1E3A8A; }
        .stat-label { font-size: 12px; color: #64748B; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #E2E8F0; }
        th { background: #F1F5F9; font-weight: 600; }
        .status-done { color: #22C55E; font-weight: bold; }
        .status-pending { color: #F59E0B; }
        .footer { margin-top: 40px; text-align: center; color: #64748B; font-size: 12px; }
        @media print {
            body { padding: 20px; }
            button { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <div>
            <h1>📊 Laporan Progres Pembelajaran</h1>
            <p>SimuLab - Interactive Science Simulations</p>
        </div>
    </div>

    <div class="user-info">
        <strong>Nama:</strong> ${user.name}<br>
        <strong>Tanggal:</strong> ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
    </div>

    <div class="stats">
        <div class="stat-box">
            <div class="stat-value">${stats.totalSims}</div>
            <div class="stat-label">Total Simulasi</div>
        </div>
        <div class="stat-box">
            <div class="stat-value">${stats.completed}</div>
            <div class="stat-label">Selesai</div>
        </div>
        <div class="stat-box">
            <div class="stat-value">${Math.round(stats.totalTime)}</div>
            <div class="stat-label">Menit Belajar</div>
        </div>
        <div class="stat-box">
            <div class="stat-value">${Math.round(stats.avgScore)}%</div>
            <div class="stat-label">Rata-rata Skor</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>Simulasi</th>
                <th>Kategori</th>
                <th>Status</th>
                <th>Skor</th>
                <th>Waktu</th>
            </tr>
        </thead>
        <tbody>
            ${simulations.map((sim, i) => {
                const simProgress = progress[sim.id] || { completed: false, score: 0, time: 0 };
                return `
                    <tr>
                        <td>${i + 1}</td>
                        <td>${sim.name}</td>
                        <td>${sim.category}</td>
                        <td class="${simProgress.completed ? 'status-done' : 'status-pending'}">${simProgress.completed ? '✓ Selesai' : 'Sedang berjalan'}</td>
                        <td>${simProgress.score}%</td>
                        <td>${Math.round(simProgress.time)} min</td>
                    </tr>
                `;
            }).join('')}
        </tbody>
    </table>

    <div class="footer">
        <p>Laporan ini dihasilkan otomatis oleh SimuLab</p>
        <p>© ${new Date().getFullYear()} SimuLab. Semua Hak Dilindungi.</p>
    </div>

    <button onclick="window.print()" style="margin-top: 20px; padding: 10px 20px; background: #1E3A8A; color: white; border: none; border-radius: 6px; cursor: pointer;">🖨 Cetak / Simpan PDF</button>
</body>
</html>
        `;

        // Open in new window for printing
        const printWindow = window.open('', '_blank');
        printWindow.document.write(html);
        printWindow.document.close();
    },

    /**
     * Export simulation data as JSON
     */
    exportDataJSON(simId, data) {
        const user = AuthManager.getUser();
        if (!user) {
            alert('Silakan login terlebih dahulu');
            return;
        }

        const exportData = {
            user: {
                name: user.name,
                email: user.email,
                id: user.id
            },
            simulation: simId,
            data: data,
            exportDate: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `simulab_${simId}_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    },

    /**
     * Print current page
     */
    printPage() {
        window.print();
    }
};

// Export
window.ExportManager = ExportManager;
