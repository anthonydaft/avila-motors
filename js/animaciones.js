// Muestra los elementos poco a poco al bajar por la página

const MILISEGUNDOS_ENTRE_ELEMENTOS = 100;

const elementosAnimados = document.querySelectorAll(
  ".seccion .panel, .presentacion p, .servicio > *, .mapa"
);
const paginaSinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!paginaSinMovimiento) {
  const observador = new IntersectionObserver((entradas) => {
    const visibles = entradas.filter((entrada) => entrada.isIntersecting);

    visibles.forEach((entrada, i) => {
      setTimeout(() => entrada.target.classList.add("visible"), i * MILISEGUNDOS_ENTRE_ELEMENTOS);
      observador.unobserve(entrada.target);
    });
  });

  elementosAnimados.forEach((elemento) => {
    elemento.classList.add("por-aparecer");
    observador.observe(elemento);
  });
}
