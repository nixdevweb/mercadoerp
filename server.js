const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do body-parser
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Configuração da sessão
app.use(session({
  secret: 'mercado-central-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Em produção, use true com HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 horas
  }
}));

// Dados em memória (em produção, usar banco de dados)
let usuarios = [
  { id: 1, username: 'admin', password: 'mercado123', role: 'admin', nome: 'Administrador' },
  { id: 2, username: 'operador', password: 'caixa123', role: 'user', nome: 'Operador de Caixa' }
];

let seqUser = 3;

// Dados do ERP
let produtos = [
  { id: 1, codigo: '001', barras: '7891000100103', descricao: 'Arroz 5kg', categoria: 'Mercearia', fornecedorId: 1, precoCompra: 20, precoVenda: 28, estoque: 43, estoqueMinimo: 10, lote: 'L101', validade: '2025-12-31' },
  { id: 2, codigo: '002', barras: '7891000100202', descricao: 'Feijão 1kg', categoria: 'Mercearia', fornecedorId: 1, precoCompra: 6, precoVenda: 9.5, estoque: 8, estoqueMinimo: 10, lote: 'L202', validade: '2025-09-30' },
  { id: 3, codigo: '003', barras: '7891000100301', descricao: 'Óleo 900ml', categoria: 'Mercearia', fornecedorId: 2, precoCompra: 5.5, precoVenda: 8.2, estoque: 5, estoqueMinimo: 12, lote: 'L303', validade: '2025-06-15' }
];

let fornecedores = [
  { id: 1, razao: 'Distribuidora Grão Bom Ltda', cnpj: '12.345.678/0001-90', telefone: '(11) 4002-1234', email: 'contato@graobom.com.br', contato: 'Marcos Lima' },
  { id: 2, razao: 'Óleos & Cia Comércio Ltda', cnpj: '98.765.432/0001-11', telefone: '(11) 4003-5566', email: 'vendas@oleosecia.com.br', contato: 'Fernanda Souza' }
];

let vendas = [];
let entradas = [];
let seqProduto = 4;
let seqFornecedor = 3;
let seqVenda = 1;
let seqEntrada = 1;

// Middleware para verificar autenticação
function requireAuth(req, res, next) {
  if (!req.session.autenticado) {
    return res.status(401).json({ erro: 'Não autenticado' });
  }
  next();
}

// Middleware para verificar se é admin
function requireAdmin(req, res, next) {
  if (!req.session.autenticado || req.session.role !== 'admin') {
    return res.status(403).json({ erro: 'Acesso negado' });
  }
  next();
}

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname)));

// Rota da página de login
app.get('/login', (req, res) => {
  if (req.session.autenticado) {
    return res.redirect('/');
  }
  res.sendFile(path.join(__dirname, 'login.html'));
});

// Rota da página inicial (dashboard)
app.get('/', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// API de Login
app.post('/api/login', (req, res) => {
  const { usuario, senha } = req.body;
  
  const user = usuarios.find(u => u.username === usuario && u.password === senha);
  
  if (user) {
    req.session.autenticado = true;
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.nome = user.nome;
    req.session.role = user.role;
    
    res.json({
      sucesso: true,
      usuario: {
        id: user.id,
        username: user.username,
        nome: user.nome,
        role: user.role
      }
    });
  } else {
    res.status(401).json({ erro: 'Usuário ou senha inválidos' });
  }
});

// API de Logout
app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao fazer logout' });
    }
    res.json({ sucesso: true });
  });
});

// API para verificar sessão
app.get('/api/auth/check', (req, res) => {
  if (req.session.autenticado) {
    res.json({
      autenticado: true,
      usuario: {
        id: req.session.userId,
        username: req.session.username,
        nome: req.session.nome,
        role: req.session.role
      }
    });
  } else {
    res.json({ autenticado: false });
  }
});

// ==================== API DE USUÁRIOS ====================

app.get('/api/usuarios', requireAdmin, (req, res) => {
  // Não retornar senhas
  const usuariosSemSenha = usuarios.map(u => ({
    id: u.id,
    username: u.username,
    nome: u.nome,
    role: u.role
  }));
  res.json(usuariosSemSenha);
});

app.post('/api/usuarios', requireAdmin, (req, res) => {
  const { nome, username, password, role } = req.body;
  
  if (!nome || !username || !password) {
    return res.status(400).json({ erro: 'Dados incompletos' });
  }
  
  if (usuarios.find(u => u.username === username)) {
    return res.status(400).json({ erro: 'Login já existe' });
  }
  
  const novoUsuario = {
    id: seqUser++,
    nome,
    username,
    password,
    role: role || 'user'
  };
  
  usuarios.push(novoUsuario);
  
  res.json({
    sucesso: true,
    usuario: {
      id: novoUsuario.id,
      username: novoUsuario.username,
      nome: novoUsuario.nome,
      role: novoUsuario.role
    }
  });
});

app.put('/api/usuarios/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  const { nome, username, password, role } = req.body;
  
  const index = usuarios.findIndex(u => u.id === id);
  if (index === -1) {
    return res.status(404).json({ erro: 'Usuário não encontrado' });
  }
  
  if (usuarios.find(u => u.username === username && u.id !== id)) {
    return res.status(400).json({ erro: 'Login já existe' });
  }
  
  usuarios[index].nome = nome;
  usuarios[index].username = username;
  usuarios[index].role = role;
  if (password) {
    usuarios[index].password = password;
  }
  
  res.json({
    sucesso: true,
    usuario: {
      id: usuarios[index].id,
      username: usuarios[index].username,
      nome: usuarios[index].nome,
      role: usuarios[index].role
    }
  });
});

app.delete('/api/usuarios/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  
  if (id === req.session.userId) {
    return res.status(400).json({ erro: 'Não pode excluir usuário conectado' });
  }
  
  const user = usuarios.find(u => u.id === id);
  if (user && user.username === 'admin') {
    return res.status(400).json({ erro: 'Admin padrão não pode ser excluído' });
  }
  
  usuarios = usuarios.filter(u => u.id !== id);
  res.json({ sucesso: true });
});

// ==================== API DE PRODUTOS ====================

app.get('/api/produtos', requireAuth, (req, res) => {
  res.json(produtos);
});

app.post('/api/produtos', requireAdmin, (req, res) => {
  const { codigo, barras, descricao, categoria, fornecedorId, precoCompra, precoVenda, estoque, estoqueMinimo, lote, validade } = req.body;
  
  if (!codigo || !descricao) {
    return res.status(400).json({ erro: 'Código e descrição são obrigatórios' });
  }
  
  const novoProduto = {
    id: seqProduto++,
    codigo,
    barras: barras || '',
    descricao,
    categoria: categoria || '',
    fornecedorId: fornecedorId || null,
    precoCompra: parseFloat(precoCompra) || 0,
    precoVenda: parseFloat(precoVenda) || 0,
    estoque: parseInt(estoque) || 0,
    estoqueMinimo: parseInt(estoqueMinimo) || 0,
    lote: lote || '',
    validade: validade || ''
  };
  
  produtos.push(novoProduto);
  res.json({ sucesso: true, produto: novoProduto });
});

app.put('/api/produtos/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  const produto = produtos.find(p => p.id === id);
  
  if (!produto) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }
  
  const { codigo, barras, descricao, categoria, fornecedorId, precoCompra, precoVenda, estoque, estoqueMinimo, lote, validade } = req.body;
  
  produto.codigo = codigo || produto.codigo;
  produto.barras = barras !== undefined ? barras : produto.barras;
  produto.descricao = descricao || produto.descricao;
  produto.categoria = categoria !== undefined ? categoria : produto.categoria;
  produto.fornecedorId = fornecedorId !== undefined ? fornecedorId : produto.fornecedorId;
  produto.precoCompra = precoCompra !== undefined ? parseFloat(precoCompra) : produto.precoCompra;
  produto.precoVenda = precoVenda !== undefined ? parseFloat(precoVenda) : produto.precoVenda;
  produto.estoque = estoque !== undefined ? parseInt(estoque) : produto.estoque;
  produto.estoqueMinimo = estoqueMinimo !== undefined ? parseInt(estoqueMinimo) : produto.estoqueMinimo;
  produto.lote = lote !== undefined ? lote : produto.lote;
  produto.validade = validade !== undefined ? validade : produto.validade;
  
  res.json({ sucesso: true, produto });
});

app.delete('/api/produtos/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  produtos = produtos.filter(p => p.id !== id);
  res.json({ sucesso: true });
});

// ==================== API DE FORNECEDORES ====================

app.get('/api/fornecedores', requireAuth, (req, res) => {
  res.json(fornecedores);
});

app.post('/api/fornecedores', requireAdmin, (req, res) => {
  const { razao, cnpj, telefone, email, contato } = req.body;
  
  if (!razao) {
    return res.status(400).json({ erro: 'Razão social é obrigatória' });
  }
  
  const novoFornecedor = {
    id: seqFornecedor++,
    razao,
    cnpj: cnpj || '',
    telefone: telefone || '',
    email: email || '',
    contato: contato || ''
  };
  
  fornecedores.push(novoFornecedor);
  res.json({ sucesso: true, fornecedor: novoFornecedor });
});

app.put('/api/fornecedores/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  const fornecedor = fornecedores.find(f => f.id === id);
  
  if (!fornecedor) {
    return res.status(404).json({ erro: 'Fornecedor não encontrado' });
  }
  
  const { razao, cnpj, telefone, email, contato } = req.body;
  
  fornecedor.razao = razao || fornecedor.razao;
  fornecedor.cnpj = cnpj !== undefined ? cnpj : fornecedor.cnpj;
  fornecedor.telefone = telefone !== undefined ? telefone : fornecedor.telefone;
  fornecedor.email = email !== undefined ? email : fornecedor.email;
  fornecedor.contato = contato !== undefined ? contato : fornecedor.contato;
  
  res.json({ sucesso: true, fornecedor });
});

app.delete('/api/fornecedores/:id', requireAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  fornecedores = fornecedores.filter(f => f.id !== id);
  res.json({ sucesso: true });
});

// ==================== API DE ENTRADAS ====================

app.get('/api/entradas', requireAuth, (req, res) => {
  res.json(entradas);
});

app.post('/api/entradas', requireAdmin, (req, res) => {
  const { produtoId, fornecedorId, quantidade, valor, lote, validade } = req.body;
  
  if (!produtoId || !fornecedorId || !quantidade) {
    return res.status(400).json({ erro: 'Dados incompletos' });
  }
  
  const produto = produtos.find(p => p.id === parseInt(produtoId));
  if (!produto) {
    return res.status(404).json({ erro: 'Produto não encontrado' });
  }
  
  // Atualizar estoque
  produto.estoque += parseInt(quantidade);
  
  const novaEntrada = {
    id: seqEntrada++,
    produtoId: parseInt(produtoId),
    fornecedorId: parseInt(fornecedorId),
    quantidade: parseInt(quantidade),
    valor: parseFloat(valor) || 0,
    lote: lote || '',
    validade: validade || '',
    data: new Date().toISOString().slice(0, 10)
  };
  
  entradas.push(novaEntrada);
  res.json({ sucesso: true, entrada: novaEntrada });
});

// ==================== API DE VENDAS ====================

app.get('/api/vendas', requireAuth, (req, res) => {
  res.json(vendas);
});

app.post('/api/vendas', requireAuth, (req, res) => {
  const { itens, total, desconto, formaPagamento, cpf } = req.body;
  
  if (!itens || itens.length === 0) {
    return res.status(400).json({ erro: 'Venda sem itens' });
  }
  
  // Verificar estoque e atualizar
  for (const item of itens) {
    if (item.tipo === 'produto') {
      const produto = produtos.find(p => p.id === item.produtoId);
      if (!produto) {
        return res.status(404).json({ erro: `Produto ${item.produtoId} não encontrado` });
      }
      if (produto.estoque < item.quantidade) {
        return res.status(400).json({ erro: `Estoque insuficiente para ${produto.descricao}` });
      }
      produto.estoque -= item.quantidade;
    }
  }
  
  const novaVenda = {
    id: seqVenda++,
    data: new Date().toISOString(),
    itens,
    total: parseFloat(total) || 0,
    desconto: parseFloat(desconto) || 0,
    formaPagamento: formaPagamento || 'Dinheiro',
    cpf: cpf || '',
    userId: req.session.userId
  };
  
  vendas.push(novaVenda);
  res.json({ sucesso: true, venda: novaVenda });
});

// ==================== API DE DASHBOARD ====================

app.get('/api/dashboard', requireAuth, (req, res) => {
  const hoje = new Date().toISOString().slice(0, 10);
  
  // Vendas de hoje
  const vendasHoje = vendas.filter(v => v.data.startsWith(hoje));
  const faturamentoDia = vendasHoje.reduce((sum, v) => sum + v.total, 0);
  const produtosVendidos = vendasHoje.reduce((sum, v) => sum + v.itens.reduce((s, i) => s + i.quantidade, 0), 0);
  
  // Lucro estimado (diferença entre venda e compra)
  let lucroDia = 0;
  for (const venda of vendasHoje) {
    for (const item of venda.itens) {
      if (item.tipo === 'produto') {
        const produto = produtos.find(p => p.id === item.produtoId);
        if (produto) {
          lucroDia += (produto.precoVenda - produto.precoCompra) * item.quantidade;
        }
      }
    }
  }
  
  // Produtos com estoque baixo
  const estoqueBaixo = produtos.filter(p => p.estoque <= p.estoqueMinimo);
  
  // Últimas vendas
  const ultimasVendas = vendas.slice(-10).reverse();
  
  res.json({
    faturamentoDia,
    produtosVendidos,
    estoqueBaixo: estoqueBaixo.length,
    lucroDia,
    ultimasVendas,
    produtosReposicao: estoqueBaixo
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`🛒 MERCADO CENTRAL - ERP`);
  console.log(`========================================`);
  console.log(`Servidor rodando em: http://localhost:${PORT}`);
  console.log(`\n📋 Credenciais de teste:`);
  console.log(`   Admin: admin / mercado123`);
  console.log(`   Operador: operador / caixa123`);
  console.log(`========================================\n`);
});
