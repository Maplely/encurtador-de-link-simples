const db = require("../database/db");
const { nanoid } = require("nanoid");

exports.criarLink = (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ erro: "URL obrigatória" });
    }

    try {
        const parsed = new URL(url);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return res.status(400).json({ erro: "URL deve usar HTTP ou HTTPS." });
        }
    } catch {
        return res.status(400).json({ erro: "URL inválida. Use o formato https://exemplo.com" });
    }

    const codigo = nanoid(6);
    const sql = "INSERT INTO links (codigo, url_original) VALUES (?, ?)";

    db.query(sql, [codigo, url], (erro) => {
        if (erro) {
            console.error("DB error (criarLink):", erro.code || erro.message);
            return res.status(500).json({ erro: "Erro ao salvar no banco de dados." });
        }

        res.status(201).json({
            codigo,
            link_encurtado: `http://localhost:${process.env.PORT || 3000}/${codigo}`
        });
    });
};

exports.redirecionar = (req, res) => {
    const { codigo } = req.params;
    const sql = "SELECT url_original FROM links WHERE codigo = ?";

    db.query(sql, [codigo], (erro, resultado) => {
        if (erro) {
            console.error("DB error (redirecionar):", erro.code || erro.message);
            return res.status(500).json({ erro: "Erro ao consultar o banco de dados." });
        }

        if (!resultado || resultado.length === 0) {
            return res.status(404).json({ erro: "Link não encontrado." });
        }

        res.redirect(resultado[0].url_original);
    });
};
