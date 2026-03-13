// 1. CONFIGURACIÓN DE FIREBASE (MISMO QUE SCRIPT.JS)
const firebaseConfig = {
    apiKey: "AIzaSyAWEgUnM38JP3z0qooz3hrF-KsFvnETu6c",
    authDomain: "control-sanitarios.firebaseapp.com",
    databaseURL: "https://control-sanitarios-default-rtdb.firebaseio.com",
    projectId: "control-sanitarios",
    storageBucket: "control-sanitarios.firebasestorage.app",
    messagingSenderId: "130266912337",
    appId: "1:130266912337:web:ef156ff2629e81df684a70",
    measurementId: "G-83G84JLCH3"
};

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-database.js";

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const monitorList = document.getElementById('big-live-list');

// --- ESCUCHAR CAMBIOS ---
onValue(ref(db, 'status'), (snapshot) => {
    const data = snapshot.val();
    monitorList.innerHTML = "";
    let count = 0;

    const sections = [
        { key: 'women', label: 'MUJER', emoji: '🚺' },
        { key: 'men', label: 'HOMBRE', emoji: '🚹' }
    ];

    sections.forEach(sec => {
        const item = data[sec.key];
        if (item.status === 'RED') {
            count++;
            const div = document.createElement('div');
            div.className = `big-item ${sec.key}`;
            
            // Calculamos el tiempo transcurrido
            const start = new Date(item.start);
            
            div.innerHTML = `
                <div class="user-info">
                    <span class="emoji">${sec.emoji}</span>
                    <div style="text-align: left;">
                        <div class="user-name">${item.user}</div>
                        <div style="font-size: 1rem; color: #666;">Salida: ${start.toLocaleTimeString()}</div>
                    </div>
                </div>
                <div class="time-elapsed" id="timer-${sec.key}">00:00</div>
            `;
            
            monitorList.appendChild(div);
            startLocalTimer(start, `timer-${sec.key}`);
        }
    });

    if (count === 0) {
        monitorList.innerHTML = '<div class="empty-monitor">Todos los alumnos están en el aula.</div>';
    }
});

function startLocalTimer(start, elementId) {
    setInterval(() => {
        const elem = document.getElementById(elementId);
        if (!elem) return;
        const now = new Date();
        const diff = now - start;
        const m = Math.floor(diff / 60000).toString().padStart(2, '0');
        const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        elem.innerText = `${m}:${s}`;
    }, 1000);
}