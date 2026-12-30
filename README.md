# Ávila Motors

Página web del taller Ávila Motors, hecha con HTML, CSS y JavaScript por el Grupo DEW N°1.

**Ver la página:** https://anthonydaft.github.io/avila-motors/

## Estructura

| Archivo o carpeta | Contenido |
|---|---|
| `index.html` | Inicio |
| `nosotros.html`, `equipo.html`, `contacto.html` | Páginas informativas |
| `servicios1.html` a `servicios4.html` | Un servicio por página |
| `productos1.html`, `productos2.html` | Catálogo |
| `juego.html` | Ávila Racer, minijuego de carreras (código en `js/juego/`, estilos en `css/juego.css`) |
| `login.html` | Inicio de sesión (solo visual, sin servidor) |
| `css/style.css` | Estilos, con un índice al comienzo |
| `js/` | Un archivo por función: menú, carrusel, productos, contacto, etc. |
| `img/`, `videos/` | Recursos |

El encabezado y el pie se repiten en todas las páginas: si cambia uno, cámbielo en todas.

## Verla en local

```
python -m http.server 5501
```

Luego abra http://localhost:5501

## Ruta secreta de Ávila Racer

Si el visitante pasó antes por la [Terminal del Enclave](https://github.com/anthonydaft/terminal-enclave) con el mismo navegador, el juego cambia a cinco ciudades destruidas. Las dos webs están en `anthonydaft.github.io`, así que comparten `localStorage`: el Enclave guarda la clave `enclave_marca` y `js/juego/enclave.js` la lee. No se envía nada a ningún servidor.

Para probarlo en local, las dos webs deben abrirse desde el mismo servidor y puerto.

## Derechos de autor

© 2025-2026 Grupo DEW N°1. **Todos los derechos reservados.**

Esta web es una obra propia de sus autores: el código, el diseño, los textos, las animaciones, los videos y las fotos del taller. No se permite copiarla, modificarla, redistribuirla ni usarla con fines comerciales sin autorización escrita. Solo son de terceros las fotos de catálogo y marcas de los productos, las fuentes y los íconos. Ver [LICENSE](LICENSE).
