// Ávila Racer: carrera contra el tiempo, al estilo de los juegos de 8 bits.
// Necesita pista.js, enclave.js, dibujos.js y sonido.js.

const ANCHO = 320;
const ALTO = 224;
const HORIZONTE = 104;
const DISTANCIA_VISIBLE = 130;          // segmentos que se dibujan
const MEDIA_PISTA = 1100;
const ALTURA_CAMARA = 1000;
const PROFUNDIDAD = 0.84;               // campo de visión
const Z_JUGADOR = ALTURA_CAMARA * PROFUNDIDAD;
const PASO = 1 / 60;                    // segundos por paso de simulación

const UNIDADES_POR_KMH = 48;
const VELOCIDAD_MAXIMA = 200 * UNIDADES_POR_KMH;
const VELOCIDAD_TURBO = 255 * UNIDADES_POR_KMH;
const VELOCIDAD_FUERA = 75 * UNIDADES_POR_KMH;
const SEGUNDOS_CHOQUE = 1.9;
const CLAVES_RECORD = { peru: "avila_racer_record", enclave: "avila_racer_record_enclave" };

const pantalla = document.getElementById("pantallaJuego");
const ctx = pantalla.getContext("2d");
const capaMenu = document.getElementById("menuJuego");
const capaFinal = document.getElementById("finalJuego");
const marco = document.getElementById("marcoJuego");

const paletas = { ...PALETAS, ...PALETAS_ENCLAVE };
let dibujos, autos, trafico, fondos;

// Lista de países destruidos si el visitante pasó por la Terminal del Enclave; si no, null
const marcaEnclave = leerMarcaEnclave();
let pista;

// estado: menu | salida | carrera | choque | sinTiempo | llegada | final
const juego = {
  estado: "menu", ruta: "peru", autoElegido: "cupe", emisora: 0, tresD: false, pausa: false,
  posicion: 0, x: 0, velocidad: 0, turbo: 1, tiempo: 0, puntos: 0, etapa: 0,
  reloj: 0, mensaje: "", mensajeHasta: 0, desplazamientoFondo: 0, giro: 0, rebote: 0, rivales: []
};
const teclas = { izquierda: false, derecha: false, acelerar: false, frenar: false, turbo: false };
let conDedos = window.matchMedia("(pointer: coarse)").matches;     // con controles táctiles, el auto acelera solo

const limitar = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));
const segmentoEn = (z) => pista.segmentos[limitar(Math.floor(z / LARGO_SEGMENTO), 0, pista.segmentos.length - 1)];
const leerRecord = () => Number(localStorage.getItem(CLAVES_RECORD[juego.ruta])) || 0;


// Rivales
// ---------------------------------------------------------------------------

function colocarRival(rival, distancia) {
  const tipos = juego.ruta === "enclave" ? TRAFICO_ENCLAVE : TRAFICO_PERU;
  rival.tipo = tipos[Math.floor(Math.random() * tipos.length)];
  rival.z = juego.posicion + distancia * LARGO_SEGMENTO;
  rival.x = [-0.62, 0, 0.62][Math.floor(Math.random() * 3)];
  rival.carril = rival.x;
  rival.velocidad = VELOCIDAD_MAXIMA * (0.38 + Math.random() * 0.3);
  rival.pasado = false;
}

function moverRivales(segundos) {
  const cantidad = ETAPAS[juego.etapa].trafico;
  while (juego.rivales.length < cantidad) {
    const rival = {};
    colocarRival(rival, 60 + juego.rivales.length * 26 + Math.random() * 20);
    juego.rivales.push(rival);
  }

  const finPista = (pista.meta - 40) * LARGO_SEGMENTO;
  juego.rivales.forEach((rival) => {
    if (rival.retirado) return;
    rival.z += rival.velocidad * segundos;
    // De vez en cuando cambian de carril; más seguido en las últimas etapas
    if (Math.random() < segundos * (0.05 + juego.etapa * 0.05)) rival.carril = [-0.62, 0, 0.62][Math.floor(Math.random() * 3)];
    rival.x += limitar(rival.carril - rival.x, -segundos * 0.55, segundos * 0.55);

    const delante = (rival.z - juego.posicion - Z_JUGADOR) / LARGO_SEGMENTO;
    if (!rival.pasado && delante < -1) {
      rival.pasado = true;
      if (juego.estado === "carrera") {
        juego.puntos += 100;
        SonidoJuego.adelantar();
      }
    }
    if (delante < -12 || delante > 220) {
      colocarRival(rival, DISTANCIA_VISIBLE + 10 + Math.random() * 70);
      if (rival.z > finPista) Object.assign(rival, { retirado: true, z: -1e6 });     // cerca de la meta ya no entran más
    }
  });
}


// Reglas de la carrera
// ---------------------------------------------------------------------------

function avisar(texto, segundos = 2) {
  juego.mensaje = texto;
  juego.mensajeHasta = juego.reloj + segundos;
}

const TEXTOS_RUTA = {
  peru: {
    boton: "PERÚ", menu: "Elige tu auto",
    lema: "Cruza el Perú contra el reloj y llega al taller antes de que se acabe el tiempo.",
    victoria: "Cruzaste el Perú sin quedarte en el camino. Ahora le toca un buen chequeo a tu auto."
  },
  enclave: {
    boton: "ENCLAVE", menu: "Señal del Enclave detectada",
    lema: "Sabemos que estuviste en la terminal. Ahora cruza las ciudades destruidas y llega al último taller en pie.",
    victoria: "Saliste vivo de las cinco ciudades. El último taller en pie te está esperando."
  }
};

function elegirRuta(ruta) {
  juego.ruta = ruta;
  ETAPAS = ruta === "enclave" ? etapasEnclave(marcaEnclave) : ETAPAS_PERU;
  juego.etapa = 0;
  juego.posicion = 0;
  juego.rivales = [];
  juego.emisora = CANCIONES.findIndex((cancion) => (cancion.ruta ?? "peru") === ruta);
  pista = construirPista();
  marco.classList.toggle("en-ruinas", ruta === "enclave");
  document.getElementById("lemaJuego").textContent = TEXTOS_RUTA[ruta].lema;
  document.getElementById("tituloMenu").textContent = TEXTOS_RUTA[ruta].menu;
}

function empezarCarrera() {
  SonidoJuego.preparar();
  pista = construirPista();
  Object.assign(juego, {
    estado: "salida", posicion: 0, x: 0, velocidad: 0, turbo: 1, tiempo: ETAPAS[0].tiempo, puntos: 0, etapa: 0,
    reloj: 0, mensaje: "", mensajeHasta: 0, desplazamientoFondo: 0, giro: 0, pausa: false, rivales: []
  });
  capaMenu.hidden = true;
  capaFinal.hidden = true;
  marco.classList.add("jugando");
  SonidoJuego.ponerCancion(-1);
  if (juego.ruta === "enclave") SonidoJuego.sirena();
  pantalla.focus({ preventScroll: true });
  marco.scrollIntoView({ block: "start", behavior: "smooth" });
}

function chocar() {
  juego.estado = "choque";
  juego.inicioChoque = juego.reloj;
  juego.velocidad *= 0.55;
  SonidoJuego.choque();
}

function terminar(gano) {
  juego.estado = "final";
  marco.classList.remove("jugando");
  SonidoJuego.ponerCancion(-1);
  SonidoJuego.actualizarMotor(0, 0, false);

  const puntos = Math.floor(juego.puntos);
  const record = leerRecord();
  if (puntos > record) localStorage.setItem(CLAVES_RECORD[juego.ruta], puntos);
  document.getElementById("tituloFinal").textContent = gano ? "¡LLEGASTE AL TALLER!" : "SE ACABÓ EL TIEMPO";
  document.getElementById("textoFinal").textContent = gano
    ? TEXTOS_RUTA[juego.ruta].victoria
    : `Llegaste hasta la etapa ${juego.etapa + 1}: ${ETAPAS[juego.etapa].nombre}.`;
  document.getElementById("puntosFinal").textContent = puntos.toLocaleString("es-PE");
  document.getElementById("recordFinal").textContent = puntos > record ? "¡NUEVO RÉCORD!" : `Récord: ${record.toLocaleString("es-PE")}`;
  capaFinal.hidden = false;
  document.getElementById("otraVez").focus({ preventScroll: true });
}

function conducir(segundos) {
  const auto = AUTOS[juego.autoElegido];
  const puedeManejar = juego.estado === "carrera";
  const segmento = segmentoEn(juego.posicion + Z_JUGADOR);
  const maxima = VELOCIDAD_MAXIMA * auto.velocidad;
  const proporcion = juego.velocidad / VELOCIDAD_MAXIMA;

  const conTurbo = puedeManejar && teclas.turbo && juego.turbo > 0 && juego.velocidad > maxima * 0.6;
  juego.turboActivo = conTurbo;
  juego.turbo = limitar(juego.turbo + segundos * (conTurbo ? -0.24 : 0.07), 0, 1);

  const acelera = puedeManejar && (teclas.acelerar || conTurbo || conDedos) && !teclas.frenar;
  const limite = conTurbo ? VELOCIDAD_TURBO * auto.velocidad : maxima;
  if (puedeManejar && teclas.frenar) juego.velocidad -= 8200 * segundos;
  else if (acelera && juego.velocidad < limite) juego.velocidad += (conTurbo ? 3600 : 2900) * (1.12 - juego.velocidad / (limite * 1.02)) * segundos;
  else juego.velocidad -= (juego.velocidad > limite ? 1500 : 1300) * segundos;

  // Dirección y fuerza que empuja hacia afuera en las curvas
  const direccion = puedeManejar ? Number(teclas.derecha) - Number(teclas.izquierda) : 0;
  juego.giro += limitar(direccion - juego.giro, -segundos * 9, segundos * 9);
  juego.x += juego.giro * 2.15 * segundos * Math.min(1, proporcion * 1.5);
  juego.x -= segmento.curva * proporcion * proporcion * (0.34 / auto.agarre) * segundos;
  juego.fuerzaCurva = Math.abs(segmento.curva) * proporcion;

  const fuera = Math.abs(juego.x) > 1;
  if (fuera && juego.velocidad > VELOCIDAD_FUERA) juego.velocidad -= 7500 * segundos;
  juego.rebote = juego.velocidad > 0 ? (Math.random() < (fuera ? 0.6 : 0.12) ? 1 : 0) : 0;
  juego.x = limitar(juego.x, -2.6, 2.6);
  juego.velocidad = limitar(juego.velocidad, 0, VELOCIDAD_TURBO * 1.1);

  const avance = juego.velocidad * segundos;
  juego.posicion += avance;
  juego.desplazamientoFondo += segmento.curva * avance * 0.0016;
  if (puedeManejar) juego.puntos += avance / 260 * (conTurbo ? 1.5 : 1);
}

function revisarChoques() {
  const zJugador = juego.posicion + Z_JUGADOR;
  const segmento = segmentoEn(zJugador);
  const mitadAuto = 0.17;

  for (const objeto of segmento.objetos) {
    const { sinChoque, mundo } = dibujos[objeto.dibujo];
    if (sinChoque || Math.abs(juego.x) < 0.95) continue;
    const mitad = Math.min(0.2, (mundo / MEDIA_PISTA) * 0.25);
    if (Math.abs(objeto.x - juego.x) < mitad + mitadAuto && juego.velocidad > 25 * UNIDADES_POR_KMH) {
      chocar();
      return;
    }
  }

  juego.rivales.forEach((rival) => {
    const separacion = rival.z - zJugador;
    if (separacion < -120 || separacion > 260 || Math.abs(rival.x - juego.x) > 0.34) return;
    if (juego.velocidad <= rival.velocidad) return;
    // Un toque frena y empuja; no detiene la carrera
    juego.velocidad = rival.velocidad * 0.62;
    rival.z += 420;
    juego.x += rival.x > juego.x ? -0.1 : 0.1;
    SonidoJuego.roce();
  });
}

function avanzarEtapa() {
  const actual = Math.floor((juego.posicion + Z_JUGADOR) / LARGO_SEGMENTO);
  if (actual >= pista.meta) {
    juego.estado = "llegada";
    juego.reloj = 0;
    juego.puntos += Math.ceil(juego.tiempo) * 200;
    avisar("¡META!", 5);
    SonidoJuego.ponerCancion(-1);
    SonidoJuego.victoria();
    return;
  }
  const siguiente = juego.etapa + 1;
  if (siguiente < ETAPAS.length && actual >= pista.inicios[siguiente]) {
    juego.etapa = siguiente;
    juego.tiempo += ETAPAS[siguiente].tiempo;
    juego.puntos += 1000;
    avisar(`+${ETAPAS[siguiente].tiempo} SEGUNDOS`, 3);
    SonidoJuego.control();
  }
}

function simular(segundos) {
  const antes = juego.reloj;
  juego.reloj += segundos;

  if (juego.estado === "menu") {
    // Detrás del menú, la cámara recorre la pista sola
    juego.velocidad = VELOCIDAD_MAXIMA * 0.55;
    juego.x = 0;
    conducir(segundos);
    if (juego.posicion > 2000 * LARGO_SEGMENTO) juego.posicion = 0;
    return;
  }

  if (juego.estado === "salida") {
    [0.6, 1.6, 2.6].forEach((momento) => { if (antes < momento && juego.reloj >= momento) SonidoJuego.semaforo(false); });
    if (juego.reloj >= 3.6) {
      juego.estado = "carrera";
      avisar("¡ARRANCA!", 1.2);
      SonidoJuego.semaforo(true);
      SonidoJuego.ponerCancion(juego.emisora);
    }
    moverRivales(0);
  }

  if (juego.estado === "carrera") {
    conducir(segundos);
    moverRivales(segundos);
    revisarChoques();
    avanzarEtapa();
  } else if (juego.estado === "choque") {
    const t = juego.reloj - juego.inicioChoque;
    juego.velocidad = Math.max(0, juego.velocidad - 5200 * segundos);
    juego.posicion += juego.velocidad * segundos;
    moverRivales(segundos);
    if (t >= SEGUNDOS_CHOQUE) {
      Object.assign(juego, { estado: "carrera", x: 0, velocidad: 0, giro: 0 });
      juego.rivales.forEach((rival) => { if (Math.abs(rival.z - juego.posicion - Z_JUGADOR) < 6 * LARGO_SEGMENTO) rival.z += 14 * LARGO_SEGMENTO; });
    }
  } else if (juego.estado === "sinTiempo" || juego.estado === "llegada") {
    // El auto se detiene solo antes de mostrar el resultado
    juego.velocidad = Math.max(0, juego.velocidad - 3600 * segundos);
    juego.x += (0 - juego.x) * segundos;
    juego.posicion += juego.velocidad * segundos;
    moverRivales(segundos);
    if (juego.reloj > 3.4) terminar(juego.estado === "llegada");
  }

  if (juego.estado === "carrera" || juego.estado === "choque") {
    const anterior = juego.tiempo;
    juego.tiempo = Math.max(0, juego.tiempo - segundos);
    if (juego.tiempo < 10 && Math.ceil(anterior) !== Math.ceil(juego.tiempo)) SonidoJuego.alerta();
    if (juego.tiempo === 0) {
      juego.estado = "sinTiempo";
      juego.reloj = 0;
      avisar("FIN DEL TIEMPO", 5);
      SonidoJuego.ponerCancion(-1);
      SonidoJuego.derrota();
    }
  }

  const enMarcha = ["salida", "carrera", "sinTiempo", "llegada"].includes(juego.estado);
  const derrapa = juego.estado === "carrera" && Math.abs(juego.giro) > 0.8 && juego.fuerzaCurva > 2.4 ? 1 : 0;
  SonidoJuego.actualizarMotor(juego.velocidad / VELOCIDAD_MAXIMA, derrapa, enMarcha);
}


// Dibujo de la pista
// ---------------------------------------------------------------------------

const rect = (c, color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };

function dibujarCielo(c, tema, alturaHorizonte) {
  const { cielo } = paletas[tema];
  const franja = Math.ceil(alturaHorizonte / cielo.length);
  cielo.forEach((color, i) => rect(c, color, 0, i * franja, ANCHO, franja + 1));
  const x = -(((Math.round(juego.desplazamientoFondo) % ANCHO_FONDO) + ANCHO_FONDO) % ANCHO_FONDO);
  c.drawImage(fondos[tema], x, alturaHorizonte - ALTO_FONDO);
  c.drawImage(fondos[tema], x + ANCHO_FONDO, alturaHorizonte - ALTO_FONDO);
}

// Rellena línea por línea el trozo de pista entre dos segmentos: así los bordes quedan
// escalonados, como en las consolas de la época
function dibujarTrozo(c, cerca, lejos, paleta, claro, techo) {
  const desde = Math.min(techo, Math.ceil(cerca.y)) - 1;
  const hasta = Math.max(0, Math.ceil(lejos.y));
  const [suelo, asfalto, borde] = [paleta.suelo[claro], paleta.pista[claro], paleta.borde[claro]];
  rect(c, suelo, 0, hasta, ANCHO, desde - hasta + 1);

  for (let y = hasta; y <= desde; y++) {
    const u = (cerca.y - y) / (cerca.y - lejos.y);
    const x = cerca.x + (lejos.x - cerca.x) * u;
    const w = cerca.w + (lejos.w - cerca.w) * u;
    const ancho = Math.max(1, w * 0.09);
    rect(c, borde, Math.round(x - w - ancho), y, Math.round((w + ancho) * 2), 1);
    rect(c, asfalto, Math.round(x - w), y, Math.round(w * 2), 1);
    if (claro === 0 && w > 8) {
      const linea = Math.max(1, Math.round(w * 0.028));
      c.fillStyle = paleta.linea;
      c.fillRect(Math.round(x - w * 0.34), y, linea, 1);
      c.fillRect(Math.round(x + w * 0.34), y, linea, 1);
    }
  }
}

function dibujarSprite(c, imagen, x, y, ancho, recorte) {
  const alto = ancho * (imagen.height / imagen.width);
  const arriba = y - alto;
  if (ancho < 1.5 || arriba >= recorte || x + ancho / 2 < 0 || x - ancho / 2 > ANCHO) return;
  const visible = Math.min(1, (recorte - arriba) / alto);     // lo que tapa una loma no se dibuja
  c.drawImage(
    imagen, 0, 0, imagen.width, imagen.height * visible,
    Math.round(x - ancho / 2), Math.round(arriba), Math.round(ancho), Math.max(1, Math.round(alto * visible))
  );
}

// ojo: separación de la cámara para el modo 3D (0 en el modo normal)
function dibujarEscena(c, ojo) {
  const primero = Math.floor(juego.posicion / LARGO_SEGMENTO);
  const dentro = (juego.posicion % LARGO_SEGMENTO) / LARGO_SEGMENTO;
  const delJugador = segmentoEn(juego.posicion + Z_JUGADOR);
  const avanceJugador = ((juego.posicion + Z_JUGADOR) % LARGO_SEGMENTO) / LARGO_SEGMENTO;
  const alturaJugador = delJugador.y1 + (delJugador.y2 - delJugador.y1) * avanceJugador;
  const camaraY = ALTURA_CAMARA + alturaJugador;
  const camaraX = juego.x * MEDIA_PISTA + ojo;

  // Al subir o bajar, el horizonte se mueve un poco
  const pendiente = (delJugador.y2 - delJugador.y1) / LARGO_SEGMENTO;
  const horizonte = Math.round(HORIZONTE + limitar(pendiente * 40, -16, 16));
  dibujarCielo(c, pista.segmentos[Math.min(primero, pista.segmentos.length - 1)].tema, horizonte);
  rect(c, paletas[delJugador.tema].suelo[0], 0, horizonte, ANCHO, ALTO - horizonte);

  const proyectar = (x, y, z) => {
    const escala = PROFUNDIDAD / Math.max(z, 1);
    return {
      escala,
      x: ANCHO / 2 + escala * (x - camaraX) * (ANCHO / 2),
      y: HORIZONTE - escala * (y - camaraY) * (ALTO / 2),
      w: escala * MEDIA_PISTA * (ANCHO / 2)
    };
  };

  let techo = ALTO;
  let desvio = 0;
  let cambio = -delJugador.curva * dentro;
  const visibles = [];

  for (let n = 0; n < DISTANCIA_VISIBLE; n++) {
    const segmento = pista.segmentos[primero + n];
    if (!segmento) break;
    const z = n * LARGO_SEGMENTO - (juego.posicion % LARGO_SEGMENTO);
    const cerca = proyectar(desvio, segmento.y1, z);
    const lejos = proyectar(desvio + cambio, segmento.y2, z + LARGO_SEGMENTO);
    desvio += cambio;
    cambio += segmento.curva;
    segmento.recorte = techo;
    visibles.push({ segmento, cerca, lejos, indice: primero + n });

    if (z + LARGO_SEGMENTO <= PROFUNDIDAD || lejos.y >= techo || lejos.y >= cerca.y) continue;
    dibujarTrozo(c, cerca, lejos, paletas[segmento.tema], Math.floor((primero + n) / SEGMENTOS_POR_FRANJA) % 2, techo);
    techo = Math.ceil(lejos.y);
  }

  // Objetos y autos, de lejos a cerca
  const porSegmento = new Map();
  juego.rivales.forEach((rival) => {
    const indice = Math.floor(rival.z / LARGO_SEGMENTO);
    porSegmento.set(indice, [...(porSegmento.get(indice) ?? []), rival]);
  });
  const aPixeles = ANCHO / 2;
  let jugadorDibujado = juego.estado === "menu";
  for (let n = visibles.length - 1; n >= 0; n--) {
    const { segmento, cerca, lejos, indice } = visibles[n];
    segmento.objetos.forEach((objeto) => {
      const { imagenes, mundo, animado } = dibujos[objeto.dibujo];
      const x = cerca.x + cerca.w * objeto.x;
      const imagen = imagenes[(indice * 7 + (animado ? Math.floor(juego.reloj * 9) : 0)) % imagenes.length];
      if (n > 1) dibujarSprite(c, imagen, x, cerca.y, mundo * cerca.escala * aPixeles, segmento.recorte);
    });
    (porSegmento.get(indice) ?? []).forEach((rival) => {
      const u = (rival.z % LARGO_SEGMENTO) / LARGO_SEGMENTO;
      const escala = cerca.escala + (lejos.escala - cerca.escala) * u;
      const x = cerca.x + (lejos.x - cerca.x) * u + escala * rival.x * MEDIA_PISTA * aPixeles;
      const y = cerca.y + (lejos.y - cerca.y) * u;
      dibujarSprite(c, trafico[rival.tipo], x, y, 425 * escala * aPixeles, segmento.recorte);
    });
    if (!jugadorDibujado && segmento === delJugador) {
      dibujarJugador(c);
      jugadorDibujado = true;
    }
  }
  dibujarLluvia(c, delJugador.tema);
}

// Ceniza, nieve, lluvia ácida o brasas, según la ciudad
function dibujarLluvia(c, tema) {
  const lluvia = LLUVIAS[tema];
  if (!lluvia) return;
  const [colores, cantidad, caida] = lluvia;
  const rapidez = juego.velocidad / VELOCIDAD_MAXIMA;
  for (let i = 0; i < cantidad; i++) {
    const cerca = 1 + (i % 3) * 0.5;
    const y = (((i * 53 + juego.reloj * caida * cerca) % ALTO) + ALTO) % ALTO;
    // Con velocidad, las partículas se abren hacia los costados
    const base = (i * 97 + Math.sin(juego.reloj + i) * 6) % ANCHO;
    const x = ANCHO / 2 + (base - ANCHO / 2) * (1 + rapidez * (y / ALTO) * 0.8);
    rect(c, colores[i % colores.length], Math.round(x), Math.round(y), i % 3 === 2 ? 2 : 1, caida > 80 ? 5 : i % 3 === 2 ? 2 : 1);
  }
}

function dibujarJugador(c) {
  const imagenes = autos[juego.autoElegido];
  const imagen = juego.giro < -0.35 ? imagenes.izquierda : juego.giro > 0.35 ? imagenes.derecha : imagenes.recto;
  const x = ANCHO / 2;
  const y = ALTO - 8 - juego.rebote;

  if (juego.estado === "choque") {
    // Da vueltas en el aire y cae
    const t = (juego.reloj - juego.inicioChoque) / SEGUNDOS_CHOQUE;
    const salto = Math.abs(Math.sin(t * Math.PI * 2)) * 62 * (1 - t);
    c.save();
    c.translate(x, y - imagen.height / 2 - salto);
    c.rotate(Math.floor(t * 16) * (Math.PI / 4));       // gira a saltos, como un sprite antiguo
    c.drawImage(imagenes.recto, -imagen.width / 2, -imagen.height / 2);
    c.restore();
    for (let i = 0; i < 9; i++) rect(c, i % 2 ? "#ffd97a" : "#ff7a3c", x + Math.sin(i * 2.4 + t * 9) * 50 * t, y - 12 - Math.abs(Math.cos(i * 1.7)) * 40 * (1 - t), 3, 3);
    return;
  }

  c.drawImage(imagen, Math.round(x - imagen.width / 2), y - imagen.height);
  if (juego.turboActivo) {
    const largo = 5 + Math.floor(Math.random() * 6);
    [-11, 11].forEach((lado) => {
      rect(c, "#ff9b2f", x + lado - 3, y - 3, 6, largo);
      rect(c, "#fff3b0", x + lado - 1, y - 3, 3, largo - 3);
    });
  }
  if (Math.abs(juego.x) > 1 && juego.velocidad > 1000) {
    for (let i = 0; i < 6; i++) rect(c, "rgba(230, 205, 160, 0.8)", x + (i % 2 ? 26 : -32) + Math.random() * 10 - 5, y - 6 - Math.random() * 14, 4, 4);
  }
}

function dibujarTablero(c) {
  const kmh = Math.round(juego.velocidad / UNIDADES_POR_KMH);
  const tiempo = Math.ceil(juego.tiempo);
  const urgente = tiempo <= 10 && Math.floor(juego.reloj * 4) % 2;
  rect(c, "rgba(8, 9, 14, 0.72)", 0, 0, ANCHO, 26);
  escribir(c, "PUNTOS", 6, 4, "#ff777c");
  escribir(c, String(Math.floor(juego.puntos)).padStart(6, "0"), 6, 15);
  escribir(c, "TIEMPO", ANCHO / 2, 4, "#ff777c", "center");
  escribir(c, String(tiempo).padStart(2, "0"), ANCHO / 2, 15, urgente ? "#ff3b30" : "#ffe37a", "center");
  escribir(c, "KM/H", ANCHO - 6, 4, "#ff777c", "right");
  escribir(c, String(kmh), ANCHO - 6, 15, juego.turboActivo ? "#ff9b2f" : "#ffffff", "right");

  // Turbo, a la izquierda, y recorrido, a la derecha
  escribir(c, "T", 6, 31, "#ffe37a");
  rect(c, "rgba(8, 9, 14, 0.72)", 16, 31, 52, 7);
  rect(c, juego.turbo > 0.25 ? "#7fc31c" : "#ff7a3c", 17, 32, Math.round(50 * juego.turbo), 5);
  const total = pista.meta * LARGO_SEGMENTO;
  rect(c, "rgba(8, 9, 14, 0.72)", ANCHO - 72, 31, 66, 7);
  pista.inicios.forEach((inicio) => rect(c, "#8a8d96", ANCHO - 71 + Math.round((inicio / pista.meta) * 64), 32, 1, 5));
  rect(c, "#d92d34", ANCHO - 72 + Math.round(limitar(juego.posicion / total, 0, 1) * 62), 30, 4, 9);

  if (juego.estado === "salida") {
    const luces = Math.floor(juego.reloj + 0.4);
    rect(c, "#14171a", 124, 52, 72, 26);
    [0, 1, 2].forEach((i) => rect(c, i < luces ? "#ff3b30" : "#3a1416", 130 + i * 22, 57, 16, 16));
    escribir(c, `ETAPA 1: ${ETAPAS[0].nombre}`, ANCHO / 2, 88, "#ffffff", "center");
  } else if (juego.reloj < juego.mensajeHasta) {
    escribir(c, juego.mensaje, ANCHO / 2 + 1, 59, "#14171a", "center");
    escribir(c, juego.mensaje, ANCHO / 2, 58, "#ffe37a", "center");
    if (juego.estado === "carrera" && juego.etapa > 0) {
      escribir(c, `ETAPA ${juego.etapa + 1}: ${ETAPAS[juego.etapa].nombre}`, ANCHO / 2 + 1, 74, "#14171a", "center");
      escribir(c, `ETAPA ${juego.etapa + 1}: ${ETAPAS[juego.etapa].nombre}`, ANCHO / 2, 73, "#ffffff", "center");
    }
  }
  if (juego.pausa) {
    rect(c, "rgba(8, 9, 14, 0.75)", 0, 90, ANCHO, 40);
    escribir(c, "PAUSA", ANCHO / 2, 98, "#ffe37a", "center");
    escribir(c, "P O TOCA PARA SEGUIR", ANCHO / 2, 114, "#ffffff", "center");
  }
}

// Modo 3D para lentes rojo y celeste: una vista por ojo, cada una en su color
const ojos = ["#ff0000", "#00ffff"].map((color) => {
  const lienzo = crearLienzo(ANCHO, ALTO);
  return { lienzo, c: lienzo.getContext("2d"), color };
});

function dibujar() {
  ctx.imageSmoothingEnabled = false;
  if (juego.tresD && juego.estado !== "menu") {
    ctx.globalCompositeOperation = "source-over";
    rect(ctx, "#000000", 0, 0, ANCHO, ALTO);
    ojos.forEach(({ lienzo, c, color }, i) => {
      c.imageSmoothingEnabled = false;
      c.globalCompositeOperation = "source-over";
      dibujarEscena(c, i ? 34 : -34);
      c.globalCompositeOperation = "multiply";
      rect(c, color, 0, 0, ANCHO, ALTO);
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(lienzo, 0, 0);
    });
    ctx.globalCompositeOperation = "source-over";
  } else {
    dibujarEscena(ctx, 0);
  }
  if (juego.estado !== "menu") dibujarTablero(ctx);
}


// Reloj principal
// ---------------------------------------------------------------------------

let anterior = 0;
let sobrante = 0;
let enPantalla = true;

function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  const segundos = Math.min(0.1, (ahora - anterior) / 1000);
  anterior = ahora;
  if (!enPantalla && juego.estado === "menu") return;     // no gasta batería si no se ve
  if (!juego.pausa && juego.estado !== "final") {
    sobrante += segundos;
    while (sobrante >= PASO) {
      simular(PASO);
      sobrante -= PASO;
      if (juego.estado === "final") break;
    }
  }
  dibujar();
}


// Controles
// ---------------------------------------------------------------------------

const TECLAS = {
  ArrowLeft: "izquierda", KeyA: "izquierda", ArrowRight: "derecha", KeyD: "derecha",
  ArrowUp: "acelerar", KeyW: "acelerar", ArrowDown: "frenar", KeyS: "frenar",
  Space: "turbo", ShiftLeft: "turbo", ShiftRight: "turbo"
};
const jugando = () => !["menu", "final"].includes(juego.estado);

function cambiarPausa(pausa) {
  if (!jugando() || juego.pausa === pausa) return;
  juego.pausa = pausa;
  if (pausa) SonidoJuego.pausar();
  else SonidoJuego.seguir();
}

document.addEventListener("keydown", (evento) => {
  if (!jugando()) return;
  const accion = TECLAS[evento.code];
  if (accion) {
    evento.preventDefault();        // las flechas no deben mover la página
    teclas[accion] = true;
    conDedos = false;
  } else if (evento.code === "KeyP" || evento.code === "Escape") {
    cambiarPausa(!juego.pausa);
  } else if (evento.code === "KeyM" && !evento.repeat) {
    cambiarEmisora();
  } else if (evento.code === "Digit3") {
    cambiarTresD();
  }
});
document.addEventListener("keyup", (evento) => {
  if (TECLAS[evento.code]) teclas[TECLAS[evento.code]] = false;
});

document.querySelectorAll("[data-control]").forEach((boton) => {
  const accion = boton.dataset.control;
  const soltar = () => { teclas[accion] = false; boton.classList.remove("pulsado"); };
  boton.addEventListener("pointerdown", (evento) => {
    evento.preventDefault();
    boton.setPointerCapture(evento.pointerId);
    conDedos = true;
    teclas[accion] = true;
    boton.classList.add("pulsado");
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((tipo) => boton.addEventListener(tipo, soltar));
  boton.addEventListener("contextmenu", (evento) => evento.preventDefault());
});

pantalla.addEventListener("pointerdown", () => { if (juego.pausa) cambiarPausa(false); });
document.addEventListener("visibilitychange", () => { if (document.hidden) cambiarPausa(true); });
window.addEventListener("blur", () => {
  Object.keys(teclas).forEach((accion) => { teclas[accion] = false; });
  cambiarPausa(true);
});


// Menú, radio y botones
// ---------------------------------------------------------------------------

const botonRadio = document.getElementById("botonRadio");
const botonRuta = document.getElementById("botonRuta");
const botonSonido = document.getElementById("botonSonido");
const botonTresD = document.getElementById("botonTresD");

function mostrarOpciones() {
  botonRadio.textContent = `Radio: ${CANCIONES[juego.emisora]?.nombre ?? "APAGADA"}`;
  botonSonido.textContent = `Sonido: ${SonidoJuego.activo() ? "SÍ" : "NO"}`;
  botonRuta.textContent = `Ruta: ${TEXTOS_RUTA[juego.ruta].boton}`;
  botonTresD.textContent = `3D: ${juego.tresD ? "SÍ" : "NO"}`;
  document.getElementById("recordMenu").textContent = `Récord: ${leerRecord().toLocaleString("es-PE")}`;
}

// Pasa a la siguiente canción de la ruta y, después de la última, apaga la radio
function cambiarEmisora() {
  const deLaRuta = CANCIONES.map((_, i) => i).filter((i) => (CANCIONES[i].ruta ?? "peru") === juego.ruta);
  juego.emisora = deLaRuta[deLaRuta.indexOf(juego.emisora) + 1] ?? -1;
  if (["carrera", "choque"].includes(juego.estado)) {
    SonidoJuego.ponerCancion(juego.emisora);
    avisar(CANCIONES[juego.emisora]?.nombre ?? "RADIO APAGADA", 1.6);
  }
  mostrarOpciones();
}

function cambiarTresD() {
  juego.tresD = !juego.tresD;
  mostrarOpciones();
}

function cambiarRuta() {
  if (jugando()) return;
  elegirRuta(juego.ruta === "peru" ? "enclave" : "peru");
  abrirMenu();
}

function abrirMenu() {
  juego.estado = "menu";
  juego.posicion = 0;
  juego.rivales = [];
  capaFinal.hidden = true;
  capaMenu.hidden = false;
  mostrarOpciones();
}

function prepararGaraje() {
  const garaje = document.getElementById("garaje");
  Object.entries(AUTOS).forEach(([clave, auto]) => {
    const opcion = document.createElement("label");
    opcion.className = "auto-opcion";
    const radio = document.createElement("input");
    Object.assign(radio, { type: "radio", name: "auto", value: clave, checked: clave === juego.autoElegido });
    radio.addEventListener("change", () => { juego.autoElegido = clave; });
    const nombre = document.createElement("strong");
    nombre.textContent = auto.nombre;
    const detalle = document.createElement("span");
    detalle.textContent = auto.detalle;
    const dibujo = autos[clave].recto;
    dibujo.setAttribute("aria-hidden", "true");
    opcion.append(radio, dibujo, nombre, detalle);
    garaje.append(opcion);
  });
}

document.getElementById("arrancar").addEventListener("click", empezarCarrera);
document.getElementById("otraVez").addEventListener("click", empezarCarrera);
document.getElementById("cambiarAuto").addEventListener("click", abrirMenu);
document.getElementById("botonPausa").addEventListener("click", () => cambiarPausa(!juego.pausa));
botonRadio.addEventListener("click", cambiarEmisora);
botonTresD.addEventListener("click", cambiarTresD);
botonRuta.addEventListener("click", cambiarRuta);
botonSonido.addEventListener("click", () => { SonidoJuego.alternar(); mostrarOpciones(); });

const botonCompleta = document.getElementById("botonCompleta");
botonCompleta.hidden = !document.fullscreenEnabled;
botonCompleta.addEventListener("click", () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else marco.requestFullscreen();
});


// Arranque: espera a la letra pixelada, porque los carteles la llevan pintada
// ---------------------------------------------------------------------------

async function iniciar() {
  try {
    await Promise.race([document.fonts.load(FUENTE_JUEGO, "ÁÉÑ¡"), new Promise((listo) => setTimeout(listo, 2500))]);
  } catch {
    // Sin conexión se usa una letra normal
  }
  ({ dibujos, autos, trafico } = crearDibujos());
  fondos = Object.fromEntries(Object.keys(PALETAS).map((tema) => [tema, crearFondo(tema)]));
  Object.keys(PALETAS_ENCLAVE).forEach((tema) => {
    fondos[tema] = crearFondoRuinas(tema, dibujos[`monumento_${tema}`].imagenes[0]);
  });
  elegirRuta(marcaEnclave ? "enclave" : "peru");
  botonRuta.hidden = !marcaEnclave;
  new IntersectionObserver(([entrada]) => { enPantalla = entrada.isIntersecting; }).observe(pantalla);
  prepararGaraje();
  abrirMenu();
  requestAnimationFrame((ahora) => { anterior = ahora; requestAnimationFrame(cuadro); });
}

iniciar();
