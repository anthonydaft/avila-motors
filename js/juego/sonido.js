// Música y efectos al estilo de las consolas de 8 bits, generados por código.
// Las seis canciones de la radio son originales: tres por ruta.

const VOLUMEN_JUEGO = 0.5;

// Cada canción tiene tres voces en semicorcheas. "." es silencio y "-" alarga la nota
const CANCIONES = [
  {
    nombre: "PANAMERICANA",
    pulso: 152,
    melodia: [
      "A4 . C5 . E5 - D5 C5 . A4 . C5 D5 - C5 .", "A4 . C5 . F5 - E5 C5 . A4 . C5 E5 - D5 .",
      "G4 . B4 . D5 - E5 D5 . B4 . D5 G5 - E5 .", "E5 - - D5 C5 - B4 - G#4 - B4 - E5 - - -",
      "A5 - G5 E5 . E5 G5 . A5 - G5 E5 D5 - C5 .", "F5 - E5 C5 . C5 E5 . F5 - A5 F5 E5 - C5 .",
      "G5 - F5 D5 . D5 F5 . G5 - B5 G5 F5 - D5 .", "E5 - G#5 - B5 - G#5 - A5 - - - . . . ."
    ],
    bajo: ["A2 A2 . A2 A3 . A2 .", "F2 F2 . F2 F3 . F2 .", "G2 G2 . G2 G3 . G2 .", "E2 E2 . E2 E3 . E2 ."],
    bateria: "b . h . c . h b b . h . c . h h"
  },
  {
    nombre: "NEÓN LIMEÑO",
    pulso: 126,
    melodia: [
      "D5 - - . A4 - C5 . D5 - F5 - E5 - C5 -", "D5 - - . A4 - C5 . A4 - - - . . . .",
      "A#4 - - . F4 - A4 . A#4 - D5 - C5 - A4 -", "C5 - - . G4 - A#4 . A4 - - - . . . .",
      "F5 - E5 D5 . D5 E5 . F5 - A5 - G5 - E5 -", "F5 - E5 D5 . A4 C5 . D5 - - - . . . .",
      "D5 - F5 A#5 . A5 F5 . G5 - F5 - E5 - D5 -", "C#5 - E5 - A5 - G5 - E5 - C#5 - A4 - - -"
    ],
    bajo: ["D2 . D3 . D2 . D3 .", "D2 . D3 . D2 . C3 .", "A#1 . A#2 . A#1 . A#2 .", "C2 . C3 . A1 . A2 ."],
    bateria: "b . . h c . h . b . b h c . h ."
  },
  {
    nombre: "ALTURA ANDINA",
    pulso: 138,
    melodia: [
      "E5 - G5 A5 B5 - A5 G5 E5 - D5 - E5 - - .", "G5 - A5 B5 D6 - B5 A5 G5 - E5 - G5 - - .",
      "A5 - G5 E5 D5 - E5 G5 A5 - B5 - A5 - G5 .", "E5 - D5 B4 A4 - B4 D5 E5 - - - . . . .",
      "B5 . B5 A5 G5 - E5 . G5 . G5 E5 D5 - B4 .", "A4 - B4 D5 E5 - G5 - A5 - G5 E5 D5 - B4 .",
      "E5 . G5 . A5 . B5 . D6 - B5 A5 G5 - E5 .", "D5 - E5 D5 B4 - A4 - E4 - - - . . . ."
    ],
    bajo: ["E2 . B2 E2 E3 . B2 .", "G2 . D3 G2 G3 . D3 .", "A2 . E3 A2 A3 . E3 .", "E2 . B2 E2 E3 . B2 ."],
    bateria: "b . h h c . h . b h h . c . h h"
  },

  // Ruta de las ciudades destruidas: guitarras distorsionadas (riff) y doble bombo ("x": bombo y platillo)
  {
    nombre: "INVIERNO NUCLEAR",
    ruta: "enclave",
    pulso: 178,
    melodia: [
      ". . . . . . . . . . . . . . . .", ". . . . . . . . . . . . . . . .",
      "A4 - - - A#4 - - - A4 - - - F4 - E4 -", "D4 - - - . . F4 - E4 - - - . . . .",
      "D5 - - A4 . A4 A#4 - A4 - F4 - E4 - F4 -", "D5 - - A4 . A4 C5 - D#5 - D5 - C5 - A#4 -",
      "F5 - - D5 . D5 D#5 - D5 - A#4 - A4 - A#4 -", "A4 - C#5 - E5 - G5 - F5 - E5 - C#5 - A4 -"
    ],
    riff: [
      "D2 D2 . D2 D2 . D#2 - D2 D2 . D2 F2 - D#2 -", "D2 D2 . D2 D2 . D#2 - G#2 - G2 - F2 - D#2 -",
      "A#1 A#1 . A#1 A#1 . C2 - A#1 A#1 . A#1 D2 - C2 -", "A1 A1 A1 A1 . A1 A#1 - A1 A1 C2 - C#2 - E2 -"
    ],
    bateria: "x b h b c b h b x b h b c b b b"
  },
  {
    nombre: "ZONA CERO",
    ruta: "enclave",
    pulso: 156,
    melodia: [
      "B4 - . B4 C5 - . B4 F#4 - . F#4 G4 - F#4 -", "B4 - . B4 C5 - . B4 D5 - C5 - B4 - G4 -",
      "E5 - . E5 F5 - . E5 B4 - . B4 C5 - B4 -", "F#5 - F5 - E5 - D5 - C5 - B4 - A#4 - F#4 -",
      "B4 F#4 B4 D5 F#5 D5 B4 F#4 C5 G4 C5 E5 G5 E5 C5 G4", "B4 F#4 B4 D5 F#5 D5 B4 F#4 A#4 E4 A#4 C#5 E5 C#5 A#4 E4",
      "G5 - - F#5 - - D5 - G5 - - F#5 - - B5 -", "A#5 - - - F#5 - - - E5 - C#5 - A#4 - F#4 -"
    ],
    riff: [
      "B1 . B1 B1 . B1 . B1 C2 - . C2 B1 . B1 .", "B1 . B1 B1 . B1 . B1 D2 - C2 - F2 - E2 -",
      "E2 . E2 E2 . E2 . E2 F2 - . F2 E2 . E2 .", "F#2 - . F#2 G2 - . G2 F#2 - E2 - D2 - C2 -"
    ],
    bateria: "x . b b c . x b x b . b c . b b"
  },
  {
    nombre: "ÚLTIMA SIRENA",
    ruta: "enclave",
    pulso: 194,
    melodia: [
      "C5 - - - - - G4 - G#4 - - - G4 - F4 -", "D#4 - - - - - F4 - G4 - - - . . . .",
      "C5 - - - - - D#5 - D5 - - - C5 - A#4 -", "G#4 - - - A#4 - - - B4 - - - D5 - - -",
      "G5 - D#5 - C5 - D#5 - G5 - G#5 - G5 - D#5 -", "F5 - D5 - A#4 - D5 - F5 - G5 - F5 - D5 -",
      "D#5 - C5 - G#4 - C5 - D#5 - F5 - D#5 - C5 -", "D5 - B4 - G4 - B4 - D5 - F5 - G#5 - G5 -"
    ],
    riff: [
      "C2 C2 C2 . C2 C2 C2 . C2 C2 D#2 - F2 - D#2 -", "A#1 A#1 A#1 . A#1 A#1 A#1 . A#1 A#1 D2 - D#2 - D2 -",
      "G#1 G#1 G#1 . G#1 G#1 G#1 . G#1 G#1 C2 - D#2 - C2 -", "G1 G1 G1 . G1 G1 G#1 - G1 G1 B1 - D2 - F2 -"
    ],
    bateria: "x b b h c b b h x b b h c b c b"
  }
];

const SonidoJuego = (() => {
  const SEMITONOS = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  let audio = null;
  let salida = null;
  let guitarra = null;
  let ruidoBlanco = null;
  let motor = null;
  let derrape = null;
  let cancion = null;
  let paso = 0;
  let proximoPaso = 0;
  let reloj = 0;
  let activo = localStorage.getItem("juego_sonido") !== "no";

  // Convierte "A4 . C5 -" en una lista de { nota, duracion } por paso
  function leerPartitura(texto) {
    const pasos = texto.split(" ");
    return pasos.map((simbolo, i) => {
      if (simbolo === "." || simbolo === "-") return null;
      let duracion = 1;
      while (pasos[i + duracion] === "-") duracion++;
      const [, nota, octava] = simbolo.match(/([A-G]#?)(\d)/);
      return { frecuencia: 440 * 2 ** ((SEMITONOS[nota] - 9) / 12 + Number(octava) - 4), duracion };
    });
  }

  const PARTITURAS = CANCIONES.map(({ pulso, melodia, bajo = [], riff = [], bateria }) => ({
    segundosPorPaso: 60 / pulso / 4,
    melodia: melodia.flatMap(leerPartitura),
    bajo: bajo.map(leerPartitura),
    riff: riff.map(leerPartitura),
    bateria: bateria.split(" ")
  }));

  function preparar() {
    if (audio) {
      if (audio.state === "suspended") audio.resume();
      return;
    }
    audio = new AudioContext();
    salida = audio.createGain();
    salida.gain.value = activo ? VOLUMEN_JUEGO : 0;
    salida.connect(audio.destination);

    ruidoBlanco = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const datos = ruidoBlanco.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;

    // Guitarra: distorsión y un filtro que quita lo más chillón, como la caja de un amplificador
    const distorsion = audio.createWaveShaper();
    const caja = audio.createBiquadFilter();
    const nivel = audio.createGain();
    distorsion.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * 9));
    caja.type = "lowpass";
    caja.frequency.value = 2600;
    nivel.gain.value = 0.17;
    distorsion.connect(caja).connect(nivel).connect(salida);
    guitarra = distorsion;

    // Motor: dos osciladores que suben con la velocidad. Derrape: ruido filtrado
    const filtro = audio.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 620;
    motor = { volumen: audio.createGain(), voces: [1, 1.503].map((factor) => {
      const voz = audio.createOscillator();
      voz.type = "sawtooth";
      voz.connect(filtro);
      voz.start();
      return { voz, factor };
    }) };
    motor.volumen.gain.value = 0;
    filtro.connect(motor.volumen).connect(salida);

    const chirrido = audio.createBufferSource();
    const banda = audio.createBiquadFilter();
    chirrido.buffer = ruidoBlanco;
    chirrido.loop = true;
    banda.type = "bandpass";
    banda.frequency.value = 1700;
    banda.Q.value = 6;
    derrape = audio.createGain();
    derrape.gain.value = 0;
    chirrido.connect(banda).connect(derrape).connect(salida);
    chirrido.start();
  }

  function tono(frecuencia, cuando, duracion, volumen, tipo, final = frecuencia, destino = salida) {
    const voz = audio.createOscillator();
    const ganancia = audio.createGain();
    voz.type = tipo;
    voz.frequency.setValueAtTime(frecuencia, cuando);
    if (final !== frecuencia) voz.frequency.exponentialRampToValueAtTime(final, cuando + duracion);
    ganancia.gain.setValueAtTime(volumen, cuando);
    ganancia.gain.exponentialRampToValueAtTime(0.0008, cuando + duracion);
    voz.connect(ganancia).connect(destino);
    voz.start(cuando);
    voz.stop(cuando + duracion);
  }

  function golpe(cuando, duracion, volumen, corte, tipo = "highpass") {
    const fuente = audio.createBufferSource();
    const filtro = audio.createBiquadFilter();
    const ganancia = audio.createGain();
    fuente.buffer = ruidoBlanco;
    filtro.type = tipo;
    filtro.frequency.value = corte;
    ganancia.gain.setValueAtTime(volumen, cuando);
    ganancia.gain.exponentialRampToValueAtTime(0.0008, cuando + duracion);
    fuente.connect(filtro).connect(ganancia).connect(salida);
    fuente.start(cuando, Math.random() * 0.5, duracion);
  }

  function tocarPaso(partitura, i, cuando) {
    const s = partitura.segundosPorPaso;
    const nota = partitura.melodia[i % partitura.melodia.length];
    if (nota) {
      tono(nota.frecuencia, cuando, s * nota.duracion * 0.95, 0.09, "square");
      tono(nota.frecuencia * 1.006, cuando + s * 1.5, s * nota.duracion * 0.9, 0.028, "square");     // eco
    }
    const compas = partitura.bajo[Math.floor(i / 16) % partitura.bajo.length];
    const grave = compas && i % 2 === 0 ? compas[(i % 16) / 2] : null;
    if (grave) tono(grave.frecuencia, cuando, s * 1.8, 0.2, "triangle");

    // Quinta de guitarra: la nota y otra siete semitonos arriba
    const acorde = partitura.riff[Math.floor(i / 16) % partitura.riff.length]?.[i % 16];
    if (acorde) {
      const largo = s * acorde.duracion * (acorde.duracion > 1 ? 1.1 : 0.85);
      [1, 1.498].forEach((factor) => tono(acorde.frecuencia * factor, cuando, largo, 0.4, "sawtooth", undefined, guitarra));
      tono(acorde.frecuencia, cuando, largo, 0.16, "triangle");
    }

    const percusion = partitura.bateria[i % 16];
    if ("bx".includes(percusion)) tono(150, cuando, 0.12, 0.28, "sine", 42);
    if (percusion === "c") golpe(cuando, 0.13, 0.13, 1500);
    if ("hx".includes(percusion)) golpe(cuando, 0.035, 0.05, 7000);
  }

  // Programa las notas con un poco de anticipación para que el ritmo no se corte
  function programar() {
    if (!cancion) return;
    while (proximoPaso < audio.currentTime + 0.15) {
      if (proximoPaso >= audio.currentTime) tocarPaso(cancion, paso, proximoPaso);
      paso++;
      proximoPaso += cancion.segundosPorPaso;
    }
  }

  return {
    preparar,
    activo: () => activo,
    alternar() {
      activo = !activo;
      localStorage.setItem("juego_sonido", activo ? "si" : "no");
      if (salida) salida.gain.value = activo ? VOLUMEN_JUEGO : 0;
      return activo;
    },

    // numero: posición en CANCIONES, o -1 para apagar la radio
    ponerCancion(numero) {
      clearInterval(reloj);
      cancion = PARTITURAS[numero] ?? null;
      paso = 0;
      if (!cancion || !audio) return;
      proximoPaso = audio.currentTime + 0.05;
      reloj = setInterval(programar, 30);
    },
    pausar: () => audio?.suspend(),
    seguir: () => audio?.resume(),

    // velocidad: de 0 a 1,3. fuerza: cuánto derrapan las llantas, de 0 a 1
    actualizarMotor(velocidad, fuerza, encendido) {
      if (!audio) return;
      const marcha = Math.min(4, Math.floor(velocidad * 4.6));
      const giros = velocidad * 4.6 - marcha;
      const frecuencia = 48 + giros * 58 + marcha * 9;
      motor.voces.forEach(({ voz, factor }) => voz.frequency.setTargetAtTime(frecuencia * factor, audio.currentTime, 0.04));
      motor.volumen.gain.setTargetAtTime(encendido ? 0.055 + velocidad * 0.03 : 0, audio.currentTime, 0.08);
      derrape.gain.setTargetAtTime(encendido ? fuerza * 0.12 : 0, audio.currentTime, 0.05);
    },

    sirena: () => audio && [0, 1.3].forEach((t) => { tono(290, audio.currentTime + t, 0.75, 0.09, "sawtooth", 720); tono(720, audio.currentTime + t + 0.6, 0.7, 0.05, "sawtooth", 290); }),
    semaforo: (verde) => audio && tono(verde ? 880 : 440, audio.currentTime, verde ? 0.7 : 0.25, 0.16, "square"),
    roce: () => { if (audio) { golpe(audio.currentTime, 0.18, 0.3, 500, "lowpass"); tono(190, audio.currentTime, 0.16, 0.14, "square", 80); } },
    choque: () => { if (audio) { golpe(audio.currentTime, 0.9, 0.55, 900, "lowpass"); golpe(audio.currentTime, 0.4, 0.2, 3000); tono(140, audio.currentTime, 0.6, 0.25, "sawtooth", 35); } },
    adelantar: () => audio && tono(700, audio.currentTime, 0.07, 0.05, "square", 1050),
    control: () => audio && [523, 659, 784, 1047].forEach((f, i) => tono(f, audio.currentTime + i * 0.09, 0.16, 0.13, "square")),
    alerta: () => audio && tono(990, audio.currentTime, 0.09, 0.1, "square"),
    victoria: () => audio && [523, 523, 523, 698, 880, 784, 698, 784, 1047].forEach((f, i) => tono(f, audio.currentTime + i * 0.14, 0.24, 0.14, "square")),
    derrota: () => audio && [392, 349, 311, 262].forEach((f, i) => tono(f, audio.currentTime + i * 0.24, 0.4, 0.14, "square"))
  };
})();
