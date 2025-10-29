// ===== STEPS DISPLAY MANAGER =====
class StepsDisplay {
    constructor(containerId = 'steps-container') {
        this.container = document.getElementById(containerId);
        this.currentStep = 0;
        this.totalSteps = 0;
        this.solver = null;
        
        if (!this.container) {
            console.warn(`Container ${containerId} non trouvé. Création d'un conteneur par défaut.`);
            this.createFallbackContainer();
        }
    }

    // Créer un conteneur de secours si nécessaire
    createFallbackContainer() {
        this.container = document.createElement('div');
        this.container.id = 'steps-container';
        this.container.className = 'steps-container';
        document.body.appendChild(this.container);
    }

    // Afficher les étapes de résolution
    displaySolutionSteps(solver, solution) {
        if (!this.container) {
            console.error('Container steps-container non disponible');
            return;
        }

        this.solver = solver;
        
        if (!solver || !solver.tableaux || solver.tableaux.length === 0) {
            this.container.innerHTML = this.createNoStepsMessage();
            return;
        }

        this.container.innerHTML = this.createStepsInterface(solver, solution);
        this.setupStepNavigation(solver.tableaux.length);
        this.setupGlobalAccess(solver);
    }

    // Stocker le solver pour accès global
    setupGlobalAccess(solver) {
        window.currentSolver = solver;
    }

    // Créer l'interface des étapes
    createStepsInterface(solver, solution) {
        const isOptimal = solution && solution.isOptimal;
        const statusBadge = isOptimal ? 'success' : 'warning';
        const statusText = isOptimal ? 'Solution optimale' : 'Solution intermédiaire';

        return `
            <div class="steps-header">
                <h3>📊 Étapes de Résolution Détaillées</h3>
                <div class="steps-summary">
                    <span class="badge">${solver.tableaux.length} itérations</span>
                    <span class="badge ${statusBadge}">${statusText}</span>
                    <span class="badge info">${solver.iterations || 0} pivots</span>
                </div>
            </div>

            <div class="steps-navigation">
                <button class="btn btn-outline" id="prev-step" disabled>
                    <i class="fas fa-chevron-left"></i> Précédent
                </button>
                
                <div class="steps-info">
                    <span id="current-step">1</span> / <span id="total-steps">${solver.tableaux.length}</span>
                    <span class="step-type" id="step-type">Initialisation</span>
                </div>
                
                <button class="btn btn-primary" id="next-step">
                    Suivant <i class="fas fa-chevron-right"></i>
                </button>

                <div class="navigation-buttons">
                    <button class="btn btn-sm" id="first-step" title="Première étape">
                        <i class="fas fa-fast-backward"></i>
                    </button>
                    <button class="btn btn-sm" id="last-step" title="Dernière étape">
                        <i class="fas fa-fast-forward"></i>
                    </button>
                </div>
            </div>

            <div class="steps-content">
                <div id="step-display-area">
                    ${this.createStepContent(solver, 0)}
                </div>
            </div>

            <div class="steps-progress">
                <div class="progress-bar">
                    <div class="progress-fill" id="progress-fill" style="width: ${(1 / solver.tableaux.length) * 100}%"></div>
                </div>
            </div>

            <div class="steps-actions">
                <button class="btn btn-secondary" onclick="stepsDisplay.exportSteps()">
                    <i class="fas fa-download"></i> Exporter les étapes
                </button>
                <button class="btn btn-secondary" onclick="stepsDisplay.showAllTableaux()">
                    <i class="fas fa-table"></i> Voir tous les tableaux
                </button>
                <button class="btn btn-secondary" onclick="stepsDisplay.printSteps()">
                    <i class="fas fa-print"></i> Imprimer
                </button>
            </div>
        `;
    }

    // Créer le contenu d'une étape
    createStepContent(solver, stepIndex) {
        const tableau = solver.tableaux[stepIndex];
        const isFirst = stepIndex === 0;
        const isLast = stepIndex === solver.tableaux.length - 1;
        const hasSolution = solver.solution && isLast;

        let html = `
            <div class="step-content" data-step="${stepIndex + 1}">
                <div class="step-header">
                    <h4>Itération ${stepIndex + 1}</h4>
                    <div class="step-badges">
                        ${isFirst ? '<span class="badge primary">Initial</span>' : ''}
                        ${isLast ? '<span class="badge success">Final</span>' : ''}
                        ${!isFirst && !isLast ? '<span class="badge warning">Intermédiaire</span>' : ''}
                        ${hasSolution ? '<span class="badge success">Optimal</span>' : ''}
                    </div>
                </div>

                <div class="step-description">
                    ${this.getStepDescription(stepIndex, solver.tableaux.length, solver)}
                </div>
        `;

        // Afficher le tableau
        if (tableau) {
            html += `
                <div class="step-tableau">
                    <h5>📋 Tableau Simplexe</h5>
                    ${this.renderTableau(tableau, stepIndex, solver)}
                    <div class="tableau-legend">
                        <div class="legend-item">
                            <span class="legend-color objective"></span>
                            Ligne objectif
                        </div>
                        <div class="legend-item">
                            <span class="legend-color basic"></span>
                            Variables de base
                        </div>
                    </div>
                </div>
            `;
        }

        // Informations de pivot pour les étapes intermédiaires
        if (!isFirst && !isLast) {
            html += this.getPivotInfo(stepIndex, solver);
        }

        // Solution pour la dernière étape
        if (isLast && solver.solution) {
            html += `
                <div class="step-solution">
                    <h5>✅ Solution Optimale</h5>
                    <div class="solution-values">
                        <div class="optimal-value">
                            <strong>Valeur optimale: Z = ${solver.solution.optimalValue?.toFixed(4) || 'N/A'}</strong>
                        </div>
                        ${this.formatVariableValues(solver.solution.variables)}
                    </div>
                </div>
            `;
        }

        // Statistiques de l'étape
        html += `
            <div class="step-stats">
                <div class="stat-item">
                    <span class="stat-label">Variables:</span>
                    <span class="stat-value">${solver.problem?.variables?.length || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Contraintes:</span>
                    <span class="stat-value">${solver.problem?.constraints?.length || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Status:</span>
                    <span class="stat-value ${solver.solution?.isOptimal ? 'success' : 'warning'}">
                        ${solver.solution?.status || 'En cours'}
                    </span>
                </div>
            </div>
        `;

        html += `</div>`;
        return html;
    }

    // Description de l'étape
    getStepDescription(stepIndex, totalSteps, solver) {
        if (stepIndex === 0) {
            return `
                <div class="description-content">
                    <p><strong>Étape initiale:</strong> Construction du tableau simplex initial</p>
                    <ul>
                        <li>Variables de décision: ${solver.problem?.variables?.join(', ') || 'N/A'}</li>
                        <li>Variables d'écart ajoutées</li>
                        <li>Forme standard établie</li>
                        <li>Solution de base initiale déterminée</li>
                    </ul>
                </div>
            `;
        } else if (stepIndex === totalSteps - 1) {
            const optimalValue = solver.solution?.optimalValue?.toFixed(4) || 'N/A';
            return `
                <div class="description-content">
                    <p><strong>Étape finale:</strong> Solution optimale atteinte</p>
                    <ul>
                        <li>Optimalité vérifiée (tous les coefficients ≥ 0)</li>
                        <li>Valeur optimale: Z = ${optimalValue}</li>
                        <li>Solution de base réalisable trouvée</li>
                        <li>Itérations totales: ${solver.iterations || totalSteps - 1}</li>
                    </ul>
                </div>
            `;
        } else {
            return `
                <div class="description-content">
                    <p><strong>Itération ${stepIndex + 1}:</strong> Opération de pivot</p>
                    <ul>
                        <li>Variable entrante sélectionnée (colonne pivot)</li>
                        <li>Variable sortante déterminée (ligne pivot)</li>
                        <li>Opération de pivot effectuée</li>
                        <li>Nouvelle solution de base calculée</li>
                    </ul>
                </div>
            `;
        }
    }

    // Informations sur le pivot
    getPivotInfo(stepIndex, solver) {
        // Cette méthode pourrait être enrichie avec les vraies informations de pivot
        return `
            <div class="pivot-info">
                <h6>🔍 Opération de Pivot</h6>
                <div class="pivot-details">
                    <div class="pivot-item">
                        <span class="pivot-label">Variable entrante:</span>
                        <span class="pivot-value">Colonne ${this.getEnteringVariable(stepIndex)}</span>
                    </div>
                    <div class="pivot-item">
                        <span class="pivot-label">Variable sortante:</span>
                        <span class="pivot-value">Ligne ${this.getLeavingVariable(stepIndex)}</span>
                    </div>
                    <div class="pivot-item">
                        <span class="pivot-label">Élément pivot:</span>
                        <span class="pivot-value">${this.getPivotElement(stepIndex, solver)}</span>
                    </div>
                </div>
            </div>
        `;
    }

    // Méthodes helpers pour les informations de pivot
    getEnteringVariable(stepIndex) {
        // Implémentation simplifiée - à adapter selon la structure des données
        return stepIndex + 1;
    }

    getLeavingVariable(stepIndex) {
        // Implémentation simplifiée
        return stepIndex + 1;
    }

    getPivotElement(stepIndex, solver) {
        const tableau = solver.tableaux[stepIndex];
        if (!tableau || tableau.length < 2) return 'N/A';
        
        // Trouver l'élément pivot (simplifié)
        for (let i = 1; i < tableau.length; i++) {
            for (let j = 0; j < tableau[i].length - 1; j++) {
                if (Math.abs(tableau[i][j] - 1.0) < 0.01) {
                    return tableau[i][j].toFixed(3);
                }
            }
        }
        return '1.000';
    }

    // Rendu du tableau
    renderTableau(tableau, stepIndex, solver) {
        if (!tableau || tableau.length === 0) {
            return '<div class="no-tableau">Tableau non disponible</div>';
        }

        const numVars = tableau[0].length - 1;
        const numConstraints = tableau.length - 1;

        let html = '<div class="tableau-container">';
        
        // En-tête
        html += '<div class="tableau-row header">';
        html += '<div class="cell corner">Base/Var</div>';
        
        // Variables de décision
        for (let j = 0; j < numVars; j++) {
            const varName = solver.problem?.variables?.[j] || `x${j + 1}`;
            html += `<div class="cell variable">${varName}</div>`;
        }
        
        html += '<div class="cell rhs">Solution</div>';
        html += '</div>';

        // Lignes du tableau
        for (let i = 0; i < tableau.length; i++) {
            const isObjective = i === 0;
            const isBasic = this.isBasicVariable(i, tableau);
            
            html += `<div class="tableau-row ${isObjective ? 'objective' : ''} ${isBasic ? 'basic' : ''}">`;
            
            // Label de ligne
            const rowLabel = isObjective ? 'Z' : `s${i}`;
            html += `<div class="cell row-label ${isObjective ? 'objective-label' : ''}">${rowLabel}</div>`;
            
            // Valeurs
            for (let j = 0; j < tableau[i].length; j++) {
                const value = tableau[i][j];
                const isRHS = j === tableau[i].length - 1;
                const isPivot = this.isPivotElement(i, j, stepIndex, solver);
                
                let cellClass = 'cell';
                if (isRHS) cellClass += ' rhs';
                if (isPivot) cellClass += ' pivot';
                if (isObjective && value < 0 && !isRHS) cellClass += ' negative';
                
                html += `<div class="${cellClass}" title="Valeur: ${value}">${value.toFixed(3)}</div>`;
            }
            
            html += '</div>';
        }

        html += '</div>';
        return html;
    }

    // Vérifier si c'est une variable de base
    isBasicVariable(rowIndex, tableau) {
        if (rowIndex === 0) return false; // Ligne objectif
        
        const row = tableau[rowIndex];
        let ones = 0;
        
        for (let j = 0; j < row.length - 1; j++) {
            if (Math.abs(row[j] - 1.0) < 0.001) ones++;
            else if (Math.abs(row[j]) > 0.001) return false;
        }
        
        return ones === 1;
    }

    // Vérifier si c'est un élément pivot
    isPivotElement(row, col, stepIndex, solver) {
        // Logique simplifiée pour identifier les éléments pivot
        return stepIndex > 0 && row === stepIndex && col === stepIndex;
    }

    // Formater les valeurs des variables
    formatVariableValues(variables) {
        if (!variables || Object.keys(variables).length === 0) {
            return '<div class="no-variables">Aucune variable à afficher</div>';
        }
        
        let html = '<div class="variable-values">';
        let hasOriginalVars = false;
        
        Object.entries(variables).forEach(([varName, varData]) => {
            // Afficher seulement les variables originales (pas les variables d'écart)
            if (!varName.startsWith('s') && !varName.startsWith('a')) {
                const value = typeof varData === 'object' ? varData.value : varData;
                const isBasic = typeof varData === 'object' ? varData.isBasic : false;
                
                html += `<div class="variable-item ${isBasic ? 'basic' : ''}">
                    <span class="var-name">${varName}</span>
                    <span class="var-equals">=</span>
                    <span class="var-value">${value?.toFixed(4) || '0.0000'}</span>
                    ${isBasic ? '<span class="var-badge">base</span>' : ''}
                </div>`;
                hasOriginalVars = true;
            }
        });
        
        if (!hasOriginalVars) {
            html += '<div class="no-original-vars">Variables originales non trouvées</div>';
        }
        
        html += '</div>';
        return html;
    }

    // Configuration de la navigation
    setupStepNavigation(totalSteps) {
        this.currentStep = 0;
        this.totalSteps = totalSteps;

        this.updateNavigation();

        // Gestionnaires d'événements
        this.attachEventListeners();
    }

    // Attacher les écouteurs d'événements
    attachEventListeners() {
        const prevBtn = document.getElementById('prev-step');
        const nextBtn = document.getElementById('next-step');
        const firstBtn = document.getElementById('first-step');
        const lastBtn = document.getElementById('last-step');

        if (prevBtn) {
            prevBtn.onclick = () => this.previousStep();
        }

        if (nextBtn) {
            nextBtn.onclick = () => this.nextStep();
        }

        if (firstBtn) {
            firstBtn.onclick = () => this.goToStep(0);
        }

        if (lastBtn) {
            lastBtn.onclick = () => this.goToStep(this.totalSteps - 1);
        }

        // Navigation au clavier
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.previousStep();
            if (e.key === 'ArrowRight') this.nextStep();
            if (e.key === 'Home') this.goToStep(0);
            if (e.key === 'End') this.goToStep(this.totalSteps - 1);
        });
    }

    // Méthodes de navigation
    previousStep() {
        if (this.currentStep > 0) {
            this.currentStep--;
            this.updateStepDisplay();
            this.updateNavigation();
        }
    }

    nextStep() {
        if (this.currentStep < this.totalSteps - 1) {
            this.currentStep++;
            this.updateStepDisplay();
            this.updateNavigation();
        }
    }

    goToStep(stepIndex) {
        if (stepIndex >= 0 && stepIndex < this.totalSteps) {
            this.currentStep = stepIndex;
            this.updateStepDisplay();
            this.updateNavigation();
        }
    }

    // Mettre à jour la navigation
    updateNavigation() {
        const prevBtn = document.getElementById('prev-step');
        const nextBtn = document.getElementById('next-step');
        const firstBtn = document.getElementById('first-step');
        const lastBtn = document.getElementById('last-step');
        const currentStepEl = document.getElementById('current-step');
        const totalStepsEl = document.getElementById('total-steps');
        const stepTypeEl = document.getElementById('step-type');
        const progressFill = document.getElementById('progress-fill');

        if (prevBtn) prevBtn.disabled = this.currentStep === 0;
        if (nextBtn) nextBtn.disabled = this.currentStep === this.totalSteps - 1;
        if (firstBtn) firstBtn.disabled = this.currentStep === 0;
        if (lastBtn) lastBtn.disabled = this.currentStep === this.totalSteps - 1;
        
        if (currentStepEl) currentStepEl.textContent = this.currentStep + 1;
        if (totalStepsEl) totalStepsEl.textContent = this.totalSteps;
        
        if (stepTypeEl) {
            stepTypeEl.textContent = this.getStepTypeText(this.currentStep);
        }
        
        if (progressFill) {
            const progress = ((this.currentStep + 1) / this.totalSteps) * 100;
            progressFill.style.width = `${progress}%`;
        }
    }

    // Texte du type d'étape
    getStepTypeText(stepIndex) {
        if (stepIndex === 0) return 'Initialisation';
        if (stepIndex === this.totalSteps - 1) return 'Solution finale';
        return `Itération ${stepIndex + 1}`;
    }

    // Mettre à jour l'affichage de l'étape
    updateStepDisplay() {
        const displayArea = document.getElementById('step-display-area');
        if (displayArea && this.solver) {
            displayArea.innerHTML = this.createStepContent(this.solver, this.currentStep);
        }
    }

    // Message quand pas d'étapes
    createNoStepsMessage() {
        return `
            <div class="no-steps-message">
                <div class="no-steps-icon">
                    <i class="fas fa-info-circle"></i>
                </div>
                <h4>Aucune étape de résolution disponible</h4>
                <p>Les étapes détaillées de l'algorithme du simplexe s'afficheront ici après la résolution d'un problème.</p>
                <div class="no-steps-actions">
                    <button class="btn btn-primary" onclick="location.reload()">
                        <i class="fas fa-redo"></i> Réessayer
                    </button>
                </div>
            </div>
        `;
    }

    // Exporter les étapes
    exportSteps() {
        if (!this.solver) {
            this.showMessage('Aucune solution à exporter', 'warning');
            return;
        }

        try {
            const data = {
                problem: this.solver.problem,
                solution: this.solver.solution,
                tableaux: this.solver.tableaux,
                iterations: this.solver.iterations,
                metadata: {
                    exportedAt: new Date().toISOString(),
                    totalSteps: this.solver.tableaux.length,
                    solver: 'SimplexSolver'
                }
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { 
                type: 'application/json' 
            });
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `simplex-steps-${new Date().getTime()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showMessage('Étapes exportées avec succès', 'success');
            
        } catch (error) {
            console.error('Erreur lors de l\'export:', error);
            this.showMessage('Erreur lors de l\'export', 'error');
        }
    }

    // Afficher tous les tableaux
    showAllTableaux() {
        if (!this.solver || !this.solver.tableaux) {
            this.showMessage('Aucun tableau disponible', 'warning');
            return;
        }

        const tableaux = this.solver.tableaux;
        let html = '<div class="all-tableaux-view">';
        
        tableaux.forEach((tableau, index) => {
            html += `
                <div class="tableau-section">
                    <h3>Tableau ${index + 1} - Itération ${index + 1}</h3>
                    ${this.renderTableau(tableau, index, this.solver)}
                </div>
                ${index < tableaux.length - 1 ? '<hr class="tableau-divider">' : ''}
            `;
        });
        
        html += '</div>';

        // Ouvrir dans une nouvelle fenêtre
        const printWindow = window.open('', '_blank', 'width=1200,height=800');
        if (!printWindow) {
            this.showMessage('Veuillez autoriser les fenêtres popup', 'error');
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Tableaux Simplexe Complets</title>
                    <meta charset="UTF-8">
                    <style>
                        body { 
                            font-family: 'Segoe UI', Arial, sans-serif; 
                            padding: 20px; 
                            background: #f5f5f5;
                        }
                        .all-tableaux-view { 
                            max-width: 100%; 
                            margin: 0 auto;
                        }
                        .tableau-section { 
                            background: white; 
                            padding: 20px; 
                            margin: 20px 0; 
                            border-radius: 8px;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                            page-break-inside: avoid;
                        }
                        .tableau-section h3 {
                            color: #2c3e50;
                            border-bottom: 2px solid #3498db;
                            padding-bottom: 10px;
                            margin-top: 0;
                        }
                        .tableau-container {
                            overflow-x: auto;
                            margin: 15px 0;
                        }
                        .tableau-row { 
                            display: flex; 
                            border-bottom: 1px solid #ddd;
                        }
                        .tableau-row.header { 
                            background: #34495e; 
                            color: white;
                            font-weight: bold;
                        }
                        .tableau-row.objective { 
                            background: #e3f2fd; 
                        }
                        .tableau-row.basic {
                            background: #f1f8e9;
                        }
                        .cell { 
                            padding: 10px 12px; 
                            border-right: 1px solid #ddd; 
                            min-width: 70px; 
                            text-align: center;
                            flex: 1;
                        }
                        .cell.corner, .cell.row-label { 
                            background: #ecf0f1; 
                            font-weight: bold;
                            min-width: 80px;
                            flex: 0 0 auto;
                        }
                        .cell.rhs { 
                            background: #f8f9fa; 
                            font-weight: bold;
                            color: #e74c3c;
                        }
                        .cell.pivot {
                            background: #ffeb3b;
                            font-weight: bold;
                        }
                        .cell.negative {
                            color: #e74c3c;
                        }
                        .cell.objective-label {
                            background: #bbdefb;
                        }
                        .tableau-divider {
                            border: 1px dashed #bdc3c7;
                            margin: 30px 0;
                        }
                        @media print {
                            body { background: white; padding: 10px; }
                            .tableau-section { box-shadow: none; border: 1px solid #ddd; }
                        }
                    </style>
                </head>
                <body>
                    <h1>Tableaux Simplexe - ${tableaux.length} itérations</h1>
                    <div class="summary">
                        <p><strong>Problème:</strong> ${this.solver.problem?.objective?.expression || 'N/A'}</p>
                        <p><strong>Variables:</strong> ${this.solver.problem?.variables?.join(', ') || 'N/A'}</p>
                        <p><strong>Contraintes:</strong> ${this.solver.problem?.constraints?.length || 0}</p>
                        <p><strong>Solution optimale:</strong> Z = ${this.solver.solution?.optimalValue?.toFixed(4) || 'N/A'}</p>
                    </div>
                    ${html}
                    <script>
                        window.onload = function() {
                            window.print();
                        };
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    }

    // Imprimer les étapes
    printSteps() {
        window.print();
    }

    // Afficher un message
    showMessage(message, type = 'info') {
        // Implémentation simple - pourrait être améliorée avec un système de notifications
        alert(`${type.toUpperCase()}: ${message}`);
    }

    // Réinitialiser l'affichage
    clear() {
        if (this.container) {
            this.container.innerHTML = '';
        }
        this.currentStep = 0;
        this.totalSteps = 0;
        this.solver = null;
    }
}

// Initialisation globale
if (typeof window !== 'undefined') {
    window.stepsDisplay = new StepsDisplay();
    console.log('✅ StepsDisplay loaded and ready');
}

// Export pour les modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { StepsDisplay };
}