#!/usr/bin/env node
const fs   = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const mysql = require("mysql2");

const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");

function step(n, msg) {
  console.log(`[${n}/4] ${msg}`);
}

function envVal(key, def) {
  return process.env[key] || def;
}

async function main() {
  console.log("=== LinkCurto - Setup ===\n");

  // ── 1. .env ──
  if (!fs.existsSync(ENV_PATH)) {
    step(1, "Criando .env com valores padrão...");
    fs.writeFileSync(ENV_PATH, [
      "DB_HOST=127.0.0.1",
      "DB_USER=root",
      "DB_PASSWORD=",
      "DB_NAME=encurtadorLinks",
      "DB_PORT=3306",
      "PORT=3000",
      "",
    ].join("\n"));
  } else {
    step(1, ".env já existe, pulando...");
  }

  // ── 2. npm install ──
  step(2, "Instalando dependências...");
  execSync("npm install", { cwd: ROOT, stdio: "inherit" });

  // ── 3. Banco de dados ──
  step(3, "Configurando banco de dados...");

  const config = {
    host:     envVal("DB_HOST", "127.0.0.1"),
    user:     envVal("DB_USER", "root"),
    password: envVal("DB_PASSWORD", ""),
    port:     Number(envVal("DB_PORT", 3306)),
  };
  const dbName = envVal("DB_NAME", "encurtadorLinks");

  try {
    const conn = mysql.createConnection(config);

    await conn.promise().query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.promise().query(`USE \`${dbName}\``);

    await conn.promise().query(`
      CREATE TABLE IF NOT EXISTS links (
        id INT AUTO_INCREMENT PRIMARY KEY,
        codigo VARCHAR(20) NOT NULL UNIQUE,
        url_original TEXT NOT NULL,
        criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    conn.end();
    console.log("  Banco e tabela prontos.");
  } catch (err) {
    console.log("  Aviso: Não foi possível configurar o banco automaticamente.");
    console.log(`  Erro: ${err.message}`);
    console.log(`  Crie o banco '${dbName}' manualmente e execute o script SQL.`);
  }

  // ── 4. Fim ──
  step(4, "Pronto!\n");
  console.log("Para iniciar: npm start");
}

main().catch((err) => {
  console.error("Erro no setup:", err.message);
  process.exit(1);
});
