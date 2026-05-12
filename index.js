const API_URL = 'http://localhost:3000/alumnos';

// Elementos del DOM
const form = document.getElementById('alumno-form');
const tbody = document.getElementById('alumnos-tbody');
const mensajeDiv = document.getElementById('mensaje');
const btnCancelar = document.getElementById('btn-cancelar');
const formTitle = document.getElementById('form-title');

// Event Listeners
document.addEventListener('DOMContentLoaded', obtenerAlumnos);
form.addEventListener('submit', manejarSubmit);
btnCancelar.addEventListener('click', resetearFormulario);

// --- 1. LEER (GET) ---
async function obtenerAlumnos() {
    try {
        const respuesta = await fetch(API_URL);
        if (!respuesta.ok) throw new Error('Error al obtener los datos');
        const alumnos = await respuesta.json();
        renderizarTabla(alumnos);
    } catch (error) {
        mostrarMensaje('Error al cargar la lista de alumnos', 'error');
    }
}

function renderizarTabla(alumnos) {
    tbody.innerHTML = '';
    alumnos.forEach(alumno => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${alumno.nombre} ${alumno.apellido}</td>
            <td>${alumno.edad || '-'}</td>
            <td>${alumno.email}</td>
            <td>${alumno.comision || '-'}</td>
            <td>${alumno.activo ? '✅ Sí' : '❌ No'}</td>
            <td>
                <button class="btn-edit" onclick='cargarDatosEdicion(${JSON.stringify(alumno)})'>Editar</button>
                <button class="btn-delete" onclick="eliminarAlumno('${alumno.id}')">Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// --- 2 y 3. CREAR (POST) Y ACTUALIZAR (PUT) ---
async function manejarSubmit(e) {
    e.preventDefault();

    // Obtener valores
    const id = document.getElementById('alumno-id').value;
    const nombre = document.getElementById('nombre').value.trim();
    const apellido = document.getElementById('apellido').value.trim();
    const email = document.getElementById('email').value.trim();

    // Validación básica requerida
    if (!nombre || !apellido || !email) {
        mostrarMensaje('Nombre, Apellido y Email son obligatorios', 'error');
        return;
    }

    const alumno = {
        nombre: nombre,
        apellido: apellido,
        edad: parseInt(document.getElementById('edad').value) || null,
        email: email,
        comision: document.getElementById('comision').value,
        activo: document.getElementById('activo').checked
    };

    try {
        if (id) {
            // Si hay ID, es una actualización (PUT)
            const respuesta = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(alumno)
            });
            if (!respuesta.ok) throw new Error('Error al actualizar');
            mostrarMensaje('Alumno actualizado exitosamente', 'exito');
        } else {
            // Si no hay ID, es creación (POST)
            const respuesta = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(alumno)
            });
            if (!respuesta.ok) throw new Error('Error al crear');
            mostrarMensaje('Alumno agregado exitosamente', 'exito');
        }
        
        resetearFormulario();
        obtenerAlumnos(); // Recargar tabla
    } catch (error) {
        mostrarMensaje(error.message, 'error');
    }
}

// Preparar formulario para editar
function cargarDatosEdicion(alumno) {
    document.getElementById('alumno-id').value = alumno.id;
    document.getElementById('nombre').value = alumno.nombre;
    document.getElementById('apellido').value = alumno.apellido;
    document.getElementById('edad').value = alumno.edad || '';
    document.getElementById('email').value = alumno.email;
    document.getElementById('comision').value = alumno.comision || '';
    document.getElementById('activo').checked = alumno.activo;

    formTitle.textContent = 'Editar Alumno';
    btnCancelar.classList.remove('oculto');
    window.scrollTo(0, 0); // Subir al inicio para ver el formulario
}

// --- 4. ELIMINAR (DELETE) ---
async function eliminarAlumno(id) {
    // Confirmación antes de borrar
    if (!confirm('¿Estás seguro de que deseas eliminar este alumno?')) return;

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        if (!respuesta.ok) throw new Error('Error al eliminar');
        
        mostrarMensaje('Alumno eliminado correctamente', 'exito');
        obtenerAlumnos(); // Recargar tabla
    } catch (error) {
        mostrarMensaje(error.message, 'error');
    }
}

// --- UTILIDADES ---
function resetearFormulario() {
    form.reset();
    document.getElementById('alumno-id').value = '';
    formTitle.textContent = 'Agregar Alumno';
    btnCancelar.classList.add('oculto');
}

function mostrarMensaje(texto, tipo) {
    mensajeDiv.textContent = texto;
    mensajeDiv.className = `mensaje ${tipo}`;
    mensajeDiv.classList.remove('oculto');

    // Ocultar mensaje después de 3 segundos
    setTimeout(() => {
        mensajeDiv.classList.add('oculto');
    }, 3000);
}