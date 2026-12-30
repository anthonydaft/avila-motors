// Ruta secreta: ciudades destruidas. Se activa sola si este navegador pasó antes por la
// Terminal del Enclave (anthonydaft.github.io/terminal-enclave), que deja una marca en localStorage.
// Las dos webs están en la misma dirección, así que comparten ese almacenamiento.

const ETAPAS_ENCLAVE = {
  USA: {
    nombre: "NUEVA YORK", tema: "nuevaYork",
    tramos: [
      [0, 0, 180], [3, 0, 160], [-3, 0, 160], [0, 20, 100], [4, -20, 180], [0, 0, 100], [-4, 10, 180],
      [2.5, -10, 160], [0, 0, 120], [-3, 20, 160], [4, -20, 180], [0, 0, 160]
    ]
  },
  FRA: {
    nombre: "PARÍS", tema: "paris",
    tramos: [
      [-2, 0, 160], [4, 10, 180], [4, -10, 160], [0, 0, 100], [-4.5, 0, 200], [0, 30, 120], [3, -30, 160],
      [-3, 0, 160], [4.5, 20, 180], [0, -20, 120], [-3.5, 0, 180], [0, 0, 140]
    ]
  },
  GBR: {
    nombre: "LONDRES", tema: "londres",
    tramos: [
      [3.5, 10, 180], [-4, -10, 180], [0, 0, 100], [4.5, 0, 180], [-4.5, 20, 180], [0, -20, 120],
      [5, 0, 180], [-2, 30, 140], [-4.5, -30, 180], [3, 0, 160], [0, 0, 160]
    ]
  },
  RUS: {
    nombre: "MOSCÚ", tema: "moscu",
    tramos: [
      [0, 40, 160], [-4, -40, 180], [3, 30, 160], [0, 30, 120], [5, -60, 200], [-5, 0, 180], [0, 40, 100],
      [4, -40, 180], [-3.5, 20, 160], [0, -20, 140], [4.5, 0, 180], [0, 0, 140]
    ]
  },
  CHN: {
    nombre: "PEKÍN", tema: "pekin",
    tramos: [
      [4, 0, 180], [-5, 20, 180], [5, -20, 180], [0, 40, 120], [-4.5, -40, 180], [3, 0, 140], [5, 30, 180],
      [-5, -30, 180], [0, 0, 100], [4.5, 0, 180], [-4, 20, 160], [0, -20, 240]
    ]
  }
};

const PALETAS_ENCLAVE = {
  nuevaYork: { cielo: ["#1d0705", "#4a120a", "#86260e", "#c44a16", "#f08a2c"], suelo: ["#4a3b35", "#42342f"], pista: ["#36312f", "#322d2b"], borde: ["#e0a81c", "#1b1816"], linea: "#b59a6a" },
  paris: { cielo: ["#14081c", "#331238", "#642049", "#a03a50", "#dd7352"], suelo: ["#4b4048", "#43393f"], pista: ["#38323a", "#332e35"], borde: ["#e0a81c", "#1a161c"], linea: "#b8a0a8" },
  londres: { cielo: ["#0a120b", "#17291a", "#2c4a26", "#54752f", "#96a944"], suelo: ["#3c4434", "#353d2e"], pista: ["#30352f", "#2c302b"], borde: ["#e0a81c", "#151a14"], linea: "#a4b072" },
  moscu: { cielo: ["#0b1220", "#1a2a40", "#34506a", "#6a8798", "#a9bcc4"], suelo: ["#a9b3ba", "#9ba6ae"], pista: ["#4a5058", "#454b52"], borde: ["#c23028", "#dfe6ea"], linea: "#cfd8dd" },
  pekin: { cielo: ["#170303", "#3f0808", "#7d1010", "#bd2413", "#f0622a"], suelo: ["#412723", "#39211e"], pista: ["#332c2c", "#2f2828"], borde: ["#e0a81c", "#190f0f"], linea: "#c08a4a" }
};

// Lo que cae del cielo: [colores, cantidad, velocidad de caída]
const LLUVIAS = {
  nuevaYork: [["#ffb04a", "#8a8078", "#6b625c"], 46, 34],
  paris: [["#a89aa4", "#7d707a", "#ff9a5a"], 46, 28],
  londres: [["#b7d25a", "#7f9a44"], 60, 95],
  moscu: [["#ffffff", "#d3dde4"], 80, 46],
  pekin: [["#ff7a2c", "#ffd04a", "#7a3a2c"], 60, -30]
};

const ADORNOS_ENCLAVE = [
  ["ruina", 19, 1.45], ["fuego", 23, 0.4], ["chatarra", 31, 0.5], ["escombros", 17, 0.45], ["alerta", 120, 0.6]
];
const TRAFICO_ENCLAVE = ["oxidado", "blindado", "tanque", "calcinado"];

// Devuelve los países destruidos en el Enclave, o null si nunca se visitó desde este navegador
function leerMarcaEnclave() {
  try {
    const marca = JSON.parse(localStorage.getItem("enclave_marca"));
    if (Array.isArray(marca?.ciudades)) return marca.ciudades;
    // Visitas anteriores a que existiera la marca
    return ["mundo_lanzamientos", "sector7_visto"].some((clave) => localStorage.getItem(clave)) ? [] : null;
  } catch {
    return null;
  }
}

// Las ciudades que destruyó el jugador van primero, en el orden en que cayeron
function etapasEnclave(destruidas) {
  const codigos = [...destruidas.filter((codigo) => Object.hasOwn(ETAPAS_ENCLAVE, codigo)), ...Object.keys(ETAPAS_ENCLAVE)];
  const etapas = [...new Set(codigos)].map((codigo) => ETAPAS_ENCLAVE[codigo]);
  // El tiempo y el tráfico dependen del orden, no de la ciudad. Al comienzo se da más tiempo
  return etapas.map((etapa, i) => ({ ...etapa, tiempo: i === 0 ? 66 : 49, trafico: 5 + i }));
}


// Dibujos de las ciudades en ruinas
// ---------------------------------------------------------------------------

// Cada monumento se pinta en 80 x 96, roto y con marcas de quemado
const MONUMENTOS = {
  // Estatua de la Libertad, inclinada y sin la antorcha
  nuevaYork(r) {
    r("#5a5048", 20, 74, 40, 22); r("#73675c", 24, 66, 32, 9); r("#3a332e", 48, 74, 12, 22);
    for (let i = 0; i < 44; i++) r(i % 7 < 2 ? "#4c7a6c" : "#5f9584", 34 - i * 0.09 + (44 - i) * 0.16, 22 + i, 13 + i * 0.22, 1);
    r("#3c6055", 45, 34, 4, 32); r("#5f9584", 40, 12, 10, 11); r("#3c6055", 47, 12, 3, 11);
    [37, 41, 45, 49, 52].forEach((x, i) => r("#79b3a0", x, 7 + Math.abs(i - 2), 2, 6));
    r("#5f9584", 50, 24, 7, 5); r("#2b211c", 55, 23, 3, 6);                    // el brazo termina aquí
    r("#5f9584", 2, 90, 15, 4); r("#c9a13a", 0, 87, 5, 7);                     // y el resto está en el suelo
  },
  // Torre Eiffel, doblada por la mitad
  paris(r) {
    for (let i = 0; i < 58; i++) {
      const ancho = 8 + (i / 58) ** 2 * 44;
      const y = 38 + i;
      r("#6b4a35", 40 - ancho / 2, y, 5, 1); r("#4d3324", 35 + ancho / 2, y, 5, 1);
      if (i % 6 < 2 && i < 44) r("#5b3e2c", 40 - ancho / 2, y, ancho, 1);
      if (i < 30 && i % 3 === 0) r("#5b3e2c", 40 - ancho / 2 + (i % 9), y, 3, 1);
    }
    r("#7d583f", 26, 74, 28, 4); r("#7d583f", 33, 56, 14, 3);
    for (let i = 0; i < 30; i++) r(i % 5 < 2 ? "#4d3324" : "#6b4a35", 42 + i, 38 - Math.sin(i / 12) * 14 + i * 0.3, 2, Math.max(2, 7 - i * 0.18));
  },
  // Big Ben, partido y con el reloj detenido
  londres(r) {
    r("#7d6c42", 28, 26, 24, 70); r("#5a4d2e", 44, 26, 8, 70);
    for (let y = 58; y < 94; y += 9) { r("#3b3220", 32, y, 3, 6); r("#3b3220", 38, y, 3, 6); r("#2d2618", 46, y, 3, 6); }
    r("#94814f", 26, 30, 28, 22); r("#e8e2c0", 31, 32, 17, 17); r("#b7b08c", 33, 34, 13, 13);
    r("#1c1810", 39, 34, 1, 7); r("#1c1810", 39, 40, 6, 1); r("#1c1810", 44, 43, 5, 6);
    [[28, 20, 6, 8], [33, 14, 4, 13], [37, 22, 7, 5], [44, 24, 4, 4]].forEach(([x, y, w, h]) => r("#5a4d2e", x, y, w, h));
    r("#3f4a3c", 56, 84, 20, 8); r("#5a4d2e", 60, 78, 12, 7);
  },
  // Catedral de San Basilio, con una cúpula menos
  moscu(r) {
    r("#8a3a2c", 10, 62, 60, 34); r("#662a20", 52, 62, 18, 34);
    for (let x = 14; x < 66; x += 9) { r("#dcd3c4", x, 68, 5, 2); r("#2a1512", x, 72, 5, 12); }
    const cupula = (x, y, ancho, a, b) => {
      for (let i = 0; i < ancho; i++) {
        const w = ancho * Math.sin(((i + 1) / (ancho + 2)) ** 0.7 * Math.PI) ** 0.8;
        r(i % 4 < 2 ? a : b, x - w / 2, y + i, w, 1);
      }
      r("#d9b54a", x - 1, y - 6, 2, 7);
    };
    r("#9c4534", 33, 34, 14, 30); r("#dcd3c4", 33, 46, 14, 2);
    cupula(40, 18, 17, "#c9a13a", "#a8842a");
    r("#9c4534", 12, 50, 12, 14); cupula(18, 36, 15, "#2f7a8a", "#e0e6e8");
    r("#9c4534", 56, 54, 12, 10); r("#2a1512", 56, 51, 4, 5); r("#2a1512", 64, 52, 4, 4);      // la que falta
    r("#c23028", 68, 88, 12, 7); r("#e0e6e8", 70, 90, 9, 2);
    r("#eef3f6", 10, 61, 38, 2); r("#eef3f6", 34, 17, 6, 2);
  },
  // Templo del Cielo, con los tejados hundidos de un lado
  pekin(r) {
    r("#8d8478", 4, 88, 72, 8); r("#a59b8d", 10, 82, 60, 6);
    const techo = (y, ancho, alto) => {
      for (let i = 0; i < alto; i++) {
        const w = ancho * (0.4 + 0.6 * (i / alto) ** 1.6);
        const roto = w * 0.3 * (0.6 + 0.4 * Math.sin(i * 2.1));               // lado derecho mordido
        r(i > alto - 3 ? "#c9a13a" : i % 3 ? "#26457a" : "#1b3158", 40 - w / 2, y + i, w - roto, 1);
      }
    };
    [[18, 66, 40, 16], [22, 46, 32, 12], [28, 28, 20, 10]].forEach(([x, y, w, h]) => {
      r("#9c2a1c", x, y, w, h); r("#5e140d", x + w - 8, y, 8, h);
      for (let c = x + 3; c < x + w - 3; c += 7) r("#3a0c08", c, y + 3, 3, h - 3);
    });
    techo(56, 66, 12); techo(37, 52, 11); techo(16, 38, 13);
    r("#c9a13a", 38, 9, 4, 8); r("#1b3158", 60, 78, 16, 5);
  }
};

function crearRuina(semilla) {
  const alto = 64 + semilla * 16;
  return crearDibujo(60, alto, (r) => {
    for (let x = 0; x < 60; x += 4) {
      const roto = Math.round(Math.abs(Math.sin(x * 0.31 + semilla * 2)) * 22 + ((x * 7 + semilla) % 5));
      r(x > 44 ? "#231d1c" : ["#4a4140", "#51463f", "#3f3d42", "#4b3a36"][semilla % 4], x, roto, 4, alto - roto);
    }
    for (let y = 30; y < alto - 6; y += 9) {
      for (let x = 5; x < 54; x += 9) {
        const suerte = (x * 5 + y * 7 + semilla * 3) % 11;
        r(suerte === 0 ? "#ff8a2c" : "#15100f", x, y, 5, suerte > 7 ? 7 : 5);
      }
    }
  });
}

function crearFuego(fase) {
  return crearDibujo(34, 52, (r) => {
    for (let i = 0; i < 9; i++) r(`rgba(40, 34, 34, ${0.55 - i * 0.05})`, 12 + Math.sin(i + fase) * 4 - i * 0.4, 22 - i * 2.4, 9 + i, 4);
    [["#c2300f", 26, 28], ["#ff7a1c", 19, 21], ["#ffd34a", 11, 13]].forEach(([color, ancho, alto], capa) => {
      for (let i = 0; i < alto; i++) {
        const w = ancho * (1 - i / alto) ** 0.7;
        r(color, 17 - w / 2 + Math.sin(i * 0.6 + fase * 2 + capa) * 2, 48 - i, w, 1);
      }
    });
    r("#1b1514", 3, 47, 28, 5); r("#3a2a22", 6, 46, 9, 3);
  });
}

function agregarRuinas(dibujos) {
  const alerta = (arriba, abajo, color) => crearDibujo(112, 62, (r, c) => {
    r("#3a3634", 20, 34, 5, 28); r("#3a3634", 87, 34, 5, 28);
    r("#1b1816", 0, 0, 112, 36); r(color, 2, 2, 108, 32); r("#1b1816", 84, 26, 28, 10);
    escribir(c, arriba, 54, 7, "#14110f", "center"); escribir(c, abajo, 46, 21, "#14110f", "center");
  });

  Object.assign(dibujos, {
    ruina: { mundo: 1050, imagenes: [0, 1, 2, 3].map(crearRuina) },
    fuego: { mundo: 420, animado: true, imagenes: [0, 1, 2, 3].map(crearFuego) },
    chatarra: { mundo: 460, imagenes: [crearDibujo(58, 26, (r) => {
      r("#2a2220", 3, 10, 52, 12); r("#5a3422", 6, 8, 40, 6); r("#3a2a24", 14, 1, 26, 9); r("#120e0d", 18, 3, 8, 6);
      r("#120e0d", 28, 3, 9, 6); r("#0f0c0b", 8, 19, 9, 7); r("#7a4426", 34, 11, 12, 4); r("#ff8a2c", 44, 6, 3, 4);
    })] },
    escombros: { mundo: 420, imagenes: [crearDibujo(46, 20, (r) => {
      r("#3a3432", 0, 12, 46, 8); r("#544b47", 5, 6, 14, 9); r("#6b605a", 20, 9, 12, 7); r("#443c39", 30, 4, 9, 11);
      r("#8a5a3a", 12, 1, 1, 8); r("#8a5a3a", 36, 0, 1, 7);
    })] },
    alerta: { mundo: 980, imagenes: [
      alerta("RADIACIÓN", "PELIGRO", "#e0c01c"), alerta("ZONA CERO", "NO PASAR", "#d9562c"), alerta("REFUGIO", "ÁVILA M.", "#e0c01c")
    ] }
  });
  Object.entries(MONUMENTOS).forEach(([tema, pintar]) => {
    dibujos[`monumento_${tema}`] = { mundo: 1750, imagenes: [crearDibujo(80, 96, pintar)] };
  });
}

// Horizonte en ruinas: edificios rotos, columnas de humo, incendios y el monumento a lo lejos
function crearFondoRuinas(tema, monumento) {
  const oscuro = { nuevaYork: "#2a0f0a", paris: "#241024", londres: "#141f12", moscu: "#2b3c4e", pekin: "#260706" }[tema];
  const cercano = { nuevaYork: "#190807", paris: "#170a18", londres: "#0c140b", moscu: "#1d2a38", pekin: "#170303" }[tema];
  return crearDibujo(ANCHO_FONDO, ALTO_FONDO, (r, c) => {
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 70;
      for (let y = 0; y < 58; y++) {
        const ancho = 5 + (58 - y) * 0.42;
        r("rgba(12, 9, 10, 0.32)", x + Math.sin(y / 7 + i) * 3 + (58 - y) * 0.35 - ancho / 2, y, ancho, 1);
      }
    }
    const edificios = (color, paso, minimo, variacion, semilla) => {
      for (let i = 0; i * paso < ANCHO_FONDO; i++) {
        const h = minimo + ((i * 37 + semilla) % variacion);
        for (let k = 0; k < paso - 2; k += 2) {
          const mordida = (i * 5 + k * 3 + semilla) % 9;
          r(color, i * paso + k, ALTO_FONDO - h + mordida, 2, h);
        }
        if (i % 4 === semilla % 4) { r("#ff7a1c", i * paso + 3, ALTO_FONDO - h * 0.5, 2, 2); r("#ffc04a", i * paso + 6, ALTO_FONDO - h * 0.3, 1, 2); }
      }
    };
    edificios(oscuro, 16, 16, 34, 3);
    c.imageSmoothingEnabled = false;
    [150, 470].forEach((x) => c.drawImage(monumento, x, ALTO_FONDO - 64, 53, 64));
    edificios(cercano, 12, 5, 13, 1);
  });
}
