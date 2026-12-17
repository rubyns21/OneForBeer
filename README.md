# OneForBeer

Catálogo interactivo de una cervecería ficticia. Explora siete estilos, compara hasta tres fichas y descubre una cerveza según tus preferencias de sabor, amargor y graduación.

## Desarrollo local

Abre la carpeta OneForBeer en VS Code y ejecuta index.html con Live Server. También puedes usar cualquier servidor estático con esta carpeta como raíz. No hay dependencias de compilación.

Las páginas se pueden abrir directamente desde el disco. Para compartir filtros mediante la URL y mantener las favoritas entre páginas, usa HTTP o HTTPS. El navegador guarda las favoritas en localStorage para ese origen.

## Organización

- `assets/js/cervezas.js` contiene los datos de ejemplo. Cada identificador corresponde a dos fotos JPEG de 480 y 960 píxeles de ancho.
- `assets/js/catalogo.js` gestiona filtros, ordenación, selección y comparación.
- `assets/js/app.js` gestiona los componentes compartidos, el test de sabor, las fichas y el contacto.
- `assets/css` separa los estilos comunes de los específicos de cada página.

El test prioriza el perfil de sabor y ajusta la puntuación según el amargor y la graduación. Incluye cervezas agotadas y muestra su estado. Las fichas precargan el motivo de contacto según la disponibilidad.

## Comprobaciones manuales

1. Filtra por agotadas. Deben aparecer Crisp Line y Saison Bloom. Copia la URL y comprueba el resultado en otra pestaña.
2. Limpia los filtros, marca una favorita y recarga. Verifica que aparece en Favoritas y que puedes quitarla desde la ficha.
3. Selecciona tres productos y comprueba que se bloquea la cuarta selección. Abre la comparativa y ciérrala con Escape.
4. Prueba el perfil especiado. Debe sugerir Saison Bloom y ofrecer un aviso de reposición en la ficha.
5. Abre `cerveza.html?cerveza=inexistente` y verifica el mensaje de error.

## Alcance

Proyecto educativo reconstruido con datos ficticios. El formulario simula el envío en el navegador. No hay servidor de correo, cuentas ni inventario real. La fotografía de Saison Bloom incorpora un cartel de agotada que habrá que sustituir si cambia su estado.
