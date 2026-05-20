// Selección de elementos DOM
const registroForm = document.getElementById('registroForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirm');
const direccionInput = document.getElementById('direccion');
const comunaSelect = document.getElementById('comuna');
const telefonoInput = document.getElementById('telefono');
const webInput = document.getElementById('web');

const aficionInput = document.getElementById('aficionInput');
const addAficionBtn = document.getElementById('addAficion');
const aficionesListEl = document.getElementById('aficionesList');

const submitBtn = document.getElementById('submitBtn');
const successMsg = document.getElementById('successMsg');

// Spans de error
const errUsername = document.getElementById('err-username');
const errPassword = document.getElementById('err-password');
const errConfirm = document.getElementById('err-confirm');
const errDireccion = document.getElementById('err-direccion');
const errComuna = document.getElementById('err-comuna');
const errTelefono = document.getElementById('err-telefono');
const errWeb = document.getElementById('err-web');
const errAficiones = document.getElementById('err-aficiones');

// Estado
let aficiones = [];

/* ---------- Helpers de UI ---------- */
function showError(spanEl, msg) {
  spanEl.textContent = msg;
  spanEl.style.display = 'block';
}

function clearError(spanEl) {
  spanEl.textContent = '';
  spanEl.style.display = 'none';
}

/* ---------- Validaciones puras ---------- */
function isEmpty(str) {
  return str.trim().length === 0;
}

function validarUsername(u) {
  const s = u.trim();
  if (s.length === 0) return { ok: false, msg: 'Usuario obligatorio.' };
  if (s.length < 5 || s.length > 10) return { ok: false, msg: 'Usuario debe tener entre 5 y 10 caracteres.' };

  const first = s[0];
  const isLetter = (c) => (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z');
  const isDigit = (c) => (c >= '0' && c <= '9');

  if (!isLetter(first)) return { ok: false, msg: 'Usuario debe empezar con una letra (sin acentos).' };

  // encontrar primer dígito
  let indexFirstDigit = -1;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (isDigit(c)) {
      indexFirstDigit = i;
      break;
    }
    // si no es letra ni dígito => inválido (evita acentos y símbolos)
    if (!(isLetter(c))) return { ok: false, msg: 'Usuario solo puede contener letras y números; sin acentos ni símbolos.' };
  }

  if (indexFirstDigit === -1) {
    // todos letras: válido
    return { ok: true };
  } else {
    // desde indexFirstDigit hasta el final, todos deben ser dígitos
    for (let j = indexFirstDigit; j < s.length; j++) {
      if (!isDigit(s[j])) return { ok: false, msg: 'Si contiene números, estos deben estar al final sin letras intermedias.' };
    }
    return { ok: true };
  }
}

function validarPassword(p, username) {
  if (p.length === 0) return { ok: false, msg: 'Contraseña obligatoria.' };
  if (p.length < 3 || p.length > 6) return { ok: false, msg: 'Contraseña debe tener entre 3 y 6 caracteres.' };

  let tieneLetra = false;
  let tieneDigito = false;
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z')) tieneLetra = true;
    if (c >= '0' && c <= '9') tieneDigito = true;
  }
  if (!tieneLetra) return { ok: false, msg: 'La contraseña debe contener al menos una letra.' };
  if (!tieneDigito) return { ok: false, msg: 'La contraseña debe contener al menos un dígito.' };

  if (username && username.trim().length > 0) {
    if (p.toLowerCase().includes(username.trim().toLowerCase())) {
      return { ok: false, msg: 'La contraseña no puede contener el nombre de usuario.' };
    }
  }
  return { ok: true };
}

function validarConfirm(p, c) {
  if (c.length === 0) return { ok: false, msg: 'Confirmación obligatoria.' };
  if (p !== c) return { ok: false, msg: 'La confirmación no coincide.' };
  return { ok: true };
}

function validarTelefono(t) {
  let s = t.trim();
  if (s.length === 0) return { ok: false, msg: 'Teléfono obligatorio.' };
  if (s === '+') return { ok: false, msg: 'Teléfono inválido.' };

  if (s[0] === '+') s = s.slice(1);

  if (s.length < 8 || s.length > 12) return { ok: false, msg: 'El teléfono debe tener entre 8 y 12 dígitos.' };

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (!(c >= '0' && c <= '9')) return { ok: false, msg: 'El teléfono solo puede contener dígitos (o + al inicio).' };
  }
  return { ok: true };
}

function validarURL(url) {
  const v = url.trim();
  if (v.length === 0) return { ok: true }; // opcional: vacío válido
  try {
    const u = new URL(v);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      return { ok: false, msg: 'URL debe usar http o https.' };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, msg: 'URL inválida. Incluye http:// o https://.' };
  }
}

function validarAficiones(list) {
  if (!Array.isArray(list)) return { ok: false, msg: 'Aficiones inválidas.' };
  if (list.length < 2) return { ok: false, msg: 'Debes agregar al menos 2 aficiones.' };
  return { ok: true };
}

/* ---------- Aficiones: mover  ---------- */
function renderAficiones() {
  // limpiar lista
  aficionesListEl.innerHTML = '';
  aficiones.forEach((a, idx) => {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    const span = document.createElement('span');
    span.textContent = a; // usar textContent por seguridad
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm btn-outline-danger';
    btn.textContent = 'Eliminar';
    btn.addEventListener('click', () => removeAficion(idx));
    li.appendChild(span);
    li.appendChild(btn);
    aficionesListEl.appendChild(li);
  });
}

function addAficion() {
  const v = aficionInput.value.trim();
  clearError(errAficiones);
  if (v.length === 0) {
    showError(errAficiones, 'La afición no puede estar vacía.');
    return;
  }
  // comprobar duplicado (case-insensitive)
  const exists = aficiones.some(x => x.toLowerCase() === v.toLowerCase());
  if (exists) {
    showError(errAficiones, 'Esa afición ya fue agregada.');
    return;
  }
  aficiones.push(v);
  renderAficiones();
  aficionInput.value = '';
}

function removeAficion(index) {
  aficiones.splice(index, 1);
  renderAficiones();
}

/* ---------- validateForm ---------- */
function clearAllErrors() {
  [errUsername, errPassword, errConfirm, errDireccion, errComuna, errTelefono, errWeb, errAficiones].forEach(clearError);
}

function validateForm() {
  clearAllErrors();
  successMsg.style.display = 'none';
  let ok = true;

  const username = usernameInput.value;
  const password = passwordInput.value;
  const confirm = confirmInput.value;
  const direccion = direccionInput.value;
  const comuna = comunaSelect.value;
  const telefono = telefonoInput.value;
  const web = webInput.value;

  // Usuario
  const uRes = validarUsername(username);
  if (!uRes.ok) { showError(errUsername, uRes.msg); ok = false; }

  // Contraseña
  const pRes = validarPassword(password, username);
  if (!pRes.ok) { showError(errPassword, pRes.msg); ok = false; }

  // Confirmación
  const cRes = validarConfirm(password, confirm);
  if (!cRes.ok) { showError(errConfirm, cRes.msg); ok = false; }

  // Dirección
  if (isEmpty(direccion)) { showError(errDireccion, 'Dirección obligatoria.'); ok = false; }

  // Comuna
  if (comuna === '') { showError(errComuna, 'Debe seleccionar una comuna.'); ok = false; }

  // Teléfono
  const tRes = validarTelefono(telefono);
  if (!tRes.ok) { showError(errTelefono, tRes.msg); ok = false; }

  // Web
  const wRes = validarURL(web);
  if (!wRes.ok) { showError(errWeb, wRes.msg); ok = false; }

  // Aficiones
  const aRes = validarAficiones(aficiones);
  if (!aRes.ok) { showError(errAficiones, aRes.msg); ok = false; }

  return ok;
}

/* ---------- Eventos ---------- */
addAficionBtn.addEventListener('click', addAficion);

aficionInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addAficion();
  }
});

// Limpiar error al corregir campos
usernameInput.addEventListener('input', () => clearError(errUsername));
passwordInput.addEventListener('input', () => clearError(errPassword));
confirmInput.addEventListener('input', () => clearError(errConfirm));
direccionInput.addEventListener('input', () => clearError(errDireccion));
comunaSelect.addEventListener('change', () => clearError(errComuna));
telefonoInput.addEventListener('input', () => clearError(errTelefono));
webInput.addEventListener('input', () => clearError(errWeb));
aficionInput.addEventListener('input', () => clearError(errAficiones));

submitBtn.addEventListener('click', () => {
  const ok = validateForm();
  if (ok) {
    // Mostrar mensaje de éxito sin mostrar contraseñas ni datos sensibles
    successMsg.textContent = 'Registro válido. (Simulación de envío completada.)';
    successMsg.style.display = 'block';
    // Por seguridad, no devolver contraseñas ni imprimir datos sensibles en consola en producción.
    // Aquí puedes simular limpieza del formulario si lo deseas:
    // registroForm.reset(); aficiones = []; renderAficiones();
  } else {
    successMsg.style.display = 'none';
  }
});

/* ---------- inicialización ---------- */
renderAficiones();