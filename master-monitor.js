// CONFIGURACIÓN FIREBASE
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

const masterGrid = document.getElementById('master-grid');
const statsBar = document.getElementById('stats');

// --- ESCUCHAR TODAS LAS SALAS ---
onValue(ref(db, 'classrooms'), (snapshot) => {
    const classrooms = snapshot.val();
    masterGrid.innerHTML = "";
    let totalOut = 0;
    let womenOut = 0;
    let menOut = 0;

    if (classrooms) {
        Object.keys(classrooms).forEach(roomName => {
            const data = classrooms[roomName].status;
            
            const checks = [
                { key: 'women', label: 'MUJER', emoji: '🚺' },
                { key: 'men', label: 'HOMBRE', emoji: '🚹' }
            ];

            checks.forEach(sec => {
                const item = data[sec.key];
                if (item && item.status === 'RED') {
                    totalOut++;
                    if(sec.key === 'women') womenOut++; else menOut++;
                    
                    const card = document.createElement('div');
                    card.className = `master-card ${sec.key}`;
                    
                    const start = new Date(item.start);
                    const timerId = `timer-${roomName}-${sec.key}`;

                    card.innerHTML = `
                        <div class="card-header">
                            <span class="room-tag">SALA: ${roomName}</span>
                            <span style="font-size: 1.5rem;">${sec.emoji}</span>
                        </div>
                        <span class="user-name">${item.user}</span>
                        <span style="font-size: 0.8rem; opacity: 0.7;">Salió: ${start.toLocaleTimeString()}</span>
                        <span class="time-out" id="${timerId}">00:00</span>
                    `;
                    
                    masterGrid.appendChild(card);
                    startLocalTimer(start, timerId);
                }
            });
        });
    }

    if (totalOut === 0) {
        masterGrid.innerHTML = '<div class="empty-school">🏫 Todos los alumnos están en clase.</div>';
        statsBar.innerText = "Institución en orden - No hay alumnos fuera.";
    } else {
        statsBar.innerText = `TOTAL: ${totalOut} alumnos fuera (🚺 Mujeres: ${womenOut} | 🚹 Hombres: ${menOut})`;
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