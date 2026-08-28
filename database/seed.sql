INSERT INTO contratos (fornecedor, cnpj, valor_contratado)
VALUES
  ('Nexa Tecnologia Ltda.', '12.345.678/0001-90', 500000.00),
  ('Atlas Operações S.A.', '98.765.432/0001-10', 350000.00)
ON CONFLICT (cnpj) DO NOTHING;
