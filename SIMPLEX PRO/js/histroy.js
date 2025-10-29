// historique.js - Gestion de la page d'histoire de l'algorithme du simplexe

class HistoryManager {
    constructor() {
        this.timelineData = [];
        this.figuresData = [];
        this.quizData = [];
        this.currentQuizQuestion = 0;
        this.userQuizAnswers = [];
        this.init();
    }

    init() {
        this.loadTimelineData();
        this.loadFiguresData();
        this.loadQuizData();
        this.setupEventListeners();
        this.renderTimeline();
        this.renderFigures();
        this.setupQuiz();
        this.setupImpactChart();
    }

    loadTimelineData() {
        this.timelineData = [
            {
                year: '1939',
                title: 'Prémices',
                description: 'Leonid Kantorovich pose les bases de la programmation linéaire en Union Soviétique',
                category: 'fondation',
                icon: 'fas fa-seedling'
            },
            {
                year: '1947',
                title: 'Naissance du Simplexe',
                description: 'George Dantzig développe l\'algorithme du simplexe au sein de l\'US Air Force',
                category: 'invention',
                icon: 'fas fa-birthday-cake'
            },
            {
                year: '1949',
                title: 'Première Publication',
                description: 'Dantzig publie "Programming of Interdependent Activities" présentant formellement l\'algorithme',
                category: 'publication',
                icon: 'fas fa-book'
            },
            {
                year: '1951',
                title: 'Applications Industrielles',
                description: 'Premières applications à grande échelle dans l\'industrie pétrolière et la gestion',
                category: 'application',
                icon: 'fas fa-industry'
            },
            {
                year: '1953',
                title: 'Améliorations',
                description: 'William Orchard-Hays développe des améliorations cruciales pour l\'implémentation',
                category: 'development',
                icon: 'fas fa-tools'
            },
            {
                year: '1963',
                title: 'Implémentation Informatique',
                description: 'Premières implémentations efficaces sur ordinateurs mainframe',
                category: 'technology',
                icon: 'fas fa-computer'
            },
            {
                year: '1972',
                title: 'Complexité',
                description: 'Klee et Minty démontrent que le simplexe peut avoir une complexité exponentielle',
                category: 'theory',
                icon: 'fas fa-brain'
            },
            {
                year: '1979',
                title: 'Algorithmes Polynomiaux',
                description: 'Leonid Khachiyan propose la méthode de l\'ellipsoïde, premier algorithme polynomial',
                category: 'theory',
                icon: 'fas fa-chart-line'
            },
            {
                year: '1984',
                title: 'Méthode des Points Intérieurs',
                description: 'Karmarkar introduit les méthodes de points intérieurs, révolutionnant le domaine',
                category: 'innovation',
                icon: 'fas fa-rocket'
            },
            {
                year: '2000',
                title: 'Reconnaissance',
                description: 'L\'algorithme du simplexe est classé parmi les 10 algorithmes les plus importants du siècle',
                category: 'recognition',
                icon: 'fas fa-trophy'
            }
        ];
    }

    loadFiguresData() {
        this.figuresData = [
            {
                name: 'George Dantzig',
                role: 'Inventeur du Simplexe',
                years: '1914-2005',
                image: '../assets/dantzig.jpg',
                description: 'Père de la programmation linéaire, il a développé l\'algorithme du simplexe en 1947.',
                contributions: [
                    'Développement de l\'algorithme du simplexe',
                    'Fondements de la programmation linéaire',
                    'Applications en recherche opérationnelle'
                ],
                quote: 'Les idées me venaient si vite que j\'avais du mal à les noter assez vite.'
            },
            {
                name: 'Leonid Kantorovich',
                role: 'Précurseur Soviétique',
                years: '1912-1986',
                image: '../assets/kantorovich.jpg',
                description: 'Prix Nobel d\'économie 1975 pour ses travaux sur l\'allocation optimale des ressources.',
                contributions: [
                    'Travaux pionniers en programmation linéaire',
                    'Applications économiques',
                    'Méthodes d\'optimisation'
                ],
                quote: 'Les mathématiques doivent servir à résoudre les problèmes économiques réels.'
            },
            {
                name: 'John von Neumann',
                role: 'Théoricien de la Dualité',
                years: '1903-1957',
                image: '../assets/vonneumann.jpg',
                description: 'A développé la théorie de la dualité en programmation linéaire.',
                contributions: [
                    'Théorie de la dualité',
                    'Analyse de convergence',
                    'Fondements théoriques'
                ],
                quote: 'Si les gens ne croient pas que les mathématiques sont simples, c\'est seulement parce qu\'ils ne réalisent pas à quel point la vie est compliquée.'
            },
            {
                name: 'Narendra Karmarkar',
                role: 'Innovateur des Points Intérieurs',
                years: '1957-',
                image: '../assets/karmarkar.jpg',
                description: 'Connu pour son algorithme de points intérieurs en programmation linéaire.',
                contributions: [
                    'Algorithme de points intérieurs',
                    'Méthodes polynomiales',
                    'Optimisation convexe'
                ],
                quote: 'La beauté des mathématiques réside dans leur capacité à résoudre des problèmes complexes avec élégance.'
            }
        ];
    }

    loadQuizData() {
        this.quizData = [
            {
                question: "Qui est considéré comme l'inventeur principal de l'algorithme du simplexe ?",
                options: [
                    "John von Neumann",
                    "George Dantzig", 
                    "Leonid Kantorovich",
                    "Narendra Karmarkar"
                ],
                correctAnswer: 1,
                explanation: "George Dantzig a développé l'algorithme du simplexe en 1947 alors qu'il travaillait pour l'US Air Force."
            },
            {
                question: "En quelle année l'algorithme du simplexe a-t-il été développé ?",
                options: [
                    "1939",
                    "1947",
                    "1955", 
                    "1962"
                ],
                correctAnswer: 1,
                explanation: "L'algorithme a été développé en 1947, bien que ses bases théoriques aient été posées plus tôt."
            },
            {
                question: "Quel mathématicien a reçu un prix Nobel pour des travaux liés à la programmation linéaire ?",
                options: [
                    "George Dantzig",
                    "Leonid Kantorovich",
                    "John Nash",
                    "Albert Einstein"
                ],
                correctAnswer: 1,
                explanation: "Leonid Kantorovich a reçu le prix Nobel d'économie en 1975 pour ses travaux sur l'allocation optimale des ressources."
            },
            {
                question: "Quelle méthode alternative au simplexe a été développée dans les années 1980 ?",
                options: [
                    "Méthode du gradient",
                    "Algorithmes génétiques",
                    "Méthode des points intérieurs",
                    "Recuit simulé"
                ],
                correctAnswer: 2,
                explanation: "La méthode des points intérieurs, développée par Karmarkar en 1984, offre une alternative polynomiale au simplexe."
            },
            {
                question: "Quel est le principal avantage pratique de l'algorithme du simplexe malgré sa complexité théorique ?",
                options: [
                    "Il est toujours plus rapide",
                    "Il est facile à implémenter",
                    "Il fonctionne bien en pratique",
                    "Il nécessite moins de mémoire"
                ],
                correctAnswer: 2,
                explanation: "Bien que sa complexité puisse être exponentielle dans le pire cas, le simplexe fonctionne remarquablement bien sur la plupart des problèmes pratiques."
            }
        ];
    }

    setupEventListeners() {
        // Quiz navigation
        const prevButton = document.getElementById('prev-question');
        const nextButton = document.getElementById('next-question');
        
        if (prevButton) {
            prevButton.addEventListener('click', () => this.previousQuestion());
        }
        if (nextButton) {
            nextButton.addEventListener('click', () => this.nextQuestion());
        }

        // Resource buttons
        document.querySelectorAll('.resource-card .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const resourceType = e.target.closest('.resource-card').querySelector('h3').textContent;
                this.showResourceModal(resourceType);
            });
        });

        // Timeline item clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.timeline-item')) {
                const item = e.target.closest('.timeline-item');
                this.showTimelineDetail(item.dataset.index);
            }
        });
    }

    renderTimeline() {
        const timelineContainer = document.getElementById('history-timeline');
        
        if (!timelineContainer) return;
        
        this.timelineData.forEach((item, index) => {
            const timelineItem = document.createElement('div');
            timelineItem.className = `timeline-item ${item.category}`;
            timelineItem.dataset.index = index;
            
            timelineItem.innerHTML = `
                <div class="timeline-marker">
                    <i class="${item.icon}"></i>
                </div>
                <div class="timeline-content">
                    <div class="timeline-year">${item.year}</div>
                    <h3 class="timeline-title">${item.title}</h3>
                    <p class="timeline-description">${item.description}</p>
                </div>
            `;
            
            timelineContainer.appendChild(timelineItem);
        });
    }

    renderFigures() {
        const figuresGrid = document.getElementById('figures-grid');
        
        if (!figuresGrid) return;
        
        this.figuresData.forEach((figure, index) => {
            const figureCard = document.createElement('div');
            figureCard.className = 'figure-card';
            
            figureCard.innerHTML = `
                <div class="figure-image">
                    <div class="image-placeholder">
                        <i class="fas fa-user"></i>
                    </div>
                </div>
                <div class="figure-info">
                    <h3 class="figure-name">${figure.name}</h3>
                    <div class="figure-role">${figure.role}</div>
                    <div class="figure-years">${figure.years}</div>
                    <p class="figure-description">${figure.description}</p>
                    <div class="figure-contributions">
                        <h4>Contributions majeures :</h4>
                        <ul>
                            ${figure.contributions.map(cont => `<li>${cont}</li>`).join('')}
                        </ul>
                    </div>
                    <blockquote class="figure-quote">
                        <i class="fas fa-quote-left"></i>
                        ${figure.quote}
                    </blockquote>
                </div>
            `;
            
            figuresGrid.appendChild(figureCard);
        });
    }

    setupQuiz() {
        this.displayQuestion(0);
    }

    displayQuestion(questionIndex) {
        const question = this.quizData[questionIndex];
        const currentElement = document.getElementById('current-question');
        const questionElement = document.getElementById('quiz-question');
        const optionsElement = document.getElementById('quiz-options');
        const feedbackElement = document.getElementById('quiz-feedback');
        const prevButton = document.getElementById('prev-question');
        const nextButton = document.getElementById('next-question');

        if (!questionElement || !optionsElement) return;

        // Update progress
        if (currentElement) {
            currentElement.textContent = questionIndex + 1;
        }

        // Display question
        questionElement.textContent = question.question;

        // Display options
        optionsElement.innerHTML = '';
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'quiz-option';
            optionElement.innerHTML = `
                <div class="option-indicator">${String.fromCharCode(65 + index)}</div>
                <div class="option-text">${option}</div>
            `;
            optionElement.addEventListener('click', () => this.selectAnswer(questionIndex, index));
            optionsElement.appendChild(optionElement);
        });

        // Clear feedback
        if (feedbackElement) {
            feedbackElement.innerHTML = '';
            feedbackElement.className = 'quiz-feedback';
        }

        // Update navigation buttons
        if (prevButton) {
            prevButton.disabled = questionIndex === 0;
        }
        
        if (nextButton) {
            if (questionIndex === this.quizData.length - 1) {
                nextButton.innerHTML = 'Terminer <i class="fas fa-flag-checkered"></i>';
                nextButton.onclick = () => this.finishQuiz();
            } else {
                nextButton.innerHTML = 'Suivant <i class="fas fa-arrow-right"></i>';
                nextButton.onclick = () => this.nextQuestion();
            }
        }

        // Highlight previously selected answer
        if (this.userQuizAnswers[questionIndex] !== undefined) {
            this.highlightSelectedOption(questionIndex, this.userQuizAnswers[questionIndex]);
        }
    }

    selectAnswer(questionIndex, answerIndex) {
        this.userQuizAnswers[questionIndex] = answerIndex;
        this.highlightSelectedOption(questionIndex, answerIndex);
        
        // Show immediate feedback in learning mode
        const question = this.quizData[questionIndex];
        const feedbackElement = document.getElementById('quiz-feedback');
        
        if (!feedbackElement) return;
        
        if (answerIndex === question.correctAnswer) {
            feedbackElement.innerHTML = `
                <div class="feedback-correct">
                    <i class="fas fa-check-circle"></i>
                    <strong>Correct !</strong> ${question.explanation}
                </div>
            `;
        } else {
            feedbackElement.innerHTML = `
                <div class="feedback-incorrect">
                    <i class="fas fa-times-circle"></i>
                    <strong>Incorrect.</strong> ${question.explanation}
                </div>
            `;
        }
    }

    highlightSelectedOption(questionIndex, answerIndex) {
        const options = document.querySelectorAll('.quiz-option');
        options.forEach((option, index) => {
            option.classList.remove('selected');
            if (index === answerIndex) {
                option.classList.add('selected');
            }
        });
    }

    nextQuestion() {
        if (this.currentQuizQuestion < this.quizData.length - 1) {
            this.currentQuizQuestion++;
            this.displayQuestion(this.currentQuizQuestion);
        }
    }

    previousQuestion() {
        if (this.currentQuizQuestion > 0) {
            this.currentQuizQuestion--;
            this.displayQuestion(this.currentQuizQuestion);
        }
    }

    finishQuiz() {
        const score = this.calculateQuizScore();
        this.showQuizResults(score);
    }

    calculateQuizScore() {
        let correctAnswers = 0;
        this.userQuizAnswers.forEach((answer, index) => {
            if (answer === this.quizData[index].correctAnswer) {
                correctAnswers++;
            }
        });
        return (correctAnswers / this.quizData.length) * 100;
    }

    showQuizResults(score) {
        const quizContainer = document.querySelector('.quiz-container');
        if (!quizContainer) return;
        
        quizContainer.innerHTML = `
            <div class="quiz-results">
                <div class="results-header">
                    <i class="fas fa-trophy results-icon"></i>
                    <h3>Quiz Terminé !</h3>
                </div>
                <div class="results-score">
                    <div class="score-circle">
                        <span class="score-value">${score.toFixed(1)}%</span>
                    </div>
                    <div class="score-label">Votre score</div>
                </div>
                <div class="results-details">
                    <p>Vous avez répondu correctement à ${this.getCorrectCount()} questions sur ${this.quizData.length}.</p>
                    ${score >= 80 ? 
                        '<p class="results-message excellent">Excellent travail ! Vous maîtrisez bien l\'histoire du simplexe.</p>' :
                        score >= 60 ?
                        '<p class="results-message good">Bon travail ! Continuez à apprendre pour améliorer votre score.</p>' :
                        '<p class="results-message average">Continuez à étudier l\'histoire du simplexe pour améliorer vos connaissances.</p>'
                    }
                </div>
                <div class="results-actions">
                    <button class="btn btn-primary" id="restart-quiz">
                        <i class="fas fa-redo"></i> Recommencer le quiz
                    </button>
                    <button class="btn btn-secondary" id="review-answers">
                        <i class="fas fa-list"></i> Voir les réponses
                    </button>
                </div>
            </div>
        `;

        // Re-attach event listeners for the new buttons
        document.getElementById('restart-quiz').addEventListener('click', () => this.restartQuiz());
        document.getElementById('review-answers').addEventListener('click', () => this.reviewAnswers());
    }

    getCorrectCount() {
        return this.userQuizAnswers.filter((answer, index) => 
            answer === this.quizData[index].correctAnswer
        ).length;
    }

    restartQuiz() {
        this.currentQuizQuestion = 0;
        this.userQuizAnswers = [];
        
        // Restore original quiz container
        const quizContainer = document.querySelector('.quiz-container');
        if (!quizContainer) return;
        
        quizContainer.innerHTML = `
            <div class="quiz-header">
                <h3>Quiz Historique</h3>
                <div class="quiz-progress">Question <span id="current-question">1</span>/5</div>
            </div>
            <div class="quiz-content">
                <div class="quiz-question" id="quiz-question"></div>
                <div class="quiz-options" id="quiz-options"></div>
                <div class="quiz-feedback" id="quiz-feedback"></div>
            </div>
            <div class="quiz-actions">
                <button class="btn btn-secondary" id="prev-question" disabled>
                    <i class="fas fa-arrow-left"></i> Précédent
                </button>
                <button class="btn btn-primary" id="next-question">
                    Suivant <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        `;
        
        this.setupEventListeners();
        this.setupQuiz();
    }

    reviewAnswers() {
        const quizContainer = document.querySelector('.quiz-container');
        if (!quizContainer) return;
        
        let reviewHTML = `
            <div class="quiz-review">
                <div class="review-header">
                    <h3><i class="fas fa-list-ol"></i> Révision des Réponses</h3>
                </div>
                <div class="review-questions">
        `;

        this.quizData.forEach((question, index) => {
            const userAnswer = this.userQuizAnswers[index];
            const isCorrect = userAnswer === question.correctAnswer;
            
            reviewHTML += `
                <div class="review-item ${isCorrect ? 'correct' : 'incorrect'}">
                    <div class="review-question">
                        <strong>Question ${index + 1}:</strong> ${question.question}
                    </div>
                    <div class="review-answer">
                        <span class="review-label">Votre réponse:</span>
                        ${question.options[userAnswer]}
                        ${isCorrect ? 
                            '<i class="fas fa-check correct-icon"></i>' : 
                            '<i class="fas fa-times incorrect-icon"></i>'
                        }
                    </div>
                    ${!isCorrect ? `
                        <div class="review-correct">
                            <span class="review-label">Bonne réponse:</span>
                            ${question.options[question.correctAnswer]}
                        </div>
                    ` : ''}
                    <div class="review-explanation">
                        ${question.explanation}
                    </div>
                </div>
            `;
        });

        reviewHTML += `
                </div>
                <div class="review-actions">
                    <button class="btn btn-primary" id="new-quiz">
                        <i class="fas fa-redo"></i> Nouveau quiz
                    </button>
                </div>
            </div>
        `;

        quizContainer.innerHTML = reviewHTML;

        // Re-attach event listener
        document.getElementById('new-quiz').addEventListener('click', () => this.restartQuiz());
    }

    setupImpactChart() {
        // Simple impact visualization
        const impactChart = document.getElementById('impact-chart');
        if (!impactChart) return;
        
        impactChart.innerHTML = `
            <div class="impact-bars">
                <div class="impact-bar" style="height: 90%">
                    <div class="bar-label">Industrie</div>
                    <div class="bar-value">90%</div>
                </div>
                <div class="impact-bar" style="height: 85%">
                    <div class="bar-label">Transport</div>
                    <div class="bar-value">85%</div>
                </div>
                <div class="impact-bar" style="height: 75%">
                    <div class="bar-label">Finance</div>
                    <div class="bar-value">75%</div>
                </div>
                <div class="impact-bar" style="height: 70%">
                    <div class="bar-label">Santé</div>
                    <div class="bar-value">70%</div>
                </div>
                <div class="impact-bar" style="height: 65%">
                    <div class="bar-label">Énergie</div>
                    <div class="bar-value">65%</div>
                </div>
            </div>
        `;
    }

    showTimelineDetail(index) {
        const item = this.timelineData[index];
        // Implementation for showing detailed timeline modal
        console.log('Showing detail for:', item.title);
        // In a real implementation, this would show a modal with detailed information
    }

    showResourceModal(resourceType) {
        // Implementation for resource modal
        console.log('Showing resources for:', resourceType);
        // In a real implementation, this would show a modal with relevant resources
    }
}

// Initialize the history manager when the page loads
let historyManager;

document.addEventListener('DOMContentLoaded', function() {
    historyManager = new HistoryManager();
    
    // Load user preferences
    const theme = localStorage.getItem('simplexpro-theme') || 'dark';
    document.body.className = theme + '-theme';
    
    // Set theme buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-theme') === theme);
    });
});

// Make manager globally available for HTML onclick handlers
window.historyManager = historyManager;