const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors()); // Libera o acesso para o frontend

// ==========================================
// BANCO DE DADOS EM MEMÓRIA
// ==========================================
// Em vez de usar o Prisma, usaremos listas nativas do JavaScript
let bancoDeDados = {
    plataformas: [
        { id: 1, nome: "PlayStation" },
        { id: 2, nome: "PC" }
    ],
    jogos: [
        { id: 1, titulo: "God of War", preco: 250.0, estoque: 10, plataformaId: 1 }
    ]
};

// ==========================================
// MIDDLEWARES DE SEGURANÇA
// ==========================================
const logger = (req, res, next) => {
    console.log(`[${req.method}] ${req.url}`);
    next();
};

const auth = (req, res, next) => {
    const token = req.headers['token']; 
    if (token === 'admin123') { // "Senha" para cadastrar itens
        next();
    } else {
        res.status(401).json({ erro: 'Acesso negado. Token inválido.' });
    }
};

const validarJogo = (req, res, next) => {
    const { titulo, preco, estoque, plataformaId } = req.body;
    if (!titulo || preco == null || estoque == null || !plataformaId) {
        return res.status(400).json({ erro: 'Dados incompletos. Preencha todos os campos.' });
    }
    next();
};

app.use(logger); // O logger vai vigiar todas as requisições

// ==========================================
// ROTAS DA LOJA DE GAMES
// ==========================================

// 1. Cadastrar Plataforma (Protegido)
app.post('/plataformas', auth, (req, res) => {
    const { nome } = req.body;
    const novaPlataforma = { 
        id: bancoDeDados.plataformas.length + 1, 
        nome 
    };
    bancoDeDados.plataformas.push(novaPlataforma);
    res.status(201).json(novaPlataforma);
});

// 2. Listar Plataformas (Público)
app.get('/plataformas', (req, res) => {
    res.status(200).json(bancoDeDados.plataformas);
});

// 3. Cadastrar Jogo (Protegido e Validado)
app.post('/jogos', auth, validarJogo, (req, res) => {
    const { titulo, preco, estoque, plataformaId } = req.body;
    const novoJogo = { 
        id: bancoDeDados.jogos.length + 1, 
        titulo, preco, estoque, plataformaId 
    };
    bancoDeDados.jogos.push(novoJogo);
    res.status(201).json(novoJogo);
});

// 4. Listar Jogos (Público)
app.get('/jogos', (req, res) => {
    // Simulando o "include" do Prisma para trazer o nome da plataforma
    const jogosCompletos = bancoDeDados.jogos.map(jogo => {
        const plataformaEncontrada = bancoDeDados.plataformas.find(p => p.id === jogo.plataformaId);
        return { ...jogo, plataforma: plataformaEncontrada };
    });
    res.status(200).json(jogosCompletos);
});

// ==========================================
// INICIANDO O SERVIDOR
// ==========================================
app.listen(3000, () => {
    console.log('🎮 API da Loja de Games rodando na porta 3000!');
});