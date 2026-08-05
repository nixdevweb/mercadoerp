/* ================= ACESSO ================= */
if(sessionStorage.getItem('mercado_autenticado') !== 'true'){ window.location.href = 'login.html'; }
const currentUserRole = sessionStorage.getItem('mercado_role') || 'user';
const currentUserName = sessionStorage.getItem('mercado_user_nome') || 'Usuário';
const currentUserId = Number(sessionStorage.getItem('mercado_user_id')) || 0;
const isAdmin = currentUserRole === 'admin';

function sair(){ sessionStorage.clear(); window.location.href = 'login.html'; }
function set(id,v){ const e=document.getElementById(id); if(e) e.textContent=v; }
function irPara(page){ const b=document.querySelector('.nav-item[data-page="'+page+'"]'); if(b) b.click(); }

/* ================= USUÁRIOS ================= */
function getUsuarios(){
  let u = JSON.parse(localStorage.getItem('mercado_usuarios')||'[]');
  if(!u.find(x=>x.username==='admin')){
    u.push({id:1,username:'admin',password:'mercado123',role:'admin',nome:'Administrador'});
    localStorage.setItem('mercado_usuarios',JSON.stringify(u));
  }
  return u;
}
function saveUsuarios(u){ localStorage.setItem('mercado_usuarios', JSON.stringify(u)); }
let seqUser = Math.max(0,...getUsuarios().map(u=>u.id))+1;

function openUsuarioModal(id){
  set('modal-usuario-titulo', id?'Editar usuário':'Novo usuário');
  const u = getUsuarios();
  if(id){
    const x=u.find(y=>y.id===Number(id)); if(!x) return;
    document.getElementById('user-id').value=x.id;
    document.getElementById('user-nome').value=x.nome;
    document.getElementById('user-username').value=x.username;
    document.getElementById('user-password').value='';
    document.getElementById('user-role').value=x.role;
  } else {
    ['user-id','user-nome','user-username','user-password'].forEach(i=>document.getElementById(i).value='');
    document.getElementById('user-role').value='user';
  }
  document.getElementById('modal-usuario').classList.add('show');
}
function salvarUsuario(){
  const u=getUsuarios(), id=document.getElementById('user-id').value;
  const nome=document.getElementById('user-nome').value.trim();
  const username=document.getElementById('user-username').value.trim().toLowerCase();
  const password=document.getElementById('user-password').value;
  const role=document.getElementById('user-role').value;
  if(!nome||!username){ alert('Informe nome e login.'); return; }
  if(!id&&!password){ alert('Informe senha.'); return; }
  if(u.find(x=>x.username===username&&(!id||x.id!==Number(id)))){ alert('Login já existe.'); return; }
  if(id){
    const i=u.findIndex(x=>x.id===Number(id));
    if(i>=0){ u[i].nome=nome; u[i].username=username; u[i].role=role; if(password) u[i].password=password; }
  } else u.push({id:seqUser++,nome,username,password,role});
  saveUsuarios(u); closeModal('modal-usuario'); renderUsuarios();
}
function excluirUsuario(id){
  if(Number(id)===currentUserId){ alert('Não pode excluir o usuário conectado.'); return; }
  const a=getUsuarios().find(x=>x.id===Number(id));
  if(a&&a.username==='admin'){ alert('Admin padrão não pode ser excluído.'); return; }
  if(!confirm('Excluir usuário?')) return;
  saveUsuarios(getUsuarios().filter(x=>x.id!==Number(id))); renderUsuarios();
}
function renderUsuarios(){
  const el=document.getElementById('tbl-usuarios'); if(!el) return;
  el.innerHTML=getUsuarios().map(u=>`<tr><td>${u.id}</td><td><b>${u.nome}</b></td><td>${u.username}</td>
    <td><span class="tag ${u.role==='admin'?'admin':'user'}">${u.role==='admin'?'ADMINISTRADOR':'OPERADOR'}</span></td>
    <td><button class="btn secondary small" onclick="openUsuarioModal(${u.id})">Editar</button>
    ${u.username!=='admin'?`<button class="btn danger small" onclick="excluirUsuario(${u.id})">Excluir</button>`:''}</td></tr>`).join('');
}

/* ================= PERMISSÕES / CHROME ================= */
function aplicarPermissoes(){
  const ui=document.getElementById('user-info');
  if(ui) ui.innerHTML=`<div class="user-info-box"><div class="nome">${currentUserName}</div><div class="role">${isAdmin?'Administrador':'Operador de Caixa'}</div></div>`;
  set('sb-user', currentUserName.toUpperCase());
  set('sb-grupo', isAdmin?'ADMINISTRADOR':'OPERADOR DE CAIXA');
  if(!isAdmin){
    document.querySelectorAll('.nav-item.admin-only').forEach(el=>el.style.display='none');
    document.querySelectorAll('.page.admin-only').forEach(el=>el.style.display='none');
    document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
    const b=document.querySelector('.nav-item[data-page="pdv"]'); if(b) b.classList.add('active');
    const p=document.getElementById('page-pdv'); if(p){ p.classList.add('active'); p.style.display='block'; }
  } else {
    const b=document.querySelector('.nav-item[data-page="dashboard"]'); if(b) b.classList.add('active');
    const p=document.getElementById('page-dashboard'); if(p) p.classList.add('active');
  }
}

/* ================= DADOS + PERSISTÊNCIA ================= */
const addDias=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);};
function hojeStr(){ return new Date().toISOString().slice(0,10); }

let seq={produto:4,fornecedor:3,entrada:1,venda:1};
let fornecedores=[
  {id:1,razao:"Distribuidora Grão Bom Ltda",cnpj:"12.345.678/0001-90",telefone:"(11) 4002-1234",email:"contato@graobom.com.br",contato:"Marcos Lima"},
  {id:2,razao:"Óleos & Cia Comércio Ltda",cnpj:"98.765.432/0001-11",telefone:"(11) 4003-5566",email:"vendas@oleosecia.com.br",contato:"Fernanda Souza"}];
let produtos=[
  {id:1,codigo:"001",barras:"7891000100103",descricao:"Arroz 5kg",categoria:"Mercearia",fornecedorId:1,precoCompra:20,precoVenda:28,estoque:43,estoqueMinimo:10,lote:'L101',validade:addDias(180)},
  {id:2,codigo:"002",barras:"7891000100202",descricao:"Feijão 1kg",categoria:"Mercearia",fornecedorId:1,precoCompra:6,precoVenda:9.5,estoque:8,estoqueMinimo:10,lote:'L202',validade:addDias(90)},
  {id:3,codigo:"003",barras:"7891000100301",descricao:"Óleo 900ml",categoria:"Mercearia",fornecedorId:2,precoCompra:5.5,precoVenda:8.2,estoque:5,estoqueMinimo:12,lote:'L303',validade:addDias(12)}];
let entradas=[{id:1,produtoId:1,fornecedorId:1,quantidade:15,valor:300,lote:'L101',validade:addDias(180),data:hojeStr()}];
let vendas=[], movEstoque=[], historicoCaixas=[], caixaAtual=null;
let currentPay="Dinheiro", cart=[];

const fmt=v=>"R$ "+Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const num=v=>Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const produtoById=id=>produtos.find(p=>p.id===Number(id));
const fornecedorById=id=>fornecedores.find(f=>f.id===Number(id));
const produtoByBarras=c=>produtos.find(p=>(p.barras||'').trim()===String(c).trim());

function carregarDados(){
  try{
    const r=localStorage.getItem('mercado_dados_v1'); if(!r) return;
    const d=JSON.parse(r);
    if(d.produtos) produtos=d.produtos;
    if(d.fornecedores) fornecedores=d.fornecedores;
    if(d.entradas) entradas=d.entradas;
    if(d.vendas) vendas=d.vendas;
    if(d.movEstoque) movEstoque=d.movEstoque;
    if(d.historicoCaixas) historicoCaixas=d.historicoCaixas;
    if(d.caixaAtual!==undefined) caixaAtual=d.caixaAtual;
    if(d.seq) seq=d.seq;
  }catch(e){}
}
function persistir(){
  try{ localStorage.setItem('mercado_dados_v1', JSON.stringify({produtos,fornecedores,entradas,vendas,movEstoque,historicoCaixas,caixaAtual,seq})); }catch(e){}
}
function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function getCartInfo(item){
  if(item.tipo==='produto'){
    const p=produtoById(item.produtoId);
    if(!p) return {descricao:'Removido',precoVenda:0,precoCompra:0,barras:null,estoque:0,codigo:'—'};
    return {descricao:p.descricao,precoVenda:p.precoVenda,precoCompra:p.precoCompra,barras:p.barras,estoque:p.estoque,codigo:p.codigo};
  }
  return {descricao:item.descricao||'Diversos',precoVenda:item.valorUnitario,precoCompra:0,barras:null,estoque:Infinity,codigo:'—'};
}
function calcularTotalCarrinho(){ return cart.reduce((s,c)=>s+getCartInfo(c).precoVenda*c.quantidade,0); }
function calcularDesconto(sub){
  const v=parseFloat(document.getElementById('pdv-desconto')?.value)||0;
  const t=document.getElementById('pdv-desconto-tipo')?.value||'R$';
  let d=t==='%'?sub*v/100:v;
  return Math.min(Math.max(d,0),sub);
}
function totalComDesconto(){ const s=calcularTotalCarrinho(); return s-calcularDesconto(s); }

/* ================= NAVEGAÇÃO ================= */
document.querySelectorAll('.nav-item').forEach(btn=>{
  btn.addEventListener('click',()=>{
    if(!isAdmin&&btn.classList.contains('admin-only')){ alert('Acesso negado.'); return; }
    document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    const pg=document.getElementById('page-'+btn.dataset.page); if(pg) pg.classList.add('active');
    refreshAll();
    if(btn.dataset.page==='pdv'){ focusScanner(); checarCaixa(); }
  });
});
function fillFornecedorSelects(){
  const o=fornecedores.map(f=>`<option value="${f.id}">${f.razao}</option>`).join('');
  ['prod-fornecedor','entrada-fornecedor'].forEach(id=>{const e=document.getElementById(id); if(e) e.innerHTML=o||'<option value="">Nenhum</option>';});
}
function fillProdutoSelects(){
  const o=produtos.map(p=>`<option value="${p.id}">${p.codigo} — ${p.descricao} (${p.estoque})</option>`).join('');
  const e=document.getElementById('entrada-produto'); if(e) e.innerHTML=o||'<option value="">Nenhum</option>';
}

/* ================= PRODUTOS ================= */
function openProdutoModal(id){
  if(!isAdmin) return;
  fillFornecedorSelects();
  set('modal-produto-titulo', id?'Editar produto':'Novo produto');
  if(id){
    const p=produtoById(id);
    document.getElementById('prod-id').value=p.id;
    document.getElementById('prod-codigo').value=p.codigo;
    document.getElementById('prod-barras').value=p.barras;
    document.getElementById('prod-descricao').value=p.descricao;
    document.getElementById('prod-categoria').value=p.categoria;
    document.getElementById('prod-fornecedor').value=p.fornecedorId;
    document.getElementById('prod-preco-compra').value=p.precoCompra;
    document.getElementById('prod-preco-venda').value=p.precoVenda;
    document.getElementById('prod-estoque').value=p.estoque;
    document.getElementById('prod-estoque-min').value=p.estoqueMinimo;
    document.getElementById('prod-lote').value=p.lote||'';
    document.getElementById('prod-validade').value=p.validade||'';
  } else {
    ['prod-id','prod-codigo','prod-barras','prod-descricao','prod-categoria','prod-preco-compra','prod-preco-venda','prod-estoque','prod-estoque-min','prod-lote','prod-validade'].forEach(i=>document.getElementById(i).value='');
  }
  document.getElementById('modal-produto').classList.add('show');
}
function closeModal(id){ const e=document.getElementById(id); if(e) e.classList.remove('show'); }
function salvarProduto(){
  if(!isAdmin) return;
  const id=document.getElementById('prod-id').value;
  const codigo=document.getElementById('prod-codigo').value.trim();
  const descricao=document.getElementById('prod-descricao').value.trim();
  if(!codigo||!descricao){ alert('Informe código e descrição.'); return; }
  const d={
    codigo, barras:document.getElementById('prod-barras').value.trim(),
    descricao, categoria:document.getElementById('prod-categoria').value.trim(),
    fornecedorId:Number(document.getElementById('prod-fornecedor').value)||null,
    precoCompra:parseFloat(document.getElementById('prod-preco-compra').value)||0,
    precoVenda:parseFloat(document.getElementById('prod-preco-venda').value)||0,
    estoque:parseInt(document.getElementById('prod-estoque').value)||0,
    estoqueMinimo:parseInt(document.getElementById('prod-estoque-min').value)||0,
    lote:document.getElementById('prod-lote').value.trim(),
    validade:document.getElementById('prod-validade').value
  };
  if(id) Object.assign(produtoById(id),d); else produtos.push({id:seq.produto++,...d});
  closeModal('modal-produto'); refreshAll();
}
function excluirProduto(id){ if(!isAdmin||!confirm('Excluir produto?')) return; produtos=produtos.filter(p=>p.id!==Number(id)); refreshAll(); }
function renderProdutos(){
  const el=document.getElementById('tbl-produtos'); if(!el) return;
  const b=(document.getElementById('busca-produto')?.value||'').toLowerCase();
  el.innerHTML=produtos.filter(p=>!b||p.codigo.toLowerCase().includes(b)||p.descricao.toLowerCase().includes(b)).map(p=>{
    const f=fornecedorById(p.fornecedorId), dv=diasValidade(p.validade);
    return `<tr><td>${p.codigo}</td><td>${p.barras||'—'}</td><td>${p.descricao}</td><td>${p.categoria||'—'}</td><td>${f?f.razao:'—'}</td>
      <td class="num">${fmt(p.precoCompra)}</td><td class="num">${fmt(p.precoVenda)}</td><td class="num">${p.estoque}</td><td class="num">${p.estoqueMinimo}</td>
      <td>${p.validade?`${p.validade.split('-').reverse().join('/')} <span class="tag ${dv<0?'low':dv<=15?'mid':'ok'}">${dv}d</span>`:'—'}</td>
      <td><button class="btn secondary small" onclick="openProdutoModal(${p.id})">Editar</button> <button class="btn danger small" onclick="excluirProduto(${p.id})">Excluir</button></td></tr>`;
  }).join('')||`<tr><td colspan="11" class="empty">Nenhum produto.</td></tr>`;
}

/* ================= FORNECEDORES ================= */
function openFornecedorModal(id){
  if(!isAdmin) return;
  set('modal-fornecedor-titulo', id?'Editar fornecedor':'Novo fornecedor');
  if(id){
    const f=fornecedorById(id);
    document.getElementById('forn-id').value=f.id;
    document.getElementById('forn-razao').value=f.razao;
    document.getElementById('forn-cnpj').value=f.cnpj;
    document.getElementById('forn-telefone').value=f.telefone;
    document.getElementById('forn-email').value=f.email;
    document.getElementById('forn-contato').value=f.contato;
  } else ['forn-id','forn-razao','forn-cnpj','forn-telefone','forn-email','forn-contato'].forEach(i=>document.getElementById(i).value='');
  document.getElementById('modal-fornecedor').classList.add('show');
}
function salvarFornecedor(){
  if(!isAdmin) return;
  const id=document.getElementById('forn-id').value;
  const razao=document.getElementById('forn-razao').value.trim();
  if(!razao){ alert('Informe razão social.'); return; }
  const d={razao,cnpj:document.getElementById('forn-cnpj').value.trim(),telefone:document.getElementById('forn-telefone').value.trim(),
    email:document.getElementById('forn-email').value.trim(),contato:document.getElementById('forn-contato').value.trim()};
  if(id) Object.assign(fornecedorById(id),d); else fornecedores.push({id:seq.fornecedor++,...d});
  closeModal('modal-fornecedor'); refreshAll();
}
function excluirFornecedor(id){ if(!isAdmin||!confirm('Excluir fornecedor?')) return; fornecedores=fornecedores.filter(f=>f.id!==Number(id)); refreshAll(); }
function renderFornecedores(){
  const el=document.getElementById('tbl-fornecedores'); if(!el) return;
  el.innerHTML=fornecedores.map(f=>`<tr><td>${f.id}</td><td>${f.razao}</td><td>${f.cnpj||'—'}</td><td>${f.telefone||'—'}</td><td>${f.email||'—'}</td><td>${f.contato||'—'}</td>
    <td><button class="btn secondary small" onclick="openFornecedorModal(${f.id})">Editar</button> <button class="btn danger small" onclick="excluirFornecedor(${f.id})">Excluir</button></td></tr>`).join('')||`<tr><td colspan="7" class="empty">Nenhum.</td></tr>`;
}

/* ================= ENTRADAS ================= */
function registrarEntrada(){
  if(!isAdmin) return;
  const fornecedorId=Number(document.getElementById('entrada-fornecedor').value);
  const produtoId=Number(document.getElementById('entrada-produto').value);
  const q=parseInt(document.getElementById('entrada-qtd').value);
  const valor=parseFloat(document.getElementById('entrada-valor').value)||0;
  const lote=document.getElementById('entrada-lote').value.trim();
  const validade=document.getElementById('entrada-validade').value;
  if(!produtoId||!q||q<=0){ alert('Produto/quantidade inválidos.'); return; }
  const p=produtoById(produtoId);
  p.estoque+=q; if(lote) p.lote=lote; if(validade) p.validade=validade;
  entradas.push({id:seq.entrada++,produtoId,fornecedorId,quantidade:q,valor,lote,validade,data:hojeStr()});
  set('entrada-msg',`Estoque de "${p.descricao}" → ${p.estoque} un.`);
  ['entrada-valor','entrada-lote','entrada-validade'].forEach(i=>document.getElementById(i).value='');
  document.getElementById('entrada-qtd').value=1;
  refreshAll();
}
function renderEntradas(){
  const el=document.getElementById('tbl-entradas'); if(!el) return;
  el.innerHTML=[...entradas].reverse().map(e=>{
    const p=produtoById(e.produtoId);
    return `<tr><td>${e.data.split('-').reverse().join('/')}</td><td>${p?p.descricao:'—'}</td><td class="num">+${e.quantidade}</td><td class="num">${fmt(e.valor)}</td><td>${e.lote||'—'}</td><td>${e.validade?e.validade.split('-').reverse().join('/'):'—'}</td></tr>`;
  }).join('')||`<tr><td colspan="6" class="empty">Nenhuma.</td></tr>`;
}

/* ================= MOVIMENTAÇÕES DE ESTOQUE ================= */
function openMovEstoque(){
  if(!isAdmin) return;
  document.getElementById('mve-produto').innerHTML=produtos.map(p=>`<option value="${p.id}">${p.descricao} (${p.estoque})</option>`).join('');
  document.getElementById('mve-qtd').value=1;
  document.getElementById('mve-motivo').value='';
  document.getElementById('modal-mov-estoque').classList.add('show');
  setTimeout(()=>{const f=document.getElementById('mve-qtd'); if(f) f.focus();},60);
}
function salvarMovEstoque(){
  const p=produtoById(Number(document.getElementById('mve-produto').value));
  const tipo=document.getElementById('mve-tipo').value;
  const q=parseInt(document.getElementById('mve-qtd').value)||0;
  const motivo=document.getElementById('mve-motivo').value.trim()||'—';
  if(!p||q<=0){ alert('Informe produto e quantidade.'); return; }
  let d=0;
  if(tipo==='quebra'||tipo==='perda') d=-q;
  else if(tipo==='acerto') d=q;
  else d=q-p.estoque;
  if(p.estoque+d<0){ alert('Estoque não pode ficar negativo.'); return; }
  p.estoque+=d;
  movEstoque.push({id:Date.now(),data:new Date().toISOString(),produtoId:p.id,tipo,quantidade:d,motivo});
  closeModal('modal-mov-estoque'); refreshAll();
}
function renderMovEstoque(){
  const el=document.getElementById('tbl-mov-estoque'); if(!el) return;
  el.innerHTML=[...movEstoque].reverse().map(m=>{
    const p=produtoById(m.produtoId);
    return `<tr><td>${m.data.slice(0,10).split('-').reverse().join('/')}</td><td>${p?p.descricao:'—'}</td><td>${m.tipo}</td><td class="num">${m.quantidade>0?'+':''}${m.quantidade}</td><td>${m.motivo}</td></tr>`;
  }).join('')||`<tr><td colspan="5" class="empty">Nenhuma.</td></tr>`;
}

/* ================= BEEP ================= */
let audioCtx=null;
function beep(ok){
  try{
    if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type='square'; o.frequency.value=ok?880:220; g.gain.value=0.06;
    o.start(); o.stop(audioCtx.currentTime+(ok?0.12:0.25));
  }catch(e){}
}

/* ================= PDV ================= */
function selectPay(el){
  document.querySelectorAll('.pay-opt').forEach(e=>e.classList.remove('selected'));
  el.classList.add('selected'); currentPay=el.dataset.pay; calcularTroco();
}
function calcularTroco(){
  const total=totalComDesconto();
  const pago=parseFloat(document.getElementById('pdv-valor-pago')?.value)||0;
  const troco=pago-total;
  set('pdv-recebido', fmt(pago));
  set('pdv-troco', fmt(Math.max(troco,0)));
  const s=document.getElementById('pdv-saldo');
  if(s){ s.textContent=num(Math.abs(troco)); s.classList.toggle('negativo',troco<0); }
  const st=document.getElementById('troco-status');
  if(st) st.textContent = pago===0 ? '' : (troco>=0 ? '✓ Troco: '+fmt(troco) : '✗ Faltam '+fmt(-troco));
}

function adicionarItemAoCarrinho(produtoId,quantidade){
  const p=produtoById(produtoId); if(!p) return false;
  const noCart=cart.filter(c=>c.tipo==='produto'&&c.produtoId===produtoId).reduce((s,c)=>s+c.quantidade,0);
  const disp=p.estoque-noCart;
  if(quantidade>disp){ alert(`Estoque insuficiente de "${p.descricao}". Disponível: ${disp}`); return false; }
  const ex=cart.find(c=>c.tipo==='produto'&&c.produtoId===produtoId);
  if(ex) ex.quantidade+=quantidade; else cart.push({tipo:'produto',produtoId,quantidade});
  mostrarUltimoItem(p.descricao,p.codigo,p.precoVenda,p.precoVenda*quantidade);
  renderCart(); return true;
}
function mostrarUltimoItem(desc,cod,unit,tot){
  set('pdv-banner',desc.toUpperCase()); set('pdv-banner-un','UN');
  set('pdv-vlr-unit',fmt(unit)); set('pdv-tot-item',fmt(tot));
  set('pdv-cod-int',cod||'—'); set('pdv-photo','📦');
}
function mostrarVazio(){
  set('pdv-banner', caixaAberto()?'CAIXA ABERTO — AGUARDANDO PRODUTOS':'REALIZE A ABERTURA DO CAIXA');
  set('pdv-banner-un',''); set('pdv-vlr-unit',fmt(0)); set('pdv-tot-item',fmt(0));
  set('pdv-cod-int','—'); set('pdv-photo','🛒');
}

function openDiversosModal(){
  ['diversos-descricao','diversos-valor'].forEach(i=>document.getElementById(i).value='');
  document.getElementById('diversos-qtd').value=1;
  document.getElementById('modal-diversos').classList.add('show');
  setTimeout(()=>document.getElementById('diversos-descricao').focus(),50);
}
function openDiversosModalPelaBusca(){
  const t=document.getElementById('pdv-busca').value.trim();
  openDiversosModal();
  if(t) document.getElementById('diversos-descricao').value=t;
  const dd=document.getElementById('pdv-busca-dropdown'); if(dd) dd.classList.remove('show');
}
function adicionarItemDiversos(){
  const desc=document.getElementById('diversos-descricao').value.trim()||'Item Diversos';
  const q=parseInt(document.getElementById('diversos-qtd').value);
  const v=parseFloat(document.getElementById('diversos-valor').value);
  if(!q||q<=0){ alert('Qtd inválida.'); return; }
  if(isNaN(v)||v<0){ alert('Valor inválido.'); return; }
  cart.push({tipo:'diversos',descricao:desc,quantidade:q,valorUnitario:v});
  mostrarUltimoItem(desc,'—',v,v*q);
  closeModal('modal-diversos'); renderCart();
  document.getElementById('pdv-busca').value=''; focusScanner();
}

/* busca manual */
function buscarProdutos(t){
  t=(t||'').toLowerCase().trim(); if(!t) return [];
  return produtos.filter(p=>p.codigo.toLowerCase().includes(t)||p.descricao.toLowerCase().includes(t)||(p.barras||'').includes(t));
}
function renderBuscaDropdown(){
  const dd=document.getElementById('pdv-busca-dropdown'), input=document.getElementById('pdv-busca');
  if(!dd||!input) return;
  const termo=input.value, res=buscarProdutos(termo);
  if(!termo.trim()){ dd.classList.remove('show'); dd.innerHTML=''; return; }
  let html=res.length===0?`<div class="busca-item" style="color:var(--ink-soft)">Nenhum produto para "${escapeHtml(termo.trim())}".</div>`
    :res.slice(0,8).map(p=>`<div class="busca-item" onclick="addItemBusca(${p.id})"><span><b>${p.codigo}</b> ${escapeHtml(p.descricao)}</span><span>${p.estoque}un · ${fmt(p.precoVenda)}</span></div>`).join('');
  html+=`<div class="busca-item busca-diversos" onclick="openDiversosModalPelaBusca()">➕ Item Diversos</div>`;
  dd.innerHTML=html; dd.classList.add('show');
}
function addItemBusca(produtoId){
  const q=parseInt(document.getElementById('pdv-qtd').value)||1;
  if(adicionarItemAoCarrinho(produtoId,q)){
    document.getElementById('pdv-busca').value='';
    document.getElementById('pdv-busca-dropdown').classList.remove('show');
    document.getElementById('pdv-qtd').value=1; focusScanner();
  }
}
function addItemBuscaPrimeiro(){
  const t=document.getElementById('pdv-busca').value, r=buscarProdutos(t);
  if(!t.trim()){ alert('Digite algo ou use Diversos.'); return; }
  if(!r.length){ openDiversosModalPelaBusca(); return; }
  addItemBusca(r[0].id);
}

/* carrinho (tabela estilo ERP) */
function renderCart(){
  const lista=document.getElementById('cart-list');
  if(lista) lista.innerHTML=cart.map((c,i)=>{
    const inf=getCartInfo(c);
    return `<tr><td>${i+1}</td><td>${inf.barras||'—'}</td><td>${inf.descricao}</td><td class="num">${c.quantidade}</td><td class="num">${num(inf.precoVenda)}</td><td class="num">${num(inf.precoVenda*c.quantidade)}</td></tr>`;
  }).join('')||`<tr><td colspan="6" style="height:120px" class="empty"></td></tr>`;
  const sub=calcularTotalCarrinho(), d=calcularDesconto(sub), tot=sub-d;
  set('pdv-subtotal', num(tot));
  set('pdv-total', num(tot));
  calcularTroco();
}

/* painel de pagamento */
function abrirPainelPagamento(){
  const p=document.getElementById('erp-pay');
  if(p){ p.style.display='flex'; setTimeout(()=>{const v=document.getElementById('pdv-valor-pago'); if(v) v.focus();},60); }
}
function fecharPainelPagamento(){
  const p=document.getElementById('erp-pay'); if(p) p.style.display='none';
  focusScanner();
}

function finalizeSale(){
  if(!caixaAberto()){ alert('Abra o caixa antes de vender.'); openAberturaCaixa(); return; }
  if(cart.length===0){ alert('Carrinho vazio.'); return; }
  const sub=calcularTotalCarrinho(), desconto=calcularDesconto(sub), total=sub-desconto;
  const pago=parseFloat(document.getElementById('pdv-valor-pago').value)||0;
  let troco=0;
  if(currentPay==='Dinheiro'){
    if(pago<=0){ alert('Informe o valor pago.'); return; }
    if(pago<total){ alert('Valor pago menor que o total.'); return; }
    troco=pago-total;
  }
  const itens=cart.map(c=>{
    if(c.tipo==='produto'){
      const p=produtoById(c.produtoId); p.estoque-=c.quantidade;
      return {tipo:'produto',produtoId:c.produtoId,quantidade:c.quantidade,valorUnitario:p.precoVenda,custoUnitario:p.precoCompra};
    }
    return {tipo:'diversos',produtoId:null,descricao:c.descricao,quantidade:c.quantidade,valorUnitario:c.valorUnitario,custoUnitario:0};
  });
  vendas.push({id:seq.venda++,dataHora:new Date().toISOString(),itens,total,desconto,pagamento:currentPay,
    valorPago:currentPay==='Dinheiro'?pago:total,troco,
    cpf:(document.getElementById('pdv-cpf')?.value||'').trim(),
    caixaId:caixaAtual?caixaAtual.id:null,operadorId:currentUserId,operadorNome:currentUserName});
  set('pdv-msg',`Venda ${fmt(total)} via ${currentPay} registrada.${troco>0?' Troco '+fmt(troco):''}`);
  cart=[];
  document.getElementById('pdv-valor-pago').value='';
  document.getElementById('pdv-cpf').value='';
  document.getElementById('pdv-desconto').value='';
  fecharPainelPagamento(); mostrarVazio(); renderCart(); refreshAll(); focusScanner();
}

/* ================= SCANNER ================= */
function focusScanner(){ const i=document.getElementById('pdv-scanner'); if(i) i.focus(); }
function setScannerStatus(m,err){
  const s=document.getElementById('scanner-status'); if(!s) return;
  s.textContent=m; s.style.color=err?'#ffb3a6':'#bcd6ef';
}
function ehCodigoBarras(s){ s=(s||'').trim(); return /^\d{8,20}$/.test(s); }
function processarCodigoBarras(codigo){
  const input=document.getElementById('pdv-scanner');
  codigo=(codigo||'').trim(); if(!codigo) return;
  const produto=produtoByBarras(codigo)||produtos.find(p=>(p.codigo||'').trim()===codigo);
  if(!produto){
    beep(false); setScannerStatus(`Código "${codigo}" não encontrado.`,true);
    if(input){ input.value=''; input.focus(); } return;
  }
  if(adicionarItemAoCarrinho(produto.id,1)){
    beep(true); setScannerStatus(`✓ "${produto.descricao}" lançado.`,false);
    if(input){ input.value=''; input.focus(); }
  } else { beep(false); if(input) input.focus(); }
}
function modalAberto(){ return !!document.querySelector('.overlay.show'); }
function setupFocusGuard(){
  setInterval(function(){
    const pdv=document.getElementById('page-pdv');
    if(!pdv||!pdv.classList.contains('active')||modalAberto()) return;
    const pay=document.getElementById('erp-pay');
    if(pay&&pay.style.display==='flex') return;
    const ae=document.activeElement, tag=ae?ae.tagName:'BODY';
    if(!(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')){
      const s=document.getElementById('pdv-scanner');
      if(s&&ae!==s) s.focus();
    }
  },400);
}
let scanDebounce=null;
function setupPDVEvents(){
  const si=document.getElementById('pdv-scanner');
  if(si){
    si.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); clearTimeout(scanDebounce); processarCodigoBarras(si.value); } });
    si.addEventListener('input',()=>{ clearTimeout(scanDebounce); const v=si.value.trim(); if(ehCodigoBarras(v)) scanDebounce=setTimeout(()=>processarCodigoBarras(v),350); });
  }
  const bi=document.getElementById('pdv-busca');
  if(bi){
    bi.addEventListener('input',renderBuscaDropdown);
    bi.addEventListener('focus',renderBuscaDropdown);
    bi.addEventListener('keydown',e=>{
      if(e.key==='Enter'){
        e.preventDefault();
        if(!ehCodigoBarras(bi.value)) addItemBuscaPrimeiro();
        else { const dd=document.getElementById('pdv-busca-dropdown'); if(dd) dd.classList.remove('show'); processarCodigoBarras(bi.value); bi.value=''; }
      }
      if(e.key==='Escape'){ const dd=document.getElementById('pdv-busca-dropdown'); if(dd) dd.classList.remove('show'); }
    });
  }
  document.addEventListener('click',e=>{
    const pdv=document.getElementById('page-pdv');
    if(!pdv||!pdv.classList.contains('active')) return;
    const dd=document.getElementById('pdv-busca-dropdown');
    if(dd&&!e.target.closest('.busca-wrap')) dd.classList.remove('show');
    const t=e.target.tagName;
    if(!(t==='INPUT'||t==='SELECT'||t==='BUTTON'||t==='OPTION')) focusScanner();
  });
}

/* ================= CAIXA PROFISSIONAL ================= */
function caixaAberto(){ return caixaAtual&&caixaAtual.status==='aberto'; }
function renderCaixaBar(){
  const bar=document.getElementById('caixa-bar');
  if(!caixaAberto()){
    if(bar) bar.innerHTML=`<span class="cb-dot" style="background:var(--red)"></span> Caixa FECHADO
      <span class="spacer"></span><button class="btn small" onclick="openAberturaCaixa()">Abrir caixa</button>`;
    set('pdv-banner','REALIZE A ABERTURA DO CAIXA');
  } else {
    if(bar) bar.innerHTML=`<span class="cb-dot"></span> Caixa ABERTO · Fundo ${fmt(caixaAtual.fundo)} · ${caixaAtual.operadorNome}
      <span class="spacer"></span><button class="btn secondary small" onclick="openMovCaixa()">Sangria/Suprimento</button>
      <button class="btn danger small" onclick="openFechamentoCaixa()">Fechar caixa</button>`;
    if(cart.length===0) set('pdv-banner','CAIXA ABERTO — AGUARDANDO PRODUTOS');
  }
}
function openAberturaCaixa(){
  document.getElementById('modal-abertura-caixa').classList.add('show');
  setTimeout(()=>{const f=document.getElementById('caixa-fundo'); if(f){f.focus();f.select();}},60);
}
function abrirCaixa(){
  const fundo=parseFloat(document.getElementById('caixa-fundo').value)||0;
  caixaAtual={id:Date.now(),operadorId:currentUserId,operadorNome:currentUserName,abertura:new Date().toISOString(),fundo,status:'aberto',movimentacoes:[]};
  closeModal('modal-abertura-caixa'); refreshAll(); mostrarVazio();
}
function checarCaixa(){
  const pdv=document.getElementById('page-pdv');
  if(pdv&&pdv.classList.contains('active')&&!caixaAberto()) openAberturaCaixa();
  renderCaixaBar();
}
function openMovCaixa(){
  if(!caixaAberto()) return;
  document.getElementById('modal-mov-caixa').classList.add('show');
  setTimeout(()=>{const f=document.getElementById('mov-caixa-valor'); if(f) f.focus();},60);
}
function salvarMovCaixa(){
  const tipo=document.getElementById('mov-caixa-tipo').value;
  const valor=parseFloat(document.getElementById('mov-caixa-valor').value)||0;
  const motivo=document.getElementById('mov-caixa-motivo').value.trim()||'—';
  if(valor<=0){ alert('Valor inválido.'); return; }
  caixaAtual.movimentacoes.push({tipo,valor,motivo,hora:new Date().toISOString()});
  closeModal('modal-mov-caixa');
  document.getElementById('mov-caixa-valor').value='';
  document.getElementById('mov-caixa-motivo').value='';
  refreshAll();
}
function vendasDoCaixa(){ return vendas.filter(v=>v.caixaId===caixaAtual.id); }
function resumoCaixa(){
  const vd=vendasDoCaixa(), por={Dinheiro:0,'Cartão':0,PIX:0}; let desc=0;
  vd.forEach(v=>{ por[v.pagamento]+=v.total; desc+=v.desconto||0; });
  const sup=caixaAtual.movimentacoes.filter(m=>m.tipo==='suprimento').reduce((s,m)=>s+m.valor,0);
  const san=caixaAtual.movimentacoes.filter(m=>m.tipo==='sangria').reduce((s,m)=>s+m.valor,0);
  return {vd,por,desc,sup,san,esperado:caixaAtual.fundo+sup-san+por['Dinheiro']};
}
function openFechamentoCaixa(){
  if(!caixaAberto()) return;
  const r=resumoCaixa();
  document.getElementById('fecha-resumo').innerHTML=`<table style="margin-bottom:10px">
    <tr><td>Vendas</td><td class="num">${r.vd.length}</td></tr>
    <tr><td>Dinheiro</td><td class="num">${fmt(r.por['Dinheiro'])}</td></tr>
    <tr><td>Cartão</td><td class="num">${fmt(r.por['Cartão'])}</td></tr>
    <tr><td>PIX</td><td class="num">${fmt(r.por['PIX'])}</td></tr>
    <tr><td>Descontos</td><td class="num">${fmt(r.desc)}</td></tr>
    <tr><td>Fundo+supr−sang</td><td class="num">${fmt(caixaAtual.fundo+r.sup-r.san)}</td></tr>
    <tr><td><b>Esperado em dinheiro</b></td><td class="num"><b>${fmt(r.esperado)}</b></td></tr></table>`;
  document.getElementById('fecha-contado').value='';
  set('fecha-diferenca',fmt(0));
  document.getElementById('modal-fecha-caixa').classList.add('show');
  setTimeout(()=>{const f=document.getElementById('fecha-contado'); if(f) f.focus();},60);
}
function calcDiferenca(){
  const r=resumoCaixa(), c=parseFloat(document.getElementById('fecha-contado').value)||0;
  const el=document.getElementById('fecha-diferenca');
  el.textContent=fmt(c-r.esperado);
  el.classList.toggle('negativo',(c-r.esperado)<0);
}
function confirmarFechamentoCaixa(){
  const r=resumoCaixa(), c=parseFloat(document.getElementById('fecha-contado').value)||0;
  historicoCaixas.push({...caixaAtual,status:'fechado',fechamento:new Date().toISOString(),
    resumo:{por:r.por,descontos:r.desc,esperado:r.esperado,contado:c,diferenca:c-r.esperado}});
  caixaAtual=null;
  closeModal('modal-fecha-caixa'); refreshAll(); checarCaixa(); mostrarVazio();
}

/* ================= ESTOQUE / RELATÓRIOS ================= */
function diasValidade(v){ if(!v) return null; const h=new Date(); h.setHours(0,0,0,0); return Math.round((new Date(v+'T00:00:00')-h)/86400000); }
function statusEstoque(p){
  if(p.estoque<=p.estoqueMinimo) return {texto:'REPOSIÇÃO',classe:'low'};
  if(p.estoque<=p.estoqueMinimo*1.5) return {texto:'ATENÇÃO',classe:'mid'};
  return {texto:'OK',classe:'ok'};
}
function produtosBaixoEstoque(){ return produtos.filter(p=>p.estoque<=p.estoqueMinimo); }
function renderEstoque(){
  const el=document.getElementById('tbl-estoque'); if(!el) return;
  el.innerHTML=produtos.map(p=>{const s=statusEstoque(p);
    return `<tr><td>${p.descricao}</td><td class="num">${p.estoque}</td><td class="num">${p.estoqueMinimo}</td><td><span class="tag ${s.classe}">${s.texto}</span></td></tr>`;}).join('');
  const bx=produtosBaixoEstoque();
  const ah=bx.length?`<div class="alert-box"><div>⚠</div><div><b>Reposição (${bx.length})</b><div class="chip-list">${bx.map(p=>`<span class="chip">${p.descricao}</span>`).join('')}</div></div></div>`:'';
  const a1=document.getElementById('alerta-reposicao'); if(a1) a1.innerHTML=ah;
  const a2=document.getElementById('alerta-reposicao-2'); if(a2) a2.innerHTML=ah;
  const m=document.getElementById('tbl-reposicao-mini');
  if(m) m.innerHTML=bx.length?bx.map(p=>`<tr><td>${p.descricao}</td><td class="num">${p.estoque}</td><td class="num">${p.estoqueMinimo}</td></tr>`).join(''):`<tr><td colspan="3" class="empty">Nenhum.</td></tr>`;
}

function vendasDoDia(){ const h=hojeStr(); return vendas.filter(v=>v.dataHora.slice(0,10)===h); }
function renderDashboard(){
  const l=document.getElementById('hoje-label');
  if(l) l.textContent=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'});
  const vd=vendasDoDia();
  const fat=vd.reduce((s,v)=>s+v.total,0);
  const q=vd.reduce((s,v)=>s+v.itens.reduce((a,i)=>a+i.quantidade,0),0);
  const lu=vd.reduce((s,v)=>s+v.itens.reduce((a,i)=>a+(i.valorUnitario-(i.custoUnitario||0))*i.quantidade,0),0);
  set('kpi-fat',fmt(fat)); set('kpi-qtd',q); set('kpi-baixo',produtosBaixoEstoque().length); set('kpi-lucro',fmt(lu));
  const el=document.getElementById('tbl-ultimas-vendas');
  if(el) el.innerHTML=vd.length?[...vd].reverse().slice(0,8).map(v=>`<tr><td>${new Date(v.dataHora).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</td><td>${v.itens.reduce((s,i)=>s+i.quantidade,0)} un.</td><td>${v.pagamento}</td><td class="num">${fmt(v.total)}</td></tr>`).join(''):`<tr><td colspan="4" class="empty">Nenhuma venda hoje.</td></tr>`;
}

function renderRelatorioCompras(){
  const el=document.getElementById('tbl-relatorio-compras'); if(!el) return;
  const de=document.getElementById('rc-de').value, ate=document.getElementById('rc-ate').value;
  const f=entradas.filter(e=>(!de||e.data>=de)&&(!ate||e.data<=ate)); let t=0;
  el.innerHTML=f.map(e=>{
    const p=produtoById(e.produtoId), fo=fornecedorById(e.fornecedorId); t+=e.valor;
    return `<tr><td>${e.data.split('-').reverse().join('/')}</td><td>${fo?fo.razao:'—'}</td><td>${p?p.descricao:'—'}</td><td class="num">${e.quantidade}</td><td class="num">${fmt(e.valor)}</td></tr>`;
  }).join('')||`<tr><td colspan="5" class="empty">Nada.</td></tr>`;
  set('rc-total',fmt(t));
}

function renderRelatorioVendas(){
  const el=document.getElementById('tbl-relatorio-vendas'); if(!el) return;
  const de=document.getElementById('rv-de').value, ate=document.getElementById('rv-ate').value;
  const fp=document.getElementById('rv-filtro-pagamento')?.value||'';
  const f=vendas.filter(v=>{const d=v.dataHora.slice(0,10); return (!de||d>=de)&&(!ate||d<=ate)&&(!fp||v.pagamento===fp);});
  const porP={}, porPag={Dinheiro:{qtd:0,valor:0},'Cartão':{qtd:0,valor:0},PIX:{qtd:0,valor:0}};
  let fat=0,q=0,lu=0;
  f.forEach(v=>{
    porPag[v.pagamento].qtd++; porPag[v.pagamento].valor+=v.total; fat+=v.total;
    v.itens.forEach(i=>{
      q+=i.quantidade;
      const ch=i.tipo==='diversos'?'div':'p'+i.produtoId;
      const nm=i.tipo==='diversos'?'Diversos':(produtoById(i.produtoId)?.descricao||'—');
      if(!porP[ch]) porP[ch]={nome:nm,qtd:0,valor:0,lucro:0};
      porP[ch].qtd+=i.quantidade; porP[ch].valor+=i.valorUnitario*i.quantidade;
      porP[ch].lucro+=(i.valorUnitario-(i.custoUnitario||0))*i.quantidade;
      lu+=(i.valorUnitario-(i.custoUnitario||0))*i.quantidade;
    });
  });
  el.innerHTML=Object.entries(porP).sort((a,b)=>b[1].qtd-a[1].qtd).slice(0,10).map(([c,d])=>`<tr><td>${d.nome}</td><td class="num">${d.qtd}</td><td class="num">${fmt(d.valor)}</td><td class="num">${fmt(d.lucro)}</td></tr>`).join('')||`<tr><td colspan="4" class="empty">Nada.</td></tr>`;
  const pg=document.getElementById('tbl-rv-pagamento');
  if(pg) pg.innerHTML=Object.entries(porPag).map(([fo,d])=>`<tr><td>${fo}</td><td class="num">${d.qtd}</td><td class="num">${fmt(d.valor)}</td><td class="num">${fat>0?((d.valor/fat)*100).toFixed(1):'0,0'}%</td></tr>`).join('');
  set('rv-faturamento',fmt(fat)); set('rv-unidades',q); set('rv-lucro',fmt(lu)); set('rv-ticket',fmt(f.length?fat/f.length:0));
}

function renderRelatorioEstoque(){
  if(!document.getElementById('tbl-re-completo')) return;
  let vv=0,vc=0,ti=0;
  produtos.forEach(p=>{ vv+=p.estoque*p.precoVenda; vc+=p.estoque*p.precoCompra; ti+=p.estoque; });
  set('re-valor-venda',fmt(vv)); set('re-valor-custo',fmt(vc)); set('re-total-itens',ti); set('re-reposicao',produtosBaixoEstoque().length);

  const cv=produtos.filter(p=>p.validade).map(p=>({p,d:diasValidade(p.validade)})).sort((a,b)=>a.d-b.d);
  document.getElementById('tbl-re-validade').innerHTML=cv.filter(x=>x.d<=30).map(({p,d})=>`<tr><td>${p.descricao}</td><td>${p.lote||'—'}</td><td>${p.validade.split('-').reverse().join('/')}</td><td class="num">${d}</td><td class="num">${p.estoque}</td><td>${d<0?'<span class="tag low">VENCIDO</span>':`<span class="tag ${d<=7?'low':'mid'}">${d}d</span>`}</td></tr>`).join('')||`<tr><td colspan="6" class="empty">Nenhum vencendo em 30d ✔</td></tr>`;

  document.getElementById('tbl-re-sugestao').innerHTML=produtosBaixoEstoque().map(p=>{
    const s=Math.max(p.estoqueMinimo*2-p.estoque,0), f=fornecedorById(p.fornecedorId);
    return `<tr><td>${p.descricao}</td><td>${f?f.razao:'—'}</td><td class="num">${p.estoque}</td><td class="num">${p.estoqueMinimo}</td><td class="num"><b>${s}</b></td></tr>`;
  }).join('')||`<tr><td colspan="5" class="empty">Nenhuma reposição ✔</td></tr>`;

  const pp={};
  vendas.forEach(v=>v.itens.forEach(i=>{ if(i.tipo!=='produto') return; pp[i.produtoId]=(pp[i.produtoId]||0)+i.valorUnitario*i.quantidade; }));
  const tot=Object.values(pp).reduce((a,b)=>a+b,0); let acc=0;
  document.getElementById('tbl-re-abc').innerHTML=Object.entries(pp).sort((a,b)=>b[1]-a[1]).map(([pid,val])=>{
    acc+=val; const pc=tot?acc/tot*100:0; const cl=pc<=80?'A':pc<=95?'B':'C';
    return `<tr><td>${produtoById(pid)?.descricao||'—'}</td><td class="num">${fmt(val)}</td><td class="num">${pc.toFixed(1)}%</td><td><span class="tag ${cl==='A'?'ok':cl==='B'?'mid':'low'}">${cl}</span></td></tr>`;
  }).join('')||`<tr><td colspan="4" class="empty">Sem vendas.</td></tr>`;

  const porF={};
  produtos.forEach(p=>{
    const f=fornecedorById(p.fornecedorId); const n=f?f.razao:'Sem fornecedor';
    if(!porF[n]) porF[n]={pr:0,un:0,vl:0};
    porF[n].pr++; porF[n].un+=p.estoque; porF[n].vl+=p.estoque*p.precoVenda;
  });
  document.getElementById('tbl-re-fornecedor').innerHTML=Object.entries(porF).map(([n,d])=>`<tr><td>${n}</td><td class="num">${d.pr}</td><td class="num">${d.un}</td><td class="num">${fmt(d.vl)}</td></tr>`).join('');

  document.getElementById('tbl-re-completo').innerHTML=[...produtos].sort((a,b)=>(a.categoria||'').localeCompare(b.categoria||'')).map(p=>{
    const s=statusEstoque(p);
    return `<tr><td>${p.descricao}</td><td>${p.categoria||'—'}</td><td class="num">${p.estoque}</td><td class="num">${p.estoqueMinimo}</td><td class="num">${fmt(p.precoCompra)}</td><td class="num">${fmt(p.precoVenda)}</td><td><span class="tag ${s.classe}">${s.texto}</span></td></tr>`;
  }).join('');
}

function renderFechamento(){
  const vd=vendasDoDia();
  const por={Dinheiro:0,'Cartão':0,PIX:0}; let luc=0;
  vd.forEach(v=>{ por[v.pagamento]+=v.total; luc+=v.itens.reduce((s,i)=>s+(i.valorUnitario-(i.custoUnitario||0))*i.quantidade,0); });
  set('fz-dinheiro',fmt(por['Dinheiro'])); set('fz-cartao',fmt(por['Cartão'])); set('fz-pix',fmt(por['PIX']));
  set('fz-total',fmt(vd.reduce((s,v)=>s+v.total,0))); set('fz-lucro',fmt(luc));
  const el=document.getElementById('tbl-fechamento');
  if(el) el.innerHTML=vd.length?[...vd].reverse().map(v=>`<tr><td>${new Date(v.dataHora).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</td><td>${v.itens.reduce((s,i)=>s+i.quantidade,0)} un.</td><td>${v.pagamento}</td><td class="num">${fmt(v.total)}</td></tr>`).join(''):`<tr><td colspan="4" class="empty">Nenhuma venda hoje.</td></tr>`;
}

/* ================= REFRESH ================= */
function refreshAll(){
  fillFornecedorSelects(); fillProdutoSelects();
  renderProdutos(); renderFornecedores(); renderEntradas(); renderMovEstoque();
  renderEstoque(); renderDashboard(); renderCart();
  renderRelatorioCompras(); renderRelatorioVendas(); renderRelatorioEstoque(); renderFechamento();
  if(isAdmin) renderUsuarios();
  renderCaixaBar();
  persistir();
}

/* ================= MODO CAIXA + ATALHOS ================= */
if(!isAdmin){ document.body.classList.add('modo-caixa'); }

function alternarPagamento(){
  const o=['Dinheiro','Cartão','PIX'];
  const n=o[(o.indexOf(currentPay)+1)%o.length];
  const el=document.querySelector('.pay-opt[data-pay="'+n+'"]');
  if(el) selectPay(el);
  setScannerStatus('Pagamento: '+n);
}
function removerUltimoItem(){
  if(!cart.length) return;
  const r=cart.pop(); renderCart(); beep(false);
  setScannerStatus('Removido: '+getCartInfo(r).descricao);
}
function ajustarQtdUltimo(d){
  if(!cart.length) return;
  const it=cart[cart.length-1], info=getCartInfo(it), nv=it.quantidade+d;
  if(nv<=0) cart.pop();
  else if(it.tipo==='produto'&&nv>info.estoque){ beep(false); return; }
  else it.quantidade=nv;
  renderCart();
}
function atalhoFinalizar(){
  if(modalAberto()) return;
  const pdv=document.getElementById('page-pdv');
  if(!pdv||!pdv.classList.contains('active')) return;
  if(!caixaAberto()){ alert('Abra o caixa antes de vender.'); openAberturaCaixa(); return; }
  if(cart.length===0){ beep(false); setScannerStatus('Carrinho vazio.',true); return; }
  const pay=document.getElementById('erp-pay');
  const aberto = pay && pay.style.display==='flex';
  if(!aberto){ abrirPainelPagamento(); return; }
  if(currentPay==='Dinheiro'){
    const pago=parseFloat(document.getElementById('pdv-valor-pago').value)||0;
    if(pago<totalComDesconto()){ const v=document.getElementById('pdv-valor-pago'); if(v){v.focus();v.select();} return; }
  }
  finalizeSale();
}

document.addEventListener('keydown', function(e){
  if(e.key==='Escape'){
    const pay=document.getElementById('erp-pay');
    if(pay&&pay.style.display==='flex'){ fecharPainelPagamento(); return; }
    document.querySelectorAll('.overlay.show').forEach(o=>o.classList.remove('show'));
    const dd=document.getElementById('pdv-busca-dropdown'); if(dd) dd.classList.remove('show');
    return;
  }
  const pdv=document.getElementById('page-pdv');
  if(!pdv||!pdv.classList.contains('active')) return;
  const alvo=e.target;
  const dig = alvo&&(alvo.tagName==='INPUT'||alvo.tagName==='TEXTAREA'||alvo.tagName==='SELECT')&&alvo.id!=='pdv-scanner';
  switch(e.key){
    case 'F1': e.preventDefault(); document.getElementById('modal-ajuda').classList.toggle('show'); break;
    case 'F2': e.preventDefault(); focusScanner(); break;
    case 'F3': e.preventDefault(); if(!modalAberto()){ const b=document.getElementById('pdv-busca'); if(b) b.focus(); } break;
    case 'F4': e.preventDefault(); atalhoFinalizar(); break;
    case 'F5': e.preventDefault(); if(!modalAberto()) openMovCaixa(); break;
    case 'F6': e.preventDefault();
      if(!modalAberto()&&cart.length&&confirm('Cancelar todos os itens da venda atual?')){
        cart=[]; renderCart(); beep(false); mostrarVazio(); setScannerStatus('Venda cancelada.');
      } break;
    case 'F7': e.preventDefault(); if(!modalAberto()) openDiversosModal(); break;
    case 'F8': e.preventDefault(); if(!modalAberto()) removerUltimoItem(); break;
    case 'F9': e.preventDefault(); if(!modalAberto()) alternarPagamento(); break;
    case 'F10': e.preventDefault(); if(confirm('Sair do sistema?')) sair(); break;
    case 'F12': e.preventDefault(); if(!modalAberto()) openFechamentoCaixa(); break;
    case '+': case '=': if(!dig&&!modalAberto()){ e.preventDefault(); ajustarQtdUltimo(1); } break;
    case '-': case '_': if(!dig&&!modalAberto()){ e.preventDefault(); ajustarQtdUltimo(-1); } break;
  }
});

/* Enter confirma dentro das janelas */
(function(){
  function bind(id,fn){
    const el=document.getElementById(id);
    if(el) el.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); fn(); } });
  }
  bind('caixa-fundo', abrirCaixa);
  bind('mov-caixa-valor', salvarMovCaixa);
  bind('mov-caixa-motivo', salvarMovCaixa);
  bind('fecha-contado', confirmarFechamentoCaixa);
  bind('mve-qtd', salvarMovEstoque);
  bind('mve-motivo', salvarMovEstoque);
  bind('pdv-valor-pago', atalhoFinalizar);
})();

/* ================= INICIALIZAÇÃO ================= */
function iniciarEventosPDV(){
  setupPDVEvents(); setupFocusGuard();
  setScannerStatus('Aguardando leitura... (teste: 7891000100103 + Enter)');
  console.log('[MercadoCentral] PDV estilo ERP pronto.');
}
carregarDados();
aplicarPermissoes();
refreshAll();
mostrarVazio();
checarCaixa();
focusScanner();
set('sb-data', new Date().toLocaleDateString('pt-BR',{weekday:'long', day:'2-digit', month:'long', year:'numeric'}));
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', iniciarEventosPDV);
else iniciarEventosPDV();

/* =================== MENU EM ÁRVORE ERP =================== */
function toggleTreeGroup(head){
  const g = head.closest('.tree-group'); if(!g) return;
  g.classList.toggle('collapsed');
  const tw = head.querySelector('.tw');
  if(tw) tw.textContent = g.classList.contains('collapsed') ? '+' : '−';
}
function expandirTree(abrir){
  document.querySelectorAll('.tree-group').forEach(g=>{
    g.classList.toggle('collapsed', !abrir);
    const tw = g.querySelector('.tw');
    if(tw) tw.textContent = abrir ? '−' : '+';
  });
}
function filtrarTree(){
  const q = (document.getElementById('tree-busca')?.value||'').toLowerCase().trim();
  // itens soltos (Painel)
  document.querySelectorAll('.tree > .leaf').forEach(l=>{
    l.style.display = (!q || (l.textContent||'').toLowerCase().includes(q)) ? '' : 'none';
  });
  // grupos
  document.querySelectorAll('.tree-group').forEach(g=>{
    const gname = (g.querySelector('.t-name')?.textContent||'').toLowerCase();
    let any = false;
    g.querySelectorAll('.leaf').forEach(l=>{
      const txt = (l.textContent||'').toLowerCase();
      const show = !q || txt.includes(q) || gname.includes(q);
      l.style.display = show ? '' : 'none';
      if(show) any = true;
    });
    g.style.display = any ? '' : 'none';
    if(q && any) g.classList.remove('collapsed');
    const tw = g.querySelector('.tw');
    if(tw) tw.textContent = g.classList.contains('collapsed') ? '+' : '−';
  });
}

/* =================== FOTO DO PRODUTO + AJUSTES FINAIS ERP =================== */
function setFoto(p){
  const el=document.getElementById('pdv-photo'); if(!el) return;
  if(p&&p.imagem){ el.innerHTML=`<img src="${p.imagem}" alt="">`; }
  else el.innerHTML='🛒';
}
function mostrarUltimoItem(desc,cod,unit,tot){
  set('pdv-banner',desc.toUpperCase()); set('pdv-banner-un','UN');
  set('pdv-vlr-unit',fmt(unit)); set('pdv-tot-item',fmt(tot)); set('pdv-cod-int',cod||'—');
  const p=produtos.find(x=>(x.codigo||'')===String(cod))||produtos.find(x=>x.descricao===desc);
  setFoto(p);
}
function mostrarVazio(){
  set('pdv-banner', caixaAberto()?'CAIXA ABERTO — AGUARDANDO PRODUTOS':'REALIZE A ABERTURA DO CAIXA');
  set('pdv-banner-un',''); set('pdv-vlr-unit',fmt(0)); set('pdv-tot-item',fmt(0)); set('pdv-cod-int','—');
  setFoto(null);
}
/* barra de caixa some quando aberto (layout limpo igual à referência); F5/F12 continuam funcionando */
function renderCaixaBar(){
  const bar=document.getElementById('caixa-bar'); if(!bar) return;
  if(!caixaAberto()){
    bar.style.display='flex';
    bar.innerHTML=`<span class="cb-dot" style="background:var(--red)"></span> REALIZE A ABERTURA DO CAIXA
      <span class="spacer"></span><button class="btn small" onclick="openAberturaCaixa()">Abrir caixa</button>`;
  } else {
    bar.style.display='none';
  }
}

/* campo "Imagem do produto" no cadastro (injetado no modal) */
(function(){
  const modal=document.querySelector('#modal-produto .modal');
  const actions=modal?modal.querySelector('.modal-actions'):null;
  if(modal&&actions&&!document.getElementById('prod-imagem')){
    const div=document.createElement('div'); div.className='field';
    div.innerHTML='<label>Imagem do produto (URL da foto)</label><input type="text" id="prod-imagem" placeholder="Cole aqui o endereço da foto">';
    modal.insertBefore(div, actions);
  }
})();
function openProdutoModal(id){
  if(!isAdmin) return;
  fillFornecedorSelects();
  set('modal-produto-titulo', id?'Editar produto':'Novo produto');
  if(id){
    const p=produtoById(id);
    document.getElementById('prod-id').value=p.id;
    document.getElementById('prod-codigo').value=p.codigo;
    document.getElementById('prod-barras').value=p.barras;
    document.getElementById('prod-descricao').value=p.descricao;
    document.getElementById('prod-categoria').value=p.categoria;
    document.getElementById('prod-fornecedor').value=p.fornecedorId;
    document.getElementById('prod-preco-compra').value=p.precoCompra;
    document.getElementById('prod-preco-venda').value=p.precoVenda;
    document.getElementById('prod-estoque').value=p.estoque;
    document.getElementById('prod-estoque-min').value=p.estoqueMinimo;
    document.getElementById('prod-lote').value=p.lote||'';
    document.getElementById('prod-validade').value=p.validade||'';
    const im=document.getElementById('prod-imagem'); if(im) im.value=p.imagem||'';
  } else {
    ['prod-id','prod-codigo','prod-barras','prod-descricao','prod-categoria','prod-preco-compra','prod-preco-venda','prod-estoque','prod-estoque-min','prod-lote','prod-validade','prod-imagem'].forEach(i=>{const e=document.getElementById(i); if(e) e.value='';});
  }
  document.getElementById('modal-produto').classList.add('show');
}
function salvarProduto(){
  if(!isAdmin) return;
  const id=document.getElementById('prod-id').value;
  const codigo=document.getElementById('prod-codigo').value.trim();
  const descricao=document.getElementById('prod-descricao').value.trim();
  if(!codigo||!descricao){ alert('Informe código e descrição.'); return; }
  const im=document.getElementById('prod-imagem');
  const d={codigo,barras:document.getElementById('prod-barras').value.trim(),descricao,
    categoria:document.getElementById('prod-categoria').value.trim(),
    fornecedorId:Number(document.getElementById('prod-fornecedor').value)||null,
    precoCompra:parseFloat(document.getElementById('prod-preco-compra').value)||0,
    precoVenda:parseFloat(document.getElementById('prod-preco-venda').value)||0,
    estoque:parseInt(document.getElementById('prod-estoque').value)||0,
    estoqueMinimo:parseInt(document.getElementById('prod-estoque-min').value)||0,
    lote:document.getElementById('prod-lote').value.trim(),
    validade:document.getElementById('prod-validade').value,
    imagem: im?im.value.trim():''};
  if(id) Object.assign(produtoById(id),d); else produtos.push({id:seq.produto++,...d});
  closeModal('modal-produto'); refreshAll();
}
/* Animação de troca de página (versão corrigida) */
document.addEventListener('DOMContentLoaded', function () {
  const pages = document.querySelectorAll('.page');
  pages.forEach(p => { p.style.transition = 'opacity .3s ease, transform .3s ease'; });

  function sincronizar() {
    pages.forEach(p => {
      const on = p.classList.contains('active');
      p.style.opacity = on ? '1' : '0';
      p.style.transform = on ? 'translateY(0)' : 'translateY(10px)';
    });
  }

  const obs = new MutationObserver(sincronizar);
  pages.forEach(p => obs.observe(p, { attributes: true, attributeFilter: ['class'] }));
  sincronizar(); // ← esta linha é o conserto: aplica o estado inicial correto
});