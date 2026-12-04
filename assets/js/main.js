// ============================================
// MENÚ MÓVIL
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });

        // Cerrar menú al hacer clic fuera
        document.addEventListener('click', function(event) {
            if (!event.target.closest('.header-nav')) {
                navLinks.classList.remove('active');
            }
        });

        // Cerrar menú al hacer clic en un enlace
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', function() {
                navLinks.classList.remove('active');
            });
        });
    }
});

// ============================================
// BOTÓN VOLVER ARRIBA
// ============================================

const backToTopButton = document.getElementById('backToTop');

if (backToTopButton) {
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            backToTopButton.classList.add('visible');
        } else {
            backToTopButton.classList.remove('visible');
        }
    });

    backToTopButton.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ============================================
// ANIMACIÓN SUAVE PARA ENLACES INTERNOS
// ============================================

// Se busca por id (no con querySelector) para soportar ids que empiezan con números (#2026)
// o con acentos (#la-solución); si el ancla no existe, el link funciona normalmente.
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const id = decodeURIComponent(this.getAttribute('href').slice(1));
        const target = id && document.getElementById(id);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ============================================
// SCROLL VERTICAL OPCIONAL EN BLOQUES DE CÓDIGO
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.code-scroll[data-lines]').forEach(function (wrapper) {
        const lines = parseInt(wrapper.getAttribute('data-lines'), 10);
        if (lines > 0) {
            wrapper.style.setProperty('--code-lines', lines);
        }
    });
});

// ============================================
// BOTÓN COPIAR CÓDIGO
// ============================================

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('figure.highlight').forEach(function (block) {
        const wrapper = document.createElement('div');
        wrapper.className = 'code-block-wrapper';
        block.parentNode.insertBefore(wrapper, block);
        wrapper.appendChild(block);

        const btn = document.createElement('button');
        btn.className = 'copy-btn';
        btn.textContent = 'Copiar';
        wrapper.appendChild(btn);

        btn.addEventListener('click', function () {
            const code = block.querySelector('code');
            const text = code ? code.innerText : '';
            navigator.clipboard.writeText(text).then(function () {
                btn.textContent = '✓ Copiado';
                btn.classList.add('copied');
                setTimeout(function () {
                    btn.textContent = 'Copiar';
                    btn.classList.remove('copied');
                }, 2000);
            });
        });
    });
});

// ============================================
// CAMBIO DE TEMA (CLARO/OSCURO / N TEMAS)
// ============================================

const THEMES = [
    { name: 'light', icon: '☀️' }, // Modo Claro (default)
    { name: 'dark', icon: '🌙' },  // Modo Oscuro
];

const OTHER_THEMES = [
    { name: 'gameboy', icon:'🎮' },
    { name: 'nes', icon:'🕹️' },
    { name: 'snes', icon:'🎮' },
    { name: 'halloween', icon:'🎃' }
]

const DEFAULT_THEME_NAME = 'light';

document.addEventListener('DOMContentLoaded', () => {
    const toggleButton = document.getElementById('theme-toggle');
    const body = document.body;
    let currentThemeName = localStorage.getItem('theme');

    // --- Lógica de Inicialización ---

    // 1. Determinar el tema inicial
    if (!currentThemeName) {
        // Si no hay preferencia oscura, usa el tema claro por defecto
            currentThemeName = DEFAULT_THEME_NAME;
    }

    // Aplicar el tema inicial
    body.setAttribute('data-theme', currentThemeName);

    // 2. Actualizar el ícono inicial
    updateIcon(currentThemeName);


    // --- 3. Listener para el clic (Lógica del Cliclo) ---
    toggleButton.addEventListener('click', () => {

        const currentIndex = THEMES.findIndex(t => t.name === body.getAttribute('data-theme'));

        // Calcular el índice del siguiente tema: avanza 1 y vuelve al inicio (0) si llega al final.
        const nextIndex = (currentIndex + 1) % THEMES.length;
        const nextTheme = THEMES[nextIndex];

        const newThemeName = nextTheme.name;

        // Aplicar nuevo tema
        body.setAttribute('data-theme', newThemeName);

        // Guardar la preferencia
        localStorage.setItem('theme', newThemeName);

        // Actualizar el ícono
        updateIcon(newThemeName);
    });
});

// Función auxiliar para cambiar el ícono
function updateIcon(themeName) {
    const iconSpan = document.querySelector('#theme-toggle .icon');

    if (iconSpan) {
        // Muestra el ícono del *siguiente* tema en el ciclo para indicar la acción.
        // Los temas fuera del ciclo (retro) dan -1, así que el siguiente es el primero (claro).
        const currentIndex = THEMES.findIndex(t => t.name === themeName);
        const nextIconIndex = (currentIndex + 1) % THEMES.length;

        iconSpan.textContent = THEMES[nextIconIndex].icon;
    }
}

function updateTheme(themeName) {
    const themeData = THEMES.find(t => t.name === themeName);

    if (themeData) {
        document.body.setAttribute('data-theme', themeName);
        localStorage.setItem('theme', themeName);
        updateIcon(themeName);
    }

    const addionalThemeData = OTHER_THEMES.find(t => t.name === themeName);
    if (addionalThemeData) {
        document.body.setAttribute('data-theme', themeName);
        localStorage.setItem('theme', themeName);
        updateIcon(themeName);
    }

}

// ============================================
// EASTER EGG: "retrogaming" EN LA HOME
// Aplica al azar un tema retro (distinto del actual). Se sale con el botón de tema.
// ============================================

const RETRO_THEMES = [
    { name: 'nes', label: 'Nintendo NES' },
    { name: 'snes', label: 'Super Nintendo' },
    { name: 'gameboy', label: 'Game Boy' },
];

document.addEventListener('DOMContentLoaded', () => {
    const trigger = document.querySelector('[data-retro]');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
        const actual = document.body.getAttribute('data-theme');
        const opciones = RETRO_THEMES.filter(t => t.name !== actual);
        const elegido = opciones[Math.floor(Math.random() * opciones.length)];

        updateTheme(elegido.name);
        encenderConsola();
        mostrarAvisoRetro('🎮 Modo ' + elegido.label + '. Tocá ☀️ arriba para volver.');
    });
});

// Destello con líneas de CRT al "encender la consola"
function encenderConsola() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const flash = document.createElement('div');
    flash.className = 'retro-flash';
    flash.addEventListener('animationend', () => flash.remove());
    document.body.appendChild(flash);
}

// Aviso temporal abajo de la pantalla
function mostrarAvisoRetro(texto) {
    let aviso = document.querySelector('.retro-aviso');
    if (!aviso) {
        aviso = document.createElement('div');
        aviso.className = 'retro-aviso';
        aviso.setAttribute('role', 'status');
        document.body.appendChild(aviso);
    }
    aviso.textContent = texto;
    aviso.classList.add('visible');
    clearTimeout(aviso.temporizador);
    aviso.temporizador = setTimeout(() => aviso.classList.remove('visible'), 4500);
}

// ============================================
// FOTO DE PERFIL SEGÚN EL TEMA
// Con los temas retro, la foto de la home (img[data-foto-perfil]) se cambia por el retrato
// en pixel art de su atributo data-foto-<tema>. Se observa el atributo data-theme del body,
// así funciona con el easter egg, con el botón de tema y al cargar con un tema guardado.
// ============================================

function actualizarFotoPerfil() {
    const tema = document.body.getAttribute('data-theme');
    document.querySelectorAll('img[data-foto-perfil]').forEach((img) => {
        if (!img.dataset.fotoOriginal) {
            img.dataset.fotoOriginal = img.getAttribute('src');
            img.dataset.fotoAltOriginal = img.getAttribute('alt');
        }
        const retrato = img.getAttribute('data-foto-' + tema);
        const src = retrato || img.dataset.fotoOriginal;
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        img.setAttribute('alt', retrato ? img.dataset.fotoAltRetro : img.dataset.fotoAltOriginal);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('img[data-foto-perfil]')) return;
    actualizarFotoPerfil();
    new MutationObserver(actualizarFotoPerfil).observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
});

// ============================================
// EL PUNTO DEL SALUDO REBOTA
// ============================================

// Alto (en px) que el punto puede subir sin pasarse de la "l", medido con la fuente real del título
function alturaMaximaSalto(punto) {
    const estilo = getComputedStyle(punto);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${estilo.fontStyle} ${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    const alto = (texto) => ctx.measureText(texto).actualBoundingBoxAscent;
    return Math.max(0, alto('l') - alto('.'));
}

document.addEventListener('DOMContentLoaded', () => {
    const titulo = document.querySelector('.editorial-titulo');
    const punto = titulo && titulo.querySelector('.editorial-titulo__punto');
    if (!punto || !punto.animate) return;

    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sube = 'cubic-bezier(0.33, 1, 0.68, 1)';   // frena al llegar arriba
    const cae = 'cubic-bezier(0.32, 0, 0.67, 0)';    // acelera al caer
    let animacion = null;

    function saltar() {
        if (sinMovimiento.matches) return;
        if (animacion && animacion.playState === 'running') return;

        const h = alturaMaximaSalto(punto) * (0.35 + Math.random() * 0.65);
        const pos = (y, sx = 1, sy = 1) => `translateY(${-y}px) scale(${sx}, ${sy})`;

        animacion = punto.animate([
            { offset: 0,    transform: pos(0),               easing: sube },
            { offset: 0.30, transform: pos(h),               easing: cae },
            { offset: 0.55, transform: pos(0, 1.3, 0.7),     easing: sube },
            { offset: 0.70, transform: pos(h * 0.3),         easing: cae },
            { offset: 0.84, transform: pos(0, 1.15, 0.85),   easing: sube },
            { offset: 0.92, transform: pos(h * 0.08),        easing: cae },
            { offset: 1,    transform: pos(0) },
        ], { duration: 650 + h * 4 });
    }

    titulo.addEventListener('mouseenter', saltar);

    const fuentes = document.fonts ? document.fonts.ready : Promise.resolve();
    fuentes.then(() => setTimeout(saltar, 400));
});
