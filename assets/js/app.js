// El contenido permanece visible si el navegador no admite el observador.
const entradas = 'IntersectionObserver' in window
  ? new IntersectionObserver(cambios => {
      let turno = 0;
      for (const cambio of cambios) {
        if (!cambio.isIntersecting) continue;
        const elemento = cambio.target;
        entradas.unobserve(elemento);
        elemento.style.setProperty('--espera', Math.min(turno++, 2) * 55 + 'ms');
        elemento.classList.add('entrada');
      }
    })
  : null;

function initAnioFooter() {
  const anio = document.querySelector('[data-anio]');
  if (anio) anio.textContent = new Date().getFullYear();
}

function initMenuMovil() {
  const boton = document.querySelector('[data-menu-boton]');
  const menu = document.querySelector('[data-menu]');
  if (!boton || !menu) return;
  boton.addEventListener('click', () => {
    const abierto = menu.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', String(abierto));
  });
}


const favoritos = new Set();
const claveFavoritos = 'oneforbeer.favoritos';

function leerFavoritos() {
  try {
    const ids = JSON.parse(localStorage.getItem(claveFavoritos) || '[]');
    favoritos.clear();
    if (Array.isArray(ids)) ids.forEach(id => favoritos.add(id));
  } catch {
    // Conservamos la selección en memoria si el navegador bloquea el almacenamiento.
  }
}

function actualizarFavorito(boton, cerveza) {
  const activo = favoritos.has(cerveza.slug);
  boton.textContent = activo ? '♥' : '♡';
  boton.setAttribute('aria-pressed', String(activo));
  boton.setAttribute('aria-label', 'Favorita: ' + cerveza.nombre);
  boton.title = activo ? 'Quitar de favoritas' : 'Añadir a favoritas';
}

function conectarFavorito(boton, cerveza) {
  boton.dataset.slug = cerveza.slug;
  actualizarFavorito(boton, cerveza);
  boton.onclick = () => {
    const id = cerveza.slug;
    if (favoritos.has(id)) favoritos.delete(id);
    else favoritos.add(id);
    actualizarFavorito(boton, cerveza);
    if (boton.animate && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      boton.animate(
        [{ scale: '1' }, { scale: '1.16' }, { scale: '1' }],
        { duration: 280, easing: 'ease-out' }
      );
    }
    try {
      localStorage.setItem(claveFavoritos, JSON.stringify([...favoritos]));
    } catch {
      boton.title = 'Solo se guarda en esta página';
    }
    document.dispatchEvent(new Event('favoritos'));
  };
}

function imagenCerveza(img, cerveza) {
  const ruta = 'assets/imagenes/' + cerveza.slug;
  img.alt = cerveza.nombre + ' · ' + cerveza.estilo;
  img.sizes = img.hasAttribute('data-detalle-imagen')
    ? '(max-width: 760px) 100vw, 540px'
    : '(max-width: 600px) 100vw, 360px';
  img.srcset = ruta + '-480.jpg 480w, ' + ruta + '-960.jpg 960w';
  img.src = ruta + '-480.jpg';
}

function tarjeta(cerveza, encabezado = 'h2') {
  const article = document.createElement('article');
  const enlace = 'cerveza.html?cerveza=' + cerveza.slug;
  article.className = 'tarjeta';
  // La plantilla solo usa datos del catálogo local.
  article.innerHTML = `
    <div class="tarjeta__visual">
      <img width="480" height="720" loading="lazy" alt="">
      <button class="guardar"></button>
    </div>
    <div class="tarjeta__cuerpo">
      <span class="estado ${cerveza.agotada ? 'agotada' : ''}">${cerveza.agotada ? 'Agotada' : 'Disponible'}</span>
      <${encabezado}><a href="${enlace}">${cerveza.nombre} ↗</a></${encabezado}>
      <strong>${cerveza.estilo} · ${cerveza.abv}% vol. · ${cerveza.ibu} IBU</strong>
      <p>${cerveza.descripcion}</p>
    </div>`;
  imagenCerveza(article.querySelector('img'), cerveza);
  conectarFavorito(article.querySelector('button'), cerveza);
  return article;
}

function initInicio() {
  const destacados = document.querySelector('[data-destacadas]');
  if (!destacados) return;
  cervezas.slice(0, 3).forEach(c => destacados.append(tarjeta(c, 'h3')));

  const perfiles = {
    ligera: ['ligera'],
    frutal: ['cítrica', 'tropical'],
    malta: ['tostada', 'maltosa'],
    especias: ['especiada']
  };
  document.querySelector('[data-test]').onsubmit = evento => {
    evento.preventDefault();
    const { perfil, ibu, abv } = Object.fromEntries(new FormData(evento.target));
    // Priorizamos el sabor y después la cercanía al amargor y la graduación.
    function distancia(c) {
      const sabor = c.chips.some(chip => perfiles[perfil].includes(chip));
      const graduacion = (c.abv <= 5) === (abv === '5');
      return (sabor ? 0 : 60) + Math.abs(c.ibu - Number(ibu)) + (graduacion ? 0 : 10);
    }
    const mejor = [...cervezas].sort((a,b) => distancia(a) - distancia(b))[0];
    document.querySelector('[data-recomendacion]').innerHTML = `
      <h3><a href="cerveza.html?cerveza=${mejor.slug}">${mejor.nombre} →</a></h3>
      <p>${mejor.estilo} · ${mejor.ibu} IBU · ${mejor.abv}% vol. · ${mejor.agotada ? 'Agotada' : 'Disponible'}</p>
      ${mejor.notas} Prueba con: ${mejor.maridaje}`;
  };
}

function initDetalleCerveza() {
  const detalle = document.querySelector('[data-detalle]');
  if (!detalle) return;
  const slug = new URLSearchParams(location.search).get('cerveza');
  const cerveza = cervezas.find(c => c.slug === slug);
  if (!cerveza) {
    document.querySelector('[data-detalle-error]').hidden = false;
    return;
  }
  document.title = cerveza.nombre + ' | OneForBeer';
  const datos = {
    nombre:cerveza.nombre, estilo:cerveza.estilo,
    descripcion:cerveza.descripcion, abv:cerveza.abv + '%',
    ibu:cerveza.ibu, ebc:cerveza.ebc, formato:cerveza.formato,
    notas:cerveza.notas, maridajes:cerveza.maridaje,
    estado:cerveza.agotada ? 'Agotada' : 'Disponible'
  };
  Object.keys(datos).forEach(clave => {
    detalle.querySelector('[data-detalle-' + clave + ']').textContent = datos[clave];
  });
  const estado = detalle.querySelector('[data-detalle-estado]');
  estado.classList.toggle('agotada', cerveza.agotada);
  imagenCerveza(detalle.querySelector('[data-detalle-imagen]'), cerveza);
  const chips = detalle.querySelector('[data-detalle-chips]');
  cerveza.chips.forEach(texto => {
    const span = document.createElement('span');
    span.className = 'chip';
    span.textContent = texto;
    chips.append(span);
  });
  const enlace = detalle.querySelector('[data-detalle-contacto]');
  enlace.href = 'contacto.html?interes=' + cerveza.slug + '&tipo=' + (cerveza.agotada ? 'aviso' : 'disponibilidad');
  enlace.textContent = cerveza.agotada ? 'Avisadme cuando esté disponible' : 'Consultar disponibilidad';
  conectarFavorito(detalle.querySelector('.guardar'), cerveza);
  detalle.hidden = false;
}

function initContacto() {
  const formulario = document.querySelector('[data-contacto]');
  if (!formulario) return;
  const interes = formulario.querySelector('[data-interes]');
  const tipo = formulario.querySelector('[data-tipo]');
  const parametros = new URLSearchParams(location.search);
  cervezas.forEach(c => interes.add(new Option(c.nombre,c.slug)));
  if (cervezas.some(c => c.slug === parametros.get('interes'))) interes.value = parametros.get('interes');
  if (Array.from(tipo.options).some(o => o.value === parametros.get('tipo'))) tipo.value = parametros.get('tipo');
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    const mensaje = formulario.querySelector('[data-mensaje]');
    mensaje.textContent = 'Formulario de demostración completado. No se ha enviado ningún mensaje.';
    mensaje.hidden = false;
  });
}

// Al volver desde una ficha, el navegador puede restaurar una página en caché.
function sincronizarFavoritos() {
  leerFavoritos();
  document.querySelectorAll('.guardar').forEach(boton => {
    const cerveza = cervezas.find(c => c.slug === boton.dataset.slug);
    if (cerveza) actualizarFavorito(boton, cerveza);
  });
  document.dispatchEvent(new Event('favoritos'));
}

window.addEventListener('pageshow', evento => {
  if (evento.persisted) sincronizarFavoritos();
});
window.addEventListener('storage', evento => {
  if (evento.key === claveFavoritos || evento.key === null) sincronizarFavoritos();
});

initAnioFooter();
initMenuMovil();
leerFavoritos();
initInicio();
if (document.querySelector('[data-catalogo]')) initCatalogo();
initDetalleCerveza();
initContacto();
document.querySelectorAll('[data-destacadas] .tarjeta, .historia .contenedor')
  .forEach(elemento => entradas?.observe(elemento));
