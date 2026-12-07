import { collection, addDoc } from "https://gstatic.com";
import { db } from "./firebase-config.js";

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
      timestamp: new Date()
    });

    sessionStorage.setItem('visit_logged', 'true');
  } catch (err) {
    console.error('Logging error:', err);
  }
}

window.toggleConnectionAnalytics = function() {
  const panel = document.getElementById('connection-details-panel');
  if (!panel) return;
  panel.style.display = (panel.style.display === 'none' || panel.style.display === '') ? 'block' : 'none';
};

window.addEventListener('DOMContentLoaded', logVisitorSilently);
