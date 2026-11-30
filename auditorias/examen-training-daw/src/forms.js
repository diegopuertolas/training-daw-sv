// EJERCICIO 1
function validateName(event) {
  const name = event.target.value.trim();
  const isValid = name.length > 8;

  setFeedback(event.target, isValid);
  return isValid;

  /*
  const name = event.target.value
    let bRet = false
    if(name !=null && name.length >8) {
        showElementWithClassName(event.target,"valid-feedback")
        hideElementWithClassName(event.target,"invalid-feedback")
        bRet = true
    }else{
        showElementWithClassName(event.target,"invalid-feedback")
        hideElementWithClassName(event.target,"valid-feedback")
    }
    console.log('validate name: ' + name);

    return bRet
  */
}

// EJERCICIO 2
function validateEmail(event) {
  const email = event.target.value.trim();
  const parts = email.split("@");

  let isValid = false;

  if (parts.length === 2 && !email.includes(" ")) {
    const user = parts[0];
    const domain = parts[1];
    const dotIndex = domain.lastIndexOf(".");

    if (user.length > 0 && dotIndex > 0 && dotIndex < domain.length - 1) {
      isValid = true;
    }
  }

  setFeedback(event.target, isValid);
  return isValid;

  /*
  const email = event.target.value
    let bRet = false
    if(email !=null && email.includes("@") && email.length >1 ) {
        let adelanteYAtras = email.split("@")
        if(adelanteYAtras[0].length>0 && adelanteYAtras[1].length>0){
            showElementWithClassName(event.target,"valid-feedback")
            hideElementWithClassName(event.target,"invalid-feedback")
            bRet = true
        }else{
            showElementWithClassName(event.target,"invalid-feedback")
            hideElementWithClassName(event.target,"valid-feedback")
        }
    }else{
        showElementWithClassName(event.target,"invalid-feedback")
        hideElementWithClassName(event.target,"valid-feedback")
    }
    return bRet
  */
}

// EJERCICIO 3
const handleFillCountry = _.debounce((event) => {
  const searchBox = event.target.parentNode.getElementsByClassName('search-box')[0];
  searchBox.style.display = 'initial';
  searchBox.innerHTML = '';

  const inputText = event.target.value.toLowerCase();

  for (const country of countryList) {
    if (country.toLowerCase().includes(inputText)) {
      const row = document.createElement('div');
      row.innerText = country;
      row.onclick = selectCountry;
      searchBox.appendChild(row);
    }
  }

  /*

    const node = ev.target.parentNode.getElementsByClassName('search-box')[0]
    node.style.display = 'initial'
    node.innerHTML = ''

    let inputText = ev.target.value.toLowerCase()
    console.log(`search for ${inputText}`);

    for (let country of countryList) {
        let row = document.createElement('div')
        //Le he metido este if
        if(country.toLowerCase().includes(inputText.toLowerCase())){
            row.innerText = country
            
            row.onclick = selectCountry
            node.appendChild(row)
        }
    }
  */
}, 300);

// EJERCICIO 4
function validatePassword(event) {
  const password = event.target.value;

  let hasLower = false;
  let hasUpper = false;
  let hasNumber = false;

  if (password.length > 8) {
    for (const char of password) {
      if (char >= "a" && char <= "z") hasLower = true;
      else if (char >= "A" && char <= "Z") hasUpper = true;
      else if (char >= "0" && char <= "9") hasNumber = true;
    }
  }

  const isValid = hasLower && hasUpper && hasNumber;

  setFeedback(event.target, isValid);
  return isValid;

  /*
  let mayusculas = "QWERTYUIOPASDFGHJKLZXCVBNMK"
  let minusculas = "qwertyuiopasdfghjklzxcvbnm"
  let numeros = "1234567890"
  const password = event.target.value
  
  let tieneMinuscula = false
  let tieneMayuscula = false
  let tieneNumero = false

  if (password != null && password.length >8){
      for (let i = 0; i < password.length; i++) {
          const letra = password[i];
          Primero comprobamos que tenga Mayuscula
          for (let e = 0; e < mayusculas.length; e++) {
            const letraMayus = mayusculas[e];
            if ( letra.includes(letraMayus))tieneMayuscula=true
          }
          Comprobamos que tenga minuscula
          for (let e = 0; e < minusculas.length; e++) {
            const letraMinuscula = minusculas[e];
            if ( letra.includes(letraMinuscula))tieneMinuscula=true
          }
          Comprobamos que tenga numero
          for (let e = 0; e < numeros.length; e++) {
            const letraNumero = numeros[e];
            if( letra.includes(letraNumero))tieneNumero=true
          }
      }
  }
  let estaBien = tieneMayuscula && tieneMinuscula && tieneNumero
  if (estaBien) {
    showElementWithClassName(event.target,"valid-feedback")
    hideElementWithClassName(event.target,"invalid-feedback")
  } else {
    showElementWithClassName(event.target,"invalid-feedback")
    hideElementWithClassName(event.target,"valid-feedback")
  }
  return estaBien
  */
}

// EJERCICIO 5
function register(event) {
  event.preventDefault();

  const form = document.forms[0];
  const validName = validateName({ target: form.name });
  const validEmail = validateEmail({ target: form.email });
  const validCountry = form.country.value.trim() !== "";
  const validPassword = validatePassword({ target: form.password });

  const selectedGender = document.querySelector('input[name="gender"]:checked');
  const validGender = selectedGender !== null;
  const isConfirmed = document.getElementById('invalidCheck').checked;

  setFeedback(form.country, validCountry);

  if (validName && validEmail && validCountry && validPassword && validGender && isConfirmed) {
    fetch('http://localhost:3000/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        country: form.country.value.trim(),
        password: form.password.value,
        gender: selectedGender.id
      })
    });
  }

  return false;

  /*
  let casillas = document.getElementsByTagName("input")
    let tieneBuenNombre = false
    let tieneBuenEmail = false
    let tieneBuenCountry = false
    let tieneBuenPassword = false
    let tieneGeneroMarcado = false
    let allDataCorrect = false
    // console.log(casillas);
    for (let i = 0; i < casillas.length; i++) {
        const element = casillas[i];
        console.log(element);
        try {
            
        
        switch (element.attributes.name.value) {
            case "name":
                console.log("Cogio el nombre");
                const name = element.value
                tieneBuenNombre = name !=null && name.length >8
            break;
            case "email":
                // check if email is fullfiled
                const email = element.value
                if(email !=null && email.includes("@") && email.length >1){
                    let adelanteYAtras = email.split("@")
                    if(adelanteYAtras[0].length>0 && adelanteYAtras[1].length>0){
                        tieneBuenEmail = true
                    }
                }
            break;
            case "country":
                tieneBuenCountry = element.value != null && element.value !== "" 
            break;
            case "password":
                // check if password is fullfiled
                const password = element.value
                let mayusculas = "QWERTYUIOPASDFGHJKLZXCVBNMK"
                let minusculas = "qwertyuiopasdfghjklzxcvbnm"
                let numeros = "1234567890"
                
                let tieneMinuscula = false
                let tieneMayuscula = false
                let tieneNumero = false

                if(password != null && password.length >8){
                    for (let i = 0; i < password.length; i++) {
                        const letra = password[i];
                        //Primero comprobamos que tenga Mayuscula
                        for (let e = 0; e < mayusculas.length; e++) {
                            const letraMayus = mayusculas[e];
                            if( letra.includes(letraMayus))tieneMayuscula=true
                        }
                        //Comprobamos que tenga minuscula
                        for (let e = 0; e < minusculas.length; e++) {
                            const letraMinuscula = minusculas[e];
                            if( letra.includes(letraMinuscula))tieneMinuscula=true
                        }
                        //Comprobamos que tenga numero
                        for (let e = 0; e < numeros.length; e++) {
                            const letraNumero = numeros[e];
                            if( letra.includes(letraNumero))tieneNumero=true
                        }
                    }
                }
                tieneBuenPassword = tieneMayuscula && tieneMinuscula && tieneNumero
            break;
            case "gender":
                // check if gender is selected
                if(!tieneGeneroMarcado) tieneGeneroMarcado = element.checked
                console.log(tieneGeneroMarcado);
            break;

            default:
                //En un switch no funcionan los undefined, asi que saltara al catch
                //Si, es un puraco cojonudo
                allDataCorrect = element.checked
                break;
            }
        } catch (error) {
            allDataCorrect = element.checked
        }
  */
}

// Utility Functions
function setFeedback(input, isValid) {
  if (isValid) {
    showElementWithClassName(input, "valid-feedback");
    hideElementWithClassName(input, "invalid-feedback");
  } else {
    showElementWithClassName(input, "invalid-feedback");
    hideElementWithClassName(input, "valid-feedback");
  }
}

function showElementWithClassName(node, className) {
  node.parentNode.getElementsByClassName(className)[0].style.display = 'initial';
}

function hideElementWithClassName(node, className) {
  node.parentNode.getElementsByClassName(className)[0].style.display = 'none';
}

function selectCountry(event) {
  document.forms[0].country.value = event.target.innerText;

  const node = document.getElementsByClassName('search-box')[0];
  node.style.display = 'none';
  node.innerHTML = '';
}

function init() {
  let items = document.getElementsByClassName('valid-feedback');
  for (const item of items) {
    item.style.display = 'none';
  }
  items = document.getElementsByClassName('invalid-feedback');
  for (const item of items) {
    item.style.display = 'none';
  }

  document.getElementsByClassName('search-box')[0].style.display = 'none';
}

init();