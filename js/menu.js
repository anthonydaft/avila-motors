// Menú desplegable para celulares y tablets

const botonMenu = document.querySelector(".menu-boton");
const menu = document.querySelector(".menu");

function cambiarMenu(abierto) {
  menu.classList.toggle("abierto", abierto);
  botonMenu.setAttribute("aria-expanded", abierto);
  botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
}

function menuAbierto() {
  return menu.classList.contains("abierto");
}

botonMenu.addEventListener("click", () => {
  cambiarMenu(!menuAbierto());
});

// Se cierra con la tecla Escape
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && menuAbierto()) {
    cambiarMenu(false);
    botonMenu.focus();
  }
});

// Se cierra al pulsar fuera del encabezado
document.addEventListener("click", (evento) => {
  if (!evento.target.closest(".encabezado")) {
    cambiarMenu(false);
  }
});

// Se cierra al pasar a una pantalla grande, donde el menú siempre está visible
window.matchMedia("(min-width: 1024px)").addEventListener("change", () => {
  cambiarMenu(false);
});
