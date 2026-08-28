CREATE TYPE status_auditoria AS ENUM (
  'Pendente',
  'Aprovado para Pagamento',
  'Divergência de Valor',
  'Erro de Imposto'
);

CREATE TABLE contratos (
  id BIGSERIAL PRIMARY KEY,
  fornecedor TEXT NOT NULL,
  cnpj VARCHAR(18) NOT NULL UNIQUE,
  valor_contratado NUMERIC(15, 2) NOT NULL CHECK (valor_contratado >= 0),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notas_fiscais (
  id BIGSERIAL PRIMARY KEY,
  numero_nota TEXT NOT NULL,
  cnpj_fornecedor VARCHAR(18) NOT NULL REFERENCES contratos(cnpj),
  valor_nota NUMERIC(15, 2) NOT NULL CHECK (valor_nota > 0),
  imposto_retido_declarado NUMERIC(15, 2) NOT NULL CHECK (imposto_retido_declarado >= 0),
  status status_auditoria NOT NULL DEFAULT 'Pendente',
  logs_auditoria TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (cnpj_fornecedor, numero_nota)
);

CREATE INDEX idx_notas_status ON notas_fiscais(status);
CREATE INDEX idx_notas_criado_em ON notas_fiscais(criado_em DESC);
CREATE INDEX idx_notas_cnpj ON notas_fiscais(cnpj_fornecedor);
