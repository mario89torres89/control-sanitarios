// Estado del sistema para cada categoría
const state = {
    women: { status: 'GREEN', user: null, pass: null, start: null, timer: null },
    men: { status: 'GREEN', user: null, pass: null, start: null, timer: null }
};

let history = JSON.parse(localStorage.getItem('bathroomHistory')) || [];

function init() {
    updateHistoryTable();
    checkRecoverSession('women');
    checkRecoverSession('men');
}

function checkRecoverSession(type) {
    const saved = JSON.parse(localStorage.getItem(`session_${type}`));
    if (saved) {
        setRed(type, saved.user, saved.pass, new Date(saved.start));
    }
}

function handleAction(type) {
    const userInp = document.getElementById(`user-${type}`).value.trim();
    const passInp = document.getElementById(`pass-${type}`).value.trim();

    if (!userInp || !passInp) {
        alert("Campos obligatorios");
        return;
    }

    if (state[type].status === 'GREEN') {
        setRed(type, userInp, passInp, new Date());
    } else {
        if (userInp === state[type].user && passInp === state[type].pass) {
            setGreen(type);
        } else {
            alert("Usuario o contraseña incorrectos");
        }
    }
}

function setRed(type, user, pass, start) {
    state[type] = { status: 'RED', user, pass, start, timer: null };
    localStorage.setItem(`session_${type}`, JSON.stringify({ user, pass, start }));

    // Interfaz
    const section = document.getElementById(`section-${type}`);
    section.className = `gender-section status-red`;
    section.querySelector('.status-indicator').innerText = 'OCUPADO';
    
    document.getElementById(`timer-${type}`).classList.remove('hidden');
    document.getElementById(`user-display-${type}`).classList.remove('hidden');
    document.getElementById(`user-display-${type}`).querySelector('span').innerText = user;
    document.getElementById(`btn-${type}`).innerText = 'Registrar Regreso';

    // Limpiar inputs
    document.getElementById(`user-${type}`).value = "";
    document.getElementById(`pass-${type}`).value = "";

    startTimer(type);
}

function setGreen(type) {
    const end = new Date();
    const duration = formatDuration(state[type].start, end);

    // Guardar registro
    history.unshift({
        type: type === 'women' ? 'MUJER' : 'HOMBRE',
        user: state[type].user,
        start: state[type].start.toLocaleTimeString(),
        end: end.toLocaleTimeString(),
        duration
    });

    localStorage.setItem('bathroomHistory', JSON.stringify(history));
    localStorage.removeItem(`session_${type}`);

    // Limpiar temporizador
    clearInterval(state[type].timer);

    // Reset estado
    state[type] = { status: 'GREEN', user: null, pass: null, start: null, timer: null };

    // Interfaz
    const section = document.getElementById(`section-${type}`);
    section.className = `gender-section status-green`;
    section.querySelector('.status-indicator').innerText = 'DISPONIBLE';
    
    document.getElementById(`timer-${type}`).classList.add('hidden');
    document.getElementById(`user-display-${type}`).classList.add('hidden');
    document.getElementById(`btn-${type}`).innerText = 'Registrar Salida';
    
    // Limpiar inputs
    document.getElementById(`user-${type}`).value = "";
    document.getElementById(`pass-${type}`).value = "";

    updateHistoryTable();
}

function startTimer(type) {
    const timerElem = document.getElementById(`timer-${type}`);
    state[type].timer = setInterval(() => {
        const now = new Date();
        const diff = now - new Date(state[type].start);
        
        const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
        const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
        const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        
        timerElem.innerText = `${h}:${m}:${s}`;
    }, 1000);
}

function formatDuration(s, e) {
    const diff = e - s;
    const m = Math.floor(diff / 60000);
    const s_rem = Math.floor((diff % 60000) / 1000);
    return `${m}m ${s_rem}s`;
}

function updateHistoryTable() {
    const tbody = document.getElementById('history-body');
    tbody.innerHTML = "";
    history.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${item.type}</strong></td>
            <td>${item.user}</td>
            <td>${item.start}</td>
            <td>${item.end}</td>
            <td>${item.duration}</td>
        `;
        tbody.appendChild(row);
    });
}

function clearHistory() {
    if (confirm("¿Limpiar historial?")) {
        history = [];
        localStorage.removeItem('bathroomHistory');
        updateHistoryTable();
    }
}

init();
