# Módulo 00 · JavaScript: El Lenguaje — Guía Teórico-Práctica

## 1. El Navegador como Entorno de Ejecución

Para comprender el comportamiento de una aplicación web es indispensable separar la especificación del lenguaje de las capacidades que el entorno anfitrión proporciona. JavaScript no se ejecuta en el vacío; requiere un motor y un conjunto de interfaces que le permitan interactuar con la red, la pantalla y el usuario.

### El Motor de JavaScript frente a las APIs del Navegador
El motor de JavaScript (como V8 en Chromium/Node.js o SpiderMonkey en Firefox) se encarga exclusivamente de analizar sintácticamente el código, compilarlo (mediante técnicas Just-In-Time) y gestionar la memoria (pila de llamadas y recolección de basura). El motor solo comprende la especificación ECMAScript: tipos de datos, estructuras de control, funciones y objetos del lenguaje base.

Por el contrario, funcionalidades cotidianas como acceder al árbol de documentos (`document`), programar temporizadores (`setTimeout`) o realizar peticiones de red (`fetch`) no forman parte del núcleo de JavaScript. Son **Web APIs** implementadas en código nativo por el navegador y expuestas al contexto global de JavaScript (`window`).

```javascript
// Operación nativa del motor ECMAScript
const calcularTotal = (a, b) => a + b;

// Uso de Web APIs provistas por el entorno anfitrión
window.setTimeout(() => {
  console.log('Mensaje diferido por el temporizador del navegador');
}, 1000);
```

### Estrategias de Carga de Scripts en el Documento HTML
El procesamiento del código HTML por parte del navegador es secuencial. La etiqueta `<script>` clásica bloquea el análisis del árbol DOM mientras el archivo se descarga y ejecuta, lo cual degrada el rendimiento percibido y puede provocar errores si el script intenta acceder a elementos que aún no se han creado en el documento.

| Atributo | Descarga | Momento de Ejecución | Orden Garantizado | Bloquea el Parser HTML |
| :--- | :--- | :--- | :--- | :--- |
| `<script src="...">` | Síncrona / Inmediata | En el instante en que se encuentra la etiqueta | Sí, según orden en el HTML | Sí |
| `<script async src="...">` | Asíncrona (en paralelo) | Tan pronto como finaliza la descarga | No (el primero que descarga, se ejecuta) | Pausa el parser durante la ejecución |
| `<script defer src="...">` | Asíncrona (en paralelo) | Tras finalizar el análisis completo del HTML | Sí, respeta el orden del documento | No bloquea el análisis inicial |
| `<script type="module">` | Asíncrona (comportamiento defer por defecto) | Tras finalizar el análisis del HTML | Sí, respeta el orden de importación | No bloquea el análisis inicial |

En aplicaciones modernas del lado del cliente, se prioriza el uso de `defer` o `type="module"` para asegurar que todo el árbol DOM esté completamente disponible antes de iniciar la ejecución de los controladores.

### La Consola de las Herramientas de Desarrollo
La consola del navegador (DevTools) constituye el entorno principal de inspección, depuración y diagnóstico en tiempo de desarrollo. Además del método estándar `console.log()`, la API de consola proporciona herramientas especializadas:

* `console.table(coleccion)`: Presenta colecciones de objetos o arrays tabuladas por columnas con sus propiedades, facilitando la inspección visual inmediata de estructuras complejas.
* `console.warn(...)` y `console.error(...)`: Emiten mensajes destacados en color amarillo y rojo respectivamente, registrando adicionalmente la traza de la pila de llamadas (*stack trace*).
* `console.time('etiqueta')` y `console.timeEnd('etiqueta')`: Miden el tiempo exacto en milisegundos que tarda en ejecutarse un bloque de código determinado.

### El Modo Estricto (`'use strict'`)
Introducido en ECMAScript 5, el modo estricto transforma malas prácticas y fallos silenciosos en errores explícitos que detienen la ejecución. Se activa añadiendo la directiva `'use strict';` al comienzo de un archivo o del cuerpo de una función. En módulos ES6 (`type="module"`), el modo estricto se encuentra activado de forma automática y obligatoria.

El modo estricto previene los siguientes comportamientos problemáticos:
* **Eliminación de variables globales accidentales**: Asignar un valor a un identificador no declarado genera un `ReferenceError` en lugar de crear una variable implícita en el objeto `window`.
* **Prohibición de parámetros duplicados**: Declarar una función con parámetros idénticos (`function suma(a, a)`) produce un error de sintaxis en tiempo de análisis.
* **Protección contra escrituras inválidas**: Intentar modificar propiedades de solo lectura o eliminar variables declaradas con `delete` lanza excepciones explícitas en lugar de fallar en silencio.

```javascript
'use strict';

function registrarAcceso() {
  // Sin 'use strict', esto crearía window.contador = 1
  // Con 'use strict', arroja: ReferenceError: contador is not defined
  contador = 1;
}
```

---

## 2. Tipos Dinámicos y Coerción

JavaScript posee un sistema de tipos dinámico y débil. Las variables no tienen un tipo asignado de forma fija; los tipos pertenecen a los valores que las variables contienen o referencian en cada instante de la ejecución.

### Declaración de Variables: `const`, `let` y el Abandono de `var`
El estándar moderno exige erradicar por completo el uso de `var` debido a su ámbito de función y al comportamiento impredecible del *hoisting* (elevación de declaraciones). En su lugar se utilizan declaraciones de ámbito de bloque (`{ ... }`):

* **`const`**: Es la opción predeterminada para cualquier identificador. Impide que la variable sea reasignada a otro valor o dirección de memoria tras su inicialización.
* **`let`**: Se reserva exclusivamente para variables cuyo valor debe cambiar a lo largo del tiempo, como acumuladores o contadores de iteración.

La inmutabilidad de `const` aplica únicamente a la **asignación del identificador**, no a la estructura interna de los objetos o arrays a los que apunta. Una variable `const` que referencia un array u objeto permite modificar, añadir o borrar sus elementos sin violar la restricción de reasignación.

```javascript
const partido = { local: 'Leones', goles: 1 };

// Válido: mutación de la propiedad del objeto referenciado
partido.goles = 2;

// Error: TypeError: Assignment to constant variable.
// partido = { local: 'Tigres', goles: 0 };
```

### Tipos Primitivos y Operador `typeof`
Existen siete tipos de datos primitivos en el lenguaje. Los valores primitivos son inmutables por definición y se transfieren por valor:
* `number`: Representa valores enteros y en coma flotante bajo el estándar IEEE 754 (incluyendo `NaN` e `Infinity`).
* `string`: Cadenas de caracteres inmutables.
* `boolean`: Valores lógicos `true` o `false`.
* `undefined`: Valor que posee una variable declarada a la que aún no se le ha asignado contenido.
* `null`: Representación intencional de la ausencia de valor u objeto.
* `symbol`: Identificadores únicos e inmutables.
* `bigint`: Números enteros de precisión arbitraria.

El operador unario `typeof` permite inspeccionar el tipo de un valor en tiempo de ejecución. Presenta una peculiaridad histórica notable: `typeof null` devuelve `"object"`, un error de implementación del motor original de 1995 que se mantiene por compatibilidad hacia atrás.

```javascript
typeof 42;          // "number"
typeof NaN;         // "number" (NaN pertenece al tipo numérico)
typeof 'texto';     // "string"
typeof true;        // "boolean"
typeof undefined;   // "undefined"
typeof null;        // "object" (peculiaridad histórica)
typeof {};          // "object"
typeof [];          // "object"
typeof (() => {});  // "function"
```

### Coerción de Tipos, Igualdad Estricta y Valores *Falsy*
La coerción es la conversión automática o implícita de valores de un tipo de datos a otro. Ocurre con frecuencia al utilizar operadores aritméticos o de comparación débil:

* **Comparación Débil (`==`)**: Aplica un algoritmo complejo de conversión implícita antes de evaluar la igualdad. Por ejemplo, `'5' == 5` se evalúa como `true` y `0 == false` también resulta `true`.
* **Comparación Estricta (`===`)**: Evalúa si los operandos comparten el **mismo tipo y el mismo valor** sin realizar ninguna conversión previa. Debe ser el único operador de igualdad utilizado en el código.

Al evaluar una expresión en un contexto booleano (como una condición `if` o el predicado de un método `filter`), el valor se convierte internamente a `true` o `false`. En JavaScript existen exactamente seis valores considerados **falsy**:
1. `false`
2. `0` (y también `-0`)
3. `""` (cadena vacía)
4. `null`
5. `undefined`
6. `NaN`

Cualquier otro valor en el lenguaje se evalúa como **truthy**, incluyendo un array vacío `[]`, un objeto vacío `{}` y cadenas que contienen solo espacios `" "`.

---

## 3. Funciones como Valores

En JavaScript, las funciones son **ciudadanos de primera clase** (*first-class citizens*). Esto significa que las funciones tienen el mismo estatus que cualquier otro tipo de dato: pueden almacenarse en variables, pasarse como argumentos a otras funciones y retornarse como resultado de otra función.

### Declaración, Expresión y Función Flecha
Existen tres mecanismos principales para definir funciones en el lenguaje:

* **Declaración de función**: `function sumar(a, b) { return a + b; }`. Se eleva completamente (*hoisting*), permitiendo ser invocada antes de la línea en la que se escribe.
* **Expresión de función**: `const sumar = function(a, b) { return a + b; };`. La variable se sujeta a las reglas de `const` y no puede utilizarse antes de su inicialización.
* **Función flecha (*Arrow Function*)**: Introducida en ES6, ofrece una sintaxis concisa y carece de su propio enlace léxico a `this`, `arguments` o `super`.

### Anatomía y Reglas Sintácticas de las Funciones Flecha
Las funciones flecha permiten compactar la sintaxis de acuerdo con su estructura:
* **Parámetros**: Si la función recibe exactamente un parámetro, los paréntesis son opcionales (`x => x * 2`). Si no recibe parámetros o recibe más de uno, los paréntesis son obligatorios (`() => 0`, `(a, b) => a + b`).
* **Retorno implícito**: Si el cuerpo de la función consta de una única expresión y no lleva llaves `{ ... }`, el resultado de dicha expresión se retorna automáticamente. Si se abren llaves, la palabra clave `return` es obligatoria.
* **Retorno de objetos literales**: Dado que las llaves `{}` denotan un bloque de código, para retornar un objeto de forma implícita se debe envolver entre paréntesis: `id => ({ id, activo: true })`.

```javascript
// Función tradicional
function duplicarClasica(n) {
  return n * 2;
}

// Función flecha equivalente con retorno implícito
const duplicarFlecha = n => n * 2;

// Retorno implícito de un objeto
const crearElementoLista = (id, texto) => ({
  id,
  texto,
  creadoEn: Date.now()
});
```

### Parámetros por Defecto y Parámetros Rest
JavaScript moderno proporciona herramientas para gestionar argumentos variables y ausentes sin recurrir a validaciones manuales:

* **Parámetros por defecto**: Asignan un valor inicial a un parámetro si la invocación no proporciona un argumento o si se pasa explícitamente `undefined`.
* **Parámetros Rest (`...`)**: Capturan un número indeterminado de argumentos y los agrupan dentro de una instancia real de `Array`. Debe ser siempre el último parámetro de la lista.

```javascript
// Parámetros por defecto y parámetro rest
const registrarPartido = (local, visitante = 'Por determinar', ...goleadores) => {
  return {
    enfrentamiento: `${local} vs ${visitante}`,
    golesTotales: goleadores.length,
    anotadores: goleadores // Array con todos los argumentos adicionales
  };
};

registrarPartido('Leones', 'Tigres', 'García', 'Martínez');
```

### Callbacks y Funciones de Orden Superior (Currying)
Una función que recibe a otra función como parámetro o que retorna una función se denomina **función de orden superior** (*Higher-Order Function*). El argumento funcional recibido se conoce como **callback**.

El patrón de retornar una función a partir de otra permite crear fábricas de lógica especializada (técnica vinculada al *currying* y a la aplicación parcial):

```javascript
// Función de orden superior que retorna un predicado especializado
const masLargaQue = segundosMinimos => cancion => cancion.duracion > segundosMinimos;

// Instanciación de filtros reutilizables
const esCancionExtensa = masLargaQue(300);
const esCancionCorta = cancion => !masLargaQue(120)(cancion);

const pista = { titulo: 'Sinfonía', duracion: 340 };
console.log(esCancionExtensa(pista)); // true
```

---

## 4. Ámbito (*Scope*) y *Closures*

El ámbito determina la visibilidad y accesibilidad de las variables y funciones en diferentes partes del código durante la ejecución.

### Tipos de Ámbito y Cadena de Ámbitos (*Scope Chain*)
JavaScript opera mediante tres niveles de ámbito:
1. **Ámbito global**: Variables definidas fuera de cualquier bloque o función. Son accesibles desde cualquier punto del programa.
2. **Ámbito de función**: Variables declaradas con `var`, `let` o `const` dentro de una función clásica; solo son visibles dentro del cuerpo de dicha función.
3. **Ámbito de bloque**: Delimitado por cualquier par de llaves `{ ... }` asociadas a sentencias como `if`, `for`, `while` o bloques libres. Aplica estrictamente a declaraciones `let` y `const`.

Cuando el motor busca el valor de un identificador, consulta primero el entorno léxico local. Si no lo encuentra, asciende progresivamente por los entornos léxicos de las funciones o bloques contenedores en lo que se conoce como la **cadena de ámbitos** (*scope chain*), finalizando en el ámbito global. Si el identificador no existe en ningún eslabón de la cadena, se produce un `ReferenceError`.

### Mecánica y Utilidad de los *Closures*
Un *closure* (clausura) es la combinación de una función y el **entorno léxico** en el que dicha función fue declarada. Los closures permiten a una función interna mantener acceso continuo a las variables de su ámbito contenedor exterior, incluso después de que la función exterior haya terminado su ejecución y retornado.

Este mecanismo es la base del encapsulamiento y la privacidad de datos en JavaScript:

```javascript
const crearGestorMarcador = (equipoInicial) => {
  // Estado privado: inaccesible directamente desde el exterior
  let goles = 0;

  return {
    anotarGol: () => {
      goles++;
      return `${equipoInicial}: ${goles} goles`;
    },
    obtenerGoles: () => goles
  };
};

const marcadorLeones = crearGestorMarcador('Leones');
console.log(marcadorLeones.anotarGol()); // "Leones: 1 goles"
console.log(marcadorLeones.anotarGol()); // "Leones: 2 goles"
console.log(marcadorLeones.goles);      // undefined (la variable 'goles' está protegida)
```

### El Fallo Histórico de `var` dentro de Bucles
Uno de los problemas más frecuentes en JavaScript previo a ES6 radicaba en declarar el contador de un bucle mediante `var`. Debido a que `var` carece de ámbito de bloque, todas las iteraciones del bucle y cualquier callback asíncrono o función interna comparten exactamente la misma variable en memoria.

```javascript
// Problema clásico con var:
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('Con var:', i), 10);
}
// Salida: "Con var: 3", "Con var: 3", "Con var: 3"
// Cuando el temporizador se ejecuta, el bucle ya terminó y 'i' vale 3.

// Solución moderna con let:
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('Con let:', j), 10);
}
// Salida: "Con let: 0", "Con let: 1", "Con let: 2"
// 'let' genera una nueva variable léxica 'j' ligada a cada iteración del bloque.
```

---

## 5. Objetos, Arrays y Referencias

Los datos en JavaScript se clasifican en primitivos y estructuras compuestas (objetos y arrays). La forma en que el motor almacena y transfiere estas estructuras determina cómo se comportan las mutaciones y las copias de datos.

### Paso por Valor frente a Paso por Referencia
Los tipos primitivos se copian siempre por **valor**: la asignación duplica el contenido de memoria de forma independiente. En cambio, los objetos y arrays se asignan y pasan por **referencia**: la variable almacena un puntero que indica la dirección de memoria donde se aloja el objeto real.

```javascript
// Primitivos: copia independiente
let x = 10;
let y = x;
y = 20;
console.log(x); // 10 (permanece inalterado)

// Objetos: copia de la referencia
const equipoA = { nombre: 'Águilas', puntos: 15 };
const equipoB = equipoA; // Ambas variables apuntan al mismo espacio en memoria

equipoB.puntos = 18;
console.log(equipoA.puntos); // 18 (se refleja en ambas referencias)
```

### Desestructuración (*Destructuring*)
La sintaxis de desestructuración permite extraer propiedades de objetos o elementos de arrays de forma limpia y directa, asignándolos a variables individuales:

```javascript
const cancion = {
  id: 104,
  titulo: 'Ecos de Medianoche',
  artista: 'Aurora',
  duracion: 215,
  detalles: { album: 'Vórtice', ano: 2024 }
};

// Desestructuración de objetos con renombrado y valores por defecto
const { titulo, duracion: segundos, formato = 'mp3' } = cancion;

// Desestructuración directa en la firma de una función
const formatearPista = ({ titulo, artista, duracion }) =>
  `${titulo} - ${artista} (${Math.floor(duracion / 60)}:${(duracion % 60).toString().padStart(2, '0')})`;

// Desestructuración de arrays
const posiciones = ['Primero', 'Segundo', 'Tercero'];
const [oro, plata, bronce] = posiciones;
```

### Operador Spread (`...`)
El operador de propagación (*spread syntax*) expande los elementos de un array o las propiedades de un objeto dentro de una nueva estructura. Es la herramienta estándar para combinar o duplicar colecciones de forma no destructiva:

```javascript
// Expansión y concatenación de arrays
const delanteros = ['García', 'López'];
const plantilla = ['Portero', ...delanteros, 'Defensa'];

// Cálculo de identificadores autoincrementales en listas de objetos
const partidos = [{ id: 1 }, { id: 7 }, { id: 4 }];
const siguienteId = partidos.length > 0 ? Math.max(...partidos.map(p => p.id)) + 1 : 1;
// Math.max(...[1, 7, 4]) se expande a Math.max(1, 7, 4) -> 7 + 1 = 8

// Clonado y sobreescritura inmutable de propiedades en objetos
const partidoOriginal = { id: 1, local: 'Leones', golesLocal: 0 };
const partidoActualizado = { ...partidoOriginal, golesLocal: 1, finalizado: true };
```

### Copias Superficiales (*Shallow Copy*) frente a Copias Profundas (*Deep Copy*)
Es crucial distinguir la profundidad de una clonación al manipular datos anidados:

* **Copia superficial**: El operador spread (`{ ...obj }`, `[...arr]`) o métodos como `Object.assign()` o `Array.prototype.slice()` duplican únicamente el primer nivel de la estructura. Si el objeto contiene propiedades cuyos valores son otros objetos o arrays, solo se duplica el puntero de referencia, compartiendo los objetos internos.
* **Copia profunda**: Duplica recursivamente todos los niveles del objeto en nuevas direcciones de memoria. El estándar nativo moderno para realizar copias profundas seguras es la función global `structuredClone()`.

```javascript
const registroOriginal = {
  usuario: 'admin',
  permisos: { lectura: true, escritura: false }
};

// Copia superficial
const copiaSuperficial = { ...registroOriginal };
copiaSuperficial.permisos.escritura = true;
console.log(registroOriginal.permisos.escritura); // true (¡el objeto anidado fue mutado!)

// Copia profunda nativa con structuredClone
const copiaProfunda = structuredClone(registroOriginal);
copiaProfunda.permisos.escritura = false;
console.log(registroOriginal.permisos.escritura); // true (permanece aislado)
```

---

## 6. Transformar Colecciones con Métodos de Array

La programación declarativa sobre colecciones de datos es un pilar fundamental en el desarrollo frontend moderno. La especificación ECMAScript ofrece métodos funcionales integrados en el prototipo de `Array` que eliminan la necesidad de programar bucles imperativos manuales (`for`, `while`).

### Métodos de Recorrido, Mapeo y Filtrado
Cada método funcional recibe una función callback que se ejecuta sobre los elementos de la colección:

* **`forEach(callback)`**: Ejecuta el callback una vez por cada elemento. Se utiliza exclusivamente para producir efectos secundarios (como registrar en consola o manipular el DOM). **No retorna ningún valor** (`undefined`) y no puede interrumpirse mediante sentencias `break`.
* **`map(callback)`**: Transforma cada elemento aplicando el callback y retorna un **nuevo array de exactamente la misma longitud** que el original.
* **`filter(callback)`**: Evalúa cada elemento mediante una función predicado (que retorna un valor booleano) y devuelve un **nuevo array** compuesto exclusivamente por los elementos que evaluaron a `true`.
* **`find(callback)` y `findIndex(callback)`**:
  * `find`: Recorre el array y retorna el **primer elemento** que satisface la condición. Si ninguno coincide, retorna `undefined`.
  * `findIndex`: Retorna el **índice numérico** de la primera coincidencia, o `-1` si no existe coincidencia.
* **`some(callback)` y `every(callback)`**:
  * `some`: Retorna `true` si al menos un elemento de la colección cumple el predicado.
  * `every`: Retorna `true` únicamente si todos los elementos cumplen la condición.

```javascript
const canciones = [
  { id: 1, titulo: 'Luz de neón', artista: 'Los Satélites', genero: 'rock', duracion: 215 },
  { id: 2, titulo: 'Bajo el puente', artista: 'Marea', genero: 'rock', duracion: 190 },
  { id: 3, titulo: 'Noche calma', artista: 'Seda', genero: 'jazz', duracion: 310 }
];

// map: extracción o formateo de campos
const descripciones = canciones.map(c => `${c.titulo} · ${c.artista}`);

// filter: filtrado insensible a mayúsculas y minúsculas
const filtrarPorGenero = (lista, generoBuscado) =>
  lista.filter(c => c.genero.toLowerCase() === generoBuscado.toLowerCase());

// find vs some
const cancionLarga = canciones.find(c => c.duracion > 300); // Objeto de 'Noche calma'
const hayJazz = canciones.some(c => c.genero === 'jazz');    // true
```

### Reducción de Colecciones: `reduce()`
El método `reduce(callback, valorInicial)` procesa cada elemento de la colección para acumularlos en un único valor final (que puede ser un número primitivo, un objeto, un mapa o un array reestructurado). Recibe un acumulador y el elemento actual:

```javascript
// 1. Cálculo de una suma escalar acumulada
const duracionTotal = lista =>
  lista.reduce((acumulador, cancion) => acumulador + cancion.duracion, 0);

// 2. Construcción de un diccionario o recuento de frecuencias
const contarPorGenero = lista =>
  lista.reduce((conteo, cancion) => {
    conteo[cancion.genero] = (conteo[cancion.genero] || 0) + 1;
    return conteo;
  }, {});

console.log(contarPorGenero(canciones));
// Salida: { rock: 2, jazz: 1 }
```

### Mutabilidad de los Métodos de Array
Comprender qué métodos alteran la instancia original y cuáles retornan una copia nueva es crítico para evitar efectos secundarios imprevistos:

| Método | Modifica el Array Original (Muta) | Retorna |
| :--- | :--- | :--- |
| `push(...)` | **Sí** | La nueva longitud del array |
| `pop()` | **Sí** | El elemento eliminado del final |
| `shift()` | **Sí** | El elemento eliminado del inicio |
| `unshift(...)` | **Sí** | La nueva longitud del array |
| `splice(inicio, borrados, ...items)` | **Sí** | Un array con los elementos eliminados |
| `sort(fn)` | **Sí** | La referencia al array original ordenado |
| `reverse()` | **Sí** | La referencia al array original invertido |
| `map(fn)` | **No** | Un nuevo array con los resultados |
| `filter(fn)` | **No** | Un nuevo array con los elementos coincidentes |
| `slice(inicio, fin)` | **No** | Un nuevo array con el corte especificado |
| `concat(...)` | **No** | Un nuevo array con la unión de datos |
| `toSorted(fn)` | **No** | Un nuevo array ordenado (ES2023) |

### Encadenamiento de Métodos (*Method Chaining*)
Al no mutar la fuente original, métodos como `filter`, `map` y `slice` pueden encadenarse consecutivamente en una canalización de datos fluida y legible:

```javascript
// Obtener la duración acumulada en minutos de las canciones de rock
const duracionMinutosRock = canciones
  .filter(c => c.genero === 'rock')
  .map(c => c.duracion)
  .reduce((totalSegundos, seg) => totalSegundos + seg, 0) / 60;
```

---

## 7. Síntesis de Patrones Prácticos para Pruebas Técnicas

1. **Inmutabilidad de identificadores**: Prohibido usar `var`. Todas las referencias deben declararse con `const`, limitando `let` a acumuladores numéricos o variables de estado que requieran reasignación estricta.
2. **Definición funcional con sintaxis flecha**: Todas las funciones utilitarias y predicados deben implementarse como funciones flecha.
3. **Generación robusta de IDs numéricos autoincrementales**:
   ```javascript
   const nuevoId = coleccion.length > 0 ? Math.max(...coleccion.map(item => item.id)) + 1 : 1;
   ```
4. **Comparaciones insensibles a mayúsculas/minúsculas**: Normalizar siempre *ambos* extremos de la igualdad estricta con `.toLowerCase()` o `.toUpperCase()`.
5. **Mutación controlada en arrays receptores de pruebas**: Si la batería de tests evalúa mutaciones directas sobre el array pasado por parámetro (como al insertar con `push` o eliminar con `splice`), se debe modificar el array original en lugar de sobreescribirlo con una nueva instancia generada por `filter`.