-- InventoryOS - PostgreSQL Schema
-- Run this script to manually create the tables (JPA auto-creates, but this serves as documentation)

CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    price NUMERIC(10, 2) NOT NULL CHECK (price > 0)
);

CREATE TABLE IF NOT EXISTS raw_materials (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    stock_quantity INTEGER NOT NULL CHECK (stock_quantity >= 0)
);

CREATE TABLE IF NOT EXISTS product_raw_materials (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    raw_material_id BIGINT NOT NULL REFERENCES raw_materials(id),
    required_quantity INTEGER NOT NULL CHECK (required_quantity > 0),
    UNIQUE (product_id, raw_material_id)
);

-- Sample data for testing
INSERT INTO raw_materials (name, stock_quantity) VALUES
    ('Aço Carbono', 500),
    ('Borracha', 200),
    ('Alumínio', 300),
    ('Plástico ABS', 150)
ON CONFLICT DO NOTHING;

INSERT INTO products (name, price) VALUES
    ('Engrenagem Industrial', 350.00),
    ('Tampa de Proteção', 120.00),
    ('Suporte Metálico', 220.00)
ON CONFLICT DO NOTHING;
