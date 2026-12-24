-- PDFs do Fuja (docs/fujas.md, decisão 0010).
-- Bucket público: qualquer pessoa baixa um PDF pelo endereço dele, sem login (decisão 0004).
-- Não há política em storage.objects para este bucket: pela API pública ninguém lista, envia,
-- troca nem apaga arquivos. Só quem administra o projeto (painel ou linha de comando) grava.
-- Limites: só PDF, até 10 MB por arquivo (o maior hoje tem 4,5 MB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fujas', 'fujas', true, 10485760, array['application/pdf'])
on conflict (id) do nothing;
