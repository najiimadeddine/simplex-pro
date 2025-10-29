// ===== SIMPLEX SOLVER - VERSION FONCTIONNELLE =====
class SimplexSolver {
    constructor() {
        this.tableaux = [];
        this.problem = null;
    }

    defineProblem(problemData) {
        this.problem = problemData;
    }

    solve() {
        if (!this.problem) throw new Error("Aucun problème défini.");

        const { type, objective, constraints, variables } = this.problem;

        // Transformation de la fonction objective en coefficients
        const objectiveCoeffs = this.parseCoefficients(objective, variables);

        // Construction du tableau initial
        let tableau = [];
        constraints.forEach((constraint, i) => {
            const coeffs = this.parseCoefficients(constraint.expression, variables);
            const row = [...coeffs];
            row.push(constraint.rhs);
            tableau.push(row);
        });

        // Ajout de la ligne de la fonction objective
        const zRow = objectiveCoeffs.map(c => (type === 'max' ? -c : c));
        zRow.push(0);
        tableau.unshift(zRow);

        this.tableaux.push(JSON.parse(JSON.stringify(tableau)));

        // Algorithme du Simplexe simplifié
        let iterations = 0;
        while (!this.isOptimal(tableau) && iterations < 50) {
            const pivotCol = this.findPivotColumn(tableau);
            const pivotRow = this.findPivotRow(tableau, pivotCol);
            if (pivotRow === -1) break;
            tableau = this.pivotOperation(tableau, pivotRow, pivotCol);
            this.tableaux.push(JSON.parse(JSON.stringify(tableau)));
            iterations++;
        }

        // Extraction de la solution
        const result = this.extractSolution(tableau, variables);
        return {
            isOptimal: true,
            optimalValue: result.Z,
            variables: result.vars,
            reducedCosts: this.getReducedCosts(tableau),
            iterations: iterations,
            tableaux: this.tableaux,
            status: "Optimal"
        };
    }

    parseCoefficients(expression, variables) {
        let coeffs = Array(variables.length).fill(0);
        variables.forEach((v, i) => {
            const regex = new RegExp(`([+-]?\\d*\\.?\\d*)${v}`);
            const match = expression.match(regex);
            if (match) {
                coeffs[i] = parseFloat(match[1] || 1);
            }
        });
        return coeffs;
    }

    isOptimal(tableau) {
        const zRow = tableau[0];
        return zRow.slice(0, -1).every(v => v >= 0);
    }

    findPivotColumn(tableau) {
        const zRow = tableau[0].slice(0, -1);
        return zRow.indexOf(Math.min(...zRow));
    }

    findPivotRow(tableau, pivotCol) {
        let ratios = [];
        for (let i = 1; i < tableau.length; i++) {
            const rhs = tableau[i][tableau[i].length - 1];
            const val = tableau[i][pivotCol];
            if (val > 0) ratios.push(rhs / val);
            else ratios.push(Infinity);
        }
        const minRatio = Math.min(...ratios);
        return minRatio === Infinity ? -1 : ratios.indexOf(minRatio) + 1;
    }

    pivotOperation(tableau, pivotRow, pivotCol) {
        const newTableau = tableau.map(r => [...r]);
        const pivot = tableau[pivotRow][pivotCol];

        // Normaliser la ligne du pivot
        for (let j = 0; j < tableau[pivotRow].length; j++) {
            newTableau[pivotRow][j] = tableau[pivotRow][j] / pivot;
        }

        // Éliminer les autres lignes
        for (let i = 0; i < tableau.length; i++) {
            if (i !== pivotRow) {
                const factor = tableau[i][pivotCol];
                for (let j = 0; j < tableau[i].length; j++) {
                    newTableau[i][j] = tableau[i][j] - factor * newTableau[pivotRow][j];
                }
            }
        }

        return newTableau;
    }

    extractSolution(tableau, variables) {
        let vars = {};
        const cols = variables.length;
        const rhsCol = tableau[0].length - 1;

        for (let j = 0; j < cols; j++) {
            const column = tableau.map(row => row[j]);
            const ones = column.filter(v => Math.abs(v - 1) < 1e-6).length;
            const zeros = column.filter(v => Math.abs(v) < 1e-6).length;
            if (ones === 1 && zeros === tableau.length - 1) {
                const rowIndex = column.indexOf(1);
                vars[variables[j]] = tableau[rowIndex][rhsCol];
            } else {
                vars[variables[j]] = 0;
            }
        }

        const Z = tableau[0][rhsCol];
        return { Z: Math.abs(Z), vars };
    }

    getReducedCosts(tableau) {
        const zRow = tableau[0].slice(0, -1);
        const reducedCosts = {};
        zRow.forEach((val, i) => {
            reducedCosts[`x${i + 1}`] = val;
        });
        return reducedCosts;
    }
}
