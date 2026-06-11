require("dotenv").config();

const express = require("express");
const cors    = require("cors");
const path    = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, "public")));

// API routes
const linkRoutes = require("./routes/linkRoutes");
app.use("/", linkRoutes);

// Fallback: any unknown route that isn't /:codigo → 404 JSON
app.use((req, res) => {
    res.status(404).json({ erro: "Rota não encontrada" });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ erro: "Erro interno do servidor" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
