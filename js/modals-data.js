import { auth } from "./firebase-config.js";

window.openHTMLModal = function(title, innerHTMLContent) {
    let existingModal = document.getElementById('global-cv-modal-context');
    if (existingModal) existingModal.remove();

    const modalOverlay = document.createElement('div');
    modalOverlay.id = 'global-cv-modal-context';
    modalOverlay.style = "position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.5); z-index:99999; display:flex; align-items:center; justify-content:center; font-family:sans-serif;";

    const modalBox = document.createElement('div');
    modalBox.style = "background:white; padding:20px; border-radius:8px; max-width:600px; width:90%; max-height:80vh; overflow-y:auto; position:relative; box-shadow:0 4px 15px rgba(0,0,0,0.2);";

    modalBox.innerHTML = `
        <h3 style="margin-top:0; color:#333; padding-right:30px; border-bottom:1px solid #eee; padding-bottom:10px;">${title}</h3>
        <button id="close-modal-btn" style="position:absolute; top:15px; right:15px; background:transparent; border:none; font-size:1.5rem; cursor:pointer; color:#999;">&times;</button>
        <div style="margin-top:15px;">${innerHTMLContent}</div>
    `;

    modalOverlay.appendChild(modalBox);
    document.body.appendChild(modalOverlay);
    
    const closeModal = () => modalOverlay.remove();
    document.getElementById('close-modal-btn').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
};

window.handleReferencesTrigger = function(activeMatrixView) {
    const user = auth.currentUser;
    if (!user) {
        alert("🔒 Access Denied: Please sign in with your Google account to view professional references.");
        return;
    }
    
    let html = ''; 
    const currentView = typeof activeMatrixView === 'string' ? activeMatrixView.toLowerCase() : 'academic';
    if (currentView === 'academic') {
        html = `...`; // Paste your Academic References HTML here
    } else if (currentView === 'professional') {
        html = `...`; // Paste your Professional References HTML here
    }
    window.openHTMLModal("Professional References", html);
};

// Paste your remaining modal functions from your original file here:
// - window.showQualificationsModal
// - window.showAcademicStrengthsModal
// - window.showProjectsModal
// - window.showCertificationsModal
// - window.showExperienceModal
// - window.showPublicationsModal
// - window.showDevelopmentProgramsModal
// - window.showExpertiseModal
// - window.showSkillsModal
// - window.showConferencesModal
// - window.showLanguagesModal
