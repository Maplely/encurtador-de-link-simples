# LinkCurto - Encurtador de Links

## Requisitos

- Node.js 18+
- MySQL ou MariaDB rodando

---

## Setup rápido (Windows / Linux / macOS)

```bash
# 1. Configura tudo de uma vez:
npm run setup

# 2. Iniciar o servidor:
npm start
```

O `npm run setup` cria o `.env`, instala dependências, e tenta criar o banco e a tabela automaticamente.

Acesse em: [http://localhost:3000](http://localhost:3000)

---

## Setup manual

### 1. Instalar dependências

```bash
npm install
```

### 2. Criar o banco de dados

```sql
CREATE DATABASE encurtadorLinks;
USE encurtadorLinks;
CREATE TABLE links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    url_original TEXT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Ou importe o arquivo SQL:

```bash
mysql -u root < encutador_links.sql
```

### 3. Configurar ambiente (opcional)

Crie um arquivo `.env` na raiz:

```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=encurtadorLinks
DB_PORT=3306
PORT=3000
```

Os valores acima já são os padrão — você só precisa do `.env` se usar senha ou porta diferente.

### 4. Iniciar

```bash
npm start
```

---

## Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/encurtar` | Encurta uma URL (enviar `{"url": "https://..."}`) |
| GET | `/:codigo` | Redireciona para a URL original |

---

## Produção (opcional)

```bash
npm install -g pm2
pm2 start server.js --name encurtador
pm2 save
```
