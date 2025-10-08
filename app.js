/* ===================== CONFIGURACIÓN ===================== */
const BASE = "https://todoapitest.juansegaliz.com/Todos";
document.getElementById("api-url").textContent = BASE;

/* Helpers */
const el = (id) => document.getElementById(id);
const todosContainer = el("todos-container");
const totalSpan = el("total");
const formMsg = el("form-msg");
const listMsg = el("list-msg");
let currentCompleted = false;
let todosCache = [];
let currentFilter = 'all';

/* ===================== CRUD ===================== */
async function fetchTodos() {
  showLoading();
  hideMessage(listMsg);
  
  try {
    const res = await fetch(BASE);
    if (!res.ok) throw new Error("Error al obtener todos");

    const data = await res.json();
    console.log("Respuesta API:", data);

    const items = data.data || [];
    todosCache = items;

    if (!Array.isArray(items) || items.length === 0) {
      showEmptyState();
      return;
    }

    renderTodos(items);
  } catch (err) {
    showError(err.message);
  }
}

async function createTodo(payload) {
  showMessage(formMsg, "Guardando...", "info");
  
  try {
    const res = await fetch(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    
    if (!res.ok) throw new Error("Error al crear tarea");
    
    await res.json();
    showMessage(formMsg, "✅ Tarea creada correctamente", "success");
    await fetchTodos();
    resetForm();
  } catch (err) {
    showMessage(formMsg, `❌ ${err.message}`, "error");
  }
}

async function updateTodo(id, payload) {
  showMessage(formMsg, "Actualizando...", "info");
  
  try {
    const res = await fetch(`${BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    
    if (!res.ok) throw new Error("Error al actualizar tarea");
    
    await res.json();
    showMessage(formMsg, "✅ Tarea actualizada correctamente", "success");
    await fetchTodos();
    resetForm();
  } catch (err) {
    showMessage(formMsg, `❌ ${err.message}`, "error");
  }
}

async function deleteTodo(id) {
  const todo = todosCache.find(t => t.id === id);
  const todoName = todo ? todo.title : 'esta tarea';
  
  if (!confirm(`¿Estás seguro de que quieres eliminar "${todoName}"?`)) return;
  
  showMessage(listMsg, "Eliminando...", "info");
  
  try {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
    
    if (res.status === 204) {
      showMessage(listMsg, "✅ Tarea eliminada correctamente", "success");
      await fetchTodos();
      return;
    }
    
    const data = await res.json().catch(() => ({}));
    
    if (data.code === 200) {
      showMessage(listMsg, "✅ Tarea eliminada correctamente", "success");
      await fetchTodos();
    } else {
      throw new Error(data.messages?.[0] || "Error al eliminar tarea");
    }
  } catch (err) {
    showMessage(listMsg, `❌ ${err.message}`, "error");
  }
}

/* ===================== RENDER ===================== */
function renderTodos(items) {
  const filteredItems = filterTodos(items);
  todosContainer.innerHTML = "";
  totalSpan.textContent = `${filteredItems.length} tareas`;

  if (filteredItems.length === 0) {
    showEmptyState();
    return;
  }

  filteredItems.forEach((item) => {
    const todoElement = createTodoElement(item);
    todosContainer.appendChild(todoElement);
  });
}

function filterTodos(items) {
  switch (currentFilter) {
    case 'completed':
      return items.filter(item => item.isCompleted);
    case 'pending':
      return items.filter(item => !item.isCompleted);
    case 'all':
    default:
      return items;
  }
}

function createTodoElement(item) {
  const div = document.createElement("div");
  div.className = `todo-item ${item.isCompleted ? 'completed' : ''}`;
  
  div.innerHTML = `
    <div class="d-flex justify-content-between align-items-start">
      <div class="flex-grow-1">
        <h5 class="todo-title">${escapeHtml(item.title || "Sin título")}</h5>
        ${item.description ? `<p class="todo-description">${escapeHtml(item.description)}</p>` : ''}
        <div class="todo-meta">
          <span class="badge ${item.isCompleted ? 'bg-success' : 'bg-warning'}">
            <i class="fas ${item.isCompleted ? 'fa-check-circle' : 'fa-clock'} me-1"></i>
            ${item.isCompleted ? "Completada" : "Pendiente"}
          </span>
          <small class="text-muted">
            <i class="fas fa-hashtag me-1"></i>ID: ${item.id}
          </small>
        </div>
      </div>
      <div class="todo-actions">
        <button class="btn btn-outline-primary btn-sm" onclick="viewTodoDetails(${item.id})" title="Ver detalles">
          <i class="fas fa-eye"></i>
        </button>
        <button class="btn btn-outline-warning btn-sm" onclick="editItemById(${item.id})" title="Editar">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn btn-outline-danger btn-sm" onclick="deleteTodo(${item.id})" title="Eliminar">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>
  `;
  
  return div;
}

/* ===================== UI HELPERS ===================== */
function showLoading() {
  todosContainer.innerHTML = `
    <div class="text-center py-5">
      <div class="spinner-border text-primary mb-3" role="status">
        <span class="visually-hidden">Cargando...</span>
      </div>
      <p class="text-muted">Cargando tus tareas...</p>
    </div>
  `;
}

function showEmptyState() {
  let icon, message, description;
  
  switch (currentFilter) {
    case 'completed':
      icon = 'fa-check-circle';
      message = 'No hay tareas completadas';
      description = '¡Completa algunas tareas para verlas aquí!';
      break;
    case 'pending':
      icon = 'fa-clock';
      message = 'No hay tareas pendientes';
      description = '¡Excelente trabajo! Todas las tareas están completadas.';
      break;
    default:
      icon = 'fa-clipboard-list';
      message = 'No hay tareas';
      description = 'Comienza creando tu primera tarea usando el formulario.';
  }
  
  todosContainer.innerHTML = `
    <div class="empty-state">
      <i class="fas ${icon} text-muted"></i>
      <h4>${message}</h4>
      <p class="text-muted">${description}</p>
    </div>
  `;
  totalSpan.textContent = "0 tareas";
}

function showError(message) {
  todosContainer.innerHTML = `
    <div class="alert alert-danger">
      <i class="fas fa-exclamation-triangle me-2"></i>
      ${message}
      <button class="btn btn-sm btn-outline-danger mt-2" onclick="fetchTodos()">
        <i class="fas fa-redo me-1"></i>Reintentar
      </button>
    </div>
  `;
}

function showMessage(element, message, type) {
  const icon = element.querySelector('i');
  const text = element.querySelector('.message-text');
  
  element.style.display = 'block';
  text.textContent = message;
  
  // Remover clases anteriores
  element.classList.remove('alert-light', 'alert-info', 'alert-success', 'alert-danger');
  
  // Agregar clases según el tipo
  switch (type) {
    case 'success':
      element.classList.add('alert-success');
      icon.className = 'fas fa-check-circle me-2';
      break;
    case 'error':
      element.classList.add('alert-danger');
      icon.className = 'fas fa-exclamation-circle me-2';
      break;
    case 'info':
      element.classList.add('alert-info');
      icon.className = 'fas fa-info-circle me-2';
      break;
    default:
      element.classList.add('alert-light');
      icon.className = 'fas fa-info-circle me-2';
  }
}

function hideMessage(element) {
  element.style.display = 'none';
}

/* ===================== FORM ===================== */
function editItemById(id) {
  const item = todosCache.find(t => t.id === id);
  if (item) editItem(item);
}

function editItem(item) {
  el("form-title").innerHTML = `<i class="fas fa-edit me-2 text-warning"></i>Editar Tarea`;
  el("edit-id").value = item.id;
  el("title").value = item.title ?? "";
  el("desc").value = item.description ?? "";
  currentCompleted = !!item.isCompleted;
  
  updateToggleButton();
  hideMessage(formMsg);
  
  // Scroll suave al formulario
  el("form-title").scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetForm() {
  el("form-title").innerHTML = `<i class="fas fa-plus-circle me-2 text-primary"></i>Crear Nueva Tarea`;
  el("edit-id").value = "";
  el("title").value = "";
  el("desc").value = "";
  currentCompleted = false;
  
  updateToggleButton();
  hideMessage(formMsg);
}

function updateToggleButton() {
  const toggleBtn = el("toggle-completed");
  const icon = toggleBtn.querySelector("i");
  const text = toggleBtn.querySelector(".status-text");
  
  if (currentCompleted) {
    icon.className = "fas fa-check-circle me-2";
    text.textContent = "Completada";
    toggleBtn.classList.add("completed");
  } else {
    icon.className = "fas fa-clock me-2";
    text.textContent = "Pendiente";
    toggleBtn.classList.remove("completed");
  }
}

function viewTodoDetails(id) {
  const item = todosCache.find(t => t.id === id);
  if (item) {
    alert(`📋 Detalles de la Tarea:\n\n` +
          `Título: ${item.title}\n` +
          `Descripción: ${item.description || 'Sin descripción'}\n` +
          `Estado: ${item.isCompleted ? 'Completada' : 'Pendiente'}\n` +
          `ID: ${item.id}`);
  }
}

/* ===================== EVENTOS ===================== */
function setupEventListeners() {
  // Toggle estado
  el("toggle-completed").addEventListener("click", () => {
    currentCompleted = !currentCompleted;
    updateToggleButton();
  });

  // Reset form
  el("reset-btn").addEventListener("click", resetForm);

  // Refresh list
  el("refresh").addEventListener("click", fetchTodos);

  // Save todo
  el("save-btn").addEventListener("click", handleSaveTodo);

  // Filtros
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Remover active de todos los botones
      document.querySelectorAll('[data-filter]').forEach(b => 
        b.classList.remove('active')
      );
      // Agregar active al botón clickeado
      e.target.classList.add('active');
      // Actualizar filtro actual
      currentFilter = e.target.dataset.filter;
      // Re-renderizar
      renderTodos(todosCache);
    });
  });

  // Enter key en el formulario
  el("title").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSaveTodo();
    }
  });
}

async function handleSaveTodo() {
  const id = el("edit-id").value.trim();
  const title = el("title").value.trim();
  const desc = el("desc").value.trim();
  
  if (!title) {
    showMessage(formMsg, "❌ El título es obligatorio", "error");
    el("title").focus();
    return;
  }

  const payload = { 
    title, 
    description: desc, 
    isCompleted: currentCompleted 
  };

  try {
    if (id) {
      await updateTodo(id, payload);
    } else {
      await createTodo(payload);
    }
  } catch (error) {
    showMessage(formMsg, `❌ Error: ${error.message}`, "error");
  }
}

/* ===================== UTILIDADES ===================== */
function escapeHtml(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ===================== INICIALIZACIÓN ===================== */
function initApp() {
  console.log("🚀 Inicializando Todo App con Bootstrap...");
  setupEventListeners();
  updateToggleButton();
  fetchTodos();
}

// Inicializar cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", initApp);