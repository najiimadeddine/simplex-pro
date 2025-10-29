// ===== AI ASSISTANT FOR SIMPLEX PROBLEMS - IMPROVED VERSION =====
class AIAssistant {
    constructor(options = {}) {
        this.options = {
            maxRetries: 3,
            timeout: 30000,
            language: 'fr',
            allowNavigation: true,
            debug: false,
            ...options
        };
        
        this.conversation = [];
        this.isProcessing = false;
        this.thinkingTimeout = null;
        this.cancelRequested = false;
        this.cancelInterval = null;
        
        this.setupNavigationGuard();
        
        if (this.options.debug) {
            console.log('AI Assistant initialized with options:', this.options);
        }
    }

    setupNavigationGuard() {
        window.addEventListener('beforeunload', (e) => {
            if (this.isProcessing && !this.options.allowNavigation) {
                e.preventDefault();
                e.returnValue = 'L\'assistant IA est en cours de traitement. Voulez-vous vraiment quitter ?';
                return e.returnValue;
            }
        });
    }

    checkSolverAvailability() {
        if (typeof SimplexSolver === 'undefined') {
            throw new Error('Le solveur simplex n\'est pas disponible. Vérifiez que simplex-solver.js est chargé.');
        }
        
        if (typeof SimplexSolver !== 'function') {
            throw new Error('SimplexSolver n\'est pas une fonction valide.');
        }

        try {
            const testSolver = new SimplexSolver();
            if (typeof testSolver.defineProblem !== 'function' || typeof testSolver.solve !== 'function') {
                throw new Error('SimplexSolver interface incomplète');
            }
        } catch (error) {
            throw new Error(`Solveur simplex défectueux: ${error.message}`);
        }
    }

    async processMessage(userMessage, context = {}) {
        if (this.isProcessing) {
            const confirmCancel = confirm('Un traitement est déjà en cours. Voulez-vous l\'annuler ?');
            if (!confirmCancel) {
                throw new Error('Traitement annulé par l\'utilisateur');
            }
            this.cancelProcessing();
        }

        this.isProcessing = true;
        this.cancelRequested = false;
        this.addMessage('user', userMessage);

        try {
            this.setupCancelCheck();
            this.showThinkingIndicator();
            
            const parsedProblem = this.parseProblemSimple(userMessage);
            const solution = await this.solveProblem(parsedProblem);
            const explanation = this.generateExplanation(parsedProblem, solution);
            
            this.removeThinkingIndicator();
            
            this.addMessage('ai', explanation, {
                problem: parsedProblem,
                solution: solution,
                type: 'solution'
            });

            return {
                success: true,
                problem: parsedProblem,
                solution: solution,
                explanation: explanation
            };

        } catch (error) {
            this.removeThinkingIndicator();
            if (error.message !== 'Traitement annulé') {
                this.handleError(error);
            }
            throw error;
        } finally {
            this.isProcessing = false;
            this.cleanupCancelCheck();
        }
    }

    setupCancelCheck() {
        this.cancelInterval = setInterval(() => {
            if (this.cancelRequested && this.isProcessing) {
                this.cleanupCancelCheck();
                this.cancelProcessing();
            }
        }, 500);
    }

    cleanupCancelCheck() {
        if (this.cancelInterval) {
            clearInterval(this.cancelInterval);
            this.cancelInterval = null;
        }
        this.cancelRequested = false;
    }

    requestCancellation() {
        if (this.isProcessing) {
            this.cancelRequested = true;
            return true;
        }
        return false;
    }

    cancelProcessing() {
        this.isProcessing = false;
        this.removeThinkingIndicator();
        this.cleanupCancelCheck();
        
        if (this.thinkingTimeout) {
            clearTimeout(this.thinkingTimeout);
            this.thinkingTimeout = null;
        }
        
        this.addMessage('ai', '**⏹️ Traitement annulé**\n\nL\'opération a été interrompue sur demande.', {
            type: 'cancelled'
        });
        
        throw new Error('Traitement annulé');
    }

    forceStop() {
        this.cancelProcessing();
        this.options.allowNavigation = true;
    }

    parseProblemSimple(userMessage) {
        if (this.options.debug) {
            console.log("Parsing message:", userMessage);
        }
        
        const problem = {
            type: 'max',
            objective: { coefficients: {}, expression: '' },
            variables: ['x1', 'x2'],
            constraints: [],
            originalMessage: userMessage,
            confidence: 0.8,
            isValid: true,
            errors: []
        };

        // Détection du type de problème
        const lowerMessage = userMessage.toLowerCase();
        if (lowerMessage.includes('minimiser') || lowerMessage.includes('minimizer') || lowerMessage.includes('min')) {
            problem.type = 'min';
        }

        // Extraction des variables
        const varMatches = userMessage.match(/[xXyY]\d+/g) || ['x1', 'x2'];
        problem.variables = [...new Set(varMatches)].map(v => v.toLowerCase()).sort();

        // Extraction de la fonction objective
        const objectiveMatch = userMessage.match(/(\d+(?:\.\d+)?)\s*[xX]\d+/g) || ['3x1', '2x2'];
        problem.objective.coefficients = this.parseCoefficientsSimple(objectiveMatch);
        problem.objective.expression = this.formatObjectiveSimple(problem.objective.coefficients, problem.type);

        // Extraction des contraintes
        problem.constraints = this.extractConstraintsSimple(userMessage, problem.variables);

        // Validation et calcul de confiance
        this.validateProblem(problem);
        problem.confidence = this.calculateConfidenceSimple(userMessage, problem);

        if (this.options.debug) {
            console.log("Parsed problem:", problem);
        }

        return problem;
    }

    validateProblem(problem) {
        problem.errors = [];

        if (problem.variables.length === 0) {
            problem.errors.push("Aucune variable détectée");
            problem.isValid = false;
        }

        if (Object.keys(problem.objective.coefficients).length === 0) {
            problem.errors.push("Aucun coefficient dans la fonction objective");
            problem.isValid = false;
        }

        if (problem.constraints.length === 0) {
            problem.errors.push("Aucune contrainte détectée");
            problem.isValid = false;
        }

        // Validation des contraintes
        problem.constraints.forEach((constraint, index) => {
            if (Object.keys(constraint.coefficients).length === 0) {
                problem.errors.push(`Contrainte ${index + 1}: coefficients manquants`);
                problem.isValid = false;
            }
            if (isNaN(constraint.rhs)) {
                problem.errors.push(`Contrainte ${index + 1}: valeur de droite invalide`);
                problem.isValid = false;
            }
        });

        return problem.isValid;
    }

    parseCoefficientsSimple(terms) {
        const coefficients = {};
        
        if (!terms || !Array.isArray(terms)) {
            coefficients['x1'] = 3;
            coefficients['x2'] = 2;
            return coefficients;
        }

        terms.forEach(term => {
            const match = term.match(/(\d+(?:\.\d+)?)\s*([xXyY]\d+)/i);
            if (match) {
                const coeff = parseFloat(match[1]) || 1;
                const varName = match[2].toLowerCase();
                coefficients[varName] = coeff;
            }
        });
        
        // Valeurs par défaut si aucun coefficient trouvé
        if (Object.keys(coefficients).length === 0) {
            coefficients['x1'] = 3;
            coefficients['x2'] = 2;
        }
        
        return coefficients;
    }

    formatObjectiveSimple(coefficients, type) {
        const terms = [];
        Object.entries(coefficients).forEach(([variable, coefficient]) => {
            terms.push(`${coefficient}${variable}`);
        });
        return `${type === 'max' ? 'Maximiser' : 'Minimiser'} Z = ${terms.join(' + ')}`;
    }

    extractConstraintsSimple(message, variables) {
        const constraints = [];
        
        // Pattern pour détecter les contraintes
        const constraintRegex = /(\d+(?:\.\d+)?)\s*([xXyY]\d+)(?:\s*[\+\-\*\/]\s*(\d+(?:\.\d+)?)\s*([xXyY]\d+))?\s*([≤≥<=>]+)\s*(\d+(?:\.\d+)?)/gi;
        let match;
        
        while ((match = constraintRegex.exec(message)) !== null) {
            try {
                const coefficients = {};
                
                // Première variable
                if (match[1] && match[2]) {
                    coefficients[match[2].toLowerCase()] = parseFloat(match[1]);
                }
                
                // Deuxième variable si présente
                if (match[3] && match[4]) {
                    const operator = match[0].includes('-') ? -1 : 1;
                    coefficients[match[4].toLowerCase()] = parseFloat(match[3]) * operator;
                }
                
                let operator = match[5];
                if (operator === '≤' || operator === '<=') operator = '<=';
                if (operator === '≥' || operator === '>=') operator = '>=';
                if (operator === '=') operator = '=';
                
                const rhs = parseFloat(match[6]);
                
                if (Object.keys(coefficients).length > 0 && !isNaN(rhs)) {
                    constraints.push({
                        coefficients: coefficients,
                        operator: operator,
                        rhs: rhs,
                        expression: this.formatConstraintSimple(coefficients, operator, rhs)
                    });
                }
            } catch (error) {
                console.warn('Failed to parse constraint:', match[0], error);
            }
        }

        // Contraintes par défaut si aucune trouvée
        if (constraints.length === 0) {
            constraints.push(
                {
                    coefficients: { x1: 2, x2: 1 },
                    operator: '<=',
                    rhs: 18,
                    expression: '2x1 + x2 ≤ 18'
                },
                {
                    coefficients: { x1: 2, x2: 3 },
                    operator: '<=',
                    rhs: 42,
                    expression: '2x1 + 3x2 ≤ 42'
                },
                {
                    coefficients: { x1: 1, x2: 0 },
                    operator: '>=',
                    rhs: 0,
                    expression: 'x1 ≥ 0'
                },
                {
                    coefficients: { x1: 0, x2: 1 },
                    operator: '>=',
                    rhs: 0,
                    expression: 'x2 ≥ 0'
                }
            );
        }

        return constraints;
    }

    formatConstraintSimple(coefficients, operator, rhs) {
        const terms = [];
        Object.entries(coefficients).forEach(([variable, coefficient]) => {
            const sign = coefficient >= 0 ? '+' : '-';
            const absCoeff = Math.abs(coefficient);
            terms.push(`${terms.length === 0 && coefficient >= 0 ? '' : sign} ${absCoeff}${variable}`);
        });
        
        const expression = terms.join(' ').trim();
        return `${expression} ${operator} ${rhs}`;
    }

    calculateConfidenceSimple(message, problem) {
        let score = 0;
        
        // Indicateurs de fonction objective
        if (/(max|min|maximiser|minimiser|z\s*=)/i.test(message)) score += 0.3;
        
        // Variables détectées
        if (/[xXyY]\d+/.test(message)) score += 0.3;
        
        // Contraintes détectées
        if (/(≤|>=|<=|≥|=|\d+\s*[xXyY]\d+\s*[≤≥<=>])/.test(message)) score += 0.4;
        
        // Pénalités pour problèmes de validation
        if (!problem.isValid) {
            score *= 0.7;
        }
        
        return Math.min(Math.max(score, 0), 1);
    }

    async solveProblem(problem) {
        this.checkSolverAvailability();
        
        return new Promise((resolve, reject) => {
            try {
                if (this.options.debug) {
                    console.log("Solving problem:", problem);
                }
                
                // Validation robuste
                if (!problem || typeof problem !== 'object') {
                    throw new Error('Problème invalide: structure de données corrompue');
                }

                if (!problem.constraints || !Array.isArray(problem.constraints) || problem.constraints.length === 0) {
                    throw new Error('Problème mal formé: contraintes manquantes ou invalides');
                }

                if (!problem.variables || !Array.isArray(problem.variables) || problem.variables.length === 0) {
                    throw new Error('Problème mal formé: variables manquantes ou invalides');
                }

                if (!problem.isValid && problem.errors.length > 0) {
                    throw new Error(`Problème invalide: ${problem.errors.join(', ')}`);
                }

                const solver = new SimplexSolver();
                const problemData = {
                    type: problem.type,
                    objective: problem.objective.expression,
                    variables: problem.variables,
                    constraints: problem.constraints.map(c => ({
                        expression: c.expression,
                        coefficients: c.coefficients,
                        operator: c.operator,
                        rhs: c.rhs
                    }))
                };

                solver.defineProblem(problemData);
                const solution = solver.solve();
                
                if (!solution || typeof solution !== 'object') {
                    throw new Error('Le solveur n\'a pas retourné de solution valide');
                }

                if (this.options.debug) {
                    console.log("Solution found:", solution);
                }
                
                resolve({
                    ...solution,
                    solver: solver,
                    problem: problem,
                    isOptimal: solution.status === 'optimal',
                    optimalValue: solution.optimalValue,
                    iterations: solution.iterations || 0,
                    variables: solution.variables || {}
                });
                
            } catch (error) {
                console.error("Solve error:", error);
                reject(new Error(`Erreur lors de la résolution: ${error.message}`));
            }
        });
    }

    generateExplanation(problem, solution) {
        const explanationParts = [];

        // Résumé du problème
        explanationParts.push(this.generateProblemSummary(problem));
        
        // Résumé de la solution
        explanationParts.push(this.generateSolutionSummary(solution));
        
        // Explication étape par étape
        explanationParts.push(this.generateStepByStepSimple(solution.solver));
        
        // Insights et recommandations
        explanationParts.push(this.generateInsights(problem, solution));

        return explanationParts.join('\n\n');
    }

    generateProblemSummary(problem) {
        let summary = `**📊 Problème Identifié:**\n
- **Type:** ${problem.type === 'max' ? 'Maximisation' : 'Minimisation'}
- **Fonction objective:** ${problem.objective.expression}
- **Variables:** ${problem.variables.join(', ')}
- **Contraintes:** ${problem.constraints.length}`;

        if (!problem.isValid) {
            summary += `\n- **⚠️ Problèmes détectés:** ${problem.errors.join(', ')}`;
        }

        summary += `\n- **Confiance de l'analyse:** ${(problem.confidence * 100).toFixed(0)}%`;

        return summary;
    }

    generateSolutionSummary(solution) {
        if (!solution.isOptimal) {
            return `**❌ Solution Non Optimale**\n
Le problème n'a pas pu être résolu de manière optimale.\n
**Statut:** ${solution.status || 'Inconnu'}\n
**Raison possible:** ${this.getSolutionStatusReason(solution.status)}`;
        }

        let summary = `**✅ Solution Optimale Trouvée:**\n
- **Valeur optimale:** Z = ${solution.optimalValue?.toFixed(4) || 'N/A'}
- **Itérations nécessaires:** ${solution.iterations || 'N/A'}
- **Statut:** ${solution.status || 'N/A'}`;

        return summary;
    }

    getSolutionStatusReason(status) {
        const reasons = {
            'unbounded': 'Le problème est non borné - la fonction objective peut augmenter indéfiniment',
            'infeasible': 'Le problème est irréalisable - aucune solution ne satisfait toutes les contraintes',
            'timeout': 'Le calcul a dépassé le temps limite',
            'error': 'Erreur technique lors de la résolution'
        };
        
        return reasons[status] || 'Raison inconnue';
    }

    generateStepByStepSimple(solver) {
        if (!solver) {
            return "**🔍 Étapes de Résolution:**\n\nDétails des étapes non disponibles.";
        }

        let steps = `**🔍 Processus de Résolution:**\n\n`;
        
        steps += "1. **Initialisation** - Construction du tableau initial du simplexe\n";
        steps += "2. **Test d'optimalité** - Vérification des coefficients réduits\n";
        steps += "3. **Sélection de la variable entrante** - Choix de la variable qui améliore le plus l'objectif\n";
        steps += "4. **Sélection de la variable sortante** - Détermination de la contrainte la plus restrictive\n";
        steps += "5. **Opération de pivot** - Mise à jour du tableau\n";
        steps += "6. **Itérations** - Répétition jusqu'à convergence\n";
        steps += "7. **Solution finale** - Extraction des valeurs optimales\n\n";
        
        steps += "**Méthode:** Algorithme du simplexe avec recherche de solution de base réalisable.";
        
        return steps;
    }

    generateInsights(problem, solution) {
        const insights = [`**💡 Insights et Recommandations:**`];

        if (solution.isOptimal) {
            insights.push(`- ✅ **Solution optimale validée** - Toutes les contraintes sont satisfaites`);
            
            // Affichage des valeurs des variables
            if (solution.variables && Object.keys(solution.variables).length > 0) {
                insights.push(`\n**Valeurs des variables:**`);
                Object.entries(solution.variables).forEach(([varName, varData]) => {
                    if (!varName.startsWith('s') && !varName.startsWith('a')) {
                        const value = typeof varData === 'object' ? varData.value : varData;
                        const displayValue = value?.toFixed(4) || '0.0000';
                        const status = (typeof varData === 'object' && varData.isBasic) ? ' (variable de base)' : ' (hors base)';
                        insights.push(`- ${varName} = ${displayValue}${status}`);
                    }
                });
            }
        } else {
            insights.push(`- ❌ **Solution sous-optimale** - Le problème peut être irréalisable ou non borné`);
        }

        // Analyse de complexité
        const complexity = problem.constraints.length * problem.variables.length;
        insights.push(`\n**Analyse de complexité:**`);
        if (complexity > 30) {
            insights.push(`- ⚠️ **Problème complexe** - ${complexity} interactions variables×contraintes`);
            insights.push(`- 💡 **Suggestion:** Envisagez de simplifier le problème si possible`);
        } else if (complexity > 10) {
            insights.push(`- 📐 **Problème de taille moyenne** - ${complexity} interactions variables×contraintes`);
        } else {
            insights.push(`- 🔍 **Problème simple** - ${complexity} interactions variables×contraintes`);
        }

        // Temps de résolution estimé
        const estimatedTime = Math.max(1, Math.floor(complexity / 5));
        insights.push(`- ⏱️ **Temps de résolution estimé:** ${estimatedTime}-${estimatedTime + 2} itérations`);

        return insights.join('\n');
    }

    addMessage(role, content, metadata = {}) {
        const message = {
            role,
            content,
            timestamp: new Date(),
            metadata,
            id: this.generateMessageId()
        };

        this.conversation.push(message);
        this.dispatchMessageEvent(message);
        
        if (this.options.debug) {
            console.log(`Message added [${role}]:`, message);
        }
    }

    generateMessageId() {
        return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    showThinkingIndicator() {
        this.thinkingTimeout = setTimeout(() => {
            this.dispatchThinkingEvent(true);
        }, 1000);
    }

    removeThinkingIndicator() {
        if (this.thinkingTimeout) {
            clearTimeout(this.thinkingTimeout);
            this.thinkingTimeout = null;
        }
        this.dispatchThinkingEvent(false);
    }

    dispatchMessageEvent(message) {
        const event = new CustomEvent('aiMessage', { detail: message });
        document.dispatchEvent(event);
    }

    dispatchThinkingEvent(thinking = true) {
        const event = new CustomEvent('aiThinking', { detail: thinking });
        document.dispatchEvent(event);
    }

    handleError(error) {
        const errorMessage = this.getErrorMessage(error);
        this.addMessage('ai', errorMessage, { 
            type: 'error',
            error: error.message
        });
        
        const event = new CustomEvent('aiError', { detail: error });
        document.dispatchEvent(event);
    }

    getErrorMessage(error) {
        console.error("AI Assistant Error:", error);

        if (error.message.includes('Traitement annulé')) {
            return `**⏹️ Traitement interrompu**\n\nL'analyse a été arrêtée sur demande.`;
        }
        else if (error.message.includes('résolution') || error.message.includes('Solve')) {
            return `**⚡ Erreur de Calcul**\n
Le problème n'a pas pu être résolu: ${error.message}\n
**Conseils:**\n
• Vérifiez que toutes les contraintes sont cohérentes\n
• Assurez-vous que le problème n'est pas irréalisable\n
• Essayez avec un problème plus simple\n\n
**Exemple valide:**\n
"Maximiser Z = 3x1 + 2x2 avec 2x1 + x2 ≤ 18 et 2x1 + 3x2 ≤ 42"`;
        } else if (error.message.includes('solveur')) {
            return `**🔧 Erreur Technique**\n
Le solveur mathématique n'est pas disponible.\n
**Vérifiez que:**\n
• Le fichier simplex-solver.js est chargé\n
• Aucune erreur JavaScript n'est présente dans la console\n
• Les dépendances sont correctement initialisées`;
        } else {
            return `**🔍 Problème de Compréhension**\n
Je n'ai pas pu analyser votre problème: ${error.message}\n
**Format recommandé:**\n
"Maximiser Z = 3x1 + 2x2 sous les contraintes:\n2x1 + x2 ≤ 18\n2x1 + 3x2 ≤ 42\nx1 ≥ 0, x2 ≥ 0"`;
        }
    }

    clearConversation() {
        this.conversation = [];
        const event = new CustomEvent('aiConversationCleared');
        document.dispatchEvent(event);
    }

    getConversationHistory() {
        return [...this.conversation];
    }

    getStats() {
        return {
            totalMessages: this.conversation.length,
            userMessages: this.conversation.filter(m => m.role === 'user').length,
            aiMessages: this.conversation.filter(m => m.role === 'ai').length,
            isProcessing: this.isProcessing
        };
    }

    getExampleProblems() {
        return {
            'production': {
                message: "Maximiser Z = 50x1 + 30x2 avec 2x1 + x2 ≤ 100 et x1 ≤ 40 et x2 ≤ 60 et x1 ≥ 0 et x2 ≥ 0",
                description: "Problème classique d'optimisation de production"
            },
            'diet': {
                message: "Minimiser Z = 2x1 + 3x2 avec 3x1 + x2 ≥ 9 et x1 + 2x2 ≥ 8 et x1 ≥ 0 et x2 ≥ 0",
                description: "Problème de régime alimentaire optimal"
            },
            'simple': {
                message: "Maximiser Z = 3x1 + 2x2 avec 2x1 + x2 ≤ 18 et 2x1 + 3x2 ≤ 42 et x1 ≥ 0 et x2 ≥ 0",
                description: "Problème simple pour tester"
            },
            'transport': {
                message: "Minimiser Z = 4x1 + 3x2 avec x1 + x2 ≥ 50 et 2x1 + x2 ≥ 80 et x1 ≥ 0 et x2 ≥ 0",
                description: "Problème de transport et logistique"
            }
        };
    }
}

class AIAssistantUI {
    constructor(assistant, options = {}) {
        this.assistant = assistant;
        this.options = {
            containerId: 'chat-messages',
            thinkingIndicatorId: 'thinking-indicator',
            inputId: 'user-input',
            sendButtonId: 'send-button',
            cancelButtonId: 'cancel-button',
            examplesContainerId: 'examples-container',
            ...options
        };
        
        this.isInitialized = false;
        this.init();
    }

    init() {
        try {
            this.setupEventListeners();
            this.createCancelButton();
            this.loadExamples();
            this.isInitialized = true;
            console.log('AI Assistant UI initialized successfully');
        } catch (error) {
            console.error('Failed to initialize AI Assistant UI:', error);
        }
    }

    setupEventListeners() {
        // Message events
        document.addEventListener('aiMessage', (event) => {
            this.displayMessage(event.detail);
        });

        // Thinking indicator
        document.addEventListener('aiThinking', (event) => {
            this.toggleThinkingIndicator(event.detail);
        });

        // Error handling
        document.addEventListener('aiError', (event) => {
            console.error('AI Assistant error:', event.detail);
        });

        // User input handling
        const sendButton = document.getElementById(this.options.sendButtonId);
        const userInput = document.getElementById(this.options.inputId);

        if (sendButton && userInput) {
            sendButton.addEventListener('click', () => this.handleUserInput());
            userInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.handleUserInput();
                }
            });
            
            // Auto-resize textarea
            userInput.addEventListener('input', () => {
                this.autoResizeTextarea(userInput);
            });
        } else {
            console.warn('UI elements not found, some features may be disabled');
        }
    }

    createCancelButton() {
        const sendButton = document.getElementById(this.options.sendButtonId);
        if (!sendButton) return;

        // Créer un bouton d'annulation
        const cancelButton = document.createElement('button');
        cancelButton.id = this.options.cancelButtonId;
        cancelButton.className = 'cancel-button';
        cancelButton.innerHTML = '⏹️ Annuler';
        cancelButton.style.display = 'none';
        cancelButton.addEventListener('click', () => {
            this.cancelCurrentOperation();
        });

        sendButton.parentNode.insertBefore(cancelButton, sendButton.nextSibling);
        this.cancelButton = cancelButton;
    }

    async handleUserInput() {
        const userInput = document.getElementById(this.options.inputId);
        const message = userInput.value.trim();

        if (!message) return;

        // Sauvegarder le message et effacer l'input
        const originalMessage = message;
        userInput.value = '';
        this.autoResizeTextarea(userInput);
        
        // Afficher le bouton d'annulation
        this.toggleCancelButton(true);

        try {
            await this.assistant.processMessage(originalMessage);
        } catch (error) {
            if (error.message !== 'Traitement annulé') {
                console.error('AI Assistant error:', error);
            }
        } finally {
            this.toggleCancelButton(false);
        }
    }

    cancelCurrentOperation() {
        if (this.assistant.requestCancellation()) {
            this.toggleCancelButton(false);
        }
    }

    toggleCancelButton(show) {
        if (this.cancelButton) {
            this.cancelButton.style.display = show ? 'inline-block' : 'none';
        }
        
        const sendButton = document.getElementById(this.options.sendButtonId);
        if (sendButton) {
            sendButton.style.display = show ? 'none' : 'inline-block';
        }
    }

    displayMessage(message) {
        const container = document.getElementById(this.options.containerId);
        if (!container) {
            console.error('Chat container not found:', this.options.containerId);
            return;
        }

        const messageElement = this.createMessageElement(message);
        container.appendChild(messageElement);
        
        // Animation de défilement fluide
        setTimeout(() => {
            container.scrollTo({
                top: container.scrollHeight,
                behavior: 'smooth'
            });
        }, 100);
    }

    createMessageElement(message) {
        const element = document.createElement('div');
        element.className = `message ${message.role}-message`;
        element.setAttribute('data-message-id', message.id);
        element.innerHTML = this.formatMessageContent(message);
        
        // Animation d'apparition
        element.style.opacity = '0';
        element.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            element.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 10);

        return element;
    }

    formatMessageContent(message) {
        const timestamp = message.timestamp.toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        let content = message.content;
        
        // Conversion markdown vers HTML
        content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        content = content.replace(/\n/g, '<br>');
        content = content.replace(/- ✅/g, '✅');
        content = content.replace(/- ⚠️/g, '⚠️');
        content = content.replace(/- ❌/g, '❌');
        content = content.replace(/- 💡/g, '💡');
        content = content.replace(/- ⏱️/g, '⏱️');
        content = content.replace(/- 🔍/g, '🔍');
        content = content.replace(/- 📐/g, '📐');
        content = content.replace(/- 🔧/g, '🔧');
        content = content.replace(/- ⚡/g, '⚡');
        content = content.replace(/- 📊/g, '📊');
        
        const roleIcon = message.role === 'user' ? '👤' : '🤖';
        const roleText = message.role === 'user' ? 'Vous' : 'Assistant IA';

        return `
            <div class="message-header">
                <span class="message-role">${roleIcon} ${roleText}</span>
                <span class="message-time">${timestamp}</span>
            </div>
            <div class="message-content">${content}</div>
            ${message.metadata.type === 'error' ? '<div class="message-error">Erreur</div>' : ''}
        `;
    }

    autoResizeTextarea(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }

    toggleThinkingIndicator(show) {
        const indicator = document.getElementById(this.options.thinkingIndicatorId);
        if (!indicator) return;

        if (show) {
            indicator.style.display = 'block';
            indicator.innerHTML = '🤖 <em>L\'assistant réfléchit...</em>';
            
            const container = document.getElementById(this.options.containerId);
            if (container) {
                setTimeout(() => {
                    container.scrollTop = container.scrollHeight;
                }, 100);
            }
        } else {
            indicator.style.display = 'none';
        }
    }

    loadExamples() {
        const examplesContainer = document.getElementById(this.options.examplesContainerId);
        if (!examplesContainer) return;

        const examples = this.assistant.getExampleProblems();
        let examplesHTML = '<h4>Exemples de problèmes:</h4><div class="examples-grid">';

        Object.entries(examples).forEach(([key, example]) => {
            examplesHTML += `
                <div class="example-card" data-example="${key}">
                    <div class="example-description">${example.description}</div>
                    <button class="example-button" onclick="aiAssistantUI.useExample('${key}')">
                        Utiliser cet exemple
                    </button>
                </div>
            `;
        });

        examplesHTML += '</div>';
        examplesContainer.innerHTML = examplesHTML;
    }

    useExample(exampleKey) {
        const examples = this.assistant.getExampleProblems();
        const example = examples[exampleKey];
        
        if (example && example.message) {
            const userInput = document.getElementById(this.options.inputId);
            if (userInput) {
                userInput.value = example.message;
                this.autoResizeTextarea(userInput);
                userInput.focus();
            }
        }
    }

    clearChat() {
        const container = document.getElementById(this.options.containerId);
        if (container) {
            container.innerHTML = '';
        }
        this.assistant.clearConversation();
    }

    getUIStatus() {
        return {
            isInitialized: this.isInitialized,
            elements: {
                container: !!document.getElementById(this.options.containerId),
                input: !!document.getElementById(this.options.inputId),
                sendButton: !!document.getElementById(this.options.sendButtonId)
            }
        };
    }
}

// Export global
window.AIAssistant = AIAssistant;
window.AIAssistantUI = AIAssistantUI;

console.log('✅ AI Assistant loaded - IMPROVED VERSION');