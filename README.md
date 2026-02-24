# InventoryOS — Controle de Estoque de Insumos

Sistema de controle de estoque desenvolvido para o teste prático da **ProjeData**.

## 🏗 Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Back-end | Spring Boot 3.2 + Java 17 |
| Front-end | React 18 |
| Banco de Dados | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Build | Maven (back) / npm (front) |

---

## 📁 Estrutura do Projeto

```
projeto/
├── backend/               # Spring Boot API
│   └── src/main/java/com/projedata/inventory/
│       ├── model/         # Entidades JPA (Product, RawMaterial, ProductRawMaterial)
│       ├── dto/           # DTOs de request/response
│       ├── repository/    # Interfaces Spring Data JPA
│       ├── service/       # Regras de negócio
│       ├── controller/    # Endpoints REST
│       └── config/        # CORS
├── frontend/              # React SPA
│   └── src/
│       ├── pages/         # RawMaterialsPage, ProductsPage, ProductionSuggestionPage
│       ├── services/      # api.js (axios)
│       └── App.js         # Navegação principal
└── schema.sql             # Script SQL de referência
```

---

## ⚙️ Como Executar

### Pré-requisitos
- Java 17+
- Node.js 18+
- PostgreSQL rodando localmente

### 1. Banco de Dados

```sql
CREATE DATABASE inventory_db;
```

> O JPA criará as tabelas automaticamente (`ddl-auto=update`).  
> Opcionalmente, execute `schema.sql` para dados de exemplo.

### 2. Back-end (API)

```bash
cd backend
# Edite src/main/resources/application.properties se necessário
mvn spring-boot:run
```

API disponível em: `http://localhost:8080`

### 3. Front-end

```bash
cd frontend
npm install
npm start
```

Interface disponível em: `http://localhost:3000`

---

## 🔌 Endpoints da API

### Matérias-Primas (`/api/raw-materials`)

| Método | URL | Descrição |
|--------|-----|-----------|
| GET | `/api/raw-materials` | Listar todas |
| GET | `/api/raw-materials/{id}` | Buscar por ID |
| POST | `/api/raw-materials` | Criar |
| PUT | `/api/raw-materials/{id}` | Atualizar |
| DELETE | `/api/raw-materials/{id}` | Excluir |

**Body (POST/PUT):**
```json
{ "name": "Aço Carbono", "stockQuantity": 500 }
```

### Produtos (`/api/products`)

| Método | URL | Descrição |
|--------|-----|-----------|
| GET | `/api/products` | Listar todos (ordenados por valor desc) |
| GET | `/api/products/{id}` | Buscar por ID |
| POST | `/api/products` | Criar com matérias-primas |
| PUT | `/api/products/{id}` | Atualizar (substitui todas as MP) |
| DELETE | `/api/products/{id}` | Excluir |
| **GET** | **`/api/products/production-suggestion`** | **Sugestão de produção** |

**Body (POST/PUT):**
```json
{
  "name": "Engrenagem Industrial",
  "price": 350.00,
  "rawMaterials": [
    { "rawMaterialId": 1, "requiredQuantity": 10 },
    { "rawMaterialId": 2, "requiredQuantity": 5 }
  ]
}
```

---

## 🧠 Algoritmo de Sugestão de Produção

A lógica implementada em `ProductService.getProductionSuggestion()`:

1. **Busca produtos ordenados por preço decrescente** (maior valor primeiro)
2. **Monta um mapa de estoque** atual de todas as matérias-primas
3. Para cada produto:
   - Calcula quantas unidades podem ser produzidas com o estoque disponível  
     → `floor(estoque_disponível / quantidade_necessária)` para cada MP
   - Usa o **menor** desse conjunto (gargalo)
   - Se `maxUnits > 0`, **consome o estoque** e registra a sugestão
4. Retorna a lista de sugestões e o **valor total** da produção sugerida

**Exemplo:** Se o produto A (R$ 300) e o produto B (R$ 150) compartilham a matéria-prima X com estoque 100:
- A precisa de 20 un. → pode fazer 5 peças → consome 100 un.
- B fica com 0 un. → não entra na sugestão

---

## ✅ Requisitos Atendidos

- [x] RNF001 – Web (Chrome, Firefox, Edge)
- [x] RNF002 – API REST separando back-end e front-end
- [x] RNF003 – Layout responsivo (CSS media queries)
- [x] RNF004 – PostgreSQL
- [x] RNF005 – Spring Boot
- [x] RNF006 – React
- [x] RNF007 – Código em inglês (entidades, colunas, variáveis)
- [x] RF001 a RF008 – CRUD completo + sugestão de produção
- [x] Testes unitários (JUnit 5 + Mockito)
