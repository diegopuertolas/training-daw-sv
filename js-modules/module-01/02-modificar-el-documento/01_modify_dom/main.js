// Unidad: Modificar el documento
// Abre index.html. El script se carga con defer, así que el DOM ya está
// completo cuando se ejecuta: no hace falta window.onload.

// 1. Cambia el texto del <h1> por 'Cambiado desde JavaScript'.
const titulo = document.querySelector('h1');
titulo.textContent = 'Cambiado desde JS';

// 2. Añade la clase 'resaltado' al primer párrafo de cada entrada (p.primero).
document.querySelectorAll('p.primero').forEach(item => item.classList.add('resaltado'));

// 3. Oculta la segunda entrada añadiéndole la clase 'oculto'. No uses style.
document.querySelector('#segunda-entrada').classList.add('oculto');

// 4. Crea un nuevo <li class="item">Elemento 4</li> con createElement y añádelo
//    al final del menú.
const newItem = document.createElement('li');
newItem.textContent = 'Elemento 4';
newItem.className = 'item';

document.querySelector('.items').appendChild(newItem);

// 5. Crea una tercera entrada completa (<article> con <h2> y <p>) a partir de este
//    objeto y añádela al final de <main>. Pon su id en data-id.
const nuevaEntrada = { id: 3, titulo: 'Tercera entrada', texto: 'Contenido creado desde JavaScript.' };

const newArticle = document.createElement('article');

newArticle.id = "tercera-entrada";
newArticle.dataset.id = nuevaEntrada.id;
const h2 = document.createElement('h2').textContent = nuevaEntrada.titulo;
const p = document.createElement('p').textContent = nuevaEntrada.texto;

newArticle.append(h2);
newArticle.append(p);

document.querySelector('main').appendChild(newArticle);

// 6. Elimina el primer elemento del menú con remove().
const items = document.querySelector('.items');
const firstElement = items.firstElementChild;
firstElement.remove();