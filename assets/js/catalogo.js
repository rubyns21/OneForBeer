function initCatalogo() {
  const buscar = selector => document.querySelector(selector);
  const lista = buscar('[data-catalogo]');
  const formulario = buscar('.filtros');
  const favoritas = buscar('[data-favoritas]');
  const campos = {
    q: buscar('[data-busqueda]'),
    estilo: buscar('[data-estilo]'),
    estado: buscar('[data-disponibilidad]'),
    orden: buscar('[data-orden]')
  };
  const seleccion = new Set();
  const parametros = new URLSearchParams(location.search);
  const estilos = new Set(cervezas.map(c => c.estilo));
  estilos.forEach(e => campos.estilo.add(new Option(e,e)));
  for (const [clave, campo] of Object.entries(campos)) {
    campo.value = parametros.get(clave) || '';
    if (campo.selectedIndex === -1) campo.selectedIndex = 0;
  }
  favoritas.checked = parametros.get('favoritas') === '1';

  function actualizarComparador() {
    const nombres = cervezas.filter(c => seleccion.has(c.slug)).map(c => c.nombre);
    buscar('.comparador').hidden = !seleccion.size;
    buscar('[data-resumen]').textContent = nombres.join(' · ') + ' (' + seleccion.size + '/3)';
    buscar('[data-comparar]').disabled = seleccion.size < 2;
    lista.querySelectorAll('input').forEach(control => {
      control.checked = seleccion.has(control.value);
      control.disabled = !control.checked && seleccion.size >= 3;
    });
  }

  function mostrar() {
    const url = new URL(location.href);
    const filtros = {};
    for (const [clave, campo] of Object.entries(campos)) {
      filtros[clave] = campo.value.trim();
      if (filtros[clave]) url.searchParams.set(clave, filtros[clave]);
      else url.searchParams.delete(clave);
    }
    if (favoritas.checked) url.searchParams.set('favoritas', '1');
    else url.searchParams.delete('favoritas');
    if (location.protocol !== 'file:' && url.href !== location.href) {
      history.replaceState(null, '', url);
    }

    const {q, estilo, estado, orden} = filtros;
    const visibles = cervezas.filter(c =>
      (!favoritas.checked || favoritos.has(c.slug)) &&
      (!estilo || c.estilo === estilo) &&
      (!estado || c.agotada === (estado === 'agotada')) &&
      (c.nombre + ' ' + c.estilo).toLowerCase().includes(q.toLowerCase())
    );
    if (orden === 'nombre') visibles.sort((a,b) => a.nombre.localeCompare(b.nombre,'es'));
    else if (orden) visibles.sort((a,b) => a[orden] - b[orden]);

    // Evita repetir la entrada de las coincidencias en cada pulsación.
    const anteriores = new Set();
    for (const item of lista.children) {
      anteriores.add(item.dataset.slug);
      entradas?.unobserve(item);
    }
    lista.replaceChildren();
    for (const c of visibles) {
      const item = tarjeta(c);
      item.dataset.slug = c.slug;
      const etiqueta = document.createElement('label');
      etiqueta.innerHTML = `<input type="checkbox" value="${c.slug}"
        aria-label="Comparar ${c.nombre}"> Comparar`;
      etiqueta.onchange = ({target}) => {
        if (target.checked) seleccion.add(c.slug);
        else seleccion.delete(c.slug);
        actualizarComparador();
      };
      item.append(etiqueta);
      lista.append(item);
      if (!anteriores.has(c.slug)) entradas?.observe(item);
    }
    buscar('[data-resultados]').textContent = visibles.length
      ? visibles.length + (visibles.length === 1 ? ' cerveza' : ' cervezas')
      : favoritas.checked && !favoritos.size
        ? 'Pulsa el corazón de una cerveza para guardarla aquí.'
        : 'Sin coincidencias. Prueba a limpiar los filtros.';
    actualizarComparador();
  }

  formulario.onsubmit = evento => evento.preventDefault();
  formulario.oninput = mostrar;
  formulario.onreset = () => setTimeout(mostrar, 0);
  document.addEventListener('favoritos', () => {
    if (favoritas.checked) mostrar();
  });
  buscar('[data-vaciar]').onclick = () => {
    seleccion.clear();
    actualizarComparador();
  };
  buscar('[data-comparar]').onclick = () => {
    const productos = cervezas.filter(c => seleccion.has(c.slug));
    buscar('table').innerHTML = tablaComparativa(productos);
    buscar('dialog').showModal();
  };
  mostrar();
}

function tablaComparativa(productos) {
  const filas = {
    estilo: 'Estilo', abv: 'Alcohol (%)', ibu: 'Amargor (IBU)',
    ebc: 'Color (EBC)', notas: 'Cata', maridaje: 'Maridaje', agotada: 'Estado'
  };
  function valor(c, clave) {
    if (clave !== 'agotada') return c[clave];
    return c.agotada ? 'Agotada' : 'Disponible';
  }
  const titulos = productos.map(c => `<th scope="col">${c.nombre}</th>`).join('');
  const cuerpo = Object.entries(filas).map(([clave, nombre]) => {
    const celdas = productos.map(c => `<td>${valor(c, clave)}</td>`).join('');
    return `<tr><th scope="row">${nombre}</th>${celdas}</tr>`;
  }).join('');
  return `<thead><tr><th>Perfil</th>${titulos}</tr></thead><tbody>${cuerpo}</tbody>`;
}
