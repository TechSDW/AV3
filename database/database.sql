CREATE DATABASE IF NOT EXISTS aerocode
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aerocode;

CREATE TABLE aeronave (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    modelo VARCHAR(150) NOT NULL,
    tipo ENUM('COMERCIAL','MILITAR') NOT NULL,
    capacidade INT,
    alcance_km INT,
    cliente_nome VARCHAR(150)
);

CREATE TABLE peca (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aeronave_id INT NOT NULL,
    nome VARCHAR(200) NOT NULL,
    tipo ENUM('NACIONAL','IMPORTADA') NOT NULL,
    fornecedor VARCHAR(200),
    status ENUM('EM_PRODUCAO','EM_TRANSPORTE','PRONTA') NOT NULL DEFAULT 'EM_PRODUCAO',
    observacoes TEXT DEFAULT NULL,
    FOREIGN KEY (aeronave_id) REFERENCES aeronave(id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE funcionario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(200) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    telefone VARCHAR(50),
    endereco TEXT,
    usuario VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    nivel_permissao ENUM('ADMINISTRADOR','ENGENHEIRO','OPERADOR') NOT NULL DEFAULT 'OPERADOR'
);

CREATE TABLE etapa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aeronave_id INT NOT NULL,
    nome VARCHAR(200) NOT NULL,
    ordem_etapa INT DEFAULT 0,
    status ENUM('PENDENTE','ANDAMENTO','CONCLUIDA') NOT NULL DEFAULT 'PENDENTE',
    FOREIGN KEY (aeronave_id) REFERENCES aeronave(id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE etapa_funcionario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    etapa_id INT NOT NULL,
    funcionario_id INT NOT NULL,
    UNIQUE KEY uq_etapa_funcionario(etapa_id, funcionario_id),
    FOREIGN KEY (etapa_id) REFERENCES etapa(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (funcionario_id) REFERENCES funcionario(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

INSERT INTO funcionario (nome, cpf, telefone, endereco, usuario, senha, nivel_permissao)
VALUES (
    'admin',
    '000.000.000-00',
    '000000000',
    'Sistema',
    'admin',
    'admin',
    'ADMINISTRADOR'
);