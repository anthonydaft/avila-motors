// Dibujos del juego (usa enclave.js para las ciudades en ruinas). Todo se pinta por código, cuadradito a cuadradito, sin imágenes.

const FUENTE_JUEGO = '8px "Press Start 2P", monospace';

const PALETAS = {
  costa: { cielo: ["#2f7fd6", "#4b9be6", "#74b9f0", "#a5d8f7", "#d3eefb"], suelo: ["#e3c787", "#d8b974"], pista: ["#6b6b70", "#66666b"], borde: ["#d92d34", "#f4f4f4"], linea: "#f4f4f4" },
  desierto: { cielo: ["#e0672c", "#ea843c", "#f2a251", "#f8c06c", "#fbdc94"], suelo: ["#dda258", "#d3964b"], pista: ["#75685e", "#6f6258"], borde: ["#c8402c", "#f6e7cf"], linea: "#f6e7cf" },
  andes: { cielo: ["#3350a8", "#4a6cc0", "#6a8dd4", "#93b0e4", "#c2d5f3"], suelo: ["#4f9440", "#478839"], pista: ["#5f6168", "#5a5c63"], borde: ["#d92d34", "#f4f4f4"], linea: "#f4f4f4" },
  valle: { cielo: ["#5b2a6e", "#8a3a78", "#bd4f74", "#e4766a", "#f7ac6d"], suelo: ["#7a8f3a", "#708432"], pista: ["#665f66", "#60595f"], borde: ["#d92d34", "#f7e3d0"], linea: "#f7e3d0" },
  noche: { cielo: ["#05060f", "#0a0c1e", "#10132e", "#191a3e", "#2b2350"], suelo: ["#1c2230", "#181d2a"], pista: ["#33353f", "#30323b"], borde: ["#d92d34", "#c9ccd6"], linea: "#f2d25c" }
};

const AUTOS = {
  cupe: { nombre: "CUPÉ", color: "#d92d34", oscuro: "#8d161c", claro: "#ff6a6f", cabina: 34, altoCabina: 11, velocidad: 1, agarre: 1, detalle: "Equilibrado" },
  clasico: { nombre: "CLÁSICO", color: "#2aa3a8", oscuro: "#17666a", claro: "#6fd6d9", cabina: 30, altoCabina: 13, cromado: true, velocidad: 0.97, agarre: 1.45, detalle: "Mejor en las curvas" },
  super: { nombre: "SUPERDEPORTIVO", color: "#7fc31c", oscuro: "#4a760c", claro: "#baf04f", cabina: 36, altoCabina: 8, aleron: true, velocidad: 1.06, agarre: 0.86, detalle: "El más rápido" }
};

const TRAFICO = {
  sedan: { color: "#e8e8ec", oscuro: "#94959e", claro: "#ffffff", cabina: 34, altoCabina: 12 },
  azul: { color: "#2f5fd0", oscuro: "#1a3780", claro: "#6f98f5", cabina: 34, altoCabina: 12 },
  taxi: { color: "#f2c21a", oscuro: "#a07c08", claro: "#ffe37a", cabina: 34, altoCabina: 12, letrero: "TAXI" },
  combi: { color: "#f4f4f4", oscuro: "#9a9aa2", claro: "#ffffff", cabina: 48, altoCabina: 26, franja: "#2aa35a" },
  oxidado: { color: "#7a4a30", oscuro: "#43261a", claro: "#a56a44", cabina: 34, altoCabina: 12 },
  calcinado: { color: "#3a3533", oscuro: "#1d1a19", claro: "#5a524e", cabina: 32, altoCabina: 10 },
  blindado: { color: "#5a6238", oscuro: "#343a1e", claro: "#7d8752", cabina: 50, altoCabina: 28, franja: "#e0a81c" },
  tanque: { color: "#4c5548", oscuro: "#2a3028", claro: "#6d7867", cabina: 54, altoCabina: 34, carga: true },
  camion: { color: "#8a4b22", oscuro: "#552b10", claro: "#b8733f", cabina: 52, altoCabina: 40, carga: true }
};

const TRAFICO_PERU = ["sedan", "azul", "taxi", "combi", "camion"];

function crearLienzo(ancho, alto) {
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  return lienzo;
}

// pintar recibe una función r(color, x, y, ancho, alto) que rellena un rectángulo
function crearDibujo(ancho, alto, pintar) {
  const lienzo = crearLienzo(ancho, alto);
  const c = lienzo.getContext("2d");
  pintar((color, x, y, w, h) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }, c);
  return lienzo;
}

function escribir(c, texto, x, y, color = "#ffffff", alineado = "left") {
  c.font = FUENTE_JUEGO;
  c.textBaseline = "top";
  c.textAlign = alineado;
  c.fillStyle = color;
  c.fillText(texto, Math.round(x), Math.round(y));
}


// Autos vistos por detrás
// ---------------------------------------------------------------------------

// giro: -1 a la izquierda, 0 recto, 1 a la derecha
function dibujarAuto(auto, giro = 0) {
  const alto = 30 + auto.altoCabina;
  return crearDibujo(68, alto, (r) => {
    const suelo = alto - 2;
    const cuerpo = suelo - 22;          // donde empieza la carrocería
    const inclina = giro * 3;           // la cabina se inclina al girar

    r("rgba(0, 0, 0, 0.35)", 3, suelo - 2, 62, 4);
    r("#141418", 5, suelo - 13, 12, 13);
    r("#141418", 51, suelo - 13, 12, 13);
    r("#3b3b44", 7, suelo - 10, 3, 7);
    r("#3b3b44", 58, suelo - 10, 3, 7);

    // Cabina: el vidrio se angosta hacia arriba
    const altoCabina = auto.altoCabina;
    for (let y = 0; y < altoCabina; y++) {
      const ancho = auto.cabina + (y / altoCabina) * 12;
      const x = 34 - ancho / 2 + inclina * (1 - y / altoCabina);
      const fila = cuerpo - altoCabina + y;
      r(y < 2 ? auto.claro : auto.color, x, fila, ancho, 1);
      if (!auto.carga && y > 2 && y < Math.min(altoCabina - 1, 13)) r("#1a2433", x + 4, fila, ancho - 8, 1);
      if (!auto.carga && y > 2 && y < 6) r("#5d7f9e", x + 6, fila, 8, 1);
    }
    if (auto.franja) r(auto.franja, 34 - auto.cabina / 2 - 3, cuerpo - 8, auto.cabina + 6, 4);
    if (auto.carga) {
      for (let x = 12; x < 56; x += 9) r(auto.oscuro, x, cuerpo - altoCabina + 3, 1, altoCabina - 3);
      r(auto.claro, 8, cuerpo - altoCabina + 14, 52, 1);
    }
    if (auto.letrero) {
      r("#1a1a1f", 19 + inclina, cuerpo - altoCabina, 30, 1);
      r("#ffffff", 26 + inclina, cuerpo - altoCabina, 16, 3);
    }

    // Carrocería con luces, parachoques y placa
    r(auto.claro, 7, cuerpo, 54, 2);
    r(auto.color, 5, cuerpo + 2, 58, 9);
    r(auto.oscuro, 5, cuerpo + 11, 58, 5);
    r(auto.cromado ? "#d9dde3" : "#26262c", 7, cuerpo + 14, 54, 3);
    r("#101014", 18, cuerpo + 17, 32, 2);
    r("#ff3b30", 7, cuerpo + 4, 11, 5);
    r("#ffb3a8", 8, cuerpo + 5, 3, 2);
    r("#ff3b30", 50, cuerpo + 4, 11, 5);
    r("#ffb3a8", 57, cuerpo + 5, 3, 2);
    r("#f4f4f4", 27, cuerpo + 6, 14, 5);
    r("#30363d", 29, cuerpo + 8, 10, 1);
    r("#8a8d96", 21, cuerpo + 17, 4, 3);
    r("#8a8d96", 43, cuerpo + 17, 4, 3);

    // Al girar asoma el costado
    if (giro) r(auto.oscuro, giro > 0 ? 3 : 61, cuerpo + 3, 4, 11);

    if (auto.aleron) {
      r(auto.oscuro, 13 + inclina, cuerpo - 6, 3, 7);
      r(auto.oscuro, 52 + inclina, cuerpo - 6, 3, 7);
      r(auto.claro, 5 + inclina, cuerpo - 9, 58, 2);
      r(auto.color, 5 + inclina, cuerpo - 7, 58, 2);
    }
    if (auto.cromado) r("#d9dde3", 9, cuerpo + 12, 50, 1);
  });
}


// Cosas al costado de la pista. mundo: ancho real, comparado con los 1100 de media pista
// ---------------------------------------------------------------------------

const AVISOS = [["ÁVILA MOTORS", "MECÁNICA"], ["AFINAMIENTO", "ELECTRÓNICO"], ["DIAGNÓSTICO", "ÁVILA MOTORS"], ["¿FALLA?", "ÁVILA MOTORS"]];

function crearCartel([arriba, abajo]) {
  return crearDibujo(112, 62, (r, c) => {
    r("#4c4f57", 20, 34, 5, 28);
    r("#4c4f57", 87, 34, 5, 28);
    r("#f4f4f4", 0, 0, 112, 36);
    r("#d92d34", 2, 2, 108, 32);
    escribir(c, arriba, 56, 7, "#ffffff", "center");
    escribir(c, abajo, 56, 21, "#ffe37a", "center");
  });
}

function crearFlecha(lado) {
  return crearDibujo(26, 30, (r) => {
    r("#4c4f57", 11, 18, 4, 12);
    r("#14171a", 0, 0, 26, 20);
    r("#f2c21a", 1, 1, 24, 18);
    for (let i = 0; i < 7; i++) {
      const x = lado > 0 ? 8 + i : 16 - i;
      r("#14171a", x - 2, 3 + i, 5, 1);
      r("#14171a", x - 2, 16 - i, 5, 1);
    }
  });
}

function crearArco(texto, color) {
  return crearDibujo(250, 84, (r, c) => {
    r("#4c4f57", 0, 0, 8, 84);
    r("#4c4f57", 242, 0, 8, 84);
    r(color, 0, 0, 250, 24);
    for (let x = 0; x < 250; x += 10) {
      r((x / 10) % 2 ? "#14171a" : "#f4f4f4", x, 0, 10, 5);
      r((x / 10) % 2 ? "#f4f4f4" : "#14171a", x, 19, 10, 5);
    }
    escribir(c, texto, 125, 8, "#ffffff", "center");
  });
}

function crearEdificio(semilla) {
  const alto = 70 + semilla * 22;
  const colores = ["#8c93a8", "#a58b7a", "#6f7f94", "#9a8fa8"];
  return crearDibujo(60, alto, (r) => {
    r(colores[semilla % 4], 0, 0, 60, alto);
    r("rgba(0, 0, 0, 0.25)", 46, 0, 14, alto);
    for (let y = 6; y < alto - 8; y += 9) {
      for (let x = 5; x < 54; x += 9) r((x * 7 + y * 3 + semilla * 5) % 4 ? "#ffd97a" : "#33405a", x, y, 5, 5);
    }
  });
}

function crearArbol(copa, tronco, forma) {
  return crearDibujo(44, 74, (r) => {
    r(tronco, 19, 40, 6, 34);
    forma((color, x, y, w, h) => r(color, x, y, w, h), copa);
  });
}

function crearDibujos() {
  const dibujos = {
    palmera: { mundo: 620, imagenes: [crearDibujo(56, 84, (r) => {
      for (let i = 0; i < 56; i++) r(i % 6 < 3 ? "#8a6238" : "#735030", 26 + Math.sin(i / 22) * 5, 28 + i, 5, 1);
      [[-1, 0], [1, 0], [-1, 9], [1, 9], [-0.6, -9], [0.6, -9]].forEach(([lado, baja]) => {
        for (let i = 0; i < 24; i++) r(i % 5 === 0 ? "#1d6b2c" : "#2f9440", 28 + lado * i, 24 + baja * (i / 24) + (i * i) / 46, 3, 4);
      });
      r("#6b3f1c", 24, 24, 9, 6);
    })] },
    cactus: { mundo: 330, imagenes: [crearDibujo(30, 46, (r) => {
      r("#2f7d3a", 11, 0, 8, 46); r("#43a04f", 13, 0, 2, 46);
      r("#2f7d3a", 1, 12, 6, 14); r("#2f7d3a", 1, 22, 12, 6);
      r("#2f7d3a", 23, 8, 6, 14); r("#2f7d3a", 17, 18, 12, 6);
    })] },
    roca: { mundo: 340, imagenes: [crearDibujo(34, 20, (r) => {
      r("#5f5a57", 3, 8, 29, 12); r("#77716d", 7, 3, 18, 6); r("#8f8984", 9, 4, 9, 3); r("#4a4643", 0, 14, 34, 6);
    })] },
    duna: { mundo: 1900, sinChoque: true, imagenes: [crearDibujo(120, 30, (r) => {
      for (let x = 0; x < 120; x++) {
        const h = Math.sin((x / 120) * Math.PI) ** 1.4 * 28;
        r(x < 62 ? "#eab86e" : "#c4873f", x, 30 - h, 1, h);
      }
    })] },
    pino: { mundo: 520, imagenes: [crearArbol("#1f6b3a", "#5a3d22", (r, copa) => {
      for (let i = 0; i < 52; i++) {
        const ancho = 5 + (i % 17) * 1.5 + Math.floor(i / 17) * 7;
        r(i % 17 > 13 ? "#154d29" : copa, 22 - ancho / 2, i, ancho, 1);
      }
    })] },
    eucalipto: { mundo: 520, imagenes: [crearArbol("#5b8f4a", "#b59f86", (r, copa) => {
      [[8, 6, 28, 14], [3, 16, 38, 16], [9, 30, 26, 10]].forEach(([x, y, w, h], i) => r(i === 1 ? "#4b7c3c" : copa, x, y, w, h));
      r("#7eb368", 12, 9, 10, 6);
    })] },
    alpaca: { mundo: 380, imagenes: ["#f3e9da", "#a9794c"].map((lana) => crearDibujo(38, 36, (r) => {
      r(lana, 6, 14, 24, 13); r(lana, 26, 3, 6, 16); r(lana, 25, 0, 10, 8); r("#2b2320", 32, 3, 2, 2); r("#2b2320", 26, 0, 2, 2);
      [8, 13, 22, 26].forEach((x) => r("#6f5a48", x, 26, 3, 10));
      r("#d92d34", 10, 13, 12, 5); r("#f2c21a", 10, 15, 12, 1);
    })) },
    casa: { mundo: 1000, imagenes: [crearDibujo(80, 52, (r) => {
      r("#d9b48a", 6, 20, 68, 32); r("#8a5a3a", 18, 32, 12, 20); r("#4a6a8a", 44, 28, 16, 12);
      for (let i = 0; i < 20; i++) r(i % 4 < 2 ? "#b5482e" : "#9c3b25", 20 - i, i, 40 + i * 2, 1);
    })] },
    farol: { mundo: 330, imagenes: [crearDibujo(40, 96, (r) => {
      r("#7b808c", 30, 4, 4, 92); r("#7b808c", 8, 4, 24, 3); r("#fff2b0", 4, 7, 12, 4);
      for (let i = 0; i < 26; i++) r(`rgba(255, 236, 150, ${0.2 - i * 0.0075})`, 4 - i * 0.3, 11 + i, 12 + i * 0.6, 1);
    })] },
    edificio: { mundo: 1050, imagenes: [0, 1, 2, 3].map(crearEdificio) },
    cartel: { mundo: 980, imagenes: AVISOS.map(crearCartel) },
    flechaDerecha: { mundo: 250, imagenes: [crearFlecha(1)] },
    flechaIzquierda: { mundo: 250, imagenes: [crearFlecha(-1)] },
    control: { mundo: 2700, sinChoque: true, imagenes: [crearArco("CONTROL", "#2f5fd0")] },
    meta: { mundo: 2700, sinChoque: true, imagenes: [crearArco("META", "#d92d34")] },
    taller: { mundo: 2500, sinChoque: true, imagenes: [crearDibujo(190, 104, (r, c) => {
      r("#2a2f36", 0, 24, 190, 80); r("#1b1f23", 0, 24, 190, 4);
      r("#d92d34", 6, 0, 178, 26); r("#f4f4f4", 6, 24, 178, 2);
      escribir(c, "TALLER", 95, 4, "#ffe37a", "center"); escribir(c, "ÁVILA MOTORS", 95, 15, "#ffffff", "center");
      [12, 72, 132].forEach((x) => {
        r("#ffd97a", x, 42, 48, 62); r("#fff0c0", x, 42, 48, 10);
        for (let y = 42; y < 60; y += 4) r("#8a8d96", x, y, 48, 2);
        r("#8d161c", x + 10, 84, 28, 12); r("#141418", x + 12, 94, 6, 7); r("#141418", x + 30, 94, 6, 7);
      });
    })] }
  };

  agregarRuinas(dibujos);

  const conGiros = (auto) => ({ izquierda: dibujarAuto(auto, -1), recto: dibujarAuto(auto, 0), derecha: dibujarAuto(auto, 1) });
  const autos = Object.fromEntries(Object.entries(AUTOS).map(([clave, auto]) => [clave, conGiros(auto)]));
  const trafico = Object.fromEntries(Object.entries(TRAFICO).map(([clave, auto]) => [clave, dibujarAuto(auto)]));
  return { dibujos, autos, trafico };
}


// Horizontes: se repiten hacia los lados y se mueven con las curvas
// ---------------------------------------------------------------------------

const ANCHO_FONDO = 640;
const ALTO_FONDO = 70;

function perfilDeMontanas(semilla, minimo, maximo, picos) {
  return Array.from({ length: ANCHO_FONDO }, (_, x) => {
    const u = (x / ANCHO_FONDO) * Math.PI * 2;
    const ruido = Math.abs(Math.sin(u * picos + semilla)) * 0.6 + Math.abs(Math.sin(u * picos * 2 + semilla * 2)) * 0.28 + Math.abs(Math.sin(u * picos * 5)) * 0.12;
    return Math.round(minimo + ruido * (maximo - minimo));
  });
}

function crearFondo(tema) {
  return crearDibujo(ANCHO_FONDO, ALTO_FONDO, (r) => {
    const columna = (alturas, color) => alturas.forEach((h, x) => r(color, x, ALTO_FONDO - h, 1, h));

    if (tema === "costa") {
      r("#fff6c8", 470, 6, 22, 22); r("#fffbe6", 474, 10, 14, 14);
      r("#1f6fb8", 0, 48, ANCHO_FONDO, 22);
      for (let i = 0; i < 90; i++) r("#7fbfee", (i * 71) % ANCHO_FONDO, 50 + ((i * 13) % 18), 9, 1);
      perfilDeMontanas(1, 6, 24, 1).forEach((h, x) => {
        if (x < 360) { r("#b98d5c", x, ALTO_FONDO - h - 8, 1, h + 8); r("#6f9a4a", x, ALTO_FONDO - h - 10, 1, 3); }
      });
      for (let i = 0; i < 26; i++) {
        const [x, h] = [i * 13, 12 + ((i * 37) % 24)];
        r(i % 2 ? "#dfe6ee" : "#c3cedb", x, 44 - h, 10, h); for (let y = 46 - h; y < 40; y += 4) r("#6f8aa8", x + 2, y, 6, 1);
      }
    }
    if (tema === "desierto") {
      r("#fff0b8", 150, 20, 30, 30); r("#fff9e0", 155, 25, 20, 20);
      columna(perfilDeMontanas(2, 14, 40, 1), "#c9783a");
      columna(perfilDeMontanas(5, 6, 26, 2), "#b8662d");
    }
    if (tema === "andes") {
      const picos = perfilDeMontanas(3, 18, 68, 2);
      columna(picos, "#5b6f9c");
      picos.forEach((h, x) => { if (h > 40) r("#f2f6ff", x, ALTO_FONDO - h, 1, (h - 40) * 0.7); });
      columna(perfilDeMontanas(6, 8, 30, 3), "#3d6b45");
    }
    if (tema === "valle") {
      r("#ffe9a8", 330, 22, 34, 34);
      columna(perfilDeMontanas(4, 20, 60, 2), "#6b3560");
      columna(perfilDeMontanas(8, 10, 34, 3), "#4b2a4c");
    }
    if (tema === "noche") {
      for (let i = 0; i < 70; i++) r(i % 5 ? "#7d83b8" : "#ffffff", (i * 97) % ANCHO_FONDO, (i * 29) % 34, 1, 1);
      r("#f2ecd0", 520, 4, 14, 14); r("#10132e", 516, 2, 12, 12);
      for (let i = 0; i < 46; i++) {
        const [x, h] = [i * 14, 16 + ((i * 53) % 42)];
        r(i % 2 ? "#1b1f3d" : "#232850", x, ALTO_FONDO - h, 13, h);
        for (let y = ALTO_FONDO - h + 3; y < ALTO_FONDO - 2; y += 4) for (let v = 2; v < 11; v += 3) if ((i * 7 + y * v) % 5 < 2) r("#ffd97a", x + v, y, 1, 2);
      }
    }
  });
}
