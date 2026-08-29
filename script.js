const URL_APPS_SCRIPT =
  "https://script.google.com/macros/s/AKfycbwgq27qAmbpfoflhlUgTByxgMogr85tzVYs6a1-HHVVrxoDmxok58rktPcxgiUks3elog/exec";

const inicioActividad = Date.now();

const respuestasCorrectas = {
  1: "falso",
  2: "verdadero",
  3: "b",
  4: "c",
  5: "b"
};

const textosOpciones = {
  1: {
    verdadero: "Verdadero",
    falso: "Falso"
  },

  2: {
    verdadero: "Verdadero",
    falso: "Falso"
  },

  3: {
    a: "Mostrar un sol",
    b: "Temperatura > 25 °C",
    c: "Para siempre",
    d: "Temperatura"
  },

  4: {
    a: "Se muestra el sol",
    b: "La condición es verdadera",
    c: "La acción no se ejecuta",
    d: "El programa se detiene"
  },

  5: {
    a: "SI luz > 50 → mostrar luna",
    b: "SI luz < 50 → mostrar luna",
    c: "SI mostrar luna → luz < 50",
    d: "SI luz = 50 → apagar"
  }
};

const devoluciones = {
  1: {
    verdadero:
      "La acción no se ejecuta siempre. En una estructura SI / ENTONCES, la acción solamente se realiza cuando la condición resulta verdadera.",

    falso:
      "Correcto. La acción solamente se ejecuta cuando la condición resulta verdadera."
  },

  2: {
    verdadero:
      "Correcto. Una condición lógica puede resultar verdadera o falsa según el valor que se esté evaluando.",

    falso:
      "La expresión temperatura > 25 depende del valor de temperatura. Por ejemplo, con 30 °C es verdadera y con 20 °C es falsa."
  },

  3: {
    a:
      "Mostrar un sol es la acción que realiza el programa cuando la condición se cumple. No es la condición.",

    b:
      "Correcto. La condición es temperatura > 25 °C, porque es la comparación que el programa evalúa.",

    c:
      "Para siempre permite comprobar repetidamente la condición, pero no es la condición.",

    d:
      "Temperatura es el dato utilizado. La condición aparece cuando ese dato se compara con otro valor: temperatura > 25."
  },

  4: {
    a:
      "20 no es mayor que 25. Por lo tanto, la condición es falsa y el sol no se muestra.",

    b:
      "La comparación 20 > 25 es falsa. Para que la condición fuera verdadera, la temperatura tendría que ser mayor que 25.",

    c:
      "Correcto. Como 20 no es mayor que 25, la condición resulta falsa y la acción no se ejecuta.",

    d:
      "Que la condición sea falsa no significa que el programa se detenga. Simplemente no se ejecuta la acción contenida en el bloque SI."
  },

  5: {
    a:
      "La consigna indica que la luna debe mostrarse cuando la luz sea menor que 50. En esta opción se usa el operador contrario.",

    b:
      "Correcto. SI luz < 50 → mostrar luna representa correctamente la condición y la acción.",

    c:
      "En una selección simple primero se plantea la condición y después la acción. En esta opción aparecen invertidas.",

    d:
      "La luna debe mostrarse cuando la luz sea menor que 50, no solamente cuando sea exactamente 50."
  }
};

const resultados = {};

document.querySelectorAll(".btn-responder").forEach((boton) => {
  boton.addEventListener("click", function () {
    const numero = this.dataset.numero;
    comprobarRespuesta(numero);
  });
});

function comprobarRespuesta(numero) {
  const seleccionada = document.querySelector(
    `input[name="p${numero}"]:checked`
  );

  const feedback =
    document.getElementById(`feedback${numero}`);

  const reflexion =
    document.getElementById(`reflexion${numero}`);

  if (!seleccionada) {
    feedback.className = "feedback incorrecto";
    feedback.textContent =
      "Seleccioná una respuesta antes de comprobar.";
    return;
  }

  const respuesta = seleccionada.value;
  const correcta = respuestasCorrectas[numero];
  const esCorrecta = respuesta === correcta;

  resultados[numero] = {
    codigoRespuesta: respuesta,
    textoRespuesta: textosOpciones[numero][respuesta],
    correcta: esCorrecta,
    codigoCorrecto: correcta,
    textoCorrecto: textosOpciones[numero][correcta],
    devolucion: devoluciones[numero][respuesta],
    reflexion: ""
  };

  feedback.textContent =
    devoluciones[numero][respuesta];

  if (esCorrecta) {
    feedback.className = "feedback correcto";
    reflexion.classList.add("oculto");
  } else {
    feedback.className = "feedback incorrecto";
    reflexion.classList.remove("oculto");
  }

  bloquearPregunta(numero);
}

function bloquearPregunta(numero) {
  const opciones = document.querySelectorAll(
    `input[name="p${numero}"]`
  );

  opciones.forEach((opcion) => {
    opcion.disabled = true;
  });

  const boton = document.querySelector(
    `.btn-responder[data-numero="${numero}"]`
  );

  boton.disabled = true;
  boton.textContent = "Respuesta registrada";
}

document
  .getElementById("formulario")
  .addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nombre =
      document.getElementById("nombre").value.trim();

    if (nombre === "") {
      alert("Ingresá tu nombre y apellido.");
      document.getElementById("nombre").focus();
      return;
    }

    for (let i = 1; i <= 5; i++) {
      if (!resultados[i]) {
        alert(
          `Todavía falta comprobar la pregunta ${i}.`
        );
        return;
      }

      if (!resultados[i].correcta) {
        const texto =
          document
            .getElementById(`texto${i}`)
            .value
            .trim();

        if (texto === "") {
          alert(
            `En la pregunta ${i}, explicá con tus palabras qué comprendiste después de leer la devolución.`
          );

          document
            .getElementById(`texto${i}`)
            .focus();

          return;
        }

        resultados[i].reflexion = texto;
      }
    }

    finalizarActividad(nombre);
  });

async function finalizarActividad(nombre) {
  let cantidadCorrectas = 0;
  let erroresIniciales = 0;
  let reflexionesRealizadas = 0;

  const preguntasConError = [];

  for (let i = 1; i <= 5; i++) {
    if (resultados[i].correcta) {
      cantidadCorrectas++;
    } else {
      erroresIniciales++;
      preguntasConError.push(`P${i}`);

      if (
        resultados[i].reflexion &&
        resultados[i].reflexion.trim() !== ""
      ) {
        reflexionesRealizadas++;
      }
    }
  }

  const porcentaje =
    Math.round(
      (cantidadCorrectas / 5) * 100
    );

  const tiempoRealizacion =
    Math.round(
      (Date.now() - inicioActividad) / 1000
    );

  const registro = {
    nombre: nombre,
    fecha: new Date().toLocaleString("es-UY"),
    respuestas: resultados,
    cantidadCorrectas: cantidadCorrectas,
    totalPreguntas: 5,
    porcentaje: porcentaje,
    erroresIniciales: erroresIniciales,
    reflexionesRealizadas: reflexionesRealizadas,
    preguntasConError: preguntasConError.join(", "),
    tiempoRealizacionSegundos: tiempoRealizacion,
    nivelRubrica: ""
  };

  const resultadoFinal =
    document.getElementById("resultadoFinal");

  const mensajeFinal =
    document.getElementById("mensajeFinal");

  const btnFinalizar =
    document.getElementById("btnFinalizar");

  btnFinalizar.disabled = true;
  btnFinalizar.textContent = "Guardando...";

  try {
    await fetch(URL_APPS_SCRIPT, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type":
          "text/plain;charset=utf-8"
      },
      body: JSON.stringify(registro)
    });

    mensajeFinal.innerHTML = `
      <strong>${nombre}</strong>, completaste la actividad.
      <br><br>

      Respondiste correctamente
      <strong>${cantidadCorrectas} de 5 preguntas</strong>.
      <br><br>

      Porcentaje de respuestas correctas:
      <strong>${porcentaje}%</strong>.
      <br><br>

      Si cometiste errores, tus explicaciones posteriores
      también fueron registradas como evidencia de aprendizaje.
    `;

    resultadoFinal.classList.remove("oculto");

    resultadoFinal.scrollIntoView({
      behavior: "smooth"
    });

    btnFinalizar.textContent =
      "Actividad finalizada";

  } catch (error) {
    console.error(error);

    alert(
      "No fue posible enviar las respuestas."
    );

    btnFinalizar.disabled = false;
    btnFinalizar.textContent =
      "Finalizar actividad";
  }
}