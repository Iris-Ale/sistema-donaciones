// ============================================================
// VARIABLES GENERALES
// ============================================================

// Dirección de la API de Spring Boot. Todas las peticiones parten de aquí.
const URL_API = 'http://localhost:8081/api/donaciones';

// Nombres de los campos de una donación. Coinciden con los ids de los
// inputs del formulario (index.html) y con los atributos de la clase Donacion.
const camposDeDonacion = ['id', 'donante', 'monto', 'moneda', 'causa', 'metodo_pago', 'fecha'];

// Lista de donaciones que se está mostrando en la tabla en este momento.
let donacionesMostradas = [];

// Indica en qué modo está el formulario:
// false = se está registrando una donación nueva
// true  = se está modificando una donación que ya existe
let modoEdicion = false;


// ============================================================
// FUNCIONES AUXILIARES
// ============================================================

// Devuelve el elemento del HTML que tiene el id indicado.
function obtenerElemento(idDelElemento) {
  return document.getElementById(idDelElemento);
}

// Escribe un mensaje debajo del formulario.
// tipoDeMensaje puede ser 'ok' (verde) o 'err' (rojo), según los estilos del CSS.
function mostrarMensaje(texto, tipoDeMensaje) {
  obtenerElemento('msg').textContent = texto;
  obtenerElemento('msg').className = tipoDeMensaje;
}


// ============================================================
// CONSULTAR: pedir donaciones a la API y mostrarlas en la tabla
// ============================================================

async function consultarDonaciones(urlDeConsulta) {
  try {
    // Hace la petición GET y espera la respuesta del servidor.
    const respuesta = await fetch(urlDeConsulta);

    // Si el servidor respondió con un error (por ejemplo 500), avisa y termina.
    if (!respuesta.ok) {
      mostrarMensaje('Error del servidor (' + respuesta.status + ')', 'err');
      return;
    }

    // Lee la respuesta como texto. Puede venir vacía si se busca un ID que no existe.
    const textoRecibido = await respuesta.text();

    // Si hay texto lo convierte a objetos de JavaScript; si no, usa una lista vacía.
    let datosRecibidos = [];
    if (textoRecibido !== '') {
      datosRecibidos = JSON.parse(textoRecibido);
    }

    // La consulta general devuelve una lista, pero la búsqueda por ID devuelve
    // un solo objeto. Si no es lista, se mete en una lista de un elemento
    // para que la tabla siempre reciba el mismo tipo de dato.
    if (!Array.isArray(datosRecibidos)) {
      datosRecibidos = [datosRecibidos];
    }

    donacionesMostradas = datosRecibidos;
    dibujarTabla();
    mostrarMensaje('', '');
  } catch (error) {
    // Entra aquí si no hay conexión, por ejemplo si el servidor está apagado.
    mostrarMensaje('No se pudo conectar con el servidor.', 'err');
  }
}


// ============================================================
// MOSTRAR: dibujar la tabla con las donaciones
// ============================================================

function dibujarTabla() {
  let filasDeLaTabla = '';

  // Recorre cada donación y construye su fila en HTML.
  // "posicion" es el lugar de la donación dentro de la lista (0, 1, 2...).
  donacionesMostradas.forEach(function (donacion, posicion) {
    filasDeLaTabla += '<tr>'
      + '<td>' + donacion.id + '</td>'
      + '<td>' + donacion.donante + '</td>'
      + '<td class="num">' + donacion.monto + '</td>'
      + '<td>' + donacion.moneda + '</td>'
      + '<td>' + donacion.causa + '</td>'
      + '<td>' + donacion.metodo_pago + '</td>'
      + '<td>' + donacion.fecha + '</td>'
      + '<td class="row-actions">'
      // El botón Editar recibe la posición de la fila en la lista.
      + '<button class="sec sm" onclick="prepararEdicion(' + posicion + ')">Editar</button>'
      // El botón Eliminar recibe el id de la donación entre comillas simples.
      + '<button class="del sm" onclick="eliminarDonacion(\'' + donacion.id + '\')">Eliminar</button>'
      + '</td>'
      + '</tr>';
  });

  // Si no hay ninguna donación, muestra una fila con un aviso.
  if (filasDeLaTabla === '') {
    filasDeLaTabla = '<tr><td colspan="8" class="empty">No hay donaciones para mostrar.</td></tr>';
  }

  // Coloca todas las filas dentro del cuerpo de la tabla.
  obtenerElemento('tabla').innerHTML = filasDeLaTabla;
}


// ============================================================
// REGISTRAR o MODIFICAR: enviar el formulario a la API
// ============================================================

async function guardarDonacion() {
  // Crea un objeto con los valores que el usuario escribió en el formulario.
  // trim() quita los espacios sobrantes al inicio y al final.
  const donacion = {};
  for (const campo of camposDeDonacion) {
    donacion[campo] = obtenerElemento(campo).value.trim();
  }

  // Los inputs siempre entregan texto, pero el monto debe viajar como número.
  donacion.monto = Number(donacion.monto);

  // Si se está registrando y el ID quedó vacío, se quita del objeto
  // para que MongoDB genere uno automático en lugar de guardar un ID vacío.
  if (!modoEdicion && donacion.id === '') {
    delete donacion.id;
  }

  // Por defecto se registra con POST sobre la dirección base.
  let urlDeEnvio = URL_API;
  let metodoHttp = 'POST';

  // Si se está editando, se usa PUT y se agrega el id a la dirección.
  if (modoEdicion) {
    urlDeEnvio = URL_API + '/' + donacion.id;
    metodoHttp = 'PUT';
  }

  try {
    // Envía la donación como JSON.
    const respuesta = await fetch(urlDeEnvio, {
      method: metodoHttp,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(donacion)
    });

    // 400: el backend rechazó los datos (validaciones). Se muestran sus mensajes.
    if (respuesta.status === 400) {
      const erroresDeValidacion = await respuesta.json();
      mostrarMensaje(Object.values(erroresDeValidacion).join(' · '), 'err');
      return;
    }

    // 409: el ID ya existe (solo ocurre si el controller tiene esa validación).
    if (respuesta.status === 409) {
      mostrarMensaje('Ya existe una donación con ese ID.', 'err');
      return;
    }

    // Cualquier otro error del servidor.
    if (!respuesta.ok) {
      mostrarMensaje('Error del servidor (' + respuesta.status + ')', 'err');
      return;
    }

    // Todo salió bien: avisa, deja el formulario limpio y recarga la tabla.
    if (modoEdicion) {
      mostrarMensaje('Cambios guardados.', 'ok');
    } else {
      mostrarMensaje('Donación registrada.', 'ok');
    }
    limpiarFormulario();
    consultarDonaciones(URL_API);
  } catch (error) {
    mostrarMensaje('No se pudo conectar con el servidor.', 'err');
  }
}


// ============================================================
// EDITAR: pasar una donación de la tabla al formulario
// ============================================================

function prepararEdicion(posicion) {
  const donacion = donacionesMostradas[posicion];

  // Copia cada dato de la donación a su campo del formulario.
  for (const campo of camposDeDonacion) {
    obtenerElemento(campo).value = donacion[campo];
  }

  // El ID no se puede cambiar porque identifica a la donación.
  obtenerElemento('id').readOnly = true;

  // Cambia el formulario a modo "modificar".
  modoEdicion = true;
  obtenerElemento('form-title').textContent = 'Modificar donación ' + donacion.id;
  obtenerElemento('guardar').textContent = 'Guardar cambios';
  obtenerElemento('cancelar').hidden = false;
}


// ============================================================
// LIMPIAR: dejar el formulario listo para registrar
// ============================================================

function limpiarFormulario() {
  for (const campo of camposDeDonacion) {
    obtenerElemento(campo).value = '';
  }

  obtenerElemento('id').readOnly = false;

  // Regresa el formulario a modo "registrar".
  modoEdicion = false;
  obtenerElemento('form-title').textContent = 'Registrar donación';
  obtenerElemento('guardar').textContent = 'Registrar donación';
  obtenerElemento('cancelar').hidden = true;
}


// ============================================================
// ELIMINAR: borrar una donación
// ============================================================

async function eliminarDonacion(idDeLaDonacion) {
  // Pide confirmación. Si el usuario cancela, no se hace nada.
  const confirmado = confirm('¿Eliminar la donación ' + idDeLaDonacion + '?');
  if (!confirmado) {
    return;
  }

  await fetch(URL_API + '/' + idDeLaDonacion, { method: 'DELETE' });
  mostrarMensaje('Donación eliminada.', 'ok');
  consultarDonaciones(URL_API);
}


// ============================================================
// BOTONES: conectar cada botón del HTML con su función
// ============================================================

obtenerElemento('guardar').onclick = guardarDonacion;
obtenerElemento('cancelar').onclick = limpiarFormulario;

obtenerElemento('btn-todas').onclick = function () {
  consultarDonaciones(URL_API);
};

obtenerElemento('btn-id').onclick = function () {
  const idBuscado = obtenerElemento('buscar-id').value.trim();
  consultarDonaciones(URL_API + '/' + idBuscado);
};


// ============================================================
// INICIO: al abrir la página se muestran todas las donaciones
// ============================================================

consultarDonaciones(URL_API);