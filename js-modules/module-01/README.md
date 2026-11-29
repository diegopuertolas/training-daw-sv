# Módulo 01 · JavaScript en el Navegador: El DOM

El Modelo de Objetos del Documento (DOM, *Document Object Model*) es la interfaz de programación fundamental que los navegadores web proporcionan para conectar documentos HTML con el entorno de ejecución de JavaScript. A través del DOM, una página estática se transforma en una estructura de datos viva y mutable en memoria, permitiendo consultar el estado visual, reaccionar a la interacción del usuario y sincronizar colecciones de datos con la interfaz gráfica en tiempo real.

---

## 1. El árbol DOM: Estructura de nodos, selección y navegación

El análisis sintáctico que realiza el navegador sobre un documento HTML da lugar a una estructura jerárquica en forma de árbol invertido. Cada etiqueta, atributo y fragmento de texto se convierte en un objeto programable dentro de la memoria del navegador.

### Del texto HTML al árbol de nodos
Cuando el navegador descarga un documento HTML, su motor de renderizado no manipula texto sin formato. En su lugar, el analizador léxico (*parser*) convierte los caracteres en etiquetas (*tokens*), las cuales a su vez se transforman en objetos estructurados denominados **Nodos** (*Node*). El conjunto articulado de estos nodos forma el árbol DOM, cuya raíz programable en JavaScript es el objeto global `document`.

En este árbol existe una jerarquía estricta de herencia orientada a objetos:
* `EventTarget`: Proporciona las capacidades de suscripción y despacho de eventos (`addEventListener`).
* `Node`: Clase base para todos los elementos del árbol, proveyendo propiedades de navegación como `parentNode` o `childNodes`.
* `Element`: Especialización para etiquetas HTML o XML, introduciendo manipulación de atributos y clases.
* `HTMLElement`: Especialización para elementos específicos del estándar HTML (`HTMLInputElement`, `HTMLButtonElement`, etc.).

### Nodos elemento y nodos de texto
Una fuente recurrente de errores conceptuales radica en no distinguir entre un nodo elemento y un nodo de texto:
* **Nodo Elemento (`Node.ELEMENT_NODE` / tipo 1)**: Representa una etiqueta HTML (`<div>`, `<p>`, `<li>`). Posee atributos, estilos y puede contener otros elementos o nodos hijos.
* **Nodo de Texto (`Node.TEXT_NODE` / tipo 3)**: Almacena las cadenas de caracteres contenidas dentro de una etiqueta, así como los saltos de línea y espacios en blanco entre etiquetas adyacentes en el código fuente.

Por esta razón, propiedades generales como `node.childNodes` devuelven colecciones que mezclan elementos y espacios en blanco como nodos de texto. Para evitar inconsistencias al manipular la interfaz, los estándares modernos priorizan propiedades que operan exclusivamente sobre nodos de tipo elemento.

### Selección de elementos con `querySelector` y `querySelectorAll`
Las APIs tradicionales como `getElementById` o `getElementsByClassName` han sido desplazadas por los métodos selectores basados en selectores CSS:

* **`document.querySelector(selectorCSS)`**: Inspecciona el árbol y retorna la **primera coincidencia** que cumpla con la regla CSS indicada. Si ningún nodo coincide con el selector, devuelve estrictamente `null`.
  ```javascript
  const lista = document.querySelector('#lista');
  const primerBotonQuitar = document.querySelector('.quitar');
  ```
* **`document.querySelectorAll(selectorCSS)`**: Retorna todos los nodos que coincidan con la regla CSS en una lista estática de tipo `NodeList`.
  ```javascript
  const todosLosBotones = document.querySelectorAll('button.quitar');
  ```

Para evaluar adecuadamente el tipo de estructura que retorna cada mecanismo de consulta, la siguiente tabla resume sus diferencias funcionales:

| Característica | `querySelectorAll` (`NodeList`) | `getElementsByTagName` (`HTMLCollection`) |
| :--- | :--- | :--- |
| **Naturaleza** | Estática (instantánea en el tiempo que no se altera al mutar el DOM) | Viva (se actualiza automáticamente al añadir o quitar nodos) |
| **Tipo de selectores** | Cualquier selector CSS válido (complejos, pseudo-clases, atributos) | Únicamente nombres de etiquetas simples o clases |
| **Iteración nativa** | Soporta directamente el método funcional `.forEach()` | Requiere conversión previa con `Array.from()` |

Para transformar un `NodeList` en un array estándar y emplear métodos como `map`, `filter` o `reduce`:
```javascript
const nodos = document.querySelectorAll('.partido');
const ids = Array.from(nodos).map(nodo => Number(nodo.dataset.id));
```

### Recorrido y navegación por el árbol

Existen dos familias de propiedades para desplazarse por la jerarquía del DOM: las que consideran cualquier nodo (incluyendo espacios de texto) y las que navegan exclusivamente entre elementos HTML. En el desarrollo cliente profesional se utilizan casi con exclusividad estas últimas:

* **Ascendencia**:
  * `elemento.parentElement`: Retorna el elemento HTML contenedor directo.
  * `elemento.closest(selectorCSS)`: Recorre hacia arriba la cadena de ancestros (incluyendo al propio elemento) hasta encontrar el primer nodo que coincida con el selector CSS. Si llega a la raíz sin encontrarlo, devuelve `null`.
* **Descendencia**:
  * `elemento.children`: Colección de tipo `HTMLCollection` que incluye solo los hijos directos de tipo elemento.
  * `elemento.firstElementChild` y `elemento.lastElementChild`: Acceso directo al primer y último elemento hijo.
* **Hermanos (mismo nivel jerárquico)**:
  * `elemento.nextElementSibling`: Siguiente elemento en el mismo contenedor.
  * `elemento.previousElementSibling`: Elemento inmediatamente anterior.

```javascript
// Localizar la fila <tr> padre desde un botón pulsado
const boton = document.querySelector('.btn-anular');
const filaContenedora = boton.closest('tr');
```

---

## 2. Modificar el documento: Mutación, seguridad y renderizado dinámico

La alteración dinámica de la interfaz requiere interactuar con el contenido, los atributos, las clases y la estructura del árbol de manera controlada y segura.

### `textContent` frente a `innerHTML`
La elección entre estas dos propiedades define el rendimiento y la seguridad frente a vulnerabilidades de inyección de código:

* **`elemento.textContent`**:
  * Lee o escribe texto plano.
  * Todo contenido asignado se interpreta como caracteres literales. Si se asigna `<script>` o `<b>`, el navegador no compila etiquetas HTML, sino que escapa el contenido.
  * Es la alternativa óptima para insertar datos procedentes de entradas de usuario, evitando ataques de tipo Cross-Site Scripting (XSS).
* **`elemento.innerHTML`**:
  * Obtiene o establece la sintaxis HTML interna del elemento.
  * Provoca que el analizador de HTML del navegador compile las cadenas de texto en nuevos nodos del DOM.
  * Incurre en un coste de procesamiento mayor y presenta riesgos de seguridad si se concatenan entradas no sanitizadas del usuario.

```javascript
const titulo = document.querySelector('#titulo');
// Inserción segura de texto
titulo.textContent = 'Resultados de la Jornada';

// Renderizado de estructura compuesta
const ul = document.querySelector('#lista');
ul.innerHTML = '<li>Elemento 1</li><li>Elemento 2</li>';
```

### Gestión de clases, estilos, atributos y `dataset`
* **Clases CSS (`classList`)**: La API `classList` permite manipular las clases de un elemento sin manipular cadenas con expresiones regulares:
  * `elemento.classList.add('activa', 'destacada')`
  * `elemento.classList.remove('oculta')`
  * `elemento.classList.toggle('seleccionado')`
  * `elemento.classList.contains('error')` (devuelve booleano)
* **Atributos estándar y personalizados (`dataset`)**:
  * `getAttribute(nombre)` y `setAttribute(nombre, valor)`.
  * **Atributos de datos (`data-*`)**: Permiten vincular metadatos directamente a los nodos HTML. JavaScript los expone a través de la propiedad `dataset` convirtiendo la nomenclatura *kebab-case* en *camelCase*:
  ```html
  <li data-partido-id="42" data-estado-partido="finalizado">Leones vs Tigres</li>
  ```
  ```javascript
  const li = document.querySelector('li');
  console.log(li.dataset.partidoId);     // "42" (siempre en formato string)
  console.log(li.dataset.estadoPartido); // "finalizado"
  ```
* **Estilos en línea (`style`)**: Expone las propiedades CSS en notación *camelCase* (`elemento.style.backgroundColor = 'red'`). Su uso debe restringirse a propiedades dinámicas calculadas; las reglas estéticas deben residir en clases CSS.

### Creación, inserción y eliminación de nodos
* **Creación**: `document.createElement(etiqueta)` genera un nodo elemento en memoria desacoplado del documento.
* **Inserción**:
  * `padre.append(...nodosOStrings)`: Inserta uno o más nodos o cadenas de texto al final del contenedor. No lanza excepciones y permite pasar múltiples argumentos.
  * `padre.prepend(...)`: Inserta al comienzo del contenedor.
  * `padre.appendChild(nodo)`: Método clásico que solo acepta un único objeto `Node`.
  * `elemento.insertAdjacentHTML(posicion, stringHTML)`: Inserta código HTML parseado en posiciones relativas (`beforebegin`, `afterbegin`, `beforeend`, `afterend`) sin destruir los listeners de los nodos existentes.
* **Eliminación**:
  * `elemento.remove()`: Elimina el nodo directamente del árbol.
  * `padre.removeChild(hijo)`: Método clásico que desvincula el nodo hijo especificado.

### Pintar una lista a partir de un array de datos

En las aplicaciones cliente interactivas, la interfaz debe sincronizarse con una colección de datos en memoria. El patrón estándar consiste en vaciar el contenedor padre y regenerar los nodos hijos a partir de la colección:

```javascript
const crearElementoCancion = (cancion) => {
  const li = document.createElement('li');
  li.dataset.id = cancion.id;
  li.innerHTML = `${cancion.titulo} · ${cancion.artista} (${formatearDuracion(cancion.duracion)}) <button class="quitar">Quitar</button>`;
  return li;
};

const pintarLista = (lista, contenedorUl) => {
  // Vaciar el contenedor previo para evitar duplicados
  contenedorUl.innerHTML = '';
  
  // Reconstruir la vista a partir del estado de datos
  for (const item of lista) {
    contenedorUl.append(crearElementoCancion(item));
  }
};
```

---

## 3. Eventos: Registro, ciclo de vida y control de comportamiento

El modelo de ejecución asíncrono del navegador permite que la aplicación permanezca a la espera de acciones del usuario o del sistema sin bloquear el hilo principal.

### Registro de manejadores con `addEventListener`
La especificación moderna desaconseja el uso de atributos HTML en línea (`onclick="..."`) o propiedades DOM (`elemento.onclick = fn`), ya que solo admiten un único manejador y acoplan la lógica con el marcado.

El estándar es `addEventListener`:
```javascript
const boton = document.querySelector('#btn-guardar');
const manejadorClick = (evento) => {
  console.log('Botón pulsado');
};

// Registro
boton.addEventListener('click', manejadorClick);

// Eliminación de listener (requiere la misma referencia de función)
boton.removeEventListener('click', manejadorClick);
```
Si se pasa una función anónima o una función flecha directamente en `addEventListener`, no será posible retirarla posteriormente mediante `removeEventListener`.

### El objeto evento: anatomía y propiedades clave
Cuando se dispara un evento, el motor de JavaScript crea un objeto que hereda de `Event` (o subtipos como `MouseEvent`, `KeyboardEvent`) y lo suministra como primer parámetro a la función de callback.

* **`event.target`**: Referencia al elemento HTML exacto sobre el que se originó la acción primaria (por ejemplo, el botón exacto donde hizo clic el cursor).
* **`event.currentTarget`**: Referencia al elemento que tiene registrado el `addEventListener` que se está ejecutando en ese instante.
* **`event.type`**: Cadena con el nombre del evento (`'click'`, `'submit'`, `'keydown'`).
* **`event.key` y `event.code`**: En eventos de teclado, representan el carácter producido y la tecla física presionada.

### Cancelación del comportamiento por defecto (`preventDefault`)
Diversos elementos HTML poseen comportamientos nativos predefinidos por el navegador:
* Los enlaces `<a>` navegan a la URL especificada en `href`.
* Los formularios `<form>` al enviarse ejecutan una petición HTTP (GET o POST) y recargan la página completa.
* Las casillas de verificación alteran su estado visual.

Para implementar aplicaciones web de una sola página (SPA) donde JavaScript asume el control del flujo, se invoca `event.preventDefault()`:
```javascript
const formulario = document.querySelector('#form-registro');
formulario.addEventListener('submit', (e) => {
  e.preventDefault(); // Detiene la recarga del navegador
  // Procesamiento controlado por JavaScript
});
```

---

## 4. Propagación y delegación de eventos

Cuando ocurre un evento sobre un nodo, este no se procesa de forma aislada, sino que viaja a través del árbol DOM siguiendo un ciclo de vida compuesto por tres fases sucesivas.

### Las tres fases del evento: Captura, Destino y Burbuja
La propagación de un evento sigue un recorrido determinista a lo largo de la jerarquía de nodos:

1. **Fase de Captura (*Capturing phase*)**: El evento desciende desde el objeto global `window`, pasando progresivamente por `document`, `<html>`, `<body>` y los contenedores padres sucesivos hasta alcanzar el ancestro directo del elemento objetivo. Por defecto, los listeners registrados con `addEventListener` no se activan en esta fase a menos que se configure explícitamente la opción `{ capture: true }`.
2. **Fase de Destino (*Target phase*)**: El evento alcanza el elemento específico donde se originó la interacción (`event.target`). En este punto se ejecutan los manejadores asociados directamente a dicho nodo.
3. **Fase de Burbuja (*Bubbling phase*)**: El evento invierte su dirección y se propaga en sentido ascendente desde el elemento objetivo hacia todos sus ancestros hasta alcanzar nuevamente `document` y `window`. Los manejadores configurados por defecto escuchan durante esta fase.

La siguiente tabla resume las diferencias operativas entre las fases del ciclo de propagación:

| Fase | Dirección en el árbol | Activación de listener estándar | Propósito práctico |
| :--- | :--- | :--- | :--- |
| **1. Captura** | Descendente (`window` $\rightarrow$ nodo objetivo) | Desactivada (requiere `{ capture: true }`) | Interceptación previa y control de acceso global |
| **2. Destino** | Localizado en el propio nodo objetivo | Activa en el elemento emisor | Ejecución directa de la acción sobre el elemento |
| **3. Burbuja** | Ascendente (nodo objetivo $\rightarrow$ `window`) | Activa por defecto | Delegación de eventos y centralización de lógica |

### Detención de la propagación
* **`event.stopPropagation()`**: Interrumpe el ascenso o descenso del evento a través del árbol, evitando que otros listeners situados en elementos superiores sean notificados. No anula el comportamiento por defecto del navegador.
* **Precaución arquitectónica**: El uso excesivo de `stopPropagation` rompe la predictibilidad de la aplicación y bloquea sistemas globales de analítica o delegación de eventos. Debe emplearse únicamente con justificación estricta.

### Patrón de Delegación de Eventos
Cuando una interfaz contiene listas dinámicas donde los elementos se crean y eliminan en tiempo de ejecución, asociar un `addEventListener` a cada botón individual genera dos problemas graves:
1. **Degradación de memoria**: Cientos de funciones idénticas quedan retenidas en el montón de memoria.
2. **Desconexión con nodos futuros**: Los nuevos elementos añadidos tras la carga inicial no tendrán listeners asignados y no responderán a las pulsaciones.

La **delegación de eventos** resuelve ambos problemas aprovechando la fase de burbuja: se registra **un único listener en el contenedor padre** y se evalúa el origen mediante `event.target`:

```javascript
const contenedorLista = document.querySelector('#lista-partidos');

contenedorLista.addEventListener('click', (e) => {
  // 1. Comprobar si el clic impactó en el botón o dentro de él
  const botonQuitar = e.target.closest('.quitar');
  
  // Si no se hizo clic en un botón 'quitar', se ignora el evento
  if (!botonQuitar || !contenedorLista.contains(botonQuitar)) {
    return;
  }
  
  // 2. Localizar el elemento contenedor y extraer el identificador
  const fila = botonQuitar.closest('tr');
  const id = Number(fila.dataset.id);
  
  // 3. Mutar la colección de datos y refrescar la vista
  eliminarPartido(id);
});
```

---

## 5. Formularios y validación en cliente

Los formularios constituyen el canal de entrada de datos más común en las aplicaciones web. La gestión en cliente exige recuperar valores, procesar tipos de datos y aplicar validaciones antes de cualquier procesamiento posterior.

### Lectura de campos y objeto `FormData`
Existen dos vías principales para recuperar los datos de un formulario:

1. **Lectura directa campo a campo**:
   ```javascript
   const inputTitulo = document.querySelector('#input-titulo');
   const inputGoles = document.querySelector('#input-goles');

   const nuevoPartido = {
     titulo: inputTitulo.value.trim(),
     // Los campos <input type="number"> devuelven siempre cadenas de texto;
     // es imperativo forzar la conversión explícita a tipo Number
     goles: Number(inputGoles.value)
   };
   ```

2. **Extracción unificada con `FormData`**:
   Permite recopilar automáticamente todos los campos del formulario que posean el atributo `name`:
   ```javascript
   const formulario = document.querySelector('#form-partido');
   const datos = new FormData(formulario);

   const objeto = {
     local: datos.get('local'),
     visitante: datos.get('visitante'),
     jornada: Number(datos.get('jornada'))
   };
   ```

### Validación nativa y Constraint Validation API
HTML5 incorpora mecanismos de validación declarativa mediante atributos: `required`, `minlength`, `maxlength`, `min`, `max`, `pattern` y `type` (`email`, `number`).

La **Constraint Validation API** permite interactuar mediante JavaScript con el motor de validación interno:
* **`elemento.checkValidity()`**: Evalúa las restricciones del campo o del formulario completo. Devuelve `true` si cumple todas las reglas o `false` en caso contrario (disparando el evento `'invalid'`).
* **`elemento.validity`**: Objeto `ValidityState` que detalla el motivo exacto del fallo (`valueMissing`, `typeMismatch`, `rangeUnderflow`, `patternMismatch`, `tooShort`, etc.).
* **`elemento.setCustomValidity(mensaje)`**: Permite inyectar un mensaje de error personalizado. Si se pasa una cadena no vacía, el campo pasa a considerarse inválido; si se pasa una cadena vacía `""`, el error se cancela.

```javascript
const inputEdad = document.querySelector('#edad');

inputEdad.addEventListener('input', () => {
  if (Number(inputEdad.value) < 18) {
    inputEdad.setCustomValidity('Debe ser mayor de edad para inscribirse.');
  } else {
    inputEdad.setCustomValidity(''); // Campo válido
  }
});
```

### Principio de seguridad: Validación en cliente vs. servidor

La validación en cliente mediante JavaScript persigue un objetivo puramente ergonómico: ofrecer retroalimentación instantánea al usuario (*User Experience*) y evitar peticiones de red redundantes.

Bajo ninguna circunstancia la validación en cliente sustituye a la validación en el servidor:
* Un usuario malintencionado puede deshabilitar JavaScript en el navegador.
* Las peticiones HTTP pueden construirse de forma manual mediante herramientas de terminal (`curl`) o clientes API (`Postman`) eludiendo por completo la interfaz gráfica.
* Toda regla de negocio y validación de seguridad debe ejecutarse obligatoriamente en el backend.

---

## 6. Almacenamiento en el navegador: Persistencia local y límites

Las aplicaciones cliente modernas requieren persistir preferencias, borradores de trabajo o identificadores de sesión sin recurrir a bases de datos remotas en cada interacción.

### `localStorage` vs. `sessionStorage`
La API de Web Storage proporciona dos mecanismos de almacenamiento clave-valor síncronos en el cliente:

| Característica | `localStorage` | `sessionStorage` |
| :--- | :--- | :--- |
| **Persistencia temporal** | Permanente (sobrevive al cierre del navegador y reinicio del equipo) | Temporal (se destruye al cerrar la pestaña o ventana) |
| **Ámbito de aislamiento** | Compartido entre todas las pestañas con el mismo origen | Aislado estrictamente a la pestaña concreta que lo originó |
| **Capacidad aproximada** | Alrededor de 5 MB por origen | Alrededor de 5 MB por origen |
| **Formato de datos** | Cadenas de caracteres exclusivamente (`string`) | Cadenas de caracteres exclusivamente (`string`) |

### Serialización con `JSON.stringify` y `JSON.parse`
Al admitir únicamente cadenas de texto, el almacenamiento de tipos complejos (arrays u objetos literales) exige serialización:

```javascript
const estadoAplicacion = {
  usuario: 'Lucía',
  partidosFavoritos: [1, 5, 8]
};

// Escritura: serialización a texto plano
localStorage.setItem('preferencias_usuario', JSON.stringify(estadoAplicacion));

// Lectura y deserialización defensiva
const datosCrudos = localStorage.getItem('preferencias_usuario');
const preferencias = datosCrudos ? JSON.parse(datosCrudos) : null;
```

Si se intenta guardar un objeto sin serializar (`localStorage.setItem('k', estadoAplicacion)`), JavaScript aplicará la coerción automática, almacenando la cadena inútil `"[object Object]"`.

### Política de mismo origen (*Same-Origin Policy*)
El acceso al almacenamiento local se encuentra restringido por el origen de la página. Dos URLs comparten el mismo origen si y solo si coinciden de forma estricta sus tres componentes:
1. **Protocolo** (ejemplo: `https://`)
2. **Dominio o Host** (ejemplo: `ejemplo.com`)
3. **Puerto** (ejemplo: `:443` o `:8080`)

Una página servida desde `http://localhost:3000` no tiene acceso al almacenamiento configurado en `http://localhost:4000` o `https://localhost:3000`.

### Restricciones y riesgos de seguridad
* **Naturaleza síncrona**: Todas las lecturas y escrituras bloquean el hilo principal de JavaScript. Guardar estructuras de datos voluminosas produce caídas perceptibles en la tasa de refresco visual (*jank*).
* **Vulnerabilidad ante XSS**: El almacenamiento Web Storage carece de protección equivalente a la bandera `HttpOnly` de las cookies. Cualquier script malicioso inyectado en el contexto de la página puede leer inmediatamente el contenido completo mediante `localStorage.getItem()`.
* **Regla de diseño defensivo**: Nunca deben almacenarse contraseñas, claves privadas, tokens de autenticación críticos o datos personales sensibles en `localStorage` o `sessionStorage`.

---

## 7. Patrones de implementación

A partir de los exámenes prácticos analizados (*Liga de fútbol* y *Lista de reproducción*), la Parte 3 evalúa la integración limpia de los conceptos anteriores bajo especificaciones formales estrictas.

### 1. Creación de nodos con dataset y marcado semántico
Se exige construir elementos dinámicos asociando identificadores numéricos en atributos de datos (`data-*`) para su posterior localización:
```javascript
const crearElemento = (item) => {
  const li = document.createElement('li');
  li.dataset.id = item.id;
  li.innerHTML = `${item.titulo} · ${item.artista} (${formatearDuracion(item.duracion)}) <button class="quitar">Quitar</button>`;
  return li;
};
```

### 2. Sincronización completa de la vista
La función de renderizado debe encargarse de vaciar el contenedor padre y recorrer la lista de datos:
```javascript
const pintarLista = (lista, ul) => {
  ul.innerHTML = '';
  for (const item of lista) {
    ul.append(crearElemento(item));
  }
};
```

### 3. Alta de elementos desde formulario (Cálculo de ID autoincremental)
Al añadir nuevos registros desde un formulario, deben cumplirse cuatro directivas:
1. Anular el evento de recarga (`e.preventDefault()`).
2. Convertir valores numéricos con `Number(...)`.
3. Calcular el identificador como el valor máximo existente + 1 (o 1 si la lista está vacía).
4. **Mutar el array recibido** mediante `push()`, respetando la misma referencia en memoria para que los tests automáticos verifiquen el resultado:
```javascript
form.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const nuevoId = lista.length > 0 
    ? Math.max(...lista.map(x => x.id)) + 1 
    : 1;

  const nuevo = {
    id: nuevoId,
    titulo: document.querySelector('#input-titulo').value.trim(),
    duracion: Number(document.querySelector('#input-duracion').value)
  };

  lista.push(nuevo); // Mutación sobre el array original
  actualizarVista();
  form.reset();
});
```

### 4. Eliminación de elementos mediante delegación y mutación in-place
Al pulsar botones dinámicos de eliminación o anulación, se extrae el identificador del contenedor más cercano y se modifica el array original con `splice()`:
```javascript
ul.addEventListener('click', (e) => {
  if (e.target.classList.contains('quitar')) {
    const li = e.target.closest('li');
    const id = Number(li.dataset.id);
    
    const indice = lista.findIndex(item => item.id === id);
    if (indice !== -1) {
      lista.splice(indice, 1); // Elimina modificando el array original
      actualizarVista();
    }
  }
});
```
