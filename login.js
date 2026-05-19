// ─── CURSOR CUSTOMIZADO ────────────────────────────────────────────────────────
const cursorDot  = document.createElement('div');
const cursorRing = document.createElement('div');
cursorDot.className  = 'cursor-dot';
cursorRing.className = 'cursor-ring';
document.body.appendChild(cursorDot);
document.body.appendChild(cursorRing);

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});
function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

document.querySelectorAll('a, button, label, .bf-item, .brand-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursorDot.classList.add('hover');
    cursorRing.classList.add('hover');
  });
  el.addEventListener('mouseleave', () => {
    cursorDot.classList.remove('hover');
    cursorRing.classList.remove('hover');
  });
});
document.addEventListener('mousedown', () => {
  cursorDot.classList.add('click');
  cursorRing.classList.add('click');
});
document.addEventListener('mouseup', () => {
  cursorDot.classList.remove('click');
  cursorRing.classList.remove('click');
});
document.addEventListener('mouseleave', () => {
  cursorDot.style.opacity  = '0';
  cursorRing.style.opacity = '0';
});
document.addEventListener('mouseenter', () => {
  cursorDot.style.opacity  = '1';
  cursorRing.style.opacity = '1';
});

// ─── TABS ─────────────────────────────────────────────────────────────────────
const tabs       = document.querySelectorAll('.tab');
const tabsWrapper = document.getElementById('authTabs');
const formLogin  = document.getElementById('formLogin');
const formCad    = document.getElementById('formCadastro');
const successMsg = document.getElementById('successMsg');

function switchTab(target) {
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === target));
  tabsWrapper.dataset.active = target;

  if (target === 'login') {
    formLogin.classList.remove('hidden');
    formCad.classList.add('hidden');
  } else {
    formCad.classList.remove('hidden');
    formLogin.classList.add('hidden');
  }
  successMsg.classList.add('hidden');
  clearAllErrors();
}

tabs.forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));

document.querySelectorAll('.link-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.switch));
});

if (window.location.hash === '#cadastro') switchTab('cadastro');

// ─── TOGGLE SENHA ──────────────────────────────────────────────────────────────
document.querySelectorAll('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    const isText = input.type === 'text';
    input.type = isText ? 'password' : 'text';
    btn.querySelector('.eye-show').classList.toggle('hidden', !isText);
    btn.querySelector('.eye-hide').classList.toggle('hidden', isText);
  });
});

// ─── ERROS ────────────────────────────────────────────────────────────────────
function showError(fieldId, msg) {
  const el = document.getElementById(fieldId);
  if (el) el.textContent = msg;
}
function clearError(fieldId) {
  const el = document.getElementById(fieldId);
  if (el) el.textContent = '';
}
function clearAllErrors() {
  document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  document.querySelectorAll('input').forEach(el => el.classList.remove('error', 'success'));
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function setInputState(input, valid) {
  input.classList.toggle('error', !valid);
  input.classList.toggle('success', valid);
}

// ─── FORÇA DA SENHA ────────────────────────────────────────────────────────────
const cadSenhaInput = document.getElementById('cadSenha');
const pwFill        = document.getElementById('pwFill');
const pwLabel       = document.getElementById('pwLabel');

const strengthLevels = [
  { pct: 0,   color: 'var(--red)',    label: 'Muito fraca' },
  { pct: 25,  color: 'var(--red)',    label: 'Fraca' },
  { pct: 50,  color: 'var(--orange)', label: 'Razoável' },
  { pct: 75,  color: 'var(--gold)',   label: 'Boa' },
  { pct: 100, color: 'var(--green)',  label: 'Forte' },
];

function calcStrength(pw) {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

if (cadSenhaInput) {
  cadSenhaInput.addEventListener('input', () => {
    const pw = cadSenhaInput.value;
    if (!pw) {
      pwFill.style.width = '0%';
      pwLabel.textContent = 'Força da senha';
      return;
    }
    const idx   = calcStrength(pw);
    const level = strengthLevels[idx];
    pwFill.style.width      = level.pct + '%';
    pwFill.style.background = level.color;
    pwLabel.textContent     = level.label;
  });
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const loginForm = document.getElementById('loginForm');
const loginBtn  = document.getElementById('loginBtn');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAllErrors();

  const email = loginForm.email.value.trim();
  const senha = loginForm.senha.value;
  let valid = true;

  if (!email || !validateEmail(email)) {
    showError('loginEmailErr', 'Informe um e-mail válido.');
    setInputState(loginForm.email, false); valid = false;
  } else {
    setInputState(loginForm.email, true);
  }

  if (!senha || senha.length < 6) {
    showError('loginSenhaErr', 'Senha deve ter pelo menos 6 caracteres.');
    setInputState(loginForm.senha, false); valid = false;
  } else {
    setInputState(loginForm.senha, true);
  }

  if (!valid) return;

  setLoading(loginBtn, true);
  await fakeDelay(1800);
  setLoading(loginBtn, false);
  alert(`✓ Login simulado!\nE-mail: ${email}\n\n(Integração com backend pendente)`);
});

// ─── CADASTRO ─────────────────────────────────────────────────────────────────
const cadastroForm = document.getElementById('cadastroForm');
const cadastroBtn  = document.getElementById('cadastroBtn');

cadastroForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAllErrors();

  const nome  = cadastroForm.nome.value.trim();
  const email = cadastroForm.email.value.trim();
  const senha = cadastroForm.senha.value;
  const conf  = cadastroForm.senha_conf.value;
  const terms = document.getElementById('acceptTerms').checked;
  let valid = true;

  if (!nome) {
    showError('cadNomeErr', 'Informe seu nome.');
    setInputState(document.getElementById('cadNome'), false); valid = false;
  } else {
    setInputState(document.getElementById('cadNome'), true);
  }

  if (!email || !validateEmail(email)) {
    showError('cadEmailErr', 'Informe um e-mail válido.');
    setInputState(document.getElementById('cadEmail'), false); valid = false;
  } else {
    setInputState(document.getElementById('cadEmail'), true);
  }

  if (!senha || senha.length < 8) {
    showError('cadSenhaErr', 'Senha deve ter pelo menos 8 caracteres.');
    setInputState(document.getElementById('cadSenha'), false); valid = false;
  } else {
    setInputState(document.getElementById('cadSenha'), true);
  }

  if (senha !== conf) {
    showError('cadSenhaConfErr', 'As senhas não coincidem.');
    setInputState(document.getElementById('cadSenhaConf'), false); valid = false;
  } else if (conf) {
    setInputState(document.getElementById('cadSenhaConf'), true);
  }

  if (!terms) {
    showError('termsErr', 'Você deve aceitar os termos para continuar.'); valid = false;
  }

  if (!valid) return;

  setLoading(cadastroBtn, true);
  await fakeDelay(2000);
  setLoading(cadastroBtn, false);

  formCad.classList.add('hidden');
  successMsg.classList.remove('hidden');
});

document.getElementById('goLogin').addEventListener('click', () => {
  successMsg.classList.add('hidden');
  switchTab('login');
});

// ─── ESQUECI SENHA ─────────────────────────────────────────────────────────────
const forgotLink = document.getElementById('forgotLink');
if (forgotLink) {
  forgotLink.addEventListener('click', (e) => {
    e.preventDefault();
    const email = loginForm.email.value.trim();
    if (!email || !validateEmail(email)) {
      showError('loginEmailErr', 'Preencha seu e-mail para recuperar a senha.');
      setInputState(loginForm.email, false);
    } else {
      alert(`📧 Link de recuperação enviado para:\n${email}\n\n(Integração com backend pendente)`);
    }
  });
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function setLoading(btn, loading) {
  btn.disabled = loading;
  btn.querySelector('.btn-text').classList.toggle('hidden', loading);
  btn.querySelector('.btn-loader').classList.toggle('hidden', !loading);
}
function fakeDelay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Validação blur e-mail
document.querySelectorAll('input[type="email"]').forEach(input => {
  input.addEventListener('blur', () => {
    if (input.value && !validateEmail(input.value)) {
      setInputState(input, false);
      const errId = input.id === 'loginEmail' ? 'loginEmailErr' : 'cadEmailErr';
      showError(errId, 'E-mail inválido.');
    } else if (input.value) {
      setInputState(input, true);
    }
  });
});

// Confirmação de senha em tempo real
document.querySelectorAll('input[type="password"]').forEach(input => {
  input.addEventListener('input', () => {
    if (input.id === 'cadSenhaConf') {
      const senha = document.getElementById('cadSenha')?.value;
      if (input.value && input.value !== senha) {
        setInputState(input, false);
        showError('cadSenhaConfErr', 'As senhas não coincidem.');
      } else if (input.value) {
        setInputState(input, true);
        clearError('cadSenhaConfErr');
      }
    }
  });
});