// ===== THEME MANAGER FOR SIMPLEXPRO =====
class ThemeManager {
    constructor() {
        this.availableThemes = ['dark', 'light', 'gradient'];
        this.currentTheme = this.getSavedTheme() || 'dark';
        this.init();
    }

    init() {
        this.applyTheme(this.currentTheme);
        this.setupThemeSwitcher();
        this.setupSystemThemeListener();
    }

    getSavedTheme() {
        try {
            return localStorage.getItem('simplexpro-theme');
        } catch (error) {
            console.warn('Impossible d\'accéder au localStorage:', error);
            return null;
        }
    }

    saveTheme(theme) {
        try {
            localStorage.setItem('simplexpro-theme', theme);
        } catch (error) {
            console.warn('Impossible de sauvegarder le thème:', error);
        }
    }

    applyTheme(theme) {
        if (!this.availableThemes.includes(theme)) {
            console.warn(`Thème "${theme}" non supporté`);
            return;
        }

        // Remove all theme classes
        document.body.classList.remove(...this.availableThemes.map(t => `${t}-theme`));
        
        // Add current theme class
        document.body.classList.add(`${theme}-theme`);
        
        // Update CSS variables
        this.updateCSSVariables(theme);
        
        // Save theme
        this.currentTheme = theme;
        this.saveTheme(theme);
        
        // Update theme switcher UI
        this.updateThemeSwitcherUI(theme);
        
        // Dispatch theme change event
        this.dispatchThemeChangeEvent(theme);
    }

    updateCSSVariables(theme) {
        const root = document.documentElement;
        
        switch (theme) {
            case 'light':
                root.style.setProperty('--bg-primary', '#ffffff');
                root.style.setProperty('--bg-secondary', '#f8f9fa');
                root.style.setProperty('--text-primary', '#202124');
                root.style.setProperty('--text-secondary', '#5f6368');
                root.style.setProperty('--glass-bg', 'rgba(0, 0, 0, 0.05)');
                root.style.setProperty('--glass-border', '1px solid rgba(0,0,0,0.1)');
                break;
            case 'dark':
                // Ajouter les variables pour le thème dark
                root.style.setProperty('--bg-primary', '#1a1a1a');
                root.style.setProperty('--bg-secondary', '#2d2d2d');
                root.style.setProperty('--text-primary', '#ffffff');
                root.style.setProperty('--text-secondary', '#b0b0b0');
                root.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.05)');
                root.style.setProperty('--glass-border', '1px solid rgba(255,255,255,0.1)');
                break;
            case 'gradient':
                // Ajouter les variables pour le thème gradient
                root.style.setProperty('--bg-primary', 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)');
                root.style.setProperty('--bg-secondary', 'rgba(255, 255, 255, 0.1)');
                root.style.setProperty('--text-primary', '#ffffff');
                root.style.setProperty('--text-secondary', '#e0e0e0');
                root.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.1)');
                root.style.setProperty('--glass-border', '1px solid rgba(255,255,255,0.2)');
                break;
        }
    }

    // Méthodes manquantes à implémenter
    setupThemeSwitcher() {
        // Implémentation pour configurer le sélecteur de thème
    }

    setupSystemThemeListener() {
        // Implémentation pour écouter les changements de thème système
    }

    updateThemeSwitcherUI(theme) {
        // Implémentation pour mettre à jour l'interface du sélecteur de thème
    }

    dispatchThemeChangeEvent(theme) {
        // Implémentation pour émettre un événement de changement de thème
        const event = new CustomEvent('themeChanged', { detail: { theme } });
        document.dispatchEvent(event);
    }
}