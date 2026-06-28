let currentSession = null; // Guarda la sesión activa: rol del usuario y sus datos
let currentFilter = 'all'; // Controla qué vista de estudiantes se muestra en la tabla

// Se ejecuta cuando la página termina de cargar.
// Inicializa iconos y renderiza la lista de materias disponibles.
window.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    renderSubjects();
    mostrarAlertaOrientacion();
    window.addEventListener('resize', mostrarAlertaOrientacion);
});

function mostrarAlertaOrientacion() {
    const esMovil = window.innerWidth < 900;
    const esHorizontal = window.matchMedia('(orientation: landscape)').matches;

    const mensaje = document.getElementById('orientacion-alerta');

    if (esMovil && !esHorizontal) {
        mensaje.classList.remove('hidden');
        mensaje.classList.add('flex');
    } else {
        mensaje.classList.add('hidden');
        mensaje.classList.remove('flex');
    }
}

// Rellena automáticamente el campo de acceso con una credencial de prueba.
function quickFill(code) {
    document.getElementById('access-code').value = code;
}

// Muestra un mensaje emergente (toast) en la esquina inferior derecha.
// Se usa para confirmar acciones, errores o información general.
function showToast(message, type = "success") {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    const toastIconBg = document.getElementById('toast-icon-bg');
    const toastIcon = document.getElementById('toast-icon');

    toastMsg.innerText = message;
    
    if (type === "success") {
        toastIconBg.className = "p-1 rounded-full bg-emerald-500 text-white";
        toastIcon.setAttribute('data-lucide', 'check');
    } else if (type === "error") {
        toastIconBg.className = "p-1 rounded-full bg-rose-500 text-white";
        toastIcon.setAttribute('data-lucide', 'x');
    } else {
        toastIconBg.className = "p-1 rounded-full bg-blue-500 text-white";
        toastIcon.setAttribute('data-lucide', 'info');
    }

    lucide.createIcons();
    
    toast.classList.remove('translate-y-24', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');

    setTimeout(() => {
        toast.classList.add('translate-y-24', 'opacity-0');
        toast.classList.remove('translate-y-0', 'opacity-100');
    }, 3000);
}

// Valida el código ingresado y redirige al panel correspondiente.
// Si coincide con un docente, se muestra el panel de administración.
// Si coincide con un estudiante, se muestra el boletín de notas.
function handleLogin() {
    const codeInput = document.getElementById('access-code').value.trim().toUpperCase();

    if (!codeInput) {
        showToast("Por favor ingresa un código", "error");
        return;
    }

    // Buscar si es docente
    const docente = database.docentes.find(d => d.codigo === codeInput);
    if (docente) {
        const nombreDocente = prompt('Ingresa tu nombre de docente para mostrar en la sesión:', docente.nombre);
        const displayName = nombreDocente && nombreDocente.trim() ? nombreDocente.trim() : docente.nombre;
        currentSession = { rol: 'docente', datos: { ...docente, nombre: displayName } };
        showToast(`¡Bienvenido, ${displayName}!`);
        setupDocenteDashboard();
        return;
    }

    // Buscar si es estudiante
    const estudiante = database.estudiantes.find(e => e.codigo === codeInput);
    if (estudiante) {
        currentSession = { rol: 'estudiante', datos: estudiante };
        showToast(`¡Hola, ${estudiante.nombre}!`);
        setupEstudianteDashboard(estudiante);
        return;
    }

    showToast("Código no encontrado. Pruebe DOC123 o EST456", "error");
}

// Cierra la sesión actual y regresa a la pantalla de inicio de acceso.
function logout() {
    currentSession = null;
    document.getElementById('session-info').classList.add('hidden');
    document.getElementById('docente-section').classList.add('hidden');
    document.getElementById('estudiante-section').classList.add('hidden');
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('access-code').value = '';
    showToast("Sesión cerrada correctamente", "info");
}

// Configura la interfaz del docente con su nombre, rol y los datos iniciales.
function setupDocenteDashboard() {
    document.getElementById('user-display-name').innerText = currentSession.datos.nombre;
    document.getElementById('user-display-role').innerText = "Docente - Administrador";
    document.getElementById('session-info').classList.remove('hidden');

    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('docente-section').classList.remove('hidden');

    renderStats();
    renderStudentsTable();
}

// Calcula y dibuja los indicadores rápidos del panel del docente.
// Muestra total de estudiantes, promedio general, asistencia media y cantidad de reprobados.
function renderStats() {
    const total = database.estudiantes.length;
    document.getElementById('stat-total-students').innerText = total;

    let totalNotas = 0;
    let sumAttendance = 0;
    let reprobados = 0;

    database.estudiantes.forEach(est => {
        const avg = getStudentAverage(est);
        totalNotas += avg;
        sumAttendance += est.asistencia;
        
        if (avg < 6.0 || est.asistencia < 80) {
            reprobados++;
        }
    });

    const generalAvg = total > 0 ? (totalNotas / total).toFixed(1) : "0.0";
    const avgAttendance = total > 0 ? Math.round(sumAttendance / total) : 0;

    document.getElementById('stat-general-average').innerText = generalAvg;
    document.getElementById('stat-average-attendance').innerText = `${avgAttendance}%`;
    document.getElementById('stat-failed-count').innerText = reprobados;
}

// Dibuja la lista de materias disponibles en el catálogo del docente.
function renderSubjects() {
    const list = document.getElementById('subjects-list');
    list.innerHTML = '';
    database.materias.forEach(sub => {
        list.innerHTML += `
            <div class="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                    <span class="font-medium text-sm text-slate-700">${sub.nombre}</span>
                </div>
                <div class="flex items-center gap-2">
                    <span class="text-xs text-slate-400 font-semibold uppercase">${sub.horas}</span>
                    <button onclick="deleteSubject('${sub.id}')" class="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition" title="Eliminar materia">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;
    });
    lucide.createIcons();
}

// Elimina una materia del catálogo y también limpia esa nota en todos los estudiantes.
function deleteSubject(subjectId) {
    if (!currentSession || currentSession.rol !== 'docente') {
        showToast('Solo el docente puede eliminar materias', 'error');
        return;
    }

    const subject = database.materias.find(m => m.id === subjectId);
    if (!subject) {
        showToast('Materia no encontrada', 'error');
        return;
    }

    database.materias = database.materias.filter(m => m.id !== subjectId);
    database.estudiantes.forEach(est => {
        if (subjectId in est.notas) {
            delete est.notas[subjectId];
        }
    });

    renderSubjects();
    renderStats();
    if (!document.getElementById('docente-section').classList.contains('hidden')) {
        renderStudentsTable();
    }

    showToast(`Materia ${subject.nombre} eliminada`, 'info');
}

// Calcula el promedio del estudiante usando todas las materias actuales.
function getStudentAverage(estudiante) {
    const subjectCount = database.materias.length;
    if (subjectCount === 0) return 0.0;

    let sum = 0;
    database.materias.forEach(sub => {
        sum += parseFloat(estudiante.notas[sub.id] ?? 0);
    });

    return parseFloat((sum / subjectCount).toFixed(1));
}

// Agrega una nueva materia al sistema y la extiende automáticamente a los registros existentes.
function addSubject(event) {
    event.preventDefault();

    const name = document.getElementById('subject-name').value.trim();
    const hours = document.getElementById('subject-hours').value.trim();
    const id = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '');

    if (!name || !hours) {
        showToast('Completa nombre y horas de la materia', 'error');
        return;
    }

    if (database.materias.some(m => m.id === id || m.nombre.toLowerCase() === name.toLowerCase())) {
        showToast('Esa materia ya existe', 'error');
        return;
    }

    database.materias.push({ id, nombre: name, horas: hours });
    database.estudiantes.forEach(est => {
        if (!(id in est.notas)) {
            est.notas[id] = 0;
        }
    });

    document.getElementById('subject-form').reset();
    renderSubjects();
    renderStats();
    showToast(`Materia ${name} agregada con éxito`);
}

// Cambia el filtro activo de la tabla: todos, aprobados o reprobados.
function filterStudents(filter) {
    currentFilter = filter;
    const buttons = {
        all: document.getElementById('btn-filter-all'),
        approved: document.getElementById('btn-filter-approved'),
        failed: document.getElementById('btn-filter-failed')
    };

    Object.keys(buttons).forEach(key => {
        if (key === filter) {
            buttons[key].className = buttons[key].className.replace('bg-slate-100', 'bg-blue-600 text-white').replace('bg-emerald-50 text-emerald-700', 'bg-emerald-600 text-white').replace('bg-rose-50 text-rose-700', 'bg-rose-600 text-white');
        } else {
            if (key === 'all') buttons[key].className = "px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition";
            if (key === 'approved') buttons[key].className = "px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-lg transition";
            if (key === 'failed') buttons[key].className = "px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg transition";
        }
    });

    renderStudentsTable();
}

// Genera la tabla editable de estudiantes con notas y asistencia.
function renderStudentsTable() {
    const tbody = document.getElementById('students-table-body');
    tbody.innerHTML = '';

    let filteredList = database.estudiantes;
    if (currentFilter === 'approved') {
        filteredList = database.estudiantes.filter(e => getStudentAverage(e) >= 6.0 && e.asistencia >= 80);
    } else if (currentFilter === 'failed') {
        filteredList = database.estudiantes.filter(e => getStudentAverage(e) < 6.0 || e.asistencia < 80);
    }

    if (filteredList.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center py-8 text-slate-400">No hay registros.</td></tr>`;
        return;
    }

    filteredList.forEach(est => {
        const avg = getStudentAverage(est);
        const isPassed = avg >= 6.0 && est.asistencia >= 80;
        
        tbody.innerHTML += `
            <tr class="hover:bg-slate-50/50 transition duration-150">
                <td class="py-4 px-4">
                    <div class="font-semibold text-slate-800">${est.nombre}</div>
                    <div class="text-xs text-slate-400 font-mono">${est.codigo}</div>
                </td>
                <td class="py-4 px-2 text-center">
                    <input type="number" step="0.1" min="0" max="10" value="${est.notas.math}" 
                        onchange="updateNote('${est.codigo}', 'math', this.value)" 
                        class="w-16 mx-auto p-1 bg-slate-50 border border-slate-200 rounded text-center text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                </td>
                <td class="py-4 px-2 text-center">
                    <input type="number" step="0.1" min="0" max="10" value="${est.notas.sci}" 
                        onchange="updateNote('${est.codigo}', 'sci', this.value)" 
                        class="w-16 mx-auto p-1 bg-slate-50 border border-slate-200 rounded text-center text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                </td>
                <td class="py-4 px-2 text-center">
                    <input type="number" step="0.1" min="0" max="10" value="${est.notas.hist}" 
                        onchange="updateNote('${est.codigo}', 'hist', this.value)" 
                        class="w-16 mx-auto p-1 bg-slate-50 border border-slate-200 rounded text-center text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                </td>
                <td class="py-4 px-2 text-center">
                    <input type="number" min="0" max="100" value="${est.asistencia}" 
                        onchange="updateAttendance('${est.codigo}', this.value)" 
                        class="w-16 mx-auto p-1 bg-slate-50 border border-slate-200 rounded text-center text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                </td>
                <td class="py-4 px-4 text-center">
                    <span class="text-base font-bold text-slate-800">${avg}</span>
                </td>
                <td class="py-4 px-4 text-center">
                    <span class="px-2.5 py-1 rounded-full text-xs font-bold ${isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                        ${isPassed ? 'Aprobado' : 'Reprobado'}
                    </span>
                </td>
                <td class="py-4 px-4 text-right">
                    <button onclick="deleteStudent('${est.codigo}')" class="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    lucide.createIcons();
}

// Actualiza una nota específica del estudiante cuando el docente la modifica en la tabla.
function updateNote(studentCode, mId, val) {
    const score = parseFloat(val);
    if (isNaN(score) || score < 0 || score > 10) {
        showToast("Nota inválida (0 a 10)", "error");
        renderStudentsTable();
        return;
    }
    const est = database.estudiantes.find(e => e.codigo === studentCode);
    if (est) {
        est.notas[mId] = score;
        renderStats();
        showToast(`Nota actualizada.`);
        setTimeout(() => renderStudentsTable(), 1500); 
    }
}

// Actualiza el porcentaje de asistencia de un estudiante desde la tabla editable.
function updateAttendance(studentCode, val) {
    const att = parseInt(val);
    if (isNaN(att) || att < 0 || att > 100) {
        showToast("Asistencia inválida (0-100)", "error");
        renderStudentsTable();
        return;
    }
    const est = database.estudiantes.find(e => e.codigo === studentCode);
    if (est) {
        est.asistencia = att;
        renderStats();
        showToast(`Asistencia de ${est.nombre} actualizada.`);
        setTimeout(() => renderStudentsTable(), 1500);
    }
}

// Registra un nuevo estudiante con su asistencia y notas iniciales.
function addStudent(event) {
    event.preventDefault();

    const name = document.getElementById('reg-name').value.trim();
    const code = document.getElementById('reg-code').value.trim().toUpperCase();
    const attendance = parseInt(document.getElementById('reg-attendance').value);
    const math = parseFloat(document.getElementById('reg-note-math').value);
    const sci = parseFloat(document.getElementById('reg-note-sci').value);
    const hist = parseFloat(document.getElementById('reg-note-hist').value);

    if (database.estudiantes.some(e => e.codigo === code)) {
        showToast("Ese código de matrícula ya existe", "error");
        return;
    }

    const notas = { math, sci, hist };
    database.materias.forEach(sub => {
        if (!(sub.id in notas)) {
            notas[sub.id] = 0;
        }
    });

    database.estudiantes.push({
        codigo: code,
        nombre: name,
        asistencia: attendance,
        notas
    });

    showToast(`¡Estudiante ${name} registrado con éxito!`);
    document.getElementById('student-form').reset();
    renderStats();
    renderStudentsTable();
}

// Elimina un estudiante del sistema y actualiza la tabla y los indicadores.
function deleteStudent(code) {
    database.estudiantes = database.estudiantes.filter(e => e.codigo !== code);
    showToast("Estudiante eliminado.", "info");
    renderStats();
    renderStudentsTable();
}

// Configura la vista del estudiante con su boletín, promedio y estado académico.
function setupEstudianteDashboard(estudiante) {
    document.getElementById('user-display-name').innerText = estudiante.nombre;
    document.getElementById('user-display-role').innerText = "Estudiante - Consulta";
    document.getElementById('session-info').classList.remove('hidden');

    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('estudiante-section').classList.remove('hidden');

    document.getElementById('student-name-banner').innerText = estudiante.nombre;
    document.getElementById('student-code-banner').innerText = estudiante.codigo;
    
    const avg = getStudentAverage(estudiante);
    document.getElementById('student-avg-badge').innerText = avg.toFixed(1);

    const isPassed = avg >= 6.0 && estudiante.asistencia >= 80;
    const statusBadge = document.getElementById('student-status-badge');
    
    if (isPassed) {
        statusBadge.innerText = "Aprobado";
        statusBadge.className = "px-3 py-1 bg-emerald-500 text-white rounded-full text-xs font-bold uppercase";
    } else {
        statusBadge.innerText = "Reprobado";
        statusBadge.className = "px-3 py-1 bg-rose-500 text-white rounded-full text-xs font-bold uppercase";
    }

    // Renderizar Boletín
    const listContainer = document.getElementById('student-grades-list');
    listContainer.innerHTML = '';

    database.materias.forEach(sub => {
        const grade = estudiante.notas[sub.id];
        let performanceStr = "Excelente";
        let colorClass = "text-emerald-600";

        if (grade < 6.0) { performanceStr = "Deficiente"; colorClass = "text-rose-500"; }
        else if (grade < 8.0) { performanceStr = "Suficiente"; colorClass = "text-amber-500"; }
        else if (grade < 9.5) { performanceStr = "Satisfactorio"; colorClass = "text-blue-500"; }

        listContainer.innerHTML += `
            <tr class="hover:bg-slate-100/50 transition">
                <td class="p-4">
                    <div class="font-bold text-slate-800">${sub.nombre}</div>
                    <div class="text-xs text-slate-400">Total: ${sub.horas}</div>
                </td>
                <td class="p-4 text-center">
                    <span class="text-lg font-extrabold text-slate-800">${grade.toFixed(1)}</span>
                </td>
                <td class="p-4 text-center">
                    <span class="font-semibold text-xs uppercase tracking-wide ${colorClass}">${performanceStr}</span>
                </td>
            </tr>
        `;
    });

    // Cargar círculo de asistencia
    document.getElementById('student-attendance-txt').innerText = `${estudiante.asistencia}%`;
    const strokeDashoffset = 314.16 - (314.16 * estudiante.asistencia) / 100;
    const ring = document.getElementById('attendance-ring');
    ring.setAttribute('stroke-dashoffset', strokeDashoffset);

    if (estudiante.asistencia >= 80) {
        ring.setAttribute('class', 'text-emerald-500');
    } else {
        ring.setAttribute('class', 'text-rose-500');
    }
}