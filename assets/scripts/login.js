
$(document).ready(function () {
    estadoSesion();
    buttonRegister();
    buttoniniciodesesion();
    validarLogin();
    validarRegistro();
    
});

function estadoSesion(){
    let sesion = localStorage.getItem("sesionActiva");
    if(sesion){
        $('#sesion').text("Cerrar sesión");
        window.location.href = "/assets/page/catalogo.html";
    }
}
function buttonRegister(){
    $('#registro').click(() => {
        $('.login').fadeOut(300, function () {
            $('.register').fadeIn(300);
        });
        $('#iniciodesesion').fadeIn(300);
        $('#registro').fadeOut(300);
    });
    
}

function buttoniniciodesesion(){
    $('#iniciodesesion').click(() => {
        $('.register').fadeOut(300, function () {
            $('.login').fadeIn(300);
        });
        $('#iniciodesesion').fadeOut(300);
        $('#registro').fadeIn(300);
    });
     

}

function validarLogin(){
    
        $('#loginForm').submit((e) => {
            e.preventDefault();
            let emailLogin = $('#emailLogin').val();
            let passwordLogin = $('#passwordLogin').val();
            if (emailLogin === "" || passwordLogin === "") {
                alert("Por favor, completa todos los campos.");
            } else {
                if(validarEmail(emailLogin) && validarPassword(passwordLogin)){
                    enviarFormularioLogin(emailLogin, passwordLogin);
                }else{
                     alert("Email o contraseña invalidos");
                }
                
            }
           
          
    });
    
}

function validarRegistro(){
    
        $('#registerForm').submit((e) => {
            e.preventDefault();
            let nameRegister = $('#nameRegister').val().trim();
            let emailRegister = $('#emailRegister').val().toLowerCase().trim();
            let passwordRegister = $('#passwordRegister').val().trim();
            if (emailRegister === "" || passwordRegister === "" || nameRegister ==="") {
                alert("Por favor, completa todos los campos.");
            } else {
                if(validarEmail(emailRegister) && validarPassword(passwordRegister)){
                    enviarFormularioRegistro(emailRegister, passwordRegister, nameRegister);
                }else{
                     alert("Email o contraseña Invalidos");
                }
                
            }
    });
    
}
async function enviarFormularioLogin(emailLogin, passwordLogin) {
    const btn =$('#loginForm :input').prop('disabled', true);
    $("#loadingModal").show();
try {
    const response = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: emailLogin,
            password: passwordLogin
            
        })
    });

    if (response.ok) {
        const data = await response.json();
        console.log("Respuesta del servidor:", JSON.stringify(data));
        //Guardo sesion
        localStorage.setItem("sesionActiva",JSON.stringify(data)); 
        $("#loadingModal").hide().delay(15000).fadeOut(300);
       
        window.location.href = "/assets/page/catalogo.html";
    } else {
        $("#loadingModal").hide();
        throw new Error("Hubo un error en la petición");
    }
    
}catch (error) {
    $("#loadingModal").hide();
    alert("No se pudo Iniciar sesión con tus credenciales: " + error);
    btn.prop('disabled', false); // 🔓 Reactiva el botón si falla
}

}

async function enviarFormularioRegistro(emailRegister, passwordRegister, nameRegister) {
    const btn =$('#registerForm :input').prop('disabled', true);
    $("#loadingModal").show();
try {
    const response = await fetch("http://localhost:8000/auth/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: nameRegister,
            email: emailRegister,
            password: passwordRegister
            
        })
    });

    if (response.ok) {
        const data = await response.json();
        console.log("Respuesta del servidor:", data);
        //Guardo sesion
        localStorage.setItem("sesionActiva",JSON.stringify(data)); 
        $("#loadingModal").hide().delay(15000).fadeOut(300);
        window.location.href = "/assets/page/catalogo.html";
    } else {
        $("#loadingModal").hide();
        throw new Error("Hubo un error en la petición");
    }
    
}catch (error) {
    $("#loadingModal").hide();
    alert("No se pudo registrar el usuario: " + error);
    btn.prop('disabled', false); // 🔓 Reactiva el botón si falla
}

}

function validarEmail(emailLogin){
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
     return regex.test(emailLogin);
}

function validarPassword(passwordLogin) {
    const regex = /^(?=(?:.*\d){3,})(?=.*[A-Z])[A-Za-z\d]{1,10}$/; //10 caracteres, al menos 1 mayúscula y 3 números
    return regex.test(passwordLogin);
  }
