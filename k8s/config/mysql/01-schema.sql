-- ==========================================================================
-- Saber+ — estrutura inicial do banco (usada pelo container do MySQL)
--
-- O MySQL oficial roda tudo que está em /docker-entrypoint-initdb.d na
-- PRIMEIRA vez que o volume é criado. As tabelas extras (conquistas,
-- recuperação de senha) e as colunas novas o próprio server.js cria ao subir.
-- ==========================================================================
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS usuario (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(120) NOT NULL,
  email         VARCHAR(180) NOT NULL UNIQUE,
  senha         VARCHAR(100) NULL,
  tipo_usuario  VARCHAR(20)  NOT NULL DEFAULT 'professor',  -- professor | admin
  status        VARCHAR(20)  NULL DEFAULT 'aprovado',       -- aprovado | pendente | rejeitado
  telefone      VARCHAR(30)  NULL,
  instituicao   VARCHAR(150) NULL,
  materia       VARCHAR(100) NULL,
  foto_url      VARCHAR(500) NULL,
  criado_em     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sala (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(120) NOT NULL,
  serie         VARCHAR(60)  NULL,
  materia       VARCHAR(100) NULL,
  codigo        VARCHAR(20)  NOT NULL UNIQUE,
  senha_emojis  VARCHAR(100) NULL,
  tema_senha    VARCHAR(40)  NULL,
  professor_id  INT          NOT NULL,
  ano_letivo    INT          NULL,
  tipo_sala     VARCHAR(20)  NOT NULL DEFAULT 'permanente',  -- permanente | temporaria
  expires_at    DATETIME     NULL,
  status        VARCHAR(20)  NOT NULL DEFAULT 'ativa',
  criado_em     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  KEY idx_professor (professor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS aluno_sala (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  nome_aluno     VARCHAR(80)  NOT NULL,
  sala_id        INT          NOT NULL,
  pin            VARCHAR(100) NULL,
  pontos         INT          NOT NULL DEFAULT 0,
  entrou_em      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  ultimo_acesso  DATETIME     NULL,
  KEY idx_sala (sala_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS atividade (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  titulo        VARCHAR(200) NOT NULL,
  tipo          VARCHAR(30)  NOT NULL,
  sala_id       INT          NULL,
  professor_id  INT          NOT NULL,
  conteudo      LONGTEXT     NULL,
  tempo_limite  INT          NULL,
  publica       TINYINT(1)   NOT NULL DEFAULT 0,
  origem_id     INT          NULL,
  tema          VARCHAR(30)  NULL,
  criado_em     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  KEY idx_sala (sala_id),
  KEY idx_professor (professor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS resposta_aluno (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  atividade_id  INT          NOT NULL,
  nome_aluno    VARCHAR(80)  NOT NULL,
  sala_id       INT          NOT NULL,
  resposta      LONGTEXT     NULL,
  nota          DECIMAL(5,2) NULL,
  corrigido     TINYINT(1)   NOT NULL DEFAULT 0,
  comentario    TEXT         NULL,
  duracao_s     INT          NULL,
  criado_em     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  KEY idx_atividade (atividade_id),
  KEY idx_sala (sala_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Usuários de demonstração (senha dos dois: Saber@2026)
INSERT IGNORE INTO usuario (nome, email, senha, tipo_usuario, status) VALUES
  ('Administrador', 'admin@sabermais.local',
   '$2b$10$LjC2qd1izwTDsd6iWwAsMulDVhDa9M.yh2jhnSYIbS.MVcOOIej0e', 'admin', 'aprovado'),
  ('Professor Demo', 'professor@sabermais.local',
   '$2b$10$LjC2qd1izwTDsd6iWwAsMulDVhDa9M.yh2jhnSYIbS.MVcOOIej0e', 'professor', 'aprovado');
