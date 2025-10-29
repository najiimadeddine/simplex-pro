class MathParser {
    constructor() {
        this.supportedOperators = ['<=', '>=', '=', '<', '>'];
    }

    parseExpression(expression, context = {}) {
        console.log("Parsing expression:", expression, "Context:", context);
        
        try {
            if (context.type === 'objective') {
                return this.parseObjective(expression);
            } else if (context.type === 'constraint') {
                return this.parseConstraint(expression);
            } else {
                return this.parseGeneric(expression);
            }
        } catch (error) {
            console.error("Parse error:", error);
            throw new Error(`Erreur de parsing: ${error.message}`);
        }
    }

    parseObjective(expression) {
        const cleanExpr = expression.replace(/\s+/g, '')
                                   .replace(/max|min|z\s*=\s*/gi, '')
                                   .trim();

        const coefficients = {};
        const terms = cleanExpr.split(/[+-]/).filter(term => term.trim() !== '');

        terms.forEach(term => {
            const cleanTerm = term.trim();
            if (cleanTerm) {
                const { coefficient, variable } = this.parseTerm(cleanTerm);
                if (variable) {
                    coefficients[variable] = (coefficients[variable] || 0) + coefficient;
                }
            }
        });

        return {
            type: expression.toLowerCase().includes('min') ? 'min' : 'max',
            coefficients: coefficients,
            expression: expression
        };
    }

    parseConstraint(expression) {
        console.log("Parsing constraint:", expression);
        
        let operator = null;
        let operatorPos = -1;

        for (const op of this.supportedOperators) {
            const pos = expression.indexOf(op);
            if (pos !== -1) {
                operator = op;
                operatorPos = pos;
                break;
            }
        }

        if (!operator) {
            throw new Error(`Opérateur non trouvé dans: ${expression}`);
        }

        const leftSide = expression.substring(0, operatorPos).trim();
        const rightSide = expression.substring(operatorPos + operator.length).trim();
        const coefficients = {};
        const leftTerms = leftSide.split(/[+-]/).filter(term => term.trim() !== '');
        
        leftTerms.forEach(term => {
            const cleanTerm = term.trim();
            if (cleanTerm) {
                const { coefficient, variable } = this.parseTerm(cleanTerm);
                if (variable) {
                    coefficients[variable] = (coefficients[variable] || 0) + coefficient;
                }
            }
        });
        const rhs = this.parseNumber(rightSide);

        return {
            coefficients: coefficients,
            operator: operator,
            rhs: rhs,
            expression: expression
        };
    }
    parseTerm(term) {
        console.log("Parsing term:", term);
        
        if (/^[a-z]\d*$/i.test(term)) {
            return { coefficient: 1, variable: term.toLowerCase() };
        }
        const match = term.match(/^([+-]?\d*\.?\d*)([a-z]\d*)$/i);
        if (match) {
            let coefficient = match[1];
            
            if (coefficient === '' || coefficient === '+') {
                coefficient = 1;
            } else if (coefficient === '-') {
                coefficient = -1;
            } else {
                coefficient = parseFloat(coefficient);
            }

            if (isNaN(coefficient)) {
                coefficient = 1;
            }

            return { 
                coefficient: coefficient, 
                variable: match[2].toLowerCase() 
            };
        }

        const numberMatch = term.match(/^([+-]?\d+\.?\d*)$/);
        if (numberMatch) {
            return { coefficient: parseFloat(numberMatch[1]), variable: null };
        }

        throw new Error(`Terme non reconnu: ${term}`);
    }

    parseNumber(str) {
        const cleanStr = str.replace(/\s+/g, '');
        const number = parseFloat(cleanStr);
        
        if (isNaN(number)) {
            throw new Error(`Nombre invalide: ${str}`);
        }
        
        return number;
    }

    parseGeneric(expression) {
        return {
            raw: expression,
            type: 'generic'
        };
    }

    formatCoefficients(coefficients) {
        const terms = [];
        
        Object.entries(coefficients).forEach(([variable, coefficient]) => {
            if (coefficient !== 0) {
                const absCoeff = Math.abs(coefficient);
                const sign = coefficient < 0 ? '-' : (terms.length > 0 ? '+' : '');
                
                let coeffStr = '';
                if (absCoeff === 1) {
                    coeffStr = variable;
                } else {
                    coeffStr = `${absCoeff}${variable}`;
                }
                
                terms.push(`${sign} ${coeffStr}`);
            }
        });

        return terms.length > 0 ? terms.join(' ') : '0';
    }

    extractVariables(expression) {
        const variables = new Set();
        const matches = expression.match(/[a-z]\d*/gi) || [];
        
        matches.forEach(match => {
            variables.add(match.toLowerCase());
        });
        
        return Array.from(variables);
    }

    validateExpression(expression, context = {}) {
        const errors = [];
        
        try {
            if (context.type === 'constraint') {
                this.parseConstraint(expression);
            } else if (context.type === 'objective') {
                this.parseObjective(expression);
            }
        } catch (error) {
            errors.push(error.message);
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
}

window.MathParser = MathParser;
console.log('MathParser loaded - SIMPLIFIED WORKING VERSION');