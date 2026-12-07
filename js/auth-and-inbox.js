import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://gstatic.com";
import { doc, collection, addDoc, deleteDoc, serverTimestamp } from "https://gstatic.com";
import { auth, db } from "./firebase-config.js";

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

window.loginWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider)
        .then((result) => console.log("Logged in successfully:", result.user.email))
        .catch((error) => {
            console.error("Login failure event:", error);
            alert("Login Failed: Please ensure popups are unblocked in your browser window settings.");
        });
};

window.logoutUser = () => {
    signOut(auth).catch((error) => console.error("Signout Error block:", error));
};

window.deleteRecruiterMessage = async function(id) {
    if (confirm("Are you sure you want to permanently delete this recruiter message?")) {
        try {
            await deleteDoc(doc(db, "messages", id));
            const card = document.getElementById(`msg-card-${id}`);
            if (card) card.remove();
            
            const container = document.getElementById('inbox-messages-container');
            if (container && container.children.length === 0) {
                container.innerHTML = `<p style="color: #666; font-style: italic; margin: 0;">No messages received yet.</p>`;
            }
        } catch (error) {
            alert("Could not remove record: " + error.message);
        }
    }
};

window.handleMessageSubmission = async function(event) {
    event.preventDefault();
    const nameInput = document.getElementById('recruiter-name');
    const emailInput = document.getElementById('recruiter-email');
    const messageInput = document.getElementById('recruiter-msg');
    const submitBtn = event.target.querySelector('button[type="submit"]');
    if (!nameInput || !emailInput || !messageInput) return;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "Transmitting... ⏳";
    }

    try {
        await addDoc(collection(db, "messages"), {
            name,
            email,
            message,
            timestamp: serverTimestamp()
        });

        alert("📨 Message sent successfully! It has been securely logged in the administrator inbox stream.");
        event.target.reset();

        if (auth.currentUser && window.loadRecruiterMessages) {
            window.loadRecruiterMessages();
        }
    } catch (error) {
        console.error("Database submission write crash error:", error);
        alert("Transmission Failed: " + error.message);
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = "Send Secure Message";
        }
    }
};

export function initAuthListener(getActiveView) {
    onAuthStateChanged(auth, async (user) => {
        const authGate = document.getElementById('auth-gate');
        const secureContact = document.getElementById('secure-contact-container');
        
        if (user) {
            if (authGate) authGate.style.display = 'none';
            if (secureContact) {
                secureContact.innerHTML = securedContactHTML;
                secureContact.style.display = 'block';
                if (window.loadRecruiterMessages) window.loadRecruiterMessages();
            }
        } else {
            if (secureContact) {
                secureContact.style.display = 'none';
                secureContact.innerHTML = '';
            }
            if (authGate) authGate.style.display = 'block';
        }
        
        if (window.switchView) window.switchView(getActiveView());
    });
}
