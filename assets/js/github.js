// ============================================
// PÁGINA /github/: ESTADÍSTICAS PÚBLICAS DE LAS CUENTAS DE GITHUB
// - Perfil y repositorios: API REST de GitHub, sin token (60 consultas por hora por IP).
// - Contribuciones: github-contributions-api.jogruber.de (GitHub no las expone sin token).
// Los resultados ya procesados se guardan 6 horas en localStorage para no repetir consultas.
// Todo el texto que viene de afuera se inserta con textContent (nunca como HTML).
// ============================================

(function () {
    const raiz = document.querySelector('[data-github]');
    if (!raiz) return;

    const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const DIAS = ['', 'Lun', '', 'Mié', '', 'Vie', ''];
    const TTL = 6 * 60 * 60 * 1000;
    const numero = new Intl.NumberFormat('es-AR');

    const aFecha = (iso) => new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
    const fechaCorta = (iso) => { const d = aFecha(iso); return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };
    const crear = (tag, clase, texto) => {
        const el = document.createElement(tag);
        if (clase) el.className = clase;
        if (texto !== undefined) el.textContent = texto;
        return el;
    };
    const contribucionesTexto = (n) => `${numero.format(n)} ${n === 1 ? 'contribución' : 'contribuciones'}`;

    // ---------- datos (con caché) ----------

    async function conCache(clave, cargar) {
        try {
            const guardado = JSON.parse(localStorage.getItem(clave));
            if (guardado && Date.now() - guardado.t < TTL) return guardado.d;
        } catch (e) { /* localStorage no disponible */ }
        const datos = await cargar();
        try { localStorage.setItem(clave, JSON.stringify({ t: Date.now(), d: datos })); } catch (e) { /* lleno o bloqueado */ }
        return datos;
    }

    async function pedirJSON(url) {
        const respuesta = await fetch(url);
        if (!respuesta.ok) {
            const error = new Error(`${url} respondió ${respuesta.status}`);
            error.status = respuesta.status;
            throw error;
        }
        return respuesta.json();
    }

    const cargarPerfil = (usuario) => conCache(`github:perfil:${usuario}`, async () => {
        const perfil = await pedirJSON(`https://api.github.com/users/${encodeURIComponent(usuario)}`);
        const repos = await pedirJSON(`https://api.github.com/users/${encodeURIComponent(usuario)}/repos?per_page=100&sort=pushed`);
        const propios = repos.filter((r) => !r.fork);
        const lenguajes = {};
        propios.forEach((r) => { if (r.language) lenguajes[r.language] = (lenguajes[r.language] || 0) + 1; });
        return {
            repos: perfil.public_repos,
            seguidores: perfil.followers,
            estrellas: propios.reduce((suma, r) => suma + r.stargazers_count, 0),
            lenguajes: Object.entries(lenguajes).sort((a, b) => b[1] - a[1]).slice(0, 6),
            recientes: propios.filter((r) => !r.archived).slice(0, 4).map((r) => ({
                nombre: r.name, url: r.html_url, descripcion: r.description, lenguaje: r.language, actualizado: r.pushed_at,
            })),
        };
    });

    const cargarContribuciones = (usuario) => conCache(`github:contribuciones:${usuario}`, async () => {
        const datos = await pedirJSON(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(usuario)}?y=last`);
        return { total: datos.total.lastYear, dias: datos.contributions.map((d) => [d.date, d.count, d.level]) };
    });

    // Suma las contribuciones de varias cuentas y recalcula los niveles por cuartiles (como GitHub)
    function combinar(listas) {
        const porFecha = new Map();
        listas.forEach((l) => l.dias.forEach(([fecha, cantidad]) => porFecha.set(fecha, (porFecha.get(fecha) || 0) + cantidad)));
        const noCero = [...porFecha.values()].filter((c) => c > 0).sort((a, b) => a - b);
        const cuartil = (p) => noCero[Math.floor((noCero.length - 1) * p)] || 0;
        const [q1, q2, q3] = [cuartil(0.25), cuartil(0.5), cuartil(0.75)];
        const nivel = (c) => (c === 0 ? 0 : c <= q1 ? 1 : c <= q2 ? 2 : c <= q3 ? 3 : 4);
        return {
            total: listas.reduce((suma, l) => suma + l.total, 0),
            dias: [...porFecha.keys()].sort().map((fecha) => [fecha, porFecha.get(fecha), nivel(porFecha.get(fecha))]),
        };
    }

    // ---------- dibujo ----------

    function dibujarCalendario(contenedor, { total, dias }, resumen) {
        contenedor.textContent = '';
        const inicio = aFecha(dias[0][0]).getDay(); // 0 = domingo, como en GitHub
        contenedor.style.setProperty('--semanas', Math.ceil((inicio + dias.length) / 7));

        const marco = crear('div', 'github-calendario__marco');
        marco.setAttribute('role', 'img');
        marco.setAttribute('aria-label', resumen);
        const meses = crear('div', 'github-calendario__meses');
        const cuerpo = crear('div', 'github-calendario__cuerpo');
        const etiquetasDias = crear('div', 'github-calendario__dias');
        DIAS.forEach((d) => etiquetasDias.append(crear('span', '', d)));
        const grilla = crear('div', 'github-calendario__grilla');

        for (let i = 0; i < inicio; i++) grilla.append(crear('span', 'github-dia github-dia--vacio'));
        let ultimoMes = -1;
        let ultimaColumna = -10;
        let ultimaEtiqueta = null;
        dias.forEach(([fecha, cantidad, nivel], i) => {
            const celda = crear('span', 'github-dia');
            celda.dataset.nivel = nivel;
            celda.title = `${cantidad === 0 ? 'Sin contribuciones' : contribucionesTexto(cantidad)} el ${fechaCorta(fecha)}`;
            grilla.append(celda);
            // Nombre del mes sobre la primera semana que empieza en ese mes
            const d = aFecha(fecha);
            const columna = Math.floor((inicio + i) / 7);
            if (d.getDay() === 0 && d.getMonth() !== ultimoMes) {
                ultimoMes = d.getMonth();
                // Si el mes anterior casi no se ve (pasa con el primero del rango), su etiqueta le deja el lugar a éste
                if (columna - ultimaColumna < 3 && ultimaEtiqueta) ultimaEtiqueta.remove();
                const mes = crear('span', '', MESES[d.getMonth()]);
                mes.style.gridColumn = `${columna + 1}`;
                meses.append(mes);
                ultimaEtiqueta = mes;
                ultimaColumna = columna;
            }
        });

        cuerpo.append(etiquetasDias, grilla);
        marco.append(meses, cuerpo);

        const pie = crear('div', 'github-calendario__pie');
        pie.append(crear('span', '', `${contribucionesTexto(total)} en el último año`));
        const leyenda = crear('span', 'github-leyenda');
        leyenda.append(crear('span', '', 'Menos'));
        [0, 1, 2, 3, 4].forEach((n) => { const c = crear('span', 'github-dia'); c.dataset.nivel = n; leyenda.append(c); });
        leyenda.append(crear('span', '', 'Más'));
        pie.append(leyenda);

        contenedor.append(marco, pie);
        marco.scrollLeft = marco.scrollWidth; // en pantallas chicas, mostrar primero lo más reciente
    }

    function mostrarError(contenedor, texto) {
        contenedor.textContent = '';
        contenedor.append(crear('p', 'github-aviso', texto));
    }

    function pintarPerfil(seccion, datos) {
        const poner = (dato, valor) => { seccion.querySelector(`[data-dato="${dato}"]`).textContent = numero.format(valor); };
        poner('repos', datos.repos);
        poner('estrellas', datos.estrellas);
        poner('seguidores', datos.seguidores);

        const lenguajes = seccion.querySelector('[data-lenguajes]');
        lenguajes.textContent = '';
        if (!datos.lenguajes.length) lenguajes.append(crear('p', 'github-aviso', datos.recientes.length ? 'Sin lenguajes detectados.' : 'Sin repositorios públicos propios.'));
        datos.lenguajes.forEach(([nombre, cantidad]) => {
            const chip = crear('span', 'github-chip', nombre);
            chip.append(crear('span', 'taxonomia-cuenta', String(cantidad)));
            lenguajes.append(chip);
        });

        const lista = seccion.querySelector('[data-repos]');
        lista.textContent = '';
        if (!datos.recientes.length) lista.append(crear('li', 'github-aviso', 'Sin repositorios públicos propios.'));
        datos.recientes.forEach((repo) => {
            const item = crear('li', 'github-repo');
            const enlace = crear('a', 'github-repo__nombre', repo.nombre);
            enlace.href = repo.url;
            enlace.target = '_blank';
            enlace.rel = 'noopener';
            item.append(enlace);
            if (repo.descripcion) item.append(crear('p', 'github-repo__descripcion', repo.descripcion));
            item.append(crear('p', 'github-repo__meta', [repo.lenguaje, `actualizado el ${fechaCorta(repo.actualizado)}`].filter(Boolean).join(' · ')));
            lista.append(item);
        });
    }

    // ---------- carga ----------

    const secciones = [...raiz.querySelectorAll('[data-usuario]')];
    const contribucionesPorCuenta = new Map();

    Promise.all(secciones.map(async (seccion) => {
        const usuario = seccion.dataset.usuario;
        const [perfil, contribuciones] = await Promise.allSettled([cargarPerfil(usuario), cargarContribuciones(usuario)]);

        if (perfil.status === 'fulfilled') {
            pintarPerfil(seccion, perfil.value);
        } else {
            const limite = perfil.reason && perfil.reason.status === 403;
            const texto = limite
                ? 'Se alcanzó el límite de consultas a la API de GitHub. Probá de nuevo en un rato.'
                : 'No se pudieron cargar los datos de esta cuenta.';
            mostrarError(seccion.querySelector('[data-repos]'), texto);
            seccion.querySelector('[data-lenguajes]').textContent = '—';
        }

        const calendario = seccion.querySelector('[data-calendario]');
        if (contribuciones.status === 'fulfilled') {
            const datos = contribuciones.value;
            seccion.querySelector('[data-dato="contribuciones"]').textContent = numero.format(datos.total);
            dibujarCalendario(calendario, datos, `${contribucionesTexto(datos.total)} de ${usuario} en el último año`);
            contribucionesPorCuenta.set(seccion, datos);
        } else {
            mostrarError(calendario, 'No se pudo cargar el gráfico de contribuciones.');
        }
    })).then(() => {
        const total = raiz.querySelector('[data-total]');
        const calendario = raiz.querySelector('[data-calendario="todas"]');
        const exitosas = [...contribucionesPorCuenta.values()];
        if (!exitosas.length) {
            total.textContent = 'No se pudieron cargar las contribuciones.';
            calendario.textContent = '';
            return;
        }
        const combinado = combinar(exitosas);
        const cuantas = exitosas.length === secciones.length ? `entre las ${secciones.length} cuentas` : `entre ${exitosas.length} de las ${secciones.length} cuentas`;
        // Desglose por cuenta, en el orden de la página: "Personal 46 · UTN FRGP 141 · Trabajo 596"
        total.textContent = secciones.filter((s) => contribucionesPorCuenta.has(s))
            .map((s) => `${s.querySelector('.editorial-label').textContent} ${numero.format(contribucionesPorCuenta.get(s).total)}`)
            .join(' · ');
        dibujarCalendario(calendario, combinado, `${contribucionesTexto(combinado.total)} ${cuantas} en el último año`);
    });
})();
