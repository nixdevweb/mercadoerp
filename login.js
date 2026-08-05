/* ================= CREDENCIAIS DE DEMONSTRAÇÃO =================
   Login via API para o servidor Node.js
================================================================== */

const form = document.getElementById('login-form');
const erroBox = document.getElementById('login-erro');
const inputSenha = document.getElementById('login-senha');
const btnToggleSenha = document.getElementById('toggle-senha');

/* Mostrar/ocultar senha */
btnToggleSenha.addEventListener('click', ()=>{
  const isPassword = inputSenha.type === 'password';
  inputSenha.type = isPassword ? 'text' : 'password';
  btnToggleSenha.textContent = isPassword ? '🙈' : '👁';
});

/* Envio do formulário */
form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const usuario = document.getElementById('login-usuario').value.trim();
  const senha = inputSenha.value;
  const lembrar = document.getElementById('login-lembrar').checked;

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, senha })
    });

    const data = await response.json();

    if (response.ok && data.sucesso) {
      erroBox.classList.remove('show');
      
      // Salvar dados do usuário no sessionStorage
      sessionStorage.setItem('mercado_autenticado', 'true');
      sessionStorage.setItem('mercado_role', data.usuario.role);
      sessionStorage.setItem('mercado_user_nome', data.usuario.nome);
      sessionStorage.setItem('mercado_user_id', data.usuario.id);
      
      if (lembrar) {
        localStorage.setItem('mercado_usuario_lembrado', usuario);
      } else {
        localStorage.removeItem('mercado_usuario_lembrado');
      }
      
      window.location.href = '/';
    } else {
      erroBox.textContent = data.erro || 'Usuário ou senha inválidos.';
      erroBox.classList.add('show');
    }
  } catch (error) {
    erroBox.textContent = 'Erro de conexão com o servidor.';
    erroBox.classList.add('show');
  }
});

/* Preenche o usuário lembrado, se existir */
window.addEventListener('DOMContentLoaded', ()=>{
  const lembrado = localStorage.getItem('mercado_usuario_lembrado');
  if (lembrado) {
    document.getElementById('login-usuario').value = lembrado;
    document.getElementById('login-lembrar').checked = true;
  }
});