// Abre un chat de WhatsApp con el taller y el mensaje ya escrito

const TELEFONO_TALLER = "51950635988";

function abrirWhatsApp(mensaje) {
  const enlace = `https://wa.me/${TELEFONO_TALLER}?text=${encodeURIComponent(mensaje)}`;
  window.open(enlace, "_blank", "noopener");
}
