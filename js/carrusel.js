// Carrusel de la página de inicio (necesita js/autos.js)

const SEGUNDOS_POR_DIAPOSITIVA = 6;

const diapositivas = document.querySelectorAll(".diapositiva");
const contenedorIndicadores = document.querySelector(".indicadores");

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
    if (esActual && esAuto(video)) {
      estacionarAuto(video);
    } else if (esActual && !sinMovimiento) {
      reproducir(video);
    } else {
      video.pause();
    }
  });

  programarSiguiente();
}

function esAuto(video) {
  return video.classList.contains("video-auto");
}

// Durante un cambio de página, la salida del auto la controla js/autos.js
function cambiandoPagina() {
  return document.body.classList.contains("cambiando-pagina");
}

function programarSiguiente() {
  clearTimeout(temporizador);

  if (!sinMovimiento) {
    temporizador = setTimeout(pasarASiguiente, SEGUNDOS_POR_DIAPOSITIVA * 1000);
  }
}

function pasarASiguiente() {
  if (cambiandoPagina()) {
    return;
  }

  const anterior = posicionActual;
  const video = diapositivas[anterior].querySelector("video");
  const siguiente = (anterior + 1) % diapositivas.length;

  if (!esAuto(video)) {
    mostrarDiapositiva(siguiente);
    return;
  }

  // El auto sale antes de cambiar, salvo que ya se haya elegido otra diapositiva
  sacarAuto(video, () => {
    if (posicionActual === anterior && video.dataset.saliendo && !cambiandoPagina()) {
      mostrarDiapositiva(siguiente);
    }
  });
}

mostrarDiapositiva(0);
