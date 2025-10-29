// ===== TABLEAU RENDERER FOR SIMPLEX TABLEAUS =====
class TableauRenderer {
    constructor(options = {}) {
        this.options = {
            precision: 4,
            showPivots: true,
            showBasicVars: true,
            highlightOptimal: true,
            ...options
        };
    }

    renderTableau(tableau, stepInfo = {}) {
        if (!tableau || !Array.isArray(tableau) || tableau.length === 0) {
            return '<div class="error">Tableau invalide</div>';
        }

        const numRows = tableau.length;
        const numCols = tableau[0].length;
        
        let html = '<div class="simplex-tableau">';
        
        // Table header with variables
        html += this.renderTableHeader(numCols, stepInfo.variables);
        
        // Table body
        html += '<div class="tableau-body">';
        for (let i = 0; i < numRows; i++) {
            const isObjectiveRow = i === 0;
            const rowClass = isObjectiveRow ? 'objective-row' : 'constraint-row';
            const rowLabel = this.getRowLabel(i, isObjectiveRow, stepInfo.basicVars);
            
            html += `<div class="tableau-row ${rowClass}">`;
            html += `<div class="row-label">${rowLabel}</div>`;
            
            for (let j = 0; j < numCols; j++) {
                const cellClass = this.getCellClass(i, j, tableau, stepInfo);
                const value = this.formatValue(tableau[i][j]);
                
                html += `<div class="tableau-cell ${cellClass}">${value}</div>`;
            }
            
            html += '</div>';
        }
        html += '</div>';
        
        html += '</div>';
        
        return html;
    }

    renderTableHeader(numCols, variables = []) {
        let html = '<div class="tableau-header">';
        html += '<div class="header-cell row-label-header">Base</div>';
        
        // Variable columns
        for (let j = 0; j < numCols - 1; j++) {
            const varName = variables[j] || `x${j + 1}`;
            html += `<div class="header-cell variable-header">${varName}</div>`;
        }
        
        // RHS column
        html += '<div class="header-cell rhs-header">RHS</div>';
        html += '</div>';
        
        return html;
    }

    getRowLabel(rowIndex, isObjectiveRow, basicVars = []) {
        if (isObjectiveRow) {
            return 'Z';
        }
        
        if (basicVars && basicVars[rowIndex - 1]) {
            return basicVars[rowIndex - 1];
        }
        
        return `s${rowIndex}`;
    }

    getCellClass(row, col, tableau, stepInfo) {
        const classes = [];
        const isObjectiveRow = row === 0;
        const isLastCol = col === tableau[0].length - 1;
        const isPivot = this.isPivotCell(row, col, stepInfo.pivot);
        
        if (isObjectiveRow) {
            classes.push('objective-cell');
        }
        
        if (isLastCol) {
            classes.push('rhs-cell');
        }
        
        if (isPivot) {
            classes.push('pivot-cell');
        }
        
        if (this.isBasicVariable(col, row, stepInfo.basicVars)) {
            classes.push('basic-variable');
        }
        
        // Highlight negative values in objective row for max problems
        if (isObjectiveRow && !isLastCol && tableau[row][col] < -this.options.precision / 100) {
            classes.push('negative-coeff');
        }
        
        // Highlight positive values in objective row for min problems
        if (isObjectiveRow && !isLastCol && tableau[row][col] > this.options.precision / 100) {
            classes.push('positive-coeff');
        }
        
        return classes.join(' ');
    }

    isPivotCell(row, col, pivot) {
        if (!pivot || !this.options.showPivots) return false;
        return pivot.row === row && pivot.col === col;
    }

    isBasicVariable(col, row, basicVars) {
        if (!basicVars || !this.options.showBasicVars) return false;
        // This is a simplified check - in practice, we'd need more context
        return basicVars.includes(col);
    }

    formatValue(value) {
        if (Math.abs(value) < Math.pow(10, -this.options.precision)) {
            return '0';
        }
        
        return value.toFixed(this.options.precision);
    }

    renderTableauStepByStep(tableaux, stepInfoArray = []) {
        if (!tableaux || tableaux.length === 0) {
            return '<div class="error">Aucun tableau disponible</div>';
        }

        let html = '<div class="tableaux-steps">';
        
        tableaux.forEach((tableau, index) => {
            const stepInfo = stepInfoArray[index] || {};
            const isLast = index === tableaux.length - 1;
            
            html += `<div class="tableau-step ${isLast ? 'final-step' : ''}">`;
            html += `<div class="step-header">`;
            html += `<h4>Itération ${index + 1}</h4>`;
            
            if (stepInfo.pivot) {
                html += `<div class="step-info">`;
                html += `Variable entrante: ${stepInfo.enteringVar || `col ${stepInfo.pivot.col}`}`;
                html += ` | Variable sortante: ${stepInfo.leavingVar || `row ${stepInfo.pivot.row}`}`;
                html += `</div>`;
            }
            
            if (isLast && this.isOptimal(tableau)) {
                html += `<div class="optimal-badge">Solution Optimale</div>`;
            }
            
            html += `</div>`;
            html += this.renderTableau(tableau, stepInfo);
            html += `</div>`;
        });
        
        html += '</div>';
        return html;
    }

    isOptimal(tableau) {
        if (!tableau || tableau.length === 0) return false;
        
        const objectiveRow = tableau[0];
        for (let j = 0; j < objectiveRow.length - 1; j++) {
            if (objectiveRow[j] < -this.options.precision / 100) {
                return false;
            }
        }
        return true;
    }

    renderCompactTableau(tableau, variables = []) {
        // Compact version for small screens
        if (!tableau || tableau.length === 0) return '';
        
        let html = '<div class="compact-tableau">';
        
        tableau.forEach((row, i) => {
            const isObjective = i === 0;
            html += `<div class="compact-row ${isObjective ? 'objective' : ''}">`;
            
            if (isObjective) {
                html += '<strong>Z =</strong> ';
            } else {
                html += `<strong>${variables[i-1] || `s${i}`}:</strong> `;
            }
            
            const terms = [];
            for (let j = 0; j < row.length - 1; j++) {
                const coeff = row[j];
                if (Math.abs(coeff) > this.options.precision / 100) {
                    const varName = variables[j] || `x${j+1}`;
                    const sign = coeff < 0 ? '-' : (terms.length > 0 ? '+' : '');
                    const absCoeff = Math.abs(coeff);
                    const coeffStr = absCoeff === 1 ? '' : `${absCoeff.toFixed(2)}`;
                    terms.push(`${sign} ${coeffStr}${varName}`);
                }
            }
            
            // RHS
            const rhs = row[row.length - 1];
            const rhsStr = `= ${rhs.toFixed(2)}`;
            
            html += terms.join(' ') + ' ' + rhsStr;
            html += '</div>';
        });
        
        html += '</div>';
        return html;
    }

    renderSensitivityAnalysis(sensitivity) {
        if (!sensitivity) return '';
        
        let html = '<div class="sensitivity-analysis">';
        html += '<h4>Analyse de Sensibilité</h4>';
        
        if (sensitivity.objectiveRanges) {
            html += '<div class="sensitivity-section">';
            html += '<h5>Intervalles des Coefficients de l\'Objectif</h5>';
            html += '<div class="ranges-grid">';
            
            Object.entries(sensitivity.objectiveRanges).forEach(([variable, range]) => {
                html += `
                    <div class="range-item">
                        <span class="variable">${variable}:</span>
                        <span class="range">[${range.lower.toFixed(2)}, ${range.upper.toFixed(2)}]</span>
                        <span class="current">(actuel: ${range.current.toFixed(2)})</span>
                    </div>
                `;
            });
            
            html += '</div></div>';
        }
        
        if (sensitivity.rhsRanges) {
            html += '<div class="sensitivity-section">';
            html += '<h5>Intervalles des Seconds Membres</h5>';
            html += '<div class="ranges-grid">';
            
            Object.entries(sensitivity.rhsRanges).forEach(([constraint, range]) => {
                html += `
                    <div class="range-item">
                        <span class="constraint">${constraint}:</span>
                        <span class="range">[${range.lower.toFixed(2)}, ${range.upper.toFixed(2)}]</span>
                        <span class="current">(actuel: ${range.current.toFixed(2)})</span>
                    </div>
                `;
            });
            
            html += '</div></div>';
        }
        
        html += '</div>';
        return html;
    }

    exportTableaux(tableaux, format = 'html') {
        switch (format) {
            case 'html':
                return this.exportAsHTML(tableaux);
            case 'text':
                return this.exportAsText(tableaux);
            case 'latex':
                return this.exportAsLaTeX(tableaux);
            default:
                return this.exportAsHTML(tableaux);
        }
    }

    exportAsHTML(tableaux) {
        let html = '<!DOCTYPE html><html><head><title>Tableaux Simplexe</title>';
        html += '<style>'
        html += `
            .simplex-tableau { border-collapse: collapse; margin: 1rem 0; }
            .simplex-tableau td, .simplex-tableau th { border: 1px solid #ddd; padding: 0.5rem; text-align: center; }
            .objective-row { background: #f0f8ff; }
            .pivot-cell { background: #fffacd; font-weight: bold; }
            .basic-variable { background: #f0fff0; }
        `;
        html += '</style></head><body>';
        html += '<h1>Tableaux de l\'Algorithme du Simplexe</h1>';
        html += this.renderTableauStepByStep(tableaux);
        html += '</body></html>';
        return html;
    }

    exportAsText(tableaux) {
        let text = 'TABLEAUX DU SIMPLEXE\n';
        text += '=====================\n\n';
        
        tableaux.forEach((tableau, index) => {
            text += `Itération ${index + 1}:\n`;
            text += this.tableauToText(tableau);
            text += '\n' + '='.repeat(40) + '\n\n';
        });
        
        return text;
    }

    tableauToText(tableau) {
        let text = '';
        const colWidth = 10;
        
        // Header
        text += 'Base'.padEnd(colWidth);
        for (let j = 0; j < tableau[0].length - 1; j++) {
            text += `x${j+1}`.padEnd(colWidth);
        }
        text += 'RHS'.padEnd(colWidth) + '\n';
        
        // Rows
        tableau.forEach((row, i) => {
            const rowLabel = i === 0 ? 'Z' : `s${i}`;
            text += rowLabel.padEnd(colWidth);
            
            row.forEach(cell => {
                text += this.formatValue(cell).padEnd(colWidth);
            });
            
            text += '\n';
        });
        
        return text;
    }

    exportAsLaTeX(tableaux) {
        let latex = '\\documentclass{article}\n\\usepackage{amsmath}\n\\begin{document}\n';
        latex += '\\section*{Tableaux du Simplexe}\n\n';
        
        tableaux.forEach((tableau, index) => {
            latex += `\\subsection*{Itération ${index + 1}}\n`;
            latex += this.tableauToLaTeX(tableau);
            latex += '\n';
        });
        
        latex += '\\end{document}';
        return latex;
    }

    tableauToLaTeX(tableau) {
        let latex = '\\begin{array}{';
        // Add columns: one for row labels, then for each variable, then for RHS
        latex += 'c|' + 'c'.repeat(tableau[0].length) + '}\n';
        
        // Header row
        latex += ' & ';
        for (let j = 0; j < tableau[0].length - 1; j++) {
            latex += `x_{${j+1}}` + (j < tableau[0].length - 2 ? ' & ' : '');
        }
        latex += ' & \\text{RHS} \\\\\n\\hline\n';
        
        // Data rows
        tableau.forEach((row, i) => {
            const rowLabel = i === 0 ? 'Z' : `s_${i}`;
            latex += rowLabel + ' & ';
            latex += row.map(val => this.formatValue(val)).join(' & ');
            latex += ' \\\\\n';
        });
        
        latex += '\\end{array}';
        return latex;
    }
}

// CSS for tableaux (to be added to main CSS)
const tableauStyles = `
.simplex-tableau {
    background: rgba(255, 255, 255, 0.05);
    border-radius: var(--border-radius);
    overflow: hidden;
    margin: 1rem 0;
}

.tableau-header {
    display: grid;
    grid-template-columns: 80px repeat(auto-fit, minmax(60px, 1fr));
    background: rgba(26, 115, 232, 0.1);
    border-bottom: 1px solid var(--glass-border);
}

.header-cell {
    padding: 0.75rem 0.5rem;
    font-weight: 600;
    color: var(--light);
    text-align: center;
    border-right: 1px solid var(--glass-border);
}

.header-cell:last-child {
    border-right: none;
}

.tableau-body {
    display: flex;
    flex-direction: column;
}

.tableau-row {
    display: grid;
    grid-template-columns: 80px repeat(auto-fit, minmax(60px, 1fr));
    border-bottom: 1px solid var(--glass-border);
}

.tableau-row:last-child {
    border-bottom: none;
}

.row-label {
    padding: 0.75rem 0.5rem;
    font-weight: 600;
    color: var(--light);
    text-align: center;
    background: rgba(255, 255, 255, 0.05);
    border-right: 1px solid var(--glass-border);
}

.tableau-cell {
    padding: 0.75rem 0.5rem;
    text-align: center;
    border-right: 1px solid var(--glass-border);
    font-family: 'Consolas', monospace;
}

.tableau-cell:last-child {
    border-right: none;
}

/* Special cell styles */
.objective-row {
    background: rgba(26, 115, 232, 0.05);
}

.objective-cell {
    font-weight: 600;
}

.pivot-cell {
    background: rgba(251, 188, 5, 0.3) !important;
    font-weight: bold;
    border: 2px solid var(--accent) !important;
}

.basic-variable {
    background: rgba(52, 168, 83, 0.1);
}

.negative-coeff {
    color: var(--danger);
    font-weight: bold;
}

.positive-coeff {
    color: var(--secondary);
    font-weight: bold;
}

.rhs-cell {
    background: rgba(255, 255, 255, 0.02);
    font-weight: 600;
}

/* Tableau steps */
.tableaux-steps {
    space-y: 2rem;
}

.tableau-step {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid var(--glass-border);
    border-radius: var(--border-radius);
    overflow: hidden;
}

.tableau-step.final-step {
    border-color: var(--secondary);
    box-shadow: 0 0 0 2px rgba(52, 168, 83, 0.2);
}

.step-header {
    background: rgba(26, 115, 232, 0.1);
    padding: 1rem 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--glass-border);
}

.step-header h4 {
    margin: 0;
    color: var(--light);
}

.step-info {
    color: var(--gray-light);
    font-size: 0.9rem;
}

.optimal-badge {
    background: var(--secondary);
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 600;
}

/* Compact tableau */
.compact-tableau {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid var(--glass-border);
    border-radius: var(--border-radius);
    padding: 1rem;
}

.compact-row {
    padding: 0.5rem 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    font-family: 'Consolas', monospace;
}

.compact-row:last-child {
    border-bottom: none;
}

.compact-row.objective {
    font-weight: bold;
    color: var(--primary-light);
}

/* Sensitivity analysis */
.sensitivity-analysis {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid var(--glass-border);
    border-radius: var(--border-radius);
    padding: 1.5rem;
}

.sensitivity-section {
    margin-bottom: 1.5rem;
}

.sensitivity-section h5 {
    margin-bottom: 1rem;
    color: var(--light);
}

.ranges-grid {
    display: grid;
    gap: 0.5rem;
}

.range-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem;
    background: rgba(255, 255, 255, 0.05);
    border-radius: var(--border-radius);
}

.range-item .variable,
.range-item .constraint {
    font-weight: 600;
    color: var(--light);
}

.range-item .range {
    color: var(--primary-light);
    font-family: 'Consolas', monospace;
}

.range-item .current {
    color: var(--gray-light);
    font-size: 0.9rem;
}

/* Responsive */
@media (max-width: 768px) {
    .tableau-header,
    .tableau-row {
        grid-template-columns: 60px repeat(auto-fit, minmax(50px, 1fr));
    }
    
    .row-label {
        padding: 0.5rem 0.25rem;
        font-size: 0.8rem;
    }
    
    .tableau-cell {
        padding: 0.5rem 0.25rem;
        font-size: 0.8rem;
    }
    
    .step-header {
        flex-direction: column;
        gap: 0.5rem;
        text-align: center;
    }
}
`;

// Add styles to document
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = tableauStyles;
    document.head.appendChild(styleSheet);
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TableauRenderer;
} else {
    window.TableauRenderer = TableauRenderer;
    window.renderTableau = (tableau, options) => {
        const renderer = new TableauRenderer(options);
        return renderer.renderTableau(tableau);
    };
}