const mysql = require("mysql2");

const conexao = mysql.createConnection({
    host:     process.env.DB_HOST,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

conexao.connect((erro) => {
    if (erro) {
        console.error("Erro ao conectar ao banco:", erro.code || erro.message);
        return;
    }
    console.log("Banco conectado!!");
});

// Reconecta automaticamente em quedas de conexão
conexao.on("error", (err) => {
    console.error("Erro de conexão:", err.code);
});

module.exports = conexao;
