// Carrusel de la página de inicio

const SEGUNDOS_POR_DIAPOSITIVA = 6;

const diapositivas = document.querySelectorAll(".diapositiva");
const contenedorIndicadores = document.querySelector(".indicadores");
const carruselSinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let posicionActual = 0;
let temporizador;

function crearIndicador(posicion) {
  const indicador = document.createElement("button");
  indicador.type = "button";
  indicador.setAttribute("aria-label", `Ir a la diapositiva ${posicion + 1}`);
  indicador.addEventListener("click", () => mostrarDiapositiva(posicion));
  contenedorIndicadores.append(indicador);
  return indicador;
}

const indicadores = Array.from(diapositivas, (_, posicion) => crearIndicador(posicion));

function mostrarDiapositiva(posicion) {
  posicionActual = posicion;

  diapositivas.forEach((diapositiva, i) => {
    const esActual = i === posicionActual;
    const video = diapositiva.querySelector("video");

    diapositiva.classList.toggle("activa", esActual);

    if (esActual) {
      indicadores[i].setAttribute("aria-current", "true");
    } else {
      indicadores[i].removeAttribute("aria-current");
    }

    // Solo se reproduce el video visible
    if (esActual && !carruselSinMovimiento) {
      video.play().catch(() => {
        // El navegador puede bloquear la reproducción automática
      });
    } else {
      video.pause();
    }
  });

  programarSiguiente();
}

function programarSiguiente() {
  clearTimeout(temporizador);

  if (carruselSinMovimiento) {
    return;
  }

  const siguiente = (posicionActual + 1) % diapositivas.length;
  temporizador = setTimeout(() => mostrarDiapositiva(siguiente), SEGUNDOS_POR_DIAPOSITIVA * 1000);
}

mostrarDiapositiva(0);
