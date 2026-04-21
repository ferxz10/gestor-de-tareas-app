// =============================================
//   GESTOR DE TAREAS - Lógica principal
// =============================================

// ---- Estado de la aplicación ----
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'todas';

// ---- Referencias al DOM ----
const taskInput      = document.getElementById('taskInput');
const prioritySelect = document.getElementById('prioritySelect');
const addBtn         = document.getElementById('addBtn');
const taskList       = document.getElementById('taskList');
const taskCounter    = document.getElementById('taskCounter');
const clearBtn       = document.getElementById('clearBtn');
const filterBtns     = document.querySelectorAll('.filter-btn');

// =============================================
//   FUNCIONES PRINCIPALES
// =============================================

/**
 * Agregar una nueva tarea al array y guardarlo en localStorage
 */
function addTask() {
    const text     = taskInput.value.trim();
    const priority = prioritySelect.value;

    // Validación
    if (!text) {
        taskInput.focus();
        taskInput.style.borderColor = '#ef4444';
        setTimeout(() => taskInput.style.borderColor = '', 1000);
        return;
    }

    // Crear objeto tarea
    const newTask = {
        id:        Date.now(),          // ID único
        text:      text,
        priority:  priority,
        status:    'pendiente',
        createdAt: new Date().toLocaleDateString('es-ES')
    };

    tasks.push(newTask);
    saveAndRender();

    // Limpiar input
    taskInput.value = '';
    taskInput.focus();
}

/**
 * Cambiar el estado de una tarea entre pendiente y completada
 */
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                status: task.status === 'pendiente' ? 'completada' : 'pendiente'
            };
        }
        return task;
    });
    saveAndRender();
}

/**
 * Eliminar una tarea por su ID
 */
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveAndRender();
}

/**
 * Eliminar todas las tareas completadas
 */
function clearCompleted() {
    tasks = tasks.filter(task => task.status !== 'completada');
    saveAndRender();
}

// =============================================
//   RENDERIZADO
// =============================================

/**
 * Filtrar las tareas según el filtro activo
 */
function getFilteredTasks() {
    if (currentFilter === 'todas')     return tasks;
    if (currentFilter === 'pendiente') return tasks.filter(t => t.status === 'pendiente');
    if (currentFilter === 'completada')return tasks.filter(t => t.status === 'completada');
    return tasks;
}

/**
 * Dibujar las tareas en pantalla
 */
function renderTasks() {
    const filtered = getFilteredTasks();
    taskList.innerHTML = '';

    if (filtered.length === 0) {
        taskList.innerHTML = '<li class="empty-msg">No hay tareas aquí 😊</li>';
        return;
    }

    filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.priority} ${task.status}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <input 
                type="checkbox" 
                ${task.status === 'completada' ? 'checked' : ''}
                onchange="toggleTask(${task.id})"
                title="Marcar como ${task.status === 'pendiente' ? 'completada' : 'pendiente'}"
            />
            <span class="task-text">${escapeHTML(task.text)}</span>
            <span class="badge ${task.priority}">${task.priority}</span>
            <button 
                class="delete-btn" 
                onclick="deleteTask(${task.id})"
                title="Eliminar tarea"
            >🗑️</button>
        `;

        taskList.appendChild(li);
    });
}

/**
 * Actualizar el contador de tareas pendientes
 */
function updateCounter() {
    const pending = tasks.filter(t => t.status === 'pendiente').length;
    taskCounter.textContent = `${pending} tarea${pending !== 1 ? 's' : ''} pendiente${pending !== 1 ? 's' : ''}`;
}

/**
 * Guardar en localStorage y volver a renderizar
 */
function saveAndRender() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
    updateCounter();
}

/**
 * Evitar inyección de código (seguridad básica)
 */
function escapeHTML(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// =============================================
//   EVENTOS
// =============================================

// Agregar tarea con botón
addBtn.addEventListener('click', addTask);

// Agregar tarea con Enter
taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
});

// Filtros
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// Limpiar completadas
clearBtn.addEventListener('click', clearCompleted);

// =============================================
//   INICIO
// =============================================
saveAndRender();