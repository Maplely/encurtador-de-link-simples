const mysql = require("mysql2");

const conexao = mysql.createPool({
    host:     process.env.DB_HOST || "127.0.0.1",
    user:     process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "encurtadorLinks",
    port:     Number(process.env.DB_PORT) || 3308, 
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

conexao.getConnection((erro, conn) => {
    if (erro) {
        console.error("Erro ao conectar ao banco:", erro.code || erro.message);
        return;
    }
    console.log("Banco conectado com sucesso (Porta " + (process.env.DB_PORT || 3308) + ")");
    conn.release(); 
});

// Tratamento de erros globais do Pool
conexao.on("error", (err) => {
    console.error("Erro crítico no Pool de conexões:", err.code);
});

module.exports = conexao;