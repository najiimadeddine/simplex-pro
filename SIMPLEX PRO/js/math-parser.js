// ===== MATHEMATICAL EXPRESSION PARSER - IMPROVED VERSION =====
class MathParser {
    constructor(options = {}) {
        this.options = {
            allowImplicitMultiplication: true,
            defaultVariable: 'x',
            precision: 6,
            strictMode: false,
            ...options
        };
        
        this.variables = new Set();
        this.constants = {
            'e': Math.E,
            'pi': Math.PI,
            'π': Math.PI
        };
        
        this.operators = new Set(['+', '-', '*', '/', '<=', '>=', '=', '<', '>']);
    }

    // Main parsing method with better error handling
    parseExpression(expression, context = {}) {
        if (!expression || typeof expression !== 'string') {
            throw new Error('Expression invalide: doit être une chaîne non vide');
        }

        try {
            // Store original for error reporting
            this.currentExpression = expression;
            
            // Normalize the expression
            const normalized = this.normalizeExpression(expression);
            
            // Extract variables
            this.extractVariables(normalized);
            
            // Parse based on context
            switch (context.type) {
                case 'objective':
                    return this.parseObjective(normalized, context);
                case 'constraint':
                    return this.parseConstraint(normalized, context);
                case 'linear':
                    return this.parseLinearCombination(normalized);
                default:
                    return this.parseGeneric(normalized);
            }
        } catch (error) {
            const position = this.getErrorPosition(expression, error);
            throw new Error(`${error.message} (position: ${position})`);
        }
    }

    normalizeExpression(expr) {
        if (typeof expr !== 'string') {
            throw new Error('Expression doit être une chaîne de caractères');
        }

        return expr
            .toLowerCase()
            .replace(/\s+/g, '') // Remove all whitespace
            .replace(/maximiser|minimiser|max|min|z\s*=\s*/gi, '') // Remove objective prefixes
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/\.{2,}/g, '.') // Replace multiple dots with single dot
            .replace(/,/g, '.') // Replace commas with dots for decimals
            .replace(/(\d)([a-z])/gi, '$1*$2') // Add explicit multiplication: 2x → 2*x
            .replace(/([a-z])(\d)/gi, '$1$2') // Keep variable names like x1 intact
            .trim();
    }

    extractVariables(expression) {
        if (!expression) return [];

        const variableRegex = /[a-z][a-z0-9]*/gi;
        const matches = expression.match(variableRegex) || [];
        
        matches.forEach(match => {
            const lowerMatch = match.toLowerCase();
            // Skip if it's a known constant or function
            if (!this.constants[lowerMatch] && !this.isFunction(match)) {
                this.variables.add(match);
            }
        });
        
        return Array.from(this.variables);
    }

    isFunction(name) {
        const functions = ['sin', 'cos', 'tan', 'log', 'exp', 'sqrt', 'abs'];
        return functions.includes(name.toLowerCase());
    }

    parseObjective(expression, context = {}) {
        const normalized = this.normalizeExpression(expression);
        
        // Determine optimization type
        let type = 'max';
        let cleanExpression = normalized;
        
        if (normalized.includes('max')) {
            type = 'max';
            cleanExpression = normalized.replace('max', '');
        } else if (normalized.includes('min')) {
            type = 'min';
            cleanExpression = normalized.replace('min', '');
        }
        
        // Remove z= if present
        cleanExpression = cleanExpression.replace(/z\s*=\s*/gi, '');

        const coefficients = this.parseLinearCombination(cleanExpression);
        
        return {
            type: type,
            coefficients: coefficients,
            expression: this.formatObjective(coefficients, type),
            variables: Object.keys(coefficients)
        };
    }

    formatObjective(coefficients, type) {
        const terms = this.formatCoefficients(coefficients);
        return `${type === 'max' ? 'Maximiser' : 'Minimiser'} Z = ${terms}`;
    }

    parseConstraint(expression, context = {}) {
        const normalized = this.normalizeExpression(expression);
        
        // Find the constraint operator
        const operatorMatch = normalized.match(/(<=|>=|=|<|>)/);
        if (!operatorMatch) {
            throw new Error('Opérateur de contrainte manquant (<=, >=, =, <, >)');
        }

        const operator = operatorMatch[0];
        const operatorIndex = operatorMatch.index;
        
        const leftSide = normalized.substring(0, operatorIndex);
        const rightSide = normalized.substring(operatorIndex + operator.length);

        if (!leftSide || !rightSide) {
            throw new Error('Côtés gauche ou droit de la contrainte manquant');
        }

        const coefficients = this.parseLinearCombination(leftSide);
        const rhs = this.parseConstant(rightSide);

        // Validate constraint
        if (Object.keys(coefficients).length === 0) {
            throw new Error('Aucune variable trouvée dans la contrainte');
        }

        return {
            coefficients: coefficients,
            operator: operator,
            rhs: rhs,
            expression: this.formatConstraint(coefficients, operator, rhs),
            variables: Object.keys(coefficients)
        };
    }

    formatConstraint(coefficients, operator, rhs) {
        const terms = this.formatCoefficients(coefficients);
        return `${terms} ${operator} ${this.round(rhs)}`;
    }

    parseLinearCombination(expression) {
        const coefficients = {};
        
        if (!expression || expression === '0') return coefficients;

        try {
            const terms = this.splitTerms(expression);
            
            terms.forEach(term => {
                const parsed = this.parseTerm(term);
                
                if (parsed.variable) {
                    coefficients[parsed.variable] = (coefficients[parsed.variable] || 0) + parsed.coefficient;
                } else if (this.options.strictMode) {
                    throw new Error(`Terme constant non autorisé: ${term}`);
                }
            });

            return coefficients;
        } catch (error) {
            throw new Error(`Erreur dans la combinaison linéaire: ${error.message}`);
        }
    }

    splitTerms(expression) {
        const terms = [];
        let currentTerm = '';
        let depth = 0; // For handling parentheses

        for (let i = 0; i < expression.length; i++) {
            const char = expression[i];
            
            if (char === '(') depth++;
            if (char === ')') depth--;
            
            // Split on + or - only when not inside parentheses and not at start
            if (depth === 0 && (char === '+' || char === '-') && i > 0) {
                if (currentTerm) {
                    terms.push(currentTerm);
                    currentTerm = char;
                } else {
                    currentTerm += char;
                }
            } else {
                currentTerm += char;
            }
        }
        
        if (currentTerm) {
            terms.push(currentTerm);
        }

        // Clean and validate terms
        return terms
            .map(term => term.trim())
            .filter(term => term && term !== '+')
            .map(term => term.startsWith('+') ? term.substring(1) : term);
    }

    parseTerm(term) {
        if (!term) return { coefficient: 0, variable: null };
        if (term === '-') return { coefficient: -1, variable: null };

        // Handle different term formats:
        // 2x, -3.5y, x, -y, 2*x, 3.5*y
        const termRegex = /^([+-]?\d*\.?\d*)\*?([a-z][a-z0-9]*)?$/i;
        const match = term.match(termRegex);

        if (!match) {
            throw new Error(`Format de terme invalide: "${term}"`);
        }

        const coeffStr = match[1];
        const variable = match[2];

        let coefficient;
        
        if (coeffStr === '' || coeffStr === '+') {
            coefficient = 1;
        } else if (coeffStr === '-') {
            coefficient = -1;
        } else {
            coefficient = parseFloat(coeffStr);
            if (isNaN(coefficient)) {
                throw new Error(`Coefficient numérique invalide: "${coeffStr}"`);
            }
        }

        // If no variable and coefficient is not zero, it's a constant term
        if (!variable && coefficient !== 0 && this.options.strictMode) {
            throw new Error(`Terme constant non autorisé: "${term}"`);
        }

        return {
            coefficient: coefficient,
            variable: variable
        };
    }

    parseConstant(constantStr) {
        if (!constantStr) {
            throw new Error('Constante vide');
        }

        const cleanStr = constantStr.replace(/\s+/g, '');
        
        // Handle fractions like "1/2", "3/4"
        if (cleanStr.includes('/')) {
            const parts = cleanStr.split('/');
            if (parts.length === 2) {
                const numerator = parseFloat(parts[0]);
                const denominator = parseFloat(parts[1]);
                
                if (!isNaN(numerator) && !isNaN(denominator) && denominator !== 0) {
                    return numerator / denominator;
                }
            }
            throw new Error(`Format de fraction invalide: "${constantStr}"`);
        }
        
        // Handle simple numbers
        const value = parseFloat(cleanStr);
        if (isNaN(value)) {
            throw new Error(`Constante numérique invalide: "${constantStr}"`);
        }
        
        return value;
    }

    parseGeneric(expression) {
        try {
            // For simple arithmetic expressions without variables
            const safeExpr = this.makeExpressionSafe(expression);
            return this.evaluateSafeExpression(safeExpr);
        } catch (error) {
            throw new Error(`Impossible d'évaluer l'expression: ${error.message}`);
        }
    }

    makeExpressionSafe(expression) {
        return expression
            .replace(/[a-z][a-z0-9]*/gi, '0') // Replace variables with 0
            .replace(/[^0-9+\-*/().]/g, ''); // Remove unsafe characters
    }

    evaluateSafeExpression(expression) {
        try {
            // Use Function constructor for safe evaluation
            return new Function(`return ${expression}`)();
        } catch (error) {
            throw new Error(`Erreur d'évaluation: ${error.message}`);
        }
    }

    // Enhanced validation methods
    validateExpression(expression, context = {}) {
        const errors = [];
        const warnings = [];

        if (!expression || typeof expression !== 'string') {
            errors.push('Expression vide ou invalide');
            return { isValid: false, errors, warnings };
        }

        try {
            const parsed = this.parseExpression(expression, context);
            
            // Context-specific validations
            if (context.type === 'constraint') {
                if (parsed.rhs < 0 && context.allowNegativeRHS !== true) {
                    warnings.push('Le second membre est négatif');
                }
                
                if (Object.keys(parsed.coefficients).length === 0) {
                    errors.push('Aucune variable dans la contrainte');
                }
            }

            if (context.type === 'objective') {
                if (Object.keys(parsed.coefficients).length === 0) {
                    errors.push('Aucune variable dans la fonction objective');
                }
            }

            // Check for undefined variables
            if (context.allowedVariables) {
                const usedVars = Object.keys(parsed.coefficients || {});
                const undefinedVars = usedVars.filter(v => !context.allowedVariables.includes(v));
                if (undefinedVars.length > 0) {
                    errors.push(`Variables non autorisées: ${undefinedVars.join(', ')}`);
                }
            }

            // Check for very large coefficients
            Object.entries(parsed.coefficients || {}).forEach(([varName, coeff]) => {
                if (Math.abs(coeff) > 1000) {
                    warnings.push(`Coefficient très large pour ${varName}: ${coeff}`);
                }
            });

        } catch (error) {
            errors.push(error.message);
        }

        return {
            isValid: errors.length === 0,
            errors: errors,
            warnings: warnings,
            hasWarnings: warnings.length > 0
        };
    }

    // Utility methods
    formatCoefficients(coefficients) {
        const terms = [];
        
        Object.entries(coefficients)
            .sort(([a], [b]) => a.localeCompare(b)) // Sort variables alphabetically
            .forEach(([variable, coefficient]) => {
                if (coefficient !== 0) {
                    const absCoeff = Math.abs(coefficient);
                    const sign = coefficient < 0 ? '-' : (terms.length > 0 ? '+' : '');
                    
                    let coeffStr = '';
                    if (absCoeff === 1) {
                        coeffStr = variable;
                    } else {
                        coeffStr = `${this.round(absCoeff)}${variable}`;
                    }
                    
                    terms.push(`${sign} ${coeffStr}`);
                }
            });

        return terms.length > 0 ? terms.join(' ') : '0';
    }

    round(value) {
        if (value === 0) return 0;
        const factor = Math.pow(10, this.options.precision);
        const rounded = Math.round(value * factor) / factor;
        // Remove trailing .0
        return rounded % 1 === 0 ? Math.round(rounded) : rounded;
    }

    getVariables() {
        return Array.from(this.variables).sort();
    }

    clearVariables() {
        this.variables.clear();
    }

    // Error reporting with position
    getErrorPosition(expression, error) {
        if (!expression) return 'position inconnue';
        
        // Simple position detection based on common patterns
        const patterns = {
            'coefficient': /(\d*\.?\d*)[a-z]/i,
            'operator': /(<=|>=|=|<|>)/,
            'variable': /[a-z][a-z0-9]*/i
        };

        for (const [type, pattern] of Object.entries(patterns)) {
            const match = expression.match(pattern);
            if (match) {
                return `près de "${match[0]}"`;
            }
        }

        return `dans l'expression`;
    }

    // Batch parsing methods
    parseMultipleExpressions(expressions, context = {}) {
        return expressions.map((expr, index) => {
            try {
                return {
                    expression: expr,
                    parsed: this.parseExpression(expr, context),
                    isValid: true
                };
            } catch (error) {
                return {
                    expression: expr,
                    error: error.message,
                    isValid: false
                };
            }
        });
    }

    // Statistics and analysis
    getExpressionStats(expression) {
        const stats = {
            variableCount: 0,
            termCount: 0,
            coefficientRange: { min: 0, max: 0 },
            complexity: 'simple'
        };

        try {
            const parsed = this.parseExpression(expression, { type: 'linear' });
            const coefficients = Object.values(parsed);
            
            stats.variableCount = Object.keys(parsed).length;
            stats.termCount = Object.keys(parsed).filter(k => parsed[k] !== 0).length;
            stats.coefficientRange = {
                min: Math.min(...coefficients),
                max: Math.max(...coefficients)
            };
            
            // Determine complexity
            if (stats.termCount > 5 || stats.coefficientRange.max > 100) {
                stats.complexity = 'complexe';
            } else if (stats.termCount > 2) {
                stats.complexity = 'moyenne';
            }

        } catch (error) {
            stats.error = error.message;
        }

        return stats;
    }
}

// Enhanced parser with function support and better error recovery
class AdvancedMathParser extends MathParser {
    constructor(options = {}) {
        super({ ...options, strictMode: false });
        this.functions = {
            'sin': Math.sin,
            'cos': Math.cos, 
            'tan': Math.tan,
            'log': Math.log,
            'exp': Math.exp,
            'sqrt': Math.sqrt,
            'abs': Math.abs,
            'ln': Math.log
        };
    }

    parseGeneric(expression) {
        // Try to handle functions
        const funcMatch = expression.match(/([a-z]+)\(([^)]*)\)/i);
        if (funcMatch) {
            return this.parseFunctionCall(funcMatch[1], funcMatch[2]);
        }
        
        return super.parseGeneric(expression);
    }

    parseFunctionCall(funcName, args) {
        const normalizedFunc = funcName.toLowerCase();
        
        if (!this.functions[normalizedFunc]) {
            throw new Error(`Fonction non supportée: ${funcName}`);
        }

        try {
            const argValue = this.parseExpression(args);
            return this.functions[normalizedFunc](argValue);
        } catch (error) {
            throw new Error(`Erreur dans l'appel de fonction ${funcName}: ${error.message}`);
        }
    }

    suggestCorrections(expression, errors) {
        const suggestions = [];
        const original = expression;
        
        if (errors.some(e => e.includes('variable'))) {
            if (original.match(/[a-z]\s+\d+/i)) {
                suggestions.push('Supprimer les espaces dans les noms de variables: "x 1" → "x1"');
            }
            
            if (original.includes(' ')) {
                suggestions.push('Essayez sans espaces pour une meilleure détection');
            }
        }

        if (errors.some(e => e.includes('opérateur'))) {
            suggestions.push('Utilisez <=, >=, ou = pour les contraintes');
        }

        if (original.match(/\d\s+[a-z]/i)) {
            suggestions.push('La multiplication implicite est supportée: "2 x" → "2x"');
        }

        return suggestions;
    }

    // Auto-correct common mistakes
    autoCorrect(expression) {
        let corrected = expression;
        
        // Common corrections
        corrected = corrected
            .replace(/\s+/g, '')
            .replace(/,/g, '.')
            .replace(/(\d)([a-z])/gi, '$1*$2')
            .replace(/([a-z])(\d)/gi, '$1$2')
            .replace(/maximize/gi, 'max')
            .replace(/minimize/gi, 'min');

        return corrected;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MathParser, AdvancedMathParser };
} else {
    window.MathParser = MathParser;
    window.AdvancedMathParser = AdvancedMathParser;
    
    // Global helper functions
    window.parseMathExpression = (expr, context) => {
        const parser = new MathParser();
        return parser.parseExpression(expr, context);
    };
    
    window.validateMathExpression = (expr, context) => {
        const parser = new MathParser();
        return parser.validateExpression(expr, context);
    };
    
    window.formatMathExpression = (coefficients) => {
        const parser = new MathParser();
        return parser.formatCoefficients(coefficients);
    };

    // Quick validation helper
    window.isValidMathExpression = (expr, context) => {
        try {
            const parser = new MathParser();
            parser.parseExpression(expr, context);
            return true;
        } catch {
            return false;
        }
    };
}