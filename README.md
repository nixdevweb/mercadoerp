# 🛒 MERCADO CENTRAL - ERP

Sistema de Gestão Corporativa para Supermercados desenvolvido em Node.js.

## 🚀 Como Iniciar

1. Instale as dependências:
```bash
npm install
```

2. Inicie o servidor:
```bash
npm start
```

3. Acesse no navegador:
```
http://localhost:3000
```

## 🔐 Credenciais de Acesso

### Administrador
- **Usuário:** `admin`
- **Senha:** `mercado123`
- **Permissões:** Acesso completo ao sistema

### Operador de Caixa
- **Usuário:** `operador`
- **Senha:** `caixa123`
- **Permissões:** Apenas PDV (Frente de Caixa)

## 📋 Funcionalidades

### Módulo Administrativo (Admin)
- 📊 Dashboard com indicadores do dia
- 👥 Gestão de Usuários
- 🏭 Cadastro de Fornecedores
- 🏷️ Cadastro de Produtos
- 📦 Controle de Estoque
- 📥 Entrada de Mercadorias
- 💰 Relatório de Compras
- 💵 Relatório de Vendas
- 🧾 Abertura/Fechamento de Caixa

### Módulo PDV (Todos os usuários)
- 🛒 Frente de caixa
- 📱 Leitura de código de barras
- 💳 Múltiplas formas de pagamento
- 🎯 Descontos e acréscimos
- 📝 Cupom fiscal

## 🔧 Tecnologias Utilizadas

- **Backend:** Node.js + Express
- **Frontend:** HTML5, CSS3, JavaScript
- **Sessão:** express-session
- **API:** RESTful

## 📁 Estrutura do Projeto

```
/workspace
├── server.js          # Servidor Node.js com APIs
├── login.html         # Tela de login
├── login.js           # Lógica de autenticação
├── login.css          # Estilo da tela de login
├── index.html         # Tela principal (ERP)
├── script.js          # Lógica do frontend
├── style.css          # Estilo do ERP
└── package.json       # Dependências do projeto
```

## 🔌 APIs Disponíveis

### Autenticação
- `POST /api/login` - Realizar login
- `POST /api/logout` - Realizar logout
- `GET /api/auth/check` - Verificar sessão

### Usuários (Admin)
- `GET /api/usuarios` - Listar usuários
- `POST /api/usuarios` - Criar usuário
- `PUT /api/usuarios/:id` - Atualizar usuário
- `DELETE /api/usuarios/:id` - Excluir usuário

### Produtos
- `GET /api/produtos` - Listar produtos
- `POST /api/produtos` - Criar produto
- `PUT /api/produtos/:id` - Atualizar produto
- `DELETE /api/produtos/:id` - Excluir produto

### Fornecedores
- `GET /api/fornecedores` - Listar fornecedores
- `POST /api/fornecedores` - Criar fornecedor
- `PUT /api/fornecedores/:id` - Atualizar fornecedor
- `DELETE /api/fornecedores/:id` - Excluir fornecedor

### Entradas
- `GET /api/entradas` - Listar entradas
- `POST /api/entradas` - Registrar entrada

### Vendas
- `GET /api/vendas` - Listar vendas
- `POST /api/vendas` - Registrar venda

### Dashboard
- `GET /api/dashboard` - Obter dados do dashboard

## ⚠️ Notas Importantes

- Este sistema utiliza armazenamento em memória. Em produção, utilize um banco de dados real (MySQL, PostgreSQL, MongoDB, etc.)
- As credenciais são armazenadas em texto puro. Em produção, implemente hash de senhas (bcrypt, argon2, etc.)
- Para uso em produção, habilite HTTPS e configure cookies seguros

## 📄 Licença

ISC

---

**Mercado Central ERP** - Sistema de Gestão para Supermercados
