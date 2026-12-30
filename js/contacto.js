// GitHub Pages no procesa formularios: el mensaje se envía por WhatsApp,
// igual que las consultas de productos (js/compra.js).
document.querySelector("form[name='contacto']").addEventListener("submit", e => {
    e.preventDefault();

    const datos = new FormData(e.target);
    const mensaje = `Hola, soy ${datos.get("Nombre")} ${datos.get("Apellido")} ` +
                    `(${datos.get("Correo")}).\n${datos.get("Mensaje")}`;

    window.open("https://api.whatsapp.com/send?phone=51950635988&text=" +
                encodeURIComponent(mensaje), "_blank");
});
