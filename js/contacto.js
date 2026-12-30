// Envía el formulario de contacto por WhatsApp (necesita js/whatsapp.js)

const formularioContacto = document.querySelector(".formulario-contacto");

formularioContacto.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const datos = new FormData(formularioContacto);
  const nombreCompleto = `${datos.get("nombre")} ${datos.get("apellido")}`;

  abrirWhatsApp(`Hola, soy ${nombreCompleto} (${datos.get("correo")}).\n${datos.get("mensaje")}`);
});
