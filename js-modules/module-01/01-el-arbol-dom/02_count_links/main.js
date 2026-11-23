// Unidad: El árbol DOM
// Abre index.html y calcula, mostrándolo con console.log:

// 1. El número de enlaces de la página.
//    Valor esperado: 7
console.log(document.querySelectorAll('a').length);

// 2. La dirección (href) del penúltimo enlace.
//    Valor esperado: http://prueba4/
const enlaces = document.querySelectorAll('a');
console.log(enlaces[enlaces.length - 2].getAttribute('href'));

// 3. El número de enlaces que apuntan exactamente a http://prueba/
//    Valor esperado: 3
//    Pista: un selector de atributo, a[href="..."], o filter sobre un array.
//    Ojo: la propiedad href puede devolver la URL normalizada; getAttribute('href')
//    devuelve lo que está escrito en el HTML.
console.log(document.querySelectorAll('a[href="http://prueba/"]').length);


// 4. El número de enlaces del tercer párrafo.
//    Valor esperado: 3
//    Pista: selecciona primero el párrafo y busca dentro de él.
console.log(document.querySelectorAll('p')[2].querySelectorAll('a').length);
