// ================================
// Clase Message
// ================================
class Message {
  constructor(nombre, email, texto, prioridad) {
    this.nombre = nombre;
    this.email = email;
    this.texto = texto;
    this.prioridad = prioridad;
    this.fecha = new Date().toLocaleString();
    this.leido = false;
  }
}

// ================================
// Variables globales
// ================================
let tickets = [];

const form = document.getElementById("ticketForm");
const msgError = document.getElementById("msgError");
const ticketList = document.getElementById("ticketList");
const filtroPrioridad = document.getElementById("filtroPrioridad");
const buscarTexto = document.getElementById("buscarTexto");
const contadorUrgentes = document.getElementById("contadorUrgentes");

// Cargar LocalStorage
if (localStorage.getItem("tickets")) {
  tickets = JSON.parse(localStorage.getItem("tickets"));
  renderTickets();
}

// ================================
// Validación del formulario
// ================================
function validarFormulario(nombre, email, mensaje) {
  msgError.classList.add("d-none");

  if (nombre.length < 3) {
    mostrarError("El nombre debe tener al menos 3 caracteres.");
    return false;
  }
  if (!email.includes("@") || !email.includes(".")) {
    mostrarError("El email no es válido.");
    return false;
  }
  if (mensaje.length < 10) {
    mostrarError("El mensaje debe tener al menos 10 caracteres.");
    return false;
  }
  return true;
}

function mostrarError(texto) {
  msgError.textContent = texto;
  msgError.classList.remove("d-none");
}

// ================================
// Evento submit
// ================================
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const email = document.getElementById("email").value.trim();
  const prioridad = document.getElementById("prioridad").value;
  const mensaje = document.getElementById("mensaje").value.trim();

  if (!validarFormulario(nombre, email, mensaje)) return;

  // Control de flujo: contar palabras usando FOR
  let contadorPalabras = 0;
  const palabras = mensaje.split(" ");
  for (let palabra of palabras) contadorPalabras++;

  console.log("Palabras:", contadorPalabras);

  // Crear ticket
  const ticket = new Message(nombre, email, mensaje, prioridad);
  tickets.unshift(ticket);

  guardar();
  renderTickets();

  form.reset();
});

// ================================
// Renderizar tickets
// ================================
function renderTickets() {
  ticketList.innerHTML = "";
  let urgentes = 0;

  tickets.forEach((t, index) => {
    // Control de flujo SWITCH para estilos
    let clasePrioridad = "";
    switch (t.prioridad) {
      case "alta": clasePrioridad = "alta"; urgentes++; break;
      case "baja": clasePrioridad = "baja"; break;
      default: clasePrioridad = "normal";
    }

    let cssLeido = t.leido ? "leido" : "";

    const div = document.createElement("div");
    div.className = `ticket ${clasePrioridad} ${cssLeido}`;

    div.innerHTML = `
      <h5>${t.nombre} <small class="text-muted">(${t.fecha})</small></h5>
      <p>${t.texto}</p>

      <button class="btn btn-sm btn-success me-2" onclick="marcarLeido(${index})">
        ${t.leido ? "No leído" : "Marcar leído"}
      </button>

      <button class="btn btn-sm btn-danger" onclick="eliminar(${index})">
        Eliminar
      </button>
    `;

    ticketList.appendChild(div);
  });

  contadorUrgentes.textContent = urgentes;
}

// ================================
// Acciones
// ================================
function eliminar(i) {
  tickets.splice(i, 1);
  guardar();
  renderTickets();
}

function marcarLeido(i) {
  tickets[i].leido = !tickets[i].leido;
  guardar();
  renderTickets();
}

// ================================
// Filtros
// ================================
filtroPrioridad.addEventListener("change", aplicarFiltros);
buscarTexto.addEventListener("keyup", aplicarFiltros);

function aplicarFiltros() {
  ticketList.innerHTML = "";
  const filtro = filtroPrioridad.value;
  const txt = buscarTexto.value.toLowerCase();

  tickets
    .filter(t =>
      (filtro === "todas" || t.prioridad === filtro) &&
      t.texto.toLowerCase().includes(txt)
    )
    .forEach((t, index) => {
      const div = document.createElement("div");
      div.className = `ticket ${t.prioridad} ${t.leido ? "leido" : ""}`;
      div.innerHTML = `
        <h5>${t.nombre} <small>${t.fecha}</small></h5>
        <p>${t.texto}</p>
      `;
      ticketList.appendChild(div);
    });
}

// ================================
// Guardar LocalStorage
// ================================
function guardar() {
  localStorage.setItem("tickets", JSON.stringify(tickets));
}
