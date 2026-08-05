/* ================= CREDENCIAIS DE DEMONSTRAÇÃO =================
   Usuários cadastrados (persistidos no localStorage).
   Admin padrão: admin / mercado123
================================================================== */
function getUsuarios(){
  let usuarios = JSON.parse(localStorage.getItem('mercado_usuarios') || '[]');
  // Garante que o admin padrão sempre exista
  if(!usuarios.find(u => u.username === 'admin')){
    usuarios.push({id: 1, username: 'admin', password: 'mercado123', role: 'admin', nome: 'Administrador'});
    localStorage.setItem('mercado_usuarios', JSON.stringify(usuarios));
  }
  return usuarios;
}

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
form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const usuario = document.getElementById('login-usuario').value.trim();
  const senha = inputSenha.value;
  const lembrar = document.getElementById('login-lembrar').checked;

  const usuarios = getUsuarios();
  const user = usuarios.find(u => u.username === usuario && u.password === senha);

  if(user){
    erroBox.classList.remove('show');
    sessionStorage.setItem('mercado_autenticado', 'true');
    sessionStorage.setItem('mercado_role', user.role);           // NOVO
    sessionStorage.setItem('mercado_user_nome', user.nome);     // NOVO
    sessionStorage.setItem('mercado_user_id', user.id);         // NOVO
    if(lembrar){
      localStorage.setItem('mercado_usuario_lembrado', usuario);
    } else {
      localStorage.removeItem('mercado_usuario_lembrado');
    }
    window.location.href = 'index.html';
  } else {
    erroBox.textContent = 'Usuário ou senha inválidos. Tente novamente.';
    erroBox.classList.add('show');
  }
});

/* Preenche o usuário lembrado, se existir */
window.addEventListener('DOMContentLoaded', ()=>{
  const lembrado = localStorage.getItem('mercado_usuario_lembrado');
  if(lembrado){
    document.getElementById('login-usuario').value = lembrado;
    document.getElementById('login-lembrar').checked = true;
  }
});