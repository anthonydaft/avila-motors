// Botones de las tarjetas de productos (necesita js/whatsapp.js)

document.querySelectorAll(".producto").forEach((producto) => {
  const botonFavorito = producto.querySelector(".favorito");
  const botonConsultar = producto.querySelector(".consultar");

  botonFavorito.addEventListener("click", () => {
    const esFavorito = botonFavorito.getAttribute("aria-pressed") === "true";
    botonFavorito.setAttribute("aria-pressed", !esFavorito);
  });

  botonConsultar.addEventListener("click", () => {
    const nombre = producto.querySelector("h2").textContent;
    const precio = producto.querySelector(".precio").textContent;

    abrirWhatsApp(`Hola, quisiera saber si hay stock del producto: ${nombre} (precio ${precio}).`);
  });
});
