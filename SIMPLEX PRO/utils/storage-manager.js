class StorageManager {
    constructor(prefix = 'simplexpro') {
        this.prefix = prefix;
    }

    setItem(key, value) {
        try {
            const storageKey = this.getStorageKey(key);
            const data = {
                value: value,
                timestamp: Date.now()
            };
            
            localStorage.setItem(storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Storage set error:', error);
            return false;
        }
    }

    getItem(key, defaultValue = null) {
        try {
            const storageKey = this.getStorageKey(key);
            const item = localStorage.getItem(storageKey);
            
            if (!item) {
                return defaultValue;
            }

            const parsed = JSON.parse(item);
            return parsed.value;
        } catch (error) {
            console.error('Storage get error:', error);
            return defaultValue;
        }
    }

    removeItem(key) {
        try {
            const storageKey = this.getStorageKey(key);
            localStorage.removeItem(storageKey);
            return true;
        } catch (error) {
            console.error('Storage remove error:', error);
            return false;
        }
    }

    saveProblem(problemData) {
        const problemId = problemData.id || this.generateId();
        const problem = {
            ...problemData,
            id: problemId,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        const success = this.setItem(`problem_${problemId}`, problem);
        
        if (success) {
            this.addToHistory(problemId, 'problem');
        }

        return success ? problemId : null;
    }

    loadProblem(problemId) {
        return this.getItem(`problem_${problemId}`);
    }

    saveSolution(problemId, solutionData) {
        const solution = {
            ...solutionData,
            problemId: problemId,
            solvedAt: Date.now()
        };

        return this.setItem(`solution_${problemId}`, solution);
    }

    loadSolution(problemId) {
        return this.getItem(`solution_${problemId}`);
    }

    savePreferences(preferences) {
        const current = this.getPreferences();
        const merged = { ...current, ...preferences, updatedAt: Date.now() };
        return this.setItem('preferences', merged);
    }

    getPreferences() {
        return this.getItem('preferences', {
            theme: 'dark',
            language: 'fr',
            precision: 4,
            autoSave: true
        });
    }

    addToHistory(itemId, type) {
        const history = this.getHistory();
        
        const filtered = history.filter(item => item.id !== itemId);
        
        filtered.unshift({
            id: itemId,
            type: type,
            accessedAt: Date.now()
        });
        
        if (filtered.length > 20) {
            filtered.splice(20);
        }
        
        this.setItem('history', filtered);
    }

    getHistory() {
        return this.getItem('history', []);
    }

    exportData() {
        const data = {
            version: '1.0',
            exportedAt: Date.now(),
            problems: [],
            solutions: [],
            preferences: this.getPreferences()
        };

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(this.getStorageKey('problem_'))) {
                const problem = this.getItem(key.replace(this.getStorageKey(''), ''));
                if (problem) {
                    data.problems.push(problem);
                }
            }
            if (key && key.startsWith(this.getStorageKey('solution_'))) {
                const solution = this.getItem(key.replace(this.getStorageKey(''), ''));
                if (solution) {
                    data.solutions.push(solution);
                }
            }
        }

        return data;
    }

    importData(data) {
        if (!data || !data.version) {
            throw new Error('Données d\'import invalides');
        }

        let imported = 0;
        
        if (data.problems && Array.isArray(data.problems)) {
            data.problems.forEach(problem => {
                if (this.setItem(`problem_${problem.id}`, problem)) {
                    imported++;
                }
            });
        }
        
        if (data.solutions && Array.isArray(data.solutions)) {
            data.solutions.forEach(solution => {
                if (this.setItem(`solution_${solution.problemId}`, solution)) {
                    imported++;
                }
            });
        }
        
        if (data.preferences) {
            this.savePreferences(data.preferences);
            imported++;
        }

        return imported;
    }

    getStorageKey(key) {
        return `${this.prefix}_${key}`;
    }

    generateId() {
        return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    clearAll() {
        try {
            const keysToRemove = [];
            
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(this.prefix)) {
                    keysToRemove.push(key);
                }
            }
            
            keysToRemove.forEach(key => localStorage.removeItem(key));
            return keysToRemove.length;
        } catch (error) {
            console.error('Clear all error:', error);
            return 0;
        }
    }

    getStorageInfo() {
        let totalSize = 0;
        let itemCount = 0;

        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(this.prefix)) {
                const item = localStorage.getItem(key);
                totalSize += new Blob([item]).size;
                itemCount++;
            }
        }

        return {
            itemCount: itemCount,
            totalSize: totalSize,
            totalSizeKB: (totalSize / 1024).toFixed(2)
        };
    }
}

window.StorageManager = StorageManager;
console.log('StorageManager loaded - SIMPLIFIED WORKING VERSION');