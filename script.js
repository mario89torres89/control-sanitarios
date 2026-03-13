// 1. CONFIGURACIÓN DE FIREBASE (CONECTADO A TU PROYECTO)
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

// 2. IMPORTAR MÓDULOS DE FIREBASE (Versión 12.10.0)
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getDatabase, ref, set, onValue, push, remove } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-database.js";

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// --- IDENTIFICADOR DE SALA ---
const urlParams = new URLSearchParams(window.location.search);
const classroomID = urlParams.get('room');

if (!classroomID) {
    // Mostrar selector si no hay sala
    const overlay = document.getElementById('room-selector');
    const grid = document.getElementById('room-grid');
    const rooms = ['1A', '1B', '1C', '1D', '2A', '2B', '2C', '2D', '3A', '3B', '3C', '3D'];
    
    rooms.forEach(room => {
        const btn = document.createElement('button');
        btn.className = 'btn-room';
        btn.innerText = room;
        btn.onclick = () => {
            window.location.search = `?room=${room}`;
        };
        grid.appendChild(btn);
    });
    overlay.classList.remove('hidden');
} else {
    // Ocultar selector y cargar app
    document.getElementById('room-selector').classList.add('hidden');
    document.querySelector('h1').innerText += ` - ${classroomID}`;
}

// Rutas dinámicas en la base de datos
const statusPath = `classrooms/${classroomID || 'General'}/status`;
const historyPath = `classrooms/${classroomID || 'General'}/history`;

// Estado local para los temporizadores
const localState = {
    women: { timer: null, start: null },
    men: { timer: null, start: null }
};

// --- ESCUCHAR CAMBIOS EN TIEMPO REAL ---
onValue(ref(db, statusPath), (snapshot) => {
    const data = snapshot.val();
    if (data) {
        updateUI('women', data.women);
        updateUI('men', data.men);
        updateLiveLogger(data);
    } else {
        // Inicializar sala si no existe
        set(ref(db, statusPath), {
            women: { status: 'GREEN', user: '', pass: '', start: '' },
            men: { status: 'GREEN', user: '', pass: '', start: '' }
        });
    }
});

function updateLiveLogger(data) {
    const liveList = document.getElementById('live-list');
    liveList.innerHTML = "";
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
            div.className = `live-item ${sec.key}`;
            div.innerHTML = `
                <span class="emoji">${sec.emoji}</span>
                <span class="user-name">${item.user}</span>
                <span class="type">${sec.label}</span>
                <span class="start-time">Salió: ${new Date(item.start).toLocaleTimeString()}</span>
            `;
            liveList.appendChild(div);
        }
    });

    if (count === 0) {
        liveList.innerHTML = '<p class="empty-msg">No hay alumnos fuera en este momento.</p>';
    }
}

onValue(ref(db, historyPath), (snapshot) => {
    const data = snapshot.val();
    const historyBody = document.getElementById('history-body');
    historyBody.innerHTML = "";
    
    if (data) {
        const records = Object.values(data).reverse();
        records.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${item.type}</strong></td>
                <td>${item.user}</td>
                <td>${item.start}</td>
                <td>${item.end}</td>
                <td>${item.duration}</td>
            `;
            historyBody.appendChild(row);
        });
    }
});

// Contraseña Maestra para Reset
const MASTER_PASS = "ADMIN123";

// --- LÓGICA DE ACCIONES ---
window.handleAction = (type) => {
    const userInp = document.getElementById(`user-${type}`).value.trim();
    const passInp = document.getElementById(`pass-${type}`).value.trim();

    if (!userInp || !passInp) {
        alert("Campos obligatorios");
        return;
    }

    onValue(ref(db, `${statusPath}/${type}`), (snapshot) => {
        const current = snapshot.val();
        
        if (current.status === 'GREEN') {
            set(ref(db, `${statusPath}/${type}`), {
                status: 'RED',
                user: userInp,
                pass: passInp,
                start: new Date().toISOString()
            });
        } else {
            if (userInp === current.user && passInp === current.pass) {
                const start = new Date(current.start);
                const end = new Date();
                const duration = formatDuration(start, end);

                push(ref(db, historyPath), {
                    type: type === 'women' ? 'MUJER' : 'HOMBRE',
                    user: current.user,
                    start: start.toLocaleTimeString(),
                    end: end.toLocaleTimeString(),
                    duration: duration
                });

                set(ref(db, `${statusPath}/${type}`), {
                    status: 'GREEN',
                    user: '',
                    pass: '',
                    start: ''
                });
            } else {
                alert("Usuario o contraseña incorrectos");
            }
        }
    }, { onlyOnce: true });
};

window.resetAction = (type) => {
    const masterInp = prompt("Ingrese la Contraseña Maestra para resetear:");
    if (masterInp === MASTER_PASS) {
        set(ref(db, `${statusPath}/${type}`), {
            status: 'GREEN',
            user: '',
            pass: '',
            start: ''
        });
        alert("Reset exitoso");
    } else if (masterInp !== null) {
        alert("Contraseña Maestra incorrecta");
    }
};

// --- ACTUALIZACIÓN DE INTERFAZ ---
function updateUI(type, data) {
    const section = document.getElementById(`section-${type}`);
    const indicator = section.querySelector('.status-indicator');
    const timerElem = document.getElementById(`timer-${type}`);
    const userDisplay = document.getElementById(`user-display-${type}`);
    const btn = document.getElementById(`btn-${type}`);
    const resetBtn = document.getElementById(`reset-${type}`);

    clearInterval(localState[type].timer);

    if (data.status === 'RED') {
        section.className = `gender-section status-red`;
        indicator.innerText = 'OCUPADO';
        timerElem.classList.remove('hidden');
        userDisplay.classList.remove('hidden');
        userDisplay.querySelector('span').innerText = data.user;
        btn.innerText = 'Registrar Regreso';
        resetBtn.classList.remove('hidden');
        
        localState[type].start = new Date(data.start);
        startLocalTimer(type, timerElem);
    } else {
        section.className = `gender-section status-green`;
        indicator.innerText = 'DISPONIBLE';
        timerElem.classList.add('hidden');
        userDisplay.classList.add('hidden');
        btn.innerText = 'Registrar Salida';
        resetBtn.classList.add('hidden');
    }

    document.getElementById(`user-${type}`).value = "";
    document.getElementById(`pass-${type}`).value = "";
}

function startLocalTimer(type, elem) {
    localState[type].timer = setInterval(() => {
        const now = new Date();
        const diff = now - localState[type].start;
        const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
        const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
        const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        elem.innerText = `${h}:${m}:${s}`;
    }, 1000);
}

function formatDuration(start, end) {
    const diff = end - start;
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
}

window.clearHistory = () => {
    if (confirm("¿Limpiar historial sincronizado?")) {
        remove(ref(db, 'history'));
    }
};
