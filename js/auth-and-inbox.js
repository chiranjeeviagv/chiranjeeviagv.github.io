import { auth, db } from "./firebase-config.js";
import { 
    signInWithPopup, 
    GoogleAuthProvider, 
    onAuthStateChanged, 
    signOut 
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import { 
    doc, 
    collection, 
    addDoc, 
    query, 
    getDocs, 
    orderBy, 
    deleteDoc, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

async function logVisitorSilently() {
    if (sessionStorage.getItem('visit_logged')) return;

    try {
        const geoRes = await fetch('https://ipwho.is');
        const geoData = await geoRes.json();

        if (!geoData.success) return;

        await addDoc(collection(db, "visitor_logs"), {
            ip_address: geoData.ip,
            city: geoData.city,
            region: geoData.region,
            country: geoData.country,
            latitude: geoData.latitude,
            longitude: geoData.longitude,
            user_agent: navigator.userAgent,
            timestamp: serverTimestamp()
        });

        sessionStorage.setItem('visit_logged', 'true');
    } catch (err) {
        console.error('Logging error:', err);
    }
}

window.addEventListener('DOMContentLoaded', logVisitorSilently);

let activeMatrixView = 'academic';

// MOUNT SECURE EXECUTION HOOKS ONTO THE GLOBAL WINDOW LAYER
window.loginWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider)
        .then((result) => { 
            console.log("Logged in successfully:", result.user.email);
        })
        .catch((error) => { 
            console.error("Login failure event:", error);
            alert("Login Failed: Please ensure popups are unblocked in your browser window settings.");
        });
};

window.logoutUser = () => { 
    signOut(auth).catch((error) => console.error("Signout Error block:", error));
};

const securedContactHTML = `
    <div class="bio-details" style="width: 100%; padding: 5px 0; font-family: sans-serif;">
        <h3 style="color:#007bff; margin-bottom:15px;">📞 Authenticated Personal Profile</h3>
        <ul style="list-style: none; padding: 0; line-height: 2; margin-bottom: 25px;">
            <li><strong>Email:</strong> <a href="mailto:chiranjeevi210@gmail.com" style="color:#007bff; text-decoration:none;">chiranjeevi210@gmail.com</a></li>
            <li><strong>Mobile:</strong> <a href="tel:+919949163002" style="color:#007bff; text-decoration:none;">+919949163002</a></li>
            <li><strong>Google Scholar ID:</strong> <a href="https://google.com" target="_blank" style="color:#007bff; text-decoration:none;">o0nn0UoAAAAJ</a></li>
            <li><strong>ORCID ID:</strong> <a href="https://orcid.org" target="_blank" style="color:#007bff; text-decoration:none;">0000-0002-7895-407X</a></li>
            <li><strong>Scopus Author ID:</strong> <a href="https://scopus.com" target="_blank" style="color:#007bff; text-decoration:none;">58316331900</a></li>
            <li><strong>JNTUH Registration ID:</strong> 3059-191113-150648</li>
            <li><strong>UNIPUNE ID:</strong> 52092500466</li>
            <li><strong>LinkedIn Profile:</strong> <a href="https://linkedin.com" target="_blank" style="color:#007bff; text-decoration:none;">View Profile</a></li>
            <li><strong>Mailing Address:</strong> H No 4-243 4th lane BC colony, Vepagunta, Visakhapatnam, Andhrapradesh-530047, India</li>
        </ul>
        <div style="flex-shrink: 0; margin: 0 auto;">
            <img src="profile-pic.jpeg" alt="Profile Picture" style="width: 150px; height: 150px; border-radius: 50%; object-fit: cover; border: 3px solid #007bff; box-shadow: 0 2px 8px rgba(0,0,0,0.1);" />
        </div>
        <h3 style="color:#28a745; margin-bottom:15px; border-top: 1px solid #eee; padding-top: 15px;">📥 Recruiter Messages Inbox</h3>
        <div id="inbox-messages-container" style="max-height: 300px; overflow-y: auto; background: #f8f9fa; padding: 10px; border-radius: 6px; border: 1px solid #ddd; margin-bottom: 20px;">
            <p style="color: #666; font-style: italic;">Loading messages stream...</p>
        </div>
        <button onclick="window.logoutUser()" class="explore-btn" style="background:#007bff; color:white; border:none; padding:8px 16px; border-radius:4px; cursor:pointer; font-weight:600;">Sign Out Account</button>
    </div>
`;

// LOAD RECRUITER MESSAGES FROM FIRESTORE
window.loadRecruiterMessages = async function() {
    const container = document.getElementById('inbox-messages-container');
    if (!container) return;

    try {
        const q = query(collection(db, "messages"), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            container.innerHTML = `<p style="color: #666; font-style: italic; margin: 0;">No messages received yet.</p>`;
            return;
        }

        let html = '';
        querySnapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const dateStr = data.timestamp?.toDate ? data.timestamp.toDate().toLocaleString() : 'Recent';
            html += `
                <div id="msg-card-${docSnap.id}" style="background: white; padding: 10px; border-radius: 5px; border: 1px solid #e0e0e0; margin-bottom: 10px; position: relative;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <strong>${data.name || 'Anonymous'}</strong>
                        <button onclick="window.deleteRecruiterMessage('${docSnap.id}')" style="background: #dc3545; color: white; border: none; border-radius: 3px; padding: 2px 6px; font-size: 0.75rem; cursor: pointer;">Delete</button>
                    </div>
                    <div style="font-size: 0.85rem; color: #007bff;">${data.email || ''}</div>
                    <div style="font-size: 0.75rem; color: #888; margin-bottom: 6px;">${dateStr}</div>
                    <p style="margin: 0; font-size: 0.9rem; color: #333; white-space: pre-wrap;">${data.message || ''}</p>
                </div>
            `;
        });
        container.innerHTML = html;
    } catch (error) {
        console.error("Error loading messages:", error);
        container.innerHTML = `<p style="color: #dc3545; margin: 0;">Unable to load messages: ${error.message}</p>`;
    }
};

// AUTH STATE SUBSCRIPTION ENGINE
onAuthStateChanged(auth, async (user) => {
    const authGate = document.getElementById('auth-gate');
    const secureContact = document.getElementById('secure-contact-container');
    
    if (user) {
        if (authGate) authGate.style.display = 'none';
        if (secureContact) {
            secureContact.innerHTML = securedContactHTML;
            secureContact.style.display = 'block';
            window.loadRecruiterMessages();
        }
    } else {
        if (secureContact) {
            secureContact.style.display = 'none';
            secureContact.innerHTML = '';
        }
        if (authGate) authGate.style.display = 'block';
    }
    
    window.switchView(activeMatrixView);
});

// MATRIX VIEW SWITCHER ENGINE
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
        if (viewType === 'academic') {
            btnAcademic.classList.add('active');
            btnProfessional.classList.remove('active');
        } else {
            btnProfessional.classList.add('active');
            btnAcademic.classList.remove('active');
        }
    }

    const connWidget = document.getElementById('connection-widget-wrapper');
    const connPanel = document.getElementById('connection-details-panel');
    if (connWidget) {
        if (viewType === 'professional') {
            connWidget.style.display = 'block';
        } else {
            connWidget.style.display = 'none';
            if (connPanel) connPanel.style.display = 'none';
        }
    }
};

window.toggleConnectionAnalytics = function() {
    const panel = document.getElementById('connection-details-panel');
    if (!panel) return;
    panel.style.display = (panel.style.display === 'none' || panel.style.display === '') ? 'block' : 'none';
};

window.openHTMLModal = function(title, innerHTMLContent) {
    let existingModal = document.getElementById('global-cv-modal-context');
    if (existingModal) existingModal.remove();

