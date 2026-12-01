-- Categoria "15. Obrigações Fiscais / Impostos" com a subcategoria "Imposto de Renda (IRPF)". Mesmo padrão da 0017 (Tecnologia):
-- idempotente, a categoria principal só nasce se ainda não existir uma com esse nome, e a subcategoria só é criada se a principal
-- ainda não tiver uma com o mesmo nome. Nenhuma categoria ou lançamento existente é alterado.
-- O nome da subcategoria é o que o CSV das quotas do IRPF 2026 (importacoes/irpf-2026-quotas-bradesco.csv) usa na coluna Categoria.
insert into categoria (nome, ordem, cor, natureza, padrao_sistema)
select '15. Obrigações Fiscais / Impostos', coalesce((select max(ordem) from categoria where categoria_pai_id is null and especial is null), 0) + 1, '#B45309', 'despesa', true
where not exists (select 1 from categoria where nome = '15. Obrigações Fiscais / Impostos' and categoria_pai_id is null and especial is null);
--> statement-breakpoint
insert into categoria (nome, categoria_pai_id, ordem, natureza, padrao_sistema)
select s.nome, c.id, s.ordem, 'despesa', true
from categoria c
cross join (values
  ('Imposto de Renda (IRPF)', 1)
) as s(nome, ordem)
where c.nome = '15. Obrigações Fiscais / Impostos' and c.categoria_pai_id is null and c.especial is null
  and not exists (select 1 from categoria f where f.categoria_pai_id = c.id and f.nome = s.nome);
