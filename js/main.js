import { auth } from "./firebase-config.js";
import { initAuthListener } from "./auth-and-inbox.js";
import "./analytics.js";
import "./modals-data.js";

let activeMatrixView = 'academic';

window.switchView = function(viewType) {
    activeMatrixView = viewType;
    const elementsMap = {
        'qualifications-section': ['academic', 'professional'],
        'publications-section': ['academic', 'professional'],
        'experience-section': ['academic', 'professional'],
        'expertise-section': ['academic', 'professional'],
        'projects-section': ['professional'],
        'skills-section': ['professional'],
        'certifications-section': ['professional'],
        'languages-section': ['professional'],
        'references-section': ['academic', 'professional'],
        'conferences-section': ['academic'],
        'fdp-section': ['academic']
    };

    const user = auth.currentUser;
    Object.keys(elementsMap).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const isSecureNode = ['references-section', 'skills-section', 'languages-section'].includes(id);
            if (isSecureNode && !user) {
                el.classList.add('hidden-layout-node');
                return;
            }
            if (elementsMap[id].includes(viewType)) {
                el.classList.remove('hidden-layout-node');
            } else {
                el.classList.add('hidden-layout-node');
            }
        }
    });

    const btnAcademic = document.getElementById('btn-academic');
    const btnProfessional = document.getElementById('btn-professional');
    if (btnAcademic && btnProfessional) {
        btnAcademic.classList.toggle('active', viewType === 'academic');
        btnProfessional.classList.toggle('active', viewType !== 'academic');
    }

    const connWidget = document.getElementById('connection-widget-wrapper');
    const connPanel = document.getElementById('connection-details-panel');
    if (connWidget) {
        connWidget.style.display = viewType === 'professional' ? 'block' : 'none';
        if (viewType !== 'professional' && connPanel) connPanel.style.display = 'none';
    }
};

window.filterLectures = function(category, event) {
    const cards = document.querySelectorAll('.lecture-card');
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    if (event && event.target) event.target.classList.add('active');

    cards.forEach(card => {
        card.style.display = (category === 'all' || card.getAttribute('data-category') === category) ? 'block' : 'none';
    });
};

// Initialize Firebase Auth Listener
initAuthListener(() => activeMatrixView);

// Setup Button Listeners
document.addEventListener('DOMContentLoaded', () => {
    const btnAcademic = document.getElementById('btn-academic');
    const btnProfessional = document.getElementById('btn-professional');

    if (btnAcademic) btnAcademic.addEventListener('click', () => window.switchView('academic'));
    if (btnProfessional) btnProfessional.addEventListener('click', () => window.switchView('professional'));
});
