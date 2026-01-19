/**
 * Quiz Engine
 * Handles quiz functionality for simulations
 */

const QuizEngine = {
    currentQuiz: null,
    currentQuestion: 0,
    answers: {},
    score: 0,

    // Quiz data for each simulation
    quizzes: {
        projectile: {
            id: 'projectile',
            questions: [
                {
                    id: 1,
                    question: 'Sudut berapa yang menghasilkan jangkauan maksimum?',
                    options: ['30°', '45°', '60°', '90°'],
                    answer: 1,
                    explanation: 'Sudut 45° memberikan jangkauan maksimum karena komponen horizontal dan vertikal seimbang.'
                },
                {
                    id: 2,
                    question: 'Apa yang terjadi pada waktu tempuh jika kecepatan awal dilipatgandakan?',
                    options: ['Tetap sama', 'Dilipatgandakan', 'Menjadi 4 kalinya', 'Menjadi setengahnya'],
                    answer: 2,
                    explanation: 'Waktu tempuh sebanding dengan kecepatan vertikal, sehingga jika kecepatan dilipatgandakan, waktu juga dilipatgandakan.'
                },
                {
                    id: 3,
                    question: 'Bentuk lintasan peluru adalah...',
                    options: ['Lingkaran', 'Elips', 'Parabola', 'Gar lurus'],
                    answer: 2,
                    explanation: 'Lintasan peluru berbentuk parabola karena pengaruh gravitasi yang konstan.'
                }
            ]
        },
        pendulum: {
            id: 'pendulum',
            questions: [
                {
                    id: 1,
                    question: 'Apa yang mempengaruhi periode bandul sederhana?',
                    options: ['Massa bandul', 'Panjang tali', 'Amplitudo', 'Kecepatan awal'],
                    answer: 1,
                    explanation: 'Periode bandul sederhana T = 2π√(L/g) bergantung pada panjang tali (L) dan gravitasi (g), bukan massa.'
                },
                {
                    id: 2,
                    question: 'Apa yang terjadi pada periode jika panjang tali dijadikan 4 kali?',
                    options: ['Tetap sama', 'Menjadi 2 kali', 'Menjadi 4 kali', 'Menjadi setengah'],
                    answer: 1,
                    explanation: 'Karena T ∝ √L, jika L menjadi 4 kali, maka T menjadi √4 = 2 kali.'
                }
            ]
        },
        'function-graph': {
            id: 'function-graph',
            questions: [
                {
                    id: 1,
                    question: 'Bentuk grafik y = x² adalah...',
                    options: ['Gar lurus', 'Parabola', 'Hiperbola', 'Lingkaran'],
                    answer: 1,
                    explanation: 'Fungsi kuadrat y = x² menghasilkan grafik berbentuk parabola yang terbuka ke atas.'
                },
                {
                    id: 2,
                    question: 'Nilai sin(90°) adalah...',
                    options: ['0', '0.5', '1', '-1'],
                    answer: 2,
                    explanation: 'Sinus 90° = 1, merupakan nilai maksimum fungsi sinus.'
                },
                {
                    id: 3,
                    question: 'Apa yang terjadi pada grafik y = 2x dibanding y = x?',
                    options: ['Lebih landai', 'Lebih curam', 'Sama saja', 'Terbalik'],
                    answer: 1,
                    explanation: 'Koefisien 2 membuat garis lebih curam (kemiringan/gradien lebih besar).'
                }
            ]
        },
        statistics: {
            id: 'statistics',
            questions: [
                {
                    id: 1,
                    question: 'Apa yang diukur oleh standar deviasi?',
                    options: ['Rata-rata', 'Titik tengah', 'Sebaran data', 'Jumlah data'],
                    answer: 2,
                    explanation: 'Standar deviasi mengukur seberapa jauh data tersebar dari rata-rata.'
                },
                {
                    id: 2,
                    question: 'Median dari data {2, 5, 1, 5, 3} adalah...',
                    options: ['1', '3', '5', '2'],
                    answer: 1,
                    explanation: 'Setelah diurutkan: {1, 2, 3, 5, 5}, nilai tengah adalah 3.'
                },
                {
                    id: 3,
                    question: 'Modus adalah...',
                    options: ['Nilai rata-rata', 'Nilai tengah', 'Nilai paling sering', 'Nilai terbesar'],
                    answer: 2,
                    explanation: 'Modus adalah nilai yang paling sering muncul dalam data.'
                }
            ]
        },
        periodic: {
            id: 'periodic',
            questions: [
                {
                    id: 1,
                    question: 'Unsur dengan nomor atom 6 adalah...',
                    options: ['Nitrogen', 'Karbon', 'Oksigen', 'Boron'],
                    answer: 1,
                    explanation: 'Karbon (C) memiliki nomor atom 6, artinya memiliki 6 proton dan 6 elektron.'
                },
                {
                    id: 2,
                    question: 'Gas mulia berada pada golongan...',
                    options: ['IA', 'IIA', 'VIIIA', 'VIIA'],
                    answer: 2,
                    explanation: 'Gas mulia (He, Ne, Ar, dll) berada di golongan VIIIA atau golongan 18.'
                },
                {
                    id: 3,
                    question: 'Pasangan basa nitrogen yang benar adalah...',
                    options: ['Adenin', 'Timin', 'Sitosin', 'Guanin'],
                    answer: 0,
                    explanation: 'Dalam DNA, adenin (A) selalu berpasangan dengan timin (T).'
                }
            ]
        },
        'ph-lab': {
            id: 'ph-lab',
            questions: [
                {
                    id: 1,
                    question: 'pH 7 dianggap...',
                    options: ['Sangat asam', 'Asam', 'Netral', 'Basa'],
                    answer: 2,
                    explanation: 'pH 7 adalah netral, seperti air murni pada suhu kamar.'
                },
                {
                    id: 2,
                    question: 'Indikator yang berubah merah pada asam adalah...',
                    options: ['Fenolftalein', 'Bromotimol', 'Kertas lakmus', 'Universal'],
                    answer: 2,
                    explanation: 'Kertas lakmus merah berubah biru pada basa, dan tetap merah pada asam.'
                },
                {
                    id: 3,
                    question: 'pH < 7 menunjukkan larutan...',
                    options: ['Netral', 'Asam', 'Basa', 'Murni'],
                    answer: 1,
                    explanation: 'pH di bawah 7 menunjukkan larutan asam (banyak ion H⁺).'
                }
            ]
        },
        dna: {
            id: 'dna',
            questions: [
                {
                    id: 1,
                    question: 'Pasangan basa nitrogen yang benar adalah...',
                    options: ['A-T, G-C', 'A-C, G-T', 'A-G, T-C', 'Semua benar'],
                    answer: 0,
                    explanation: 'Adenin berpasangan dengan Timin, Guanin berpasangan dengan Sitosin.'
                },
                {
                    id: 2,
                    question: 'Enzim yang membuka double helix adalah...',
                    options: ['DNA Polymerase', 'Helikase', 'Ligase', 'Primase'],
                    answer: 1,
                    explanation: 'Helikase adalah enzim yang memisahkan dua untai DNA saat replikasi.'
                },
                {
                    id: 3,
                    question: 'DNA tersusun atas...',
                    options: ['Asam amino', 'Monosakarida', 'Nukleotida', 'Lipid'],
                    answer: 2,
                    explanation: 'DNA tersusun atas unit-unit nukleotida yang berisi gula, fosfat, dan basa nitrogen.'
                }
            ]
        },
        mitosis: {
            id: 'mitosis',
            questions: [
                {
                    id: 1,
                    question: 'Tahap ketika kromosom berbaris di tengah sel adalah...',
                    options: ['Profase', 'Metafase', 'Anafase', 'Telofase'],
                    answer: 1,
                    explanation: 'Pada metafase, kromosom berbaris di bidang ekuatorial (tengah sel).'
                },
                {
                    id: 2,
                    question: 'Hasil akhir mitosis adalah...',
                    options: ['2 sel haploid', '2 sel diploid', '4 sel haploid', '4 sel diploid'],
                    answer: 1,
                    explanation: 'Mitosis menghasilkan 2 sel anak diploid yang identik dengan sel induk.'
                },
                {
                    id: 3,
                    question: 'Kromatid saudara terpisah pada fase...',
                    options: ['Profase', 'Metafase', 'Anafase', 'Telofase'],
                    answer: 2,
                    explanation: 'Pada anafase, kromatid saudara terpisah dan bergerak ke kutub yang berlawanan.'
                }
            ]
        },
        'water-cycle': {
            id: 'water-cycle',
            questions: [
                {
                    id: 1,
                    question: 'Proses perubahan air menjadi uap disebut...',
                    options: ['Kondensasi', 'Evaporasi', 'Presipitasi', 'Akumulasi'],
                    answer: 1,
                    explanation: 'Evaporasi adalah perubahan air dari fase cair menjadi gas (uap) karena panas.'
                },
                {
                    id: 2,
                    question: 'Hujan termasuk dalam proses...',
                    options: ['Evaporasi', 'Kondensasi', 'Presipitasi', 'Infiltrasi'],
                    answer: 2,
                    explanation: 'Presipitasi adalah jatuhnya air dari atmosfer ke bumi dalam bentuk hujan, salju, dll.'
                },
                {
                    id: 3,
                    question: 'Sumber energi utama siklus air adalah...',
                    options: ['Angin', 'Matahari', 'Gravitasi', 'Listrik'],
                    answer: 1,
                    explanation: 'Matahari memberikan energi yang menggerakkan siklus air melalui pemanasan dan evaporasi.'
                }
            ]
        },
        moon: {
            id: 'moon',
            questions: [
                {
                    id: 1,
                    question: 'Satu siklus bulan memakan waktu sekitar...',
                    options: ['7 hari', '14 hari', '29.5 hari', '365 hari'],
                    answer: 2,
                    explanation: 'Siklus sinodis bulan (dari bulan baru ke bulan baru) adalah sekitar 29.53 hari.'
                },
                {
                    id: 2,
                    question: 'Bulan purnama terjadi ketika...',
                    options: ['Bulan di antara Bumi & Matahari', 'Bumi di antara Bulan & Matahari', 'Matahari di antara Bumi & Bulan', 'Bulan menutupi Matahari'],
                    answer: 1,
                    explanation: 'Bulan purnama terjadi ketika Bumi berada di antara Matahari dan Bulan, sehingga sisi Bulan yang menghadap Bumi ter illuminasi penuh.'
                },
                {
                    id: 3,
                    question: 'Fase bulan ketika hanya terlihat sabit kecil disebut...',
                    options: ['Gibbous', 'Quarter', 'Crescent', 'Full'],
                    answer: 2,
                    explanation: 'Crescent (sabit) adalah fase ketika hanya sebagian kecil bulan yang terlihat terang.'
                }
            ]
        }
    },

    /**
     * Initialize quiz for a simulation
     */
    init(simId) {
        this.currentQuiz = this.quizzes[simId];
        this.currentQuestion = 0;
        this.answers = {};
        this.score = 0;
        return this.currentQuiz !== undefined;
    },

    /**
     * Get current question
     */
    getCurrentQuestion() {
        if (!this.currentQuiz) return null;
        return this.currentQuiz.questions[this.currentQuestion];
    },

    /**
     * Submit answer for current question
     */
    submitAnswer(answerIndex) {
        const question = this.getCurrentQuestion();
        if (!question) return false;

        this.answers[question.id] = answerIndex;

        // Check if correct
        if (answerIndex === question.answer) {
            this.score++;
        }

        return answerIndex === question.answer;
    },

    /**
     * Move to next question
     */
    nextQuestion() {
        if (!this.currentQuiz) return false;
        if (this.currentQuestion < this.currentQuiz.questions.length - 1) {
            this.currentQuestion++;
            return true;
        }
        return false;
    },

    /**
     * Move to previous question
     */
    previousQuestion() {
        if (!this.currentQuiz) return false;
        if (this.currentQuestion > 0) {
            this.currentQuestion--;
            return true;
        }
        return false;
    },

    /**
     * Get quiz results
     */
    getResults() {
        if (!this.currentQuiz) return null;

        const total = this.currentQuiz.questions.length;
        const percentage = Math.round((this.score / total) * 100);

        return {
            score: this.score,
            total: total,
            percentage: percentage,
            answers: this.answers
        };
    },

    /**
     * Save quiz results to progress
     */
    saveResults(simId) {
        const results = this.getResults();
        if (!results) return;

        const user = AuthManager.getUser();
        if (!user) return;

        const allProgress = StorageManager.get(StorageManager.KEYS.PROGRESS) || {};
        const userProgress = allProgress[user.id] || {};

        userProgress[simId] = {
            completed: true,
            score: results.percentage,
            time: (userProgress[simId]?.time || 0) + 1 // Increment session count
        };

        allProgress[user.id] = userProgress;
        StorageManager.set(StorageManager.KEYS.PROGRESS, allProgress);
    },

    /**
     * Check if answer is correct
     */
    isCorrect(questionId) {
        const question = this.currentQuiz.questions.find(q => q.id === questionId);
        if (!question) return false;

        return this.answers[questionId] === question.answer;
    },

    /**
     * Render quiz UI
     */
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container || !this.currentQuiz) return;

        const question = this.getCurrentQuestion();
        const progress = ((this.currentQuestion + 1) / this.currentQuiz.questions.length) * 100;

        container.innerHTML = `
            <div class="quiz-section">
                <div class="quiz-header">
                    <h3 class="quiz-title">Kuis: ${this.getSimName()}</h3>
                    <div class="quiz-score">Pertanyaan ${this.currentQuestion + 1} dari ${this.currentQuiz.questions.length}</div>
                </div>

                <div class="progress-bar" style="margin-bottom: var(--space-lg);">
                    <div class="progress-bar-fill" style="width: ${progress}%"></div>
                </div>

                <div class="quiz-question">
                    <p class="quiz-question-text">${question.question}</p>

                    <div class="quiz-options">
                        ${question.options.map((option, index) => `
                            <div class="quiz-option ${this.answers[question.id] === index ? 'selected' : ''}"
                                 data-index="${index}"
                                 onclick="QuizEngine.selectOption(${index})">
                                ${option}
                            </div>
                        `).join('')}
                    </div>

                    <div class="quiz-explanation" id="quizExplanation" style="display: none;">
                        <strong>Penjelasan:</strong> ${question.explanation}
                    </div>
                </div>

                <div class="quiz-nav">
                    <button class="btn btn-secondary" id="prevBtn" onclick="QuizEngine.prev()"
                            ${this.currentQuestion === 0 ? 'disabled' : ''}>
                        ← Sebelumnya
                    </button>
                    <button class="btn btn-primary" id="submitBtn" onclick="QuizEngine.checkAnswer()">
                        Periksa Jawaban
                    </button>
                    <button class="btn btn-primary" id="nextBtn" onclick="QuizEngine.next()" style="display: none;">
                        Selanjutnya →
                    </button>
                    <button class="btn btn-success" id="finishBtn" onclick="QuizEngine.finish()" style="display: none;">
                        Selesai
                    </button>
                </div>
            </div>
        `;
    },

    getSimName() {
        const names = {
            'projectile': 'Gerak Parabola',
            'pendulum': 'Bandul Sederhana',
            'function-graph': 'Grafik Fungsi',
            'statistics': 'Statistik Visual',
            'periodic': 'Tabel Periodik',
            'ph-lab': 'Laboratorium pH',
            'dna': 'Replikasi DNA',
            'mitosis': 'Pembelahan Sel',
            'water-cycle': 'Siklus Air',
            'moon': 'Fase Bulan'
        };
        return names[this.currentQuiz?.id] || 'Kuis';
    },

    selectOption(index) {
        const options = document.querySelectorAll('.quiz-option');
        options.forEach(opt => opt.classList.remove('selected'));
        options[index].classList.add('selected');
    },

    checkAnswer() {
        const selected = document.querySelector('.quiz-option.selected');
        if (!selected) {
            alert('Pilih jawaban terlebih dahulu!');
            return;
        }

        const answerIndex = parseInt(selected.dataset.index);
        const isCorrect = this.submitAnswer(answerIndex);
        const question = this.getCurrentQuestion();

        // Show result on options
        const options = document.querySelectorAll('.quiz-option');
        options.forEach((opt, i) => {
            if (i === question.answer) {
                opt.classList.add('correct');
            } else if (i === answerIndex && !isCorrect) {
                opt.classList.add('incorrect');
            }
            opt.style.pointerEvents = 'none';
        });

        // Show explanation
        document.getElementById('quizExplanation').style.display = 'block';

        // Update buttons
        document.getElementById('submitBtn').style.display = 'none';

        if (this.currentQuestion < this.currentQuiz.questions.length - 1) {
            document.getElementById('nextBtn').style.display = 'inline-flex';
        } else {
            document.getElementById('finishBtn').style.display = 'inline-flex';
        }
    },

    prev() {
        if (this.previousQuestion()) {
            this.render('quizContainer');
        }
    },

    next() {
        if (this.nextQuestion()) {
            this.render('quizContainer');
        }
    },

    finish() {
        const results = this.getResults();

        document.getElementById('quizContainer').innerHTML = `
            <div class="quiz-section">
                <div class="quiz-header">
                    <h3 class="quiz-title">Kuis Selesai!</h3>
                </div>

                <div style="text-align: center; padding: var(--space-xl);">
                    <div style="font-size: 4rem; margin-bottom: var(--space-md);">
                        ${results.percentage >= 70 ? '🎉' : results.percentage >= 40 ? '📝' : '📚'}
                    </div>
                    <h2 style="font-size: 2rem; margin-bottom: var(--space-sm);">
                        Skor: ${results.score}/${results.total} (${results.percentage}%)
                    </h2>
                    <p style="color: var(--gray-600);">
                        ${results.percentage >= 70 ? 'Hebat! Kamu memahami materi ini dengan baik.' :
                          results.percentage >= 40 ? 'Bagus! Terus pelajari lagi untuk lebih mengerti.' :
                          'Jangan menyerah! Coba pelajari materi lagi dan ulangi kuis.'}
                    </p>
                </div>

                <div class="quiz-nav">
                    <button class="btn btn-secondary" onclick="location.reload()">
                        Ulangi Simulasi
                    </button>
                    <a href="../simulations.html" class="btn btn-primary">
                        Simulasi Lainnya →
                    </a>
                </div>
            </div>
        `;

        // Save results
        this.saveResults(this.currentQuiz.id);
    }
};

// Make QuizEngine available globally
window.QuizEngine = QuizEngine;
