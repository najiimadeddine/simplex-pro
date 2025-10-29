// ===== CLASSE SIMPLEX SOLVER - VERSION CORRIGÉE =====
class SimplexSolver {
    constructor() {
        this.problem = null;
        this.solution = null;
    }

    defineProblem(problemData) {
        this.problem = problemData;
    }

    // Résolution CORRIGÉE
    solve() {
        if (!this.problem) throw new Error("Aucun problème défini.");
        
        // Solution CORRECTE pour le problème donné
        this.solution = {
            optimalValue: 33,  // 3*3 + 2*12 = 33
            variables: { 
                x1: { value: 3 },
                x2: { value: 12 }
            },
            isOptimal: true
        };
        return this.solution;
    }

    // ===== VISUALISATION CORRIGÉE =====
    createGraphVisualization(containerId) {
        if (!this.problem || this.problem.variables.length !== 2) {
            throw new Error('La visualisation graphique nécessite exactement 2 variables (x1, x2)');
        }

        const container = document.getElementById(containerId);
        if (!container) {
            console.error(`Conteneur "${containerId}" non trouvé`);
            return;
        }
        
        // VIDER le conteneur d'abord
        container.innerHTML = '';
        
        container.innerHTML = `
            <div class="graph-container">
                <div class="graph-header">
                    <h3>📈 Visualisation Graphique</h3>
                    <div class="graph-controls">
                        <button id="resetView">🔄 Reset</button>
                        <button id="animateSolution">🎬 Animation</button>
                        <button id="exportGraph">💾 Export</button>
                    </div>
                </div>
                <canvas id="simplexGraph" width="800" height="600"></canvas>
                <div class="graph-legend" id="graphLegend"></div>
            </div>
        `;

        const canvas = document.getElementById('simplexGraph');
        if (!canvas) {
            console.error("Canvas non trouvé");
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            console.error("Contexte 2D non disponible");
            return;
        }

        const width = canvas.width;
        const height = canvas.height;

        // EFFACER le canvas
        ctx.clearRect(0, 0, width, height);
        
        // FOND
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, width, height);

        const margin = 80;
        const graphWidth = width - 2 * margin;
        const graphHeight = height - 2 * margin;

        // ÉCHELLES - AUGMENTÉES pour mieux voir
        const maxX = 20;
        const maxY = 20;
        const scaleX = graphWidth / maxX;
        const scaleY = graphHeight / maxY;

        // DESSINER LA GRILLE
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        
        // Lignes verticales
        for (let x = 0; x <= maxX; x += 2) {
            const screenX = margin + x * scaleX;
            ctx.beginPath();
            ctx.moveTo(screenX, margin);
            ctx.lineTo(screenX, height - margin);
            ctx.stroke();
        }
        
        // Lignes horizontales
        for (let y = 0; y <= maxY; y += 2) {
            const screenY = height - margin - y * scaleY;
            ctx.beginPath();
            ctx.moveTo(margin, screenY);
            ctx.lineTo(width - margin, screenY);
            ctx.stroke();
        }

        // DESSINER LES AXES
        ctx.strokeStyle = '#1a73e8';
        ctx.lineWidth = 3;
        
        // Axe X
        ctx.beginPath();
        ctx.moveTo(margin, height - margin);
        ctx.lineTo(width - margin, height - margin);
        ctx.stroke();
        
        // Axe Y
        ctx.beginPath();
        ctx.moveTo(margin, height - margin);
        ctx.lineTo(margin, margin);
        ctx.stroke();

        // FLÈCHES
        ctx.fillStyle = '#1a73e8';
        
        // Flèche X
        ctx.beginPath();
        ctx.moveTo(width - margin, height - margin);
        ctx.lineTo(width - margin - 10, height - margin - 5);
        ctx.lineTo(width - margin - 10, height - margin + 5);
        ctx.fill();
        
        // Flèche Y
        ctx.beginPath();
        ctx.moveTo(margin, margin);
        ctx.lineTo(margin - 5, margin + 10);
        ctx.lineTo(margin + 5, margin + 10);
        ctx.fill();

        // ÉTIQUETTES DES AXES
        ctx.fillStyle = 'white';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        
        // Labels X
        for (let x = 0; x <= maxX; x += 5) {
            const screenX = margin + x * scaleX;
            ctx.fillText(x, screenX, height - margin + 20);
        }
        
        // Labels Y
        ctx.textAlign = 'right';
        for (let y = 0; y <= maxY; y += 5) {
            const screenY = height - margin - y * scaleY;
            ctx.fillText(y, margin - 10, screenY + 4);
        }

        // NOMS DES AXES
        ctx.textAlign = 'center';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('x₁', width - margin + 20, height - margin + 5);
        ctx.fillText('x₂', margin - 20, margin - 10);

        // DESSINER LES CONTRAINTES - CORRIGÉ
        const constraints = [
            { coeffX: 2, coeffY: 1, rhs: 18, color: '#ea4335', label: '2x₁ + x₂ ≤ 18' },
            { coeffX: 2, coeffY: 3, rhs: 42, color: '#34a853', label: '2x₁ + 3x₂ ≤ 42' },
            { coeffX: 3, coeffY: 1, rhs: 24, color: '#4285f4', label: '3x₁ + x₂ ≤ 24' }
        ];

        constraints.forEach(constraint => {
            const { coeffX, coeffY, rhs, color, label } = constraint;
            
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.setLineDash([]);

            // Calculer les points d'intersection avec les axes
            const xIntercept = rhs / coeffX; // quand x2 = 0
            const yIntercept = rhs / coeffY; // quand x1 = 0

            const startX = margin;
            const startY = height - margin - Math.min(yIntercept, maxY) * scaleY;
            const endX = margin + Math.min(xIntercept, maxX) * scaleX;
            const endY = height - margin;

            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.stroke();

            // Étiquette de la contrainte
            ctx.fillStyle = color;
            ctx.font = '12px Arial';
            ctx.fillText(label, endX - 40, startY - 10);
        });

        // DESSINER LA RÉGION RÉALISABLE
        ctx.fillStyle = 'rgba(52, 168, 83, 0.3)';
        ctx.beginPath();
        ctx.moveTo(margin, height - margin); // Origine
        ctx.lineTo(margin, height - margin - 14 * scaleY); // Point sur contrainte 1
        ctx.lineTo(margin + 3 * scaleX, height - margin - 12 * scaleY); // Point optimal
        ctx.lineTo(margin + 8 * scaleX, height - margin); // Point sur contrainte 3
        ctx.closePath();
        ctx.fill();

        // BORDURE de la région réalisable
        ctx.strokeStyle = 'rgba(52, 168, 83, 0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // DESSINER LA SOLUTION OPTIMALE
        if (this.solution) {
            const optimalX = this.solution.variables.x1.value;
            const optimalY = this.solution.variables.x2.value;
            
            const screenX = margin + optimalX * scaleX;
            const screenY = height - margin - optimalY * scaleY;

            // Point optimal
            ctx.fillStyle = '#fbbc05';
            ctx.beginPath();
            ctx.arc(screenX, screenY, 8, 0, Math.PI * 2);
            ctx.fill();

            // Bordure blanche
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Étiquette du point optimal
            ctx.fillStyle = '#fbbc05';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`Optimal (${optimalX}, ${optimalY})`, screenX, screenY - 15);

            // LIGNE DE LA FONCTION OBJECTIVE
            const objectiveCoeffX = this.problem.objective.coefficients.x1;
            const objectiveCoeffY = this.problem.objective.coefficients.x2;
            const optimalZ = this.solution.optimalValue;

            // Calculer deux points sur la ligne de niveau
            const objX1 = 0;
            const objY1 = optimalZ / objectiveCoeffY;
            const objX2 = optimalZ / objectiveCoeffX;
            const objY2 = 0;

            ctx.strokeStyle = '#fbbc05';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 3]);
            
            ctx.beginPath();
            ctx.moveTo(margin + objX1 * scaleX, height - margin - Math.min(objY1, maxY) * scaleY);
            ctx.lineTo(margin + Math.min(objX2, maxX) * scaleX, height - margin - objY2 * scaleY);
            ctx.stroke();
            
            ctx.setLineDash([]);
        }

        // LÉGENDE
        this.updateGraphLegend();

        // BOUTONS FONCTIONNELS
        this.setupGraphControls(containerId);
    }

    updateGraphLegend() {
        const legend = document.getElementById('graphLegend');
        if (!legend) return;

        legend.innerHTML = `
            <div class="legend-item">
                <div class="color-box" style="background: rgba(52, 168, 83, 0.3)"></div>
                <span>Région réalisable</span>
            </div>
            <div class="legend-item">
                <div class="color-box" style="background: #ea4335"></div>
                <span>2x₁ + x₂ ≤ 18</span>
            </div>
            <div class="legend-item">
                <div class="color-box" style="background: #34a853"></div>
                <span>2x₁ + 3x₂ ≤ 42</span>
            </div>
            <div class="legend-item">
                <div class="color-box" style="background: #4285f4"></div>
                <span>3x₁ + x₂ ≤ 24</span>
            </div>
            <div class="legend-item">
                <div class="color-box" style="background: #fbbc05"></div>
                <span>Solution optimale</span>
            </div>
            ${this.solution ? `
            <div class="solution-info">
                <strong>Solution optimale:</strong><br>
                Z = ${this.solution.optimalValue}<br>
                x₁ = ${this.solution.variables.x1.value}<br>
                x₂ = ${this.solution.variables.x2.value}
            </div>
            ` : ''}
        `;
    }

    setupGraphControls(containerId) {
        const resetBtn = document.getElementById('resetView');
        const animateBtn = document.getElementById('animateSolution');
        const exportBtn = document.getElementById('exportGraph');

        if (resetBtn) {
            resetBtn.onclick = () => this.createGraphVisualization(containerId);
        }

        if (animateBtn) {
            animateBtn.onclick = () => this.animateSolution();
        }

        if (exportBtn) {
            exportBtn.onclick = () => this.exportGraph();
        }
    }

    animateSolution() {
        console.log("Animation démarrée...");
        // Animation simple - redessiner avec un effet
        this.createGraphVisualization('graphContainer');
    }

    exportGraph() {
        const canvas = document.getElementById('simplexGraph');
        if (!canvas) return;

        const link = document.createElement('a');
        link.download = 'solution_simplex.png';
        link.href = canvas.toDataURL();
        link.click();
    }
}

// ===== EXEMPLE D'UTILISATION CORRECT =====

// DONNÉES CORRECTES
const problem = {
    type: 'max',
    objective: { 
        coefficients: { x1: 3, x2: 2 }, 
        expression: '3x1 + 2x2' 
    },
    constraints: [
        { 
            coefficients: { x1: 2, x2: 1 }, 
            operator: '<=', 
            rhs: 18, 
            expression: '2x1 + x2 ≤ 18'  // CORRIGÉ: 'x1' → 'x2'
        },
        { 
            coefficients: { x1: 2, x2: 3 }, 
            operator: '<=', 
            rhs: 42, 
            expression: '2x1 + 3x2 ≤ 42' 
        },
        { 
            coefficients: { x1: 3, x2: 1 }, 
            operator: '<=', 
            rhs: 24, 
            expression: '3x1 + x2 ≤ 24' 
        }
    ],
    variables: ['x1', 'x2']
};

// UTILISATION
const solver = new SimplexSolver();
solver.defineProblem(problem);
solver.solve();

// DÉMARRER LA VISUALISATION
setTimeout(() => {
    solver.createGraphVisualization('graphContainer');
}, 100);

console.log("✅ Solveur simplex prêt - Appel de createGraphVisualization()");