// La pista del juego: cinco etapas por el Perú que terminan en el taller.
// La ruta secreta está en enclave.js

const LARGO_SEGMENTO = 200;
const SEGMENTOS_POR_FRANJA = 3;   // cada cuántos segmentos cambia el color del suelo

// Cada tramo es [curva, colina, largo]. Curva: negativa a la izquierda, positiva a la derecha,
// de 0 (recta) a 6 (muy cerrada). Colina: cuánto sube o baja. Largo: en segmentos.
// tiempo: segundos que se suman al empezar la etapa. trafico: autos a la vista a la vez.
const ETAPAS_PERU = [
  {
    nombre: "COSTA VERDE",
    tema: "costa",
    tiempo: 70,
    trafico: 4,
    tramos: [
      [0, 0, 180], [2, 0, 160], [0, 0, 80], [-2.5, 10, 180], [0, -10, 100], [3, 0, 160],
      [-1.5, 0, 200], [0, 20, 120], [2.5, -20, 160], [-3, 0, 180], [0, 0, 120], [2, 10, 160],
      [-2, -10, 160], [0, 0, 160]
    ]
  },
  {
    nombre: "DESIERTO DE ICA",
    tema: "desierto",
    tiempo: 56,
    trafico: 5,
    tramos: [
      [0, 30, 160], [-3, -30, 160], [2, 40, 180], [0, -40, 140], [3.5, 0, 180], [-2, 30, 160],
      [0, 40, 100], [-3.5, -70, 200], [2, 20, 140], [3, -20, 160], [0, 50, 140], [-2.5, -50, 180],
      [0, 0, 160]
    ]
  },
  {
    nombre: "ANDES",
    tema: "andes",
    tiempo: 54,
    trafico: 5,
    tramos: [
      [0, 60, 160], [3, 40, 160], [-4, 30, 160], [4, 0, 160], [0, -60, 140], [-3.5, 50, 180],
      [4.5, -40, 160], [-2, -60, 180], [0, 40, 120], [4, 60, 160], [-4.5, -50, 180], [2, -30, 140],
      [0, 0, 140]
    ]
  },
  {
    nombre: "VALLE SAGRADO",
    tema: "valle",
    tiempo: 54,
    trafico: 6,
    tramos: [
      [-2, 20, 160], [4, -20, 180], [-4, 40, 180], [0, -40, 100], [4.5, 0, 180], [-4.5, 30, 180],
      [2, -30, 140], [-3, 50, 160], [5, -50, 180], [0, 30, 100], [-5, -30, 180], [3, 0, 160],
      [0, 0, 140]
    ]
  },
  {
    nombre: "LIMA DE NOCHE",
    tema: "noche",
    tiempo: 56,
    trafico: 8,
    tramos: [
      [0, 0, 140], [3.5, 0, 160], [-3.5, 0, 160], [5, 20, 160], [0, -20, 100], [-5, 0, 180],
      [2, 30, 140], [4.5, -30, 180], [-4, 0, 160], [0, 0, 120], [-5, 20, 180], [4, -20, 180],
      [0, 0, 260]
    ]
  }
];

// Las etapas de la ruta actual. juego.js las cambia al elegir otra ruta
let ETAPAS = ETAPAS_PERU;

// Qué hay a los lados en cada paisaje: [dibujo, cada cuántos segmentos, distancia al borde]
const ADORNOS = {
  costa: [["palmera", 14, 0.35], ["cartel", 130, 0.75], ["edificio", 34, 1.9], ["roca", 47, 0.5]],
  desierto: [["cactus", 17, 0.45], ["roca", 23, 0.6], ["cartel", 150, 0.75], ["duna", 40, 2.1]],
  andes: [["pino", 11, 0.55], ["alpaca", 37, 0.5], ["roca", 29, 0.5], ["cartel", 160, 0.75]],
  valle: [["eucalipto", 13, 0.5], ["alpaca", 53, 0.6], ["casa", 61, 1.5], ["cartel", 150, 0.75]],
  noche: [["farol", 16, 0.22], ["edificio", 21, 1.5], ["cartel", 90, 0.75], ["palmera", 59, 0.4]]
};

const suavizarEntrada = (inicio, fin, avance) => inicio + (fin - inicio) * avance * avance;
const suavizarColina = (inicio, fin, avance) => inicio + (fin - inicio) * (0.5 - Math.cos(avance * Math.PI) / 2);

function ponerAdornos(segmentos, desde, hasta, tema) {
  const enRuinas = !ADORNOS[tema];
  const adornos = enRuinas ? [[`monumento_${tema}`, 170, 1.3], ...ADORNOS_ENCLAVE] : ADORNOS[tema];
  adornos.forEach(([dibujo, cada, distancia], tipo) => {
    for (let i = desde + 12 + tipo * 5; i < hasta - 12; i += Math.round(cada * (0.7 + Math.random() * 0.6))) {
      const lado = Math.random() < 0.5 ? -1 : 1;
      segmentos[i].objetos.push({ dibujo, x: lado * (1 + distancia + Math.random() * 0.35) });
    }
  });

  // Flechas en el lado de afuera de las curvas cerradas
  for (let i = desde + 10; i < hasta - 12; i += 9) {
    const curva = segmentos[i].curva;
    if (Math.abs(curva) >= 3) {
      segmentos[i].objetos.push({ dibujo: curva > 0 ? "flechaDerecha" : "flechaIzquierda", x: curva > 0 ? -1.22 : 1.22 });
    }
  }
}

function construirPista() {
  const segmentos = [];
  const inicios = [];
  let altura = 0;

  ETAPAS.forEach((etapa, numero) => {
    const desde = segmentos.length;
    inicios.push(desde);

    etapa.tramos.forEach(([curva, colina, largo]) => {
      const alturaFinal = altura + colina * LARGO_SEGMENTO * 0.5;
      const entrada = Math.floor(largo * 0.3);
      const alturaInicial = altura;

      for (let i = 0; i < largo; i++) {
        let curvaActual = curva;
        if (i < entrada) curvaActual = suavizarEntrada(0, curva, i / entrada);
        else if (i > largo - entrada) curvaActual = suavizarEntrada(0, curva, (largo - i) / entrada);

        const alturaAnterior = altura;
        altura = suavizarColina(alturaInicial, alturaFinal, (i + 1) / largo);
        segmentos.push({
          curva: curvaActual, y1: alturaAnterior, y2: altura, etapa: numero, tema: etapa.tema,
          objetos: [], recorte: 0
        });
      }
    });

    ponerAdornos(segmentos, desde, segmentos.length, etapa.tema);
    if (numero > 0) segmentos[desde].objetos.push({ dibujo: "control", x: 0, paso: true });
  });

  // La llegada: el arco, el taller y un tramo final para frenar
  const meta = segmentos.length;
  segmentos[meta - 1].objetos.push({ dibujo: "meta", x: 0, paso: true });
  for (let i = 0; i < 320; i++) {
    segmentos.push({ curva: 0, y1: altura, y2: altura, etapa: ETAPAS.length - 1, tema: ETAPAS.at(-1).tema, objetos: [], recorte: 0 });
  }
  segmentos[meta + 34].objetos.push({ dibujo: "taller", x: 2.1 });
  for (let i = 4; i < 300; i += 12) {
    segmentos[meta + i].objetos.push({ dibujo: "farol", x: -1.25 });
  }

  return { segmentos, inicios, meta };
}
