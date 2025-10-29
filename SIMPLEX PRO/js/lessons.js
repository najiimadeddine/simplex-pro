// lessons.js - Module d'apprentissage pour l'optimisation linéaire

class LinearOptimizationCourse {
    constructor() {
        this.currentModule = 1;
        this.userProgress = {
            completedModules: [1, 2],
            currentModule: 3,
            quizScores: {},
            practiceCompleted: []
        };
        this.simplexState = {
            currentStep: 0,
            tableau: [],
            problem: null
        };
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserProgress();
        this.initializeSimplexDemo();
        this.updateProgressUI();
    }

    setupEventListeners() {
        // Navigation entre modules
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.handleNavigation(e.target);
            });
        });

        // Démarrage des modules
        document.querySelectorAll('.btn-primary').forEach(btn => {
            if (btn.textContent.includes('Commencer le module')) {
                btn.addEventListener('click', (e) => {
                    this.startModule(e.target);
                });
            }
        });

        // Sliders interactifs
        document.querySelectorAll('.slider').forEach(slider => {
            slider.addEventListener('input', (e) => {
                this.updateSimplexDemo();
            });
        });

        // Quiz et exercices
        document.querySelectorAll('.quiz-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.selectQuizOption(e.target.closest('.quiz-option'));
            });
        });

        // Boutons de navigation quiz
        document.querySelector('.btn-secondary').addEventListener('click', () => {
            this.previousQuizQuestion();
        });
        document.querySelector('.btn-primary').addEventListener('click', () => {
            this.nextQuizQuestion();
        });
    }

    handleNavigation(tab) {
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const tabText = tab.textContent.trim();
        switch(tabText) {
            case 'Vue d\'ensemble':
                this.showOverview();
                break;
            case 'Commencer':
                this.startCourse();
                break;
            case 'Ressources':
                this.showResources();
                break;
            case 'Support':
                this.showSupport();
                break;
        }
    }

    startModule(button) {
        const moduleCard = button.closest('.module-card');
        const moduleTitle = moduleCard.querySelector('.module-title').textContent;
        
        // Animation de démarrage
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Chargement...';
        button.disabled = true;
        
        setTimeout(() => {
            button.innerHTML = '<i class="fas fa-check"></i> Module démarré';
            button.classList.remove('btn-primary');
            button.classList.add('btn-secondary');
            
            // Mettre à jour la progression
            this.updateModuleProgress(moduleTitle);
            
            // Afficher une notification
            this.showNotification(`Module "${moduleTitle}" démarré avec succès!`, 'success');
        }, 1500);
    }

    updateModuleProgress(moduleTitle) {
        // Logique de mise à jour de la progression
        const progressFill = document.querySelector('.progress-fill');
        const progressPercentage = document.querySelector('.progress-percentage');
        
        let currentProgress = parseInt(progressPercentage.textContent);
        if (currentProgress < 100) {
            currentProgress += 25;
            progressFill.style.width = `${currentProgress}%`;
            progressPercentage.textContent = `${currentProgress}%`;
        }
        
        // Sauvegarder la progression
        this.saveUserProgress();
    }

    initializeSimplexDemo() {
        // Initialiser le problème de démonstration
        this.simplexState.problem = {
            objective: {
                x1: 3,
                x2: 2
            },
            constraints: [
                { x1: 1, x2: 1, operator: '≤', value: 4 },
                { x1: 2, x2: 1, operator: '≤', value: 5 }
            ],
            type: 'maximize'
        };
        
        this.generateInitialTableau();
        this.updateSimplexVisualization();
    }

    generateInitialTableau() {
        const { objective, constraints } = this.simplexState.problem;
        
        // Tableau initial du simplexe
        this.simplexState.tableau = [
            // [x1, x2, s1, s2, solution, base]
            [1, 1, 1, 0, 4, 's1'],
            [2, 1, 0, 1, 5, 's2'],
            [-objective.x1, -objective.x2, 0, 0, 0, 'Z']
        ];
        
        this.simplexState.currentStep = 0;
    }

    updateSimplexDemo() {
        const coefX1 = parseInt(document.getElementById('coefX1').value);
        const coefX2 = parseInt(document.getElementById('coefX2').value);
        const constraint1 = parseInt(document.getElementById('constraint1').value);
        
        // Mettre à jour le problème
        this.simplexState.problem.objective.x1 = coefX1;
        this.simplexState.problem.objective.x2 = coefX2;
        this.simplexState.problem.constraints[0].value = constraint1;
        
        // Régénérer le tableau
        this.generateInitialTableau();
        this.updateSimplexVisualization();
        this.updateProblemStatement();
    }

    updateSimplexVisualization() {
        const tableau = this.simplexState.tableau;
        const tableBody = document.querySelector('.simplex-table tbody');
        
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        // En-têtes du tableau
        const headers = ['Base', 'x₁', 'x₂', 's₁', 's₂', 'Solution'];
        
        // Remplir le tableau
        tableau.forEach((row, index) => {
            const tr = document.createElement('tr');
            
            if (index === tableau.length - 1) {
                // Ligne Z
                tr.innerHTML = `
                    <td>Z</td>
                    ${row.slice(0, -1).map((val, i) => 
                        `<td class="${val < 0 ? 'pivot-cell' : ''}">${val}</td>`
                    ).join('')}
                `;
            } else {
                // Lignes de contraintes
                tr.innerHTML = `
                    <td class="basic-variable">${row[5]}</td>
                    ${row.slice(0, 5).map(val => `<td>${val}</td>`).join('')}
                `;
            }
            
            tableBody.appendChild(tr);
        });
        
        // Mettre à jour le graphique
        this.updateGraph();
    }

    updateGraph() {
        const canvas = document.getElementById('graphCanvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        // Effacer le canvas
        ctx.clearRect(0, 0, width, height);
        
        // Dessiner les axes
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        
        // Axe X
        ctx.beginPath();
        ctx.moveTo(50, height - 50);
        ctx.lineTo(width - 50, height - 50);
        ctx.stroke();
        
        // Axe Y
        ctx.beginPath();
        ctx.moveTo(50, 50);
        ctx.lineTo(50, height - 50);
        ctx.stroke();
        
        // Dessiner la région réalisable (simplifiée)
        const { constraints } = this.simplexState.problem;
        
        ctx.fillStyle = 'rgba(26, 115, 232, 0.2)';
        ctx.beginPath();
        ctx.moveTo(50, height - 50);
        ctx.lineTo(200, height - 50);
        ctx.lineTo(150, 150);
        ctx.lineTo(50, 200);
        ctx.closePath();
        ctx.fill();
        
        // Dessiner la solution optimale
        ctx.fillStyle = '#fbbc05';
        ctx.beginPath();
        ctx.arc(150, 180, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Ajouter des labels
        ctx.fillStyle = '#f8f9fa';
        ctx.font = '14px Arial';
        ctx.fillText('Région réalisable', 100, height - 80);
        ctx.fillText('Solution optimale', 170, 170);
        ctx.fillText('x₁', width - 30, height - 40);
        ctx.fillText('x₂', 30, 40);
    }

    updateProblemStatement() {
        const { objective, constraints } = this.simplexState.problem;
        const statementElement = document.getElementById('problem-statement');
        
        if (statementElement) {
            statementElement.innerHTML = `
                Maximiser Z = ${objective.x1}x₁ + ${objective.x2}x₂<br>
                Sous contraintes:<br>
                ${constraints[0].x1}x₁ + ${constraints[0].x2}x₂ ≤ ${constraints[0].value}<br>
                ${constraints[1].x1}x₁ + ${constraints[1].x2}x₂ ≤ ${constraints[1].value}<br>
                x₁, x₂ ≥ 0
            `;
        }
    }

    selectQuizOption(option) {
        // Désélectionner toutes les options
        document.querySelectorAll('.quiz-option').forEach(opt => {
            opt.style.background = '';
            opt.style.borderColor = '';
        });
        
        // Sélectionner l'option choisie
        option.style.background = 'rgba(26, 115, 232, 0.2)';
        option.style.borderColor = 'var(--primary)';
        
        // Enregistrer la réponse
        const questionNumber = 1; // À adapter selon la structure réelle
        const selectedAnswer = option.querySelector('.option-indicator').textContent;
        this.userProgress.quizScores[questionNumber] = selectedAnswer;
    }

    nextQuizQuestion() {
        // Logique pour passer à la question suivante
        const progressElement = document.querySelector('.quiz-progress');
        const currentQuestion = parseInt(progressElement.textContent.split('/')[0].split(' ')[1]);
        const totalQuestions = 5;
        
        if (currentQuestion < totalQuestions) {
            progressElement.textContent = `Question ${currentQuestion + 1}/${totalQuestions}`;
            this.updateQuizQuestion(currentQuestion + 1);
        } else {
            this.completeQuiz();
        }
    }

    previousQuizQuestion() {
        const progressElement = document.querySelector('.quiz-progress');
        const currentQuestion = parseInt(progressElement.textContent.split('/')[0].split(' ')[1]);
        
        if (currentQuestion > 1) {
            progressElement.textContent = `Question ${currentQuestion - 1}/5`;
            this.updateQuizQuestion(currentQuestion - 1);
        }
    }

    updateQuizQuestion(questionNumber) {
        // Mettre à jour le contenu de la question selon le numéro
        const questions = {
            1: {
                question: "Quel est le critère d'arrêt de l'algorithme du simplexe pour un problème de maximisation ?",
                options: [
                    "Tous les coefficients de la ligne Z sont positifs ou nuls",
                    "Tous les coefficients de la ligne Z sont négatifs ou nuls",
                    "Le tableau ne change plus",
                    "Toutes les variables sont entières"
                ],
                correctAnswer: "A"
            },
            2: {
                question: "Quelle est la variable qui entre en base lors de la première itération du simplexe ?",
                options: [
                    "Celle avec le coefficient le plus négatif dans Z",
                    "Celle avec le coefficient le plus positif dans Z",
                    "La première variable non basique",
                    "Une variable aléatoire"
                ],
                correctAnswer: "A"
            }
            // Ajouter d'autres questions...
        };
        
        const question = questions[questionNumber];
        if (question) {
            document.querySelector('.quiz-question').textContent = question.question;
            
            const options = document.querySelectorAll('.quiz-option');
            options.forEach((option, index) => {
                option.querySelector('.option-text strong').textContent = question.options[index];
            });
        }
    }

    completeQuiz() {
        // Calculer le score
        const score = this.calculateQuizScore();
        
        // Afficher les résultats
        this.showQuizResults(score);
        
        // Mettre à jour la progression
        this.userProgress.quizScores.completed = true;
        this.saveUserProgress();
    }

    calculateQuizScore() {
        let correctAnswers = 0;
        const totalQuestions = Object.keys(this.userProgress.quizScores).length;
        
        // Logique de calcul du score (à adapter selon les réponses correctes)
        Object.values(this.userProgress.quizScores).forEach(answer => {
            if (answer === 'A') { // Exemple de réponse correcte
                correctAnswers++;
            }
        });
        
        return (correctAnswers / totalQuestions) * 100;
    }

    showQuizResults(score) {
        const quizSection = document.querySelector('.quiz-section');
        quizSection.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <i class="fas fa-trophy" style="font-size: 4rem; color: var(--accent); margin-bottom: 2rem;"></i>
                <h3 style="color: var(--light); margin-bottom: 1rem;">Quiz Terminé !</h3>
                <div style="font-size: 2rem; font-weight: bold; color: var(--primary-light); margin-bottom: 2rem;">
                    Score: ${score.toFixed(1)}%
                </div>
                <p style="color: var(--gray-light); margin-bottom: 2rem;">
                    ${score >= 80 ? 'Excellent travail !' : 'Bon effort, continuez à pratiquer !'}
                </p>
                <button class="btn btn-primary" onclick="location.reload()">
                    <i class="fas fa-redo"></i> Recommencer le quiz
                </button>
            </div>
        `;
    }

    // Méthodes pour les exercices pratiques
    checkAnswer(problemNumber) {
        let userAnswer, correctAnswer, feedbackElement;
        
        switch(problemNumber) {
            case 1:
                userAnswer = document.getElementById('answer1').value;
                correctAnswer = "20";
                feedbackElement = document.getElementById('feedback1');
                break;
            case 2:
                userAnswer = document.getElementById('answer2').value;
                correctAnswer = "x1";
                feedbackElement = document.getElementById('feedback2');
                break;
        }
        
        const isCorrect = userAnswer === correctAnswer;
        
        if (feedbackElement) {
            feedbackElement.textContent = isCorrect 
                ? this.getRandomSuccessMessage()
                : this.getRandomHint(problemNumber);
            feedbackElement.className = `problem-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
            
            if (isCorrect) {
                this.userProgress.practiceCompleted.push(problemNumber);
                this.saveUserProgress();
            }
        }
    }

    getRandomSuccessMessage() {
        const messages = [
            "Excellent ! Vous maîtrisez parfaitement ce concept.",
            "Correct ! Votre compréhension est solide.",
            "Bravo ! Vous avez résolu le problème avec succès.",
            "Parfait ! Votre raisonnement est impeccable."
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }

    getRandomHint(problemNumber) {
        const hints = {
            1: [
                "Conseil : Essayez de résoudre graphiquement d'abord pour trouver la solution optimale.",
                "Indice : La solution se trouve à l'intersection des contraintes 2x₁ + x₂ = 10 et x₁ + 2x₂ = 8.",
                "Astuce : Utilisez l'algorithme du simplexe étape par étape."
            ],
            2: [
                "Conseil : Regardez les coefficients dans la ligne Z du tableau initial.",
                "Indice : La variable entrante est celle avec le coefficient le plus négatif.",
                "Astuce : Pour une maximisation, on choisit la variable avec le coefficient le plus négatif dans Z."
            ]
        };
        
        const problemHints = hints[problemNumber] || ["Essayez à nouveau !"];
        return problemHints[Math.floor(Math.random() * problemHints.length)];
    }

    // Gestion de la progression utilisateur
    saveUserProgress() {
        localStorage.setItem('linearOptimizationProgress', JSON.stringify(this.userProgress));
    }

    loadUserProgress() {
        const savedProgress = localStorage.getItem('linearOptimizationProgress');
        if (savedProgress) {
            this.userProgress = { ...this.userProgress, ...JSON.parse(savedProgress) };
        }
    }

    updateProgressUI() {
        // Mettre à jour l'interface selon la progression sauvegardée
        const progressFill = document.querySelector('.progress-fill');
        const progressPercentage = document.querySelector('.progress-percentage');
        
        if (progressFill && progressPercentage) {
            const progress = this.calculateOverallProgress();
            progressFill.style.width = `${progress}%`;
            progressPercentage.textContent = `${progress}%`;
        }
    }

    calculateOverallProgress() {
        const totalItems = 8; // Modules + quiz + exercices
        let completedItems = this.userProgress.completedModules.length;
        
        if (this.userProgress.quizScores.completed) completedItems++;
        completedItems += this.userProgress.practiceCompleted.length;
        
        return Math.round((completedItems / totalItems) * 100);
    }

    // Méthodes d'affichage des différentes sections
    showOverview() {
        this.scrollToElement('.course-header');
    }

    startCourse() {
        this.scrollToElement('.modules-grid');
    }

    showResources() {
        this.showNotification('Section Ressources en cours de développement', 'info');
    }

    showSupport() {
        this.showNotification('Section Support en cours de développement', 'info');
    }

    scrollToElement(selector) {
        const element = document.querySelector(selector);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }

    showNotification(message, type = 'info') {
        // Créer une notification temporaire
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 2rem;
            background: ${type === 'success' ? 'var(--secondary)' : 'var(--primary)'};
            color: white;
            border-radius: var(--border-radius);
            z-index: 1000;
            box-shadow: var(--shadow-lg);
            transition: all 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Supprimer après 3 secondes
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Méthodes avancées pour l'algorithme du simplexe
    performSimplexIteration() {
        const tableau = this.simplexState.tableau;
        const lastRow = tableau[tableau.length - 1];
        
        // Trouver la variable entrante (colonne pivot)
        let pivotCol = -1;
        let minValue = 0;
        
        for (let i = 0; i < lastRow.length - 2; i++) {
            if (lastRow[i] < minValue) {
                minValue = lastRow[i];
                pivotCol = i;
            }
        }
        
        if (pivotCol === -1) {
            return { optimal: true, message: "Solution optimale atteinte" };
        }
        
        // Trouver la variable sortante (ligne pivot)
        let pivotRow = -1;
        let minRatio = Infinity;
        
        for (let i = 0; i < tableau.length - 1; i++) {
            if (tableau[i][pivotCol] > 0) {
                const ratio = tableau[i][tableau[i].length - 2] / tableau[i][pivotCol];
                if (ratio < minRatio) {
                    minRatio = ratio;
                    pivotRow = i;
                }
            }
        }
        
        if (pivotRow === -1) {
            return { optimal: false, message: "Problème non borné" };
        }
        
        // Effectuer l'opération de pivot
        this.pivotOperation(pivotRow, pivotCol);
        
        return { optimal: false, message: "Itération effectuée" };
    }

    pivotOperation(pivotRow, pivotCol) {
        const tableau = this.simplexState.tableau;
        const pivotElement = tableau[pivotRow][pivotCol];
        
        // Normaliser la ligne pivot
        for (let j = 0; j < tableau[pivotRow].length - 1; j++) {
            tableau[pivotRow][j] /= pivotElement;
        }
        
        // Mettre à jour les autres lignes
        for (let i = 0; i < tableau.length; i++) {
            if (i !== pivotRow) {
                const factor = tableau[i][pivotCol];
                for (let j = 0; j < tableau[i].length - 1; j++) {
                    tableau[i][j] -= factor * tableau[pivotRow][j];
                }
            }
        }
        
        // Mettre à jour la variable de base
        const baseVariables = ['x₁', 'x₂', 's₁', 's₂'];
        tableau[pivotRow][tableau[pivotRow].length - 1] = baseVariables[pivotCol];
        
        this.simplexState.currentStep++;
    }

    // Export des données de progression
    exportProgress() {
        const data = {
            progress: this.userProgress,
            timestamp: new Date().toISOString(),
            score: this.calculateOverallProgress()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `progression-optimisation-lineaire-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialisation du cours lorsque la page est chargée
document.addEventListener('DOMContentLoaded', function() {
    window.linearOptimizationCourse = new LinearOptimizationCourse();
    
    // Exposer la fonction checkAnswer globalement pour les exercices
    window.checkAnswer = function(problemNumber) {
        window.linearOptimizationCourse.checkAnswer(problemNumber);
    };
});

// Fonctions utilitaires supplémentaires
const MathUtils = {
    // Formater les nombres pour l'affichage
    formatNumber: function(num, decimals = 2) {
        return parseFloat(num.toFixed(decimals));
    },
    
    // Générer un problème d'optimisation aléatoire
    generateRandomProblem: function() {
        const objectives = [
            { x1: Math.floor(Math.random() * 10) + 1, x2: Math.floor(Math.random() * 10) + 1 },
            { x1: Math.floor(Math.random() * 8) + 3, x2: Math.floor(Math.random() * 8) + 3 }
        ];
        
        const constraints = [
            {
                x1: Math.floor(Math.random() * 5) + 1,
                x2: Math.floor(Math.random() * 5) + 1,
                operator: '≤',
                value: Math.floor(Math.random() * 20) + 10
            },
            {
                x1: Math.floor(Math.random() * 5) + 1,
                x2: Math.floor(Math.random() * 5) + 1,
                operator: '≤',
                value: Math.floor(Math.random() * 20) + 10
            }
        ];
        
        return {
            objective: objectives[Math.floor(Math.random() * objectives.length)],
            constraints: constraints,
            type: 'maximize'
        };
    },
    
    // Résoudre un système d'équations 2x2
    solve2x2System: function(a1, b1, c1, a2, b2, c2) {
        const determinant = a1 * b2 - a2 * b1;
        if (determinant === 0) {
            return null; // Système singulier
        }
        
        const x = (c1 * b2 - c2 * b1) / determinant;
        const y = (a1 * c2 - a2 * c1) / determinant;
        
        return { x: this.formatNumber(x), y: this.formatNumber(y) };
    }
};

// Export pour utilisation dans d'autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LinearOptimizationCourse, MathUtils };
}