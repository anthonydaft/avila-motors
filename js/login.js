// Inicio de sesión: todavía no hay un servidor que valide las cuentas

const formularioAcceso = document.querySelector(".formulario-acceso");
const mensajeAcceso = formularioAcceso.querySelector("[role='status']");

formularioAcceso.addEventListener("submit", (evento) => {
  evento.preventDefault();
  mensajeAcceso.textContent = "El inicio de sesión aún no está disponible.";
});
