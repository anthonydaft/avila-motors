// Autos de fondo (necesita js/menu.js): el auto entra y se estaciona al abrir la página,
// y sale de la plaza antes de pasar a la siguiente.
//
// Todos los videos de videos/autos/ comparten los mismos tiempos:
//   0.0 s - 1.4 s   el auto llega
//   1.4 s - 3.0 s   el auto está estacionado
//   3.0 s - 4.2 s   el auto se va

const SEGUNDO_ESTACIONADO = 2.6;
const SEGUNDO_SALIDA = 2.9;
const ESPERA_MAXIMA = 2000; // milisegundos, por si el video no puede reproducirse

const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function reproducir(video) {
  video.play().catch(() => {
    // El navegador puede bloquear la reproducción automática
  });
}

function estacionarAuto(video) {
  delete video.dataset.saliendo;

  if (sinMovimiento) {
    video.pause();
    video.currentTime = SEGUNDO_ESTACIONADO;
    return;
  }

  video.currentTime = 0;
  reproducir(video);
}

function sacarAuto(video, alTerminar) {
  let terminado = false;

  function terminar() {
    if (!terminado) {
      terminado = true;
      alTerminar();
    }
  }

  video.dataset.saliendo = "si";

  // Si todavía está llegando, se adelanta hasta el momento de salir
  if (video.currentTime < SEGUNDO_ESTACIONADO) {
    video.currentTime = SEGUNDO_SALIDA;
  }

  video.addEventListener("ended", terminar, { once: true });
  setTimeout(terminar, ESPERA_MAXIMA);
  reproducir(video);
}

// Detiene cada auto cuando ya está estacionado
document.querySelectorAll(".video-auto").forEach((video) => {
  video.addEventListener("timeupdate", () => {
    if (!video.dataset.saliendo && video.currentTime >= SEGUNDO_ESTACIONADO) {
      video.pause();
    }
  });
});


// Cambio de página
// ---------------------------------------------------------------------------

function autoVisible() {
  return document.querySelector(".fondo .video-auto, .diapositiva.activa .video-auto");
}

function cambiaDePagina(enlace) {
  const destino = new URL(enlace.href);

  return destino.origin === location.origin
    && destino.pathname !== location.pathname
    && enlace.target !== "_blank";
}

document.addEventListener("click", (evento) => {
  const enlace = evento.target.closest("a[href]");
  const abreOtraPestana = evento.ctrlKey || evento.metaKey || evento.shiftKey;
  const auto = autoVisible();

  if (!enlace || abreOtraPestana || sinMovimiento || !auto || !cambiaDePagina(enlace)) {
    return;
  }

  evento.preventDefault();

  // Evita que un segundo clic reinicie la salida
  if (document.body.classList.contains("cambiando-pagina")) {
    return;
  }

  cambiarMenu(false); // en celulares, el menú abierto taparía al auto
  document.body.classList.add("cambiando-pagina");
  sacarAuto(auto, () => {
    location.href = enlace.href;
  });
});

// Al volver con el botón "atrás", el navegador puede mostrar la página ya vacía
window.addEventListener("pageshow", (evento) => {
  const auto = autoVisible();

  if (evento.persisted && auto) {
    document.body.classList.remove("cambiando-pagina");
    estacionarAuto(auto);
  }
});

const autoDeFondo = document.querySelector(".fondo .video-auto");

if (autoDeFondo) {
  estacionarAuto(autoDeFondo);
}
