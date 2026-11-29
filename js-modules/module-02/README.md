# Módulo 02 · JavaScript Asíncrono y Modular: Guía Técnica y Teórico-Práctica

## 1. Clases y el valor de this

La incorporación de clases en ECMAScript 2015 (ES6) introdujo una sintaxis formal para desarrolladores habituados a lenguajes orientados a objetos tradicionales como Java. No obstante, el modelo subyacente de JavaScript sigue siendo puramente delegativo y basado en prototipos.

### Sintaxis de clases, constructor, herencia y encapsulación

Una clase en JavaScript define una plantilla para la creación de objetos mediante la palabra clave class.

* **Constructor e instanciación**: El método constructor se ejecuta automáticamente al invocar el operador new. Inicializa las propiedades del nuevo objeto.
* **Herencia con extends y super**: Para extender una clase base, se utiliza extends. En el constructor de la clase derivada, es obligatorio invocar super(...) antes de acceder a this; de lo contrario, el motor arroja un ReferenceError.
* **Campos públicos y métodos estáticos**: Las propiedades pueden declararse directamente en el cuerpo de la clase. Los métodos y propiedades precedidos por static pertenecen a la función constructora misma y no a las instancias.
* **Encapsulación con campos privados**: La sintaxis con prefijo (#propiedad) crea campos estrictamente privados a nivel de lenguaje. Cualquier intento de acceso o modificación desde fuera del cuerpo de la clase genera un error de sintaxis.

```javascript
class ElementoCatalogo {
  #id;

  constructor(id, titulo) {
    this.#id = id;
    this.titulo = titulo;
  }

  get id() {
    return this.#id;
  }

  describir() {
    return `${this.titulo} (ID: ${this.#id})`;
  }

  static compararPorTitulo(a, b) {
    return a.titulo.localeCompare(b.titulo);
  }
}

class Cancion extends ElementoCatalogo {
  constructor(id, titulo, duracion) {
    super(id, titulo);
    this.duracion = duracion;
  }

  describir() {
    return `${super.describir()} - Duración: ${this.duracion}s`;
  }
}

const tema = new Cancion(1, 'Luz de neón', 215);
console.log(tema.describir());
```

### Prototipos: la mecánica subyacente de las clases

En JavaScript, las clases son una capa sintáctica construida sobre la cadena de prototipos:
1. Toda función constructora posee una propiedad prototype.
2. Cada objeto instanciado contiene un puntero interno ([[Prototype]], accesible mediante Object.getPrototypeOf()) que apunta al objeto prototype de su clase.
3. Los métodos definidos en la clase no se duplican en cada instancia; residen exclusivamente en el prototipo compartido, optimizando el consumo de memoria.
4. Cuando se invoca objeto.metodo(), el motor busca primero en las propiedades directas de la instancia; si no existe, asciende por la cadena de prototipos hasta encontrarlo o alcanzar el valor final null.

### Resolución del contexto de ejecución: las reglas de this

En las funciones clásicas de JavaScript, el identificador this es dinámico: no depende del lugar léxico donde la función fue escrita, sino exclusivamente de cómo es invocada en tiempo de ejecución. Existen cuatro reglas formales de resolución:

1. **Invocación como método de un objeto**: Si una función se invoca como objeto.metodo(), this apunta automáticamente al objeto contenedor.
2. **Invocación independiente (función libre)**: Si una función se invoca directamente como funcion(), en modo estricto ('use strict') this toma el valor undefined. En modo no estricto, apunta al objeto global (window en el navegador).
3. **Invocación con constructor (new)**: Al anteponer new, el motor crea un objeto vacío en memoria, vincula su prototipo y asigna this a esa nueva instancia.
4. **Vinculación explícita (call, apply, bind)**:
   * fn.call(contexto, arg1, arg2): Ejecuta inmediatamente asociando this a contexto.
   * fn.apply(contexto, [args]): Idéntico a call, pero recibe los argumentos dentro de un array.
   * fn.bind(contexto): No ejecuta la función en el instante; devuelve una nueva función cuyo this queda fijado permanentemente al contexto proporcionado.

### Pérdida de contexto en callbacks y la solución con funciones flecha

El problema más recurrente en JavaScript surge al pasar el método de una clase o un objeto como callback a un temporizador, una promesa o un evento del DOM. Al pasarse como argumento suelto, la función se invoca posteriormente de forma independiente, perdiendo su enlace con el objeto original.

Para conservar el contexto correcto existen tres soluciones consolidadas:
* **Vinculación con bind**: boton.addEventListener('click', equipo.reproducir.bind(equipo));
* **Envoltura en función flecha en el punto de llamada**: boton.addEventListener('click', () => equipo.reproducir());
* **Métodos flecha en el cuerpo de la clase**: Debido a que las funciones flecha capturan el this léxico de su entorno de creación (la instancia recién construida) y carecen de this propio, mantienen siempre el enlace correcto independientemente de cómo se invoquen.

---

## 2. El bucle de eventos (Event Loop)

A diferencia de entornos multihilo tradicionales, el hilo principal de JavaScript en el navegador es de un solo hilo (single-threaded). Esto implica la existencia de una única pila de llamadas (Call Stack): solo una instrucción se ejecuta en un instante determinado.

### Arquitectura de ejecución: Call Stack, Web APIs y Colas

Para realizar tareas diferidas sin congelar la renderización de la página, el navegador articula cuatro componentes coordinados:

1. **Pila de llamadas (Call Stack)**: Estructura LIFO (Last In, First Out) donde se apilan y desapilan los marcos de ejecución de las funciones síncronas.
2. **Entorno de Web APIs del navegador**: Procesos en segundo plano del navegador que gestionan temporizadores (setTimeout), peticiones de red (fetch) y eventos del usuario. No forman parte del motor de JS puro.
3. **Cola de Tareas (Task Queue / Macrotask Queue)**: Almacena los callbacks listos para ejecutarse procedentes de temporizadores cumplidos (setTimeout, setInterval) y eventos de usuario.
4. **Cola de Microtareas (Microtask Queue)**: Almacena callbacks de alta prioridad derivados de promesas (.then(), .catch(), reanudaciones de await) y queueMicrotask().

### El ciclo del Event Loop y orden de prioridades

El bucle de eventos monitorea continuamente el estado del sistema siguiendo un orden estricto:

1. Si la pila de llamadas (Call Stack) tiene funciones ejecutándose, espera a que se vacíe por completo.
2. En cuanto la pila está vacía, el Event Loop procesa todas las microtareas disponibles, una tras otra, vaciando por completo la cola de microtareas. Si una microtarea añade otra a la cola, esta también se ejecuta en la misma tanda.
3. Una vez vacía la cola de microtareas, el navegador puede actualizar el renderizado gráfico de la pantalla si corresponde.
4. Finalmente, el Event Loop toma una única macrotarea de la cola de tareas y la traslada a la pila de llamadas para su ejecución.
5. El ciclo se repite de manera continua.

| Componente | Tipo de cola | Prioridad | Ejemplos de APIs asociadas |
| :--- | :--- | :--- | :--- |
| **Microtareas** | Microtask Queue | Inmediata (tras vaciar Call Stack) | .then(), .catch(), reanudación tras await, queueMicrotask() |
| **Macrotareas** | Task Queue | Secundaria (una por ciclo) | setTimeout(), setInterval(), eventos DOM (click, submit) |

### Demostración del orden de ejecución

Las microtareas siempre se ejecutan antes que las macrotareas, incluso cuando un temporizador se programa con cero milisegundos de retraso:

```javascript
console.log('1. Síncrono inicio');

setTimeout(() => {
  console.log('4. Macrotarea: setTimeout 0ms');
}, 0);

Promise.resolve().then(() => {
  console.log('3. Microtarea: Promesa resuelta');
});

console.log('2. Síncrono fin');

// Salida en consola:
// 1. Síncrono inicio
// 2. Síncrono fin
// 3. Microtarea: Promesa resuelta
// 4. Macrotarea: setTimeout 0ms
```

### Impacto de operaciones síncronas pesadas

Cualquier cálculo síncrono prolongado monopoliza la pila de llamadas. Mientras el Call Stack permanezca ocupado, el Event Loop no puede transferir callbacks ni eventos a la pila, impidiendo que la interfaz responda a las acciones del usuario hasta que dicho cálculo finalice.

---

## 3. Promesas

Una promesa (Promise) es un objeto formal que representa el resultado eventual de una operación asíncrona, encapsulando su valor de éxito o la causa de su resolución incompleta.

### Transición desde las funciones de devolución anidadas

Con anterioridad a las promesas, los flujos asíncronos secuenciales requerían anidar múltiples funciones de retrollamada, produciendo estructuras difíciles de depurar y mantener. Las promesas estandarizan los flujos mediante cadenas secuenciales legibles y un manejo centralizado de errores.

### Estados y ciclo de vida de una promesa

Una promesa es una máquina de estados determinista con tres estados mutuamente excluyentes:

* **pending (Pendiente)**: Estado inicial durante el procesamiento de la operación asíncrona.
* **fulfilled (Cumplida / Resuelta)**: La operación se completó exitosamente, proporcionando un valor.
* **rejected (Rechazada)**: La operación no pudo completarse, aportando una razón o error.

Una vez que una promesa pasa a fulfilled o rejected, se encuentra formalmente resuelta (settled) y su estado se vuelve inmutable: no puede cambiar de valor ni emitir transiciones adicionales.

### Construcción de promesas con new Promise

El constructor recibe una función ejecutora con dos parámetros: resolve y reject.

En las pruebas prácticas de la asignatura se requiere la construcción manual de temporizadores mediante este mecanismo:

```javascript
// Función estándar de temporización requerida en los exámenes
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Promesa con validación condicional
const pedirRegistro = (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id > 0) {
        resolve({ id, titulo: 'Registro válido' });
      } else {
        reject(new Error(`Identificador ${id} no encontrado`));
      }
    }, 100);
  });
};
```

### Encadenamiento y captura: .then(), .catch() y .finally()

* **.then(onFulfilled)**: Programa una microtarea que se activa cuando la promesa se cumple. Devuelve siempre una nueva promesa, permitiendo encadenar transformaciones continuas.
* **.catch(onRejected)**: Captura cualquier error o rechazo producido en cualquier eslabón previo de la cadena.
* **.finally(onSettled)**: Se invoca al completarse la promesa sin importar si concluyó en éxito o rechazo, ideal para tareas de finalización.

```javascript
pedirRegistro(10)
  .then(registro => {
    console.log('Recibido:', registro.titulo);
    return registro.id;
  })
  .then(id => {
    console.log('ID procesado:', id);
  })
  .catch(error => {
    console.error('Error detectado:', error.message);
  })
  .finally(() => {
    console.log('Flujo de promesa completado');
  });
```

### Métodos combinadores estáticos de Promise

Para coordinar múltiples operaciones asíncronas concurrentes:

* **Promise.all([promesas])**: Se cumple cuando todas las promesas se cumplen, retornando un array con los resultados en el orden original. Si una sola falla, toda la promesa combinada se rechaza al instante con dicho fallo.
* **Promise.allSettled([promesas])**: Espera la resolución de todas las promesas sin importar el resultado individual. Retorna un array de objetos con estado ({ status: 'fulfilled', value } o { status: 'rejected', reason }).
* **Promise.race([promesas])**: Adopta el resultado o rechazo de la primera promesa que termine.
* **Promise.any([promesas])**: Se cumple en cuanto la primera promesa exitosa concluye. Solo se rechaza si todas fallan.

---

## 4. async y await

Las palabras clave async y await representan una evolución ergonómica sobre el sistema de promesas, permitiendo escribir código asíncrono con la estructura secuencial y legible del código síncrono.

### Comportamiento de las funciones async

Al marcar una función con async:
1. La función devuelve invariablemente una promesa.
2. Si la función retorna un valor directo, este se envuelve automáticamente en una promesa cumplida.
3. Si dentro de la función se lanza un error mediante throw, la promesa resultante se rechaza con dicho error.

### Funcionamiento de await

El operador await solo puede utilizarse en el cuerpo de funciones async (o en el nivel principal de un módulo ES):
* Pausa la ejecución de la función local hasta que la promesa evaluada se resuelva.
* No bloquea el hilo principal del navegador: mientras la función espera, el Event Loop continúa gestionando otros eventos y tareas.
* Al resolverse la promesa, la ejecución restante de la función se reactiva como una microtarea.

### Manejo estructurado de errores con try...catch

Permite capturar fallos asíncronos mediante la misma sintaxis utilizada para errores síncronos:

```javascript
const cargarDatosSeguro = async (id) => {
  try {
    const datos = await pedirRegistro(id);
    return datos;
  } catch (error) {
    // Patrón clave de examen: devolver null en vez de propagar el error
    console.warn(`Fallo al cargar ID ${id}:`, error.message);
    return null;
  } finally {
    console.log('Operación de carga finalizada');
  }
};
```

### Ejecución secuencial frente a ejecución paralela

* **Ejecución secuencial (en serie)**: Se produce al encadenar await uno tras otro cuando las operaciones son independientes entre sí, sumando los tiempos de espera innecesariamente.
* **Ejecución concurrente (en paralelo)**: Se lanzan las operaciones al mismo tiempo y se aguarda su resolución conjunta con Promise.all, reduciendo el tiempo total al de la operación más lenta:

```javascript
// Concurrencia óptima
const cargarEnParalelo = async () => {
  const [datos1, datos2] = await Promise.all([
    pedirRegistro(1),
    pedirRegistro(2)
  ]);
  return { datos1, datos2 };
};
```

---

## 5. Peticiones HTTP con fetch

La API fetch proporciona una interfaz programática moderna para transferir recursos a través de la red de forma asíncrona mediante el protocolo HTTP.

### Conceptos clave del protocolo HTTP

Toda transacción se compone de:
* **Petición**: Método (GET para lectura, POST para creación, PUT para actualización, DELETE para eliminación), URL, cabeceras (como Content-Type) y cuerpo (body con datos serializados en JSON).
* **Respuesta**: Código de estado numérico (200 OK, 201 Created, 404 Not Found, 500 Server Error), cabeceras de respuesta y cuerpo de datos.

### Consumo de respuestas con el objeto Response

fetch(url, opciones) retorna una promesa que resuelve en un objeto Response:
* response.json(): Procesa el cuerpo de la respuesta como JSON y retorna una promesa con los datos parseados.
* response.text(): Retorna el contenido como texto plano.
* response.blob(): Retorna el contenido como datos binarios sin procesar.

### Regla fundamental de examen: response.ok y códigos HTTP

A diferencia de otras herramientas, fetch no rechaza su promesa ante respuestas con códigos de error HTTP como 404 o 500. La promesa solo se rechaza ante desconexiones de red, bloqueos de seguridad o fallos físicos de comunicación.

Por ello, es obligatorio comprobar siempre la propiedad booleana response.ok antes de consumir los datos:

```javascript
const obtenerRecurso = async (url) => {
  try {
    const respuesta = await fetch(url);

    // Verificación indispensable del estado HTTP
    if (!respuesta.ok) {
      throw new Error(`Respuesta no satisfactoria: ${respuesta.status} ${respuesta.statusText}`);
    }

    const datos = await respuesta.json();
    return datos;
  } catch (error) {
    console.error('Error en la petición de red:', error.message);
    return null;
  }
};
```

### Envío de información mediante POST con JSON

Para remitir información estructurada al servidor:

```javascript
const enviarElemento = async (url, nuevoElemento) => {
  try {
    const respuesta = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(nuevoElemento)
    });

    if (!respuesta.ok) {
      throw new Error(`Error en el guardado: ${respuesta.status}`);
    }

    return await respuesta.json();
  } catch (error) {
    console.error('No se pudo enviar el registro:', error);
    return null;
  }
};
```

### Mecanismo de CORS (Cross-Origin Resource Sharing)

Los navegadores aplican por defecto la política del mismo origen (Same-Origin Policy), impidiendo que un script lea respuestas procedentes de un dominio, protocolo o puerto diferente al de la página actual.

Para permitir el intercambio seguro entre diferentes orígenes, el servidor debe incluir en su respuesta cabeceras de autorización específicas, principalmente Access-Control-Allow-Origin. Si el servidor no envía esta cabecera o rechaza el origen, el navegador bloquea la lectura de la respuesta y rechaza la promesa en el cliente.

---

## 6. Módulos ECMAScript (ESM)

El estándar de módulos ES organiza el código en ficheros independientes con ámbito propio, evitando colisiones en el espacio de nombres global y facilitando la reutilización estructurada.

### Sintaxis de exportación e importación

* **Exportaciones con nombre (Named Exports)**: Un módulo puede exponer múltiples funciones, constantes o clases. Quien importa debe usar los mismos nombres entre llaves { ... }:
  ```javascript
  // utilidades.js
  export const formatear = (texto) => texto.trim().toLowerCase();
  export const LONGITUD_MAXIMA = 100;
  ```
  ```javascript
  // principal.js
  import { formatear, LONGITUD_MAXIMA } from './utilidades.js';
  ```
* **Exportación por defecto (Default Export)**: Cada fichero puede declarar una única exportación principal. Al importarse, no requiere llaves y puede nombrarse libremente:
  ```javascript
  // ServicioApi.js
  export default class ServicioApi {
    // Lógica del servicio
  }
  ```
  ```javascript
  // app.js
  import MiServicio from './ServicioApi.js';
  ```
* **Importación agrupada de espacio de nombres**: Permite vincular todas las exportaciones bajo un único identificador:
  ```javascript
  import * as Utilidades from './utilidades.js';
  console.log(Utilidades.LONGITUD_MAXIMA);
  ```

### Módulos en el navegador

Para activar la compatibilidad con módulos en el navegador, la etiqueta script debe incluir type="module":

```html
<script type="module" src="./src/index.js"></script>
```

Los ficheros cargados como módulos presentan comportamientos particulares:
1. Activan automáticamente el modo estricto ('use strict') sin necesidad de declararlo.
2. Poseen ámbito léxico propio: las variables superiores no se incorporan a window.
3. Se comportan de forma diferida por defecto (equivalente a defer): se descargan en segundo plano y se ejecutan tras el análisis completo del HTML.
4. Se ejecutan bajo un patrón singleton: múltiples importaciones del mismo archivo solo ejecutan su código una única vez.

### Gestión de dependencias y herramientas de empaquetado

En el desarrollo profesional, las dependencias externas se descargan mediante npm y se registran en el package.json. Herramientas de empaquetado y desarrollo como Vite se encargan de resolver las rutas de módulos dentro de node_modules/, empaquetar los recursos eficientemente y proporcionar recarga inmediata durante el desarrollo.

---

## 7. Patrones Fundamentales para el Examen 

### 1. Construcción de temporizadores con new Promise y setTimeout

Implementar una función que retorne una promesa que resuelva transcurrido un intervalo temporal especificado en milisegundos:

```javascript
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
```

### 2. Proyección y mapeo sobre colecciones asíncronas

Consumir una función asíncrona que retorna una colección completa y transformar los resultados para devolver únicamente una propiedad concreta:

```javascript
// Opción recomendada con async/await
const cargarTitulos = async () => {
  const catalogo = await pedirCatalogo();
  return catalogo.map(elemento => elemento.titulo);
};
```

### 3. Neutralización de rechazos devolviendo valor nulo

Consumir una función asíncrona que puede fallar o ser rechazada por el servidor simulado, asegurando que la función propia resuelva siempre en null en lugar de arrojar una excepción:

```javascript
// Opción con async / await y try / catch
const cargarCancion = async (id) => {
  try {
    const item = await pedirCancion(id);
    return item;
  } catch (error) {
    return null;
  }
};

// Opción funcional con .catch()
const cargarCancionPromesa = (id) => {
  return pedirCancion(id).catch(() => null);
};
```
