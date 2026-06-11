# LinkCurto - Encurtador de Links

## Requisitos

- Node.js 18+
- MariaDB ou MySQL
- npm

---

## Windows

### 1. Instalar dependências

```cmd
npm install
```

### 2. Instalar e configurar MySQL

Baixe o MySQL Installer em: https://dev.mysql.com/downloads/installer/

Durante a instalação:
- Escolha **MySQL Server** e **MySQL Workbench**
- Defina a senha do root (anote-a)

Após instalado, inicie o MySQL pelo terminal **como Administrador**:

```cmd
net start MySQL80
```

### 3. Criar banco e tabela

Conecte ao MySQL:

```cmd
mysql -u root -p
```

Digite sua senha e depois execute os comandos abaixo dentro do terminal do MySQL:

```sql
CREATE DATABASE encurtadorLinks;
USE encurtadorLinks;
CREATE TABLE links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    url_original TEXT NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
EXIT;
```

### 4. Configurar variáveis de ambiente

Edite o arquivo `.env` com a senha que você definiu:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=suasenha
DB_NAME=encurtadorLinks
port=3000
```

### 5. Iniciar o servidor

```cmd
node server.js
```

Acesse em: [http://localhost:3000](http://localhost:3000)

### 6. Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/encurtar` | Encurta uma URL (enviar `{"url": "https://..."}`) |
| GET | `/:codigo` | Redireciona para a URL original |

### 7. Manter o servidor rodando (opcional)

Com `pm2`:

```cmd
npm install -g pm2
pm2 start server.js --name encurtador
pm2 save
```

---

## Linux / macOS

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar banco de dados

```bash
sudo systemctl start mariadb
sudo mysql -u root < encutador_links.sql
```

### 3. Configurar variáveis de ambiente

Edite o arquivo `.env` se necessário:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=encurtadorLinks
port=3000
```

### 4. Iniciar o servidor

```bash
node server.js
```

Acesse em: [http://localhost:3000](http://localhost:3000)

### 5. Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/encurtar` | Encurta uma URL (enviar `{"url": "https://..."}`) |
| GET | `/:codigo` | Redireciona para a URL original |

### 6. Manter o servidor rodando (opcional)

```bash
nohup node server.js > server.log 2>&1 &
```

Ou com `pm2`:

```bash
npm install -g pm2
pm2 start server.js --name encurtador
pm2 save
```
