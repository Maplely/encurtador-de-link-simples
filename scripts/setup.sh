#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "=== LinkCurto - Setup ==="

# ── 1. .env ──
if [ ! -f .env ]; then
  echo "[1/4] Criando .env com valores padrão..."
  cat > .env <<-EOF
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=encurtadorLinks
DB_PORT=3306
PORT=3000
EOF
else
  echo "[1/4] .env já existe, pulando..."
fi

# ── 2. Dependências ──
echo "[2/4] Instalando dependências..."
npm install --silent

# ── 3. Banco de dados ──
echo "[3/4] Configurando banco de dados..."

source_env() {
  set -a
  [ -f .env ] && source .env
  set +a
}
source_env

MYSQL_AVAILABLE=false
if command -v mysql &>/dev/null; then
  MYSQL_AVAILABLE=true
fi

if [ "$MYSQL_AVAILABLE" = true ]; then
  MYSQL_CMD="mysql -u ${DB_USER:-root}"
  [ -n "${DB_PASSWORD:-}" ] && MYSQL_CMD="$MYSQL_CMD -p${DB_PASSWORD}"
  MYSQL_CMD="$MYSQL_CMD -h ${DB_HOST:-127.0.0.1} -P ${DB_PORT:-3306}"

  echo "  Criando banco de dados '${DB_NAME:-encurtadorLinks}'..."
  $MYSQL_CMD -e "CREATE DATABASE IF NOT EXISTS \`${DB_NAME:-encurtadorLinks}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null && \
  echo "  Banco pronto." || \
  echo "  Aviso: Não foi possível criar o banco."

  echo "  Criando tabela 'links'..."
  $MYSQL_CMD "${DB_NAME:-encurtadorLinks}" -e "CREATE TABLE IF NOT EXISTS links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    url_original TEXT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );" 2>/dev/null && \
  echo "  Tabela pronta." || \
  echo "  Aviso: Não foi possível criar a tabela."
else
  echo "  mysql CLI não encontrado."
  echo "  Crie o banco '${DB_NAME:-encurtadorLinks}' manualmente e execute:"
  echo "    mysql -u root ${DB_NAME:-encurtadorLinks} < encutador_links.sql"
fi

# ── 4. Concluído ──
echo "[4/4] Pronto!"
echo ""
echo "Para iniciar: npm start"
