// SimuLab Page Transitions
// Handles smooth transitions between pages

class PageTransition {
    constructor() {
        this.overlay = null;
        this.init();
    }

    init() {
        // Create override element if it doesn't exist
        this.createOverlay();

        // Handle page entry (fade in)
        window.addEventListener('load', () => this.handleEntry());

        // Handle page exit (fade out)
        // Delegate click events for links
        document.addEventListener('click', (e) => this.handleClick(e));
        
        // Handle browser back/forward buttons
        window.addEventListener('pageshow', (e) => {
            if (e.persisted) {
                // Page was loaded from cache (back button)
                this.removeOverlay();
            }
        });
    }

    createOverlay() {
        if (!document.getElementById('page-transition-overlay')) {
            this.overlay = document.createElement('div');
            this.overlay.id = 'page-transition-overlay';
            this.overlay.className = 'page-transition-overlay active'; // Start active (covering screen)
            document.body.appendChild(this.overlay);
        } else {
            this.overlay = document.getElementById('page-transition-overlay');
        }
    }

    handleEntry() {
        // Small delay to ensure styles are loaded
        setTimeout(() => {
            if (this.overlay) {
                this.overlay.classList.remove('active');
            }
        }, 100);
    }

    handleClick(e) {
        // Find closest anchor tag
        const link = e.target.closest('a');

        if (!link) return;

        // Ignore if modifier keys are pressed (Ctrl+Click, etc) or right click
        if (e.ctrlKey || e.shiftKey || e.metaKey || e.button !== 0) return;

        // Get the raw href attribute before browser resolution
        const rawHref = link.getAttribute('href');

        // Ignore specific links - check raw href for anchors
        if (link.target === '_blank' || rawHref?.startsWith('#') || rawHref?.startsWith('mailto:')) return;

        // Ignore links with class that disable transitions
        if (link.classList.contains('no-transition')) return;

        // Check if it's an internal link
        const currentDomain = window.location.origin;
        if (link.href.startsWith(currentDomain) || link.href.startsWith('/')) {
            e.preventDefault();
            this.handleExit(link.href);
        }
    }

    handleExit(targetUrl) {
        if (this.overlay) {
            this.overlay.classList.add('active');
            
            // Wait for transition to finish
            setTimeout(() => {
                window.location.href = targetUrl;
            }, 300); // Match CSS duration
        } else {
            window.location.href = targetUrl;
        }
    }
    
    removeOverlay() {
        if (this.overlay) {
            this.overlay.classList.remove('active');
        }
    }
}

// Initialize on execution
const pageTransition = new PageTransition();
