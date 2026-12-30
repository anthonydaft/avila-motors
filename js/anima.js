// === CONFIGURACIÓN ===
const duration = 400; // duración en milisegundos de la transición

document.addEventListener("DOMContentLoaded", () => {

    // --- FADE IN AL CARGAR LA PÁGINA ---
    document.body.style.opacity = 0;
    document.body.style.transition = `opacity ${duration}ms ease`;
    requestAnimationFrame(() => {
        document.body.style.opacity = 1;
    });

    // --- FADE OUT ANTES DE SALIR ---
    const links = document.querySelectorAll("a[href]:not([target='_blank'])");

    links.forEach(link => {
        // Los enlaces mailto:, tel: y "#" no cambian de página: sin transición
        const destino = link.getAttribute("href");
        if (destino.startsWith("#") || !/^https?:$/.test(link.protocol)) return;

        link.addEventListener("click", e => {
            // Respeta "abrir en otra pestaña" (Ctrl, Cmd, Shift)
            if (e.ctrlKey || e.metaKey || e.shiftKey) return;

            e.preventDefault();
            document.body.style.opacity = 0;

            setTimeout(() => {
                window.location.href = link.href;
            }, duration);
        });
    });

});

// Al volver con el botón "atrás", el navegador puede restaurar la página ya transparente
window.addEventListener("pageshow", e => {
    if (e.persisted) document.body.style.opacity = 1;
});
