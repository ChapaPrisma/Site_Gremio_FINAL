-- Fecha o acesso público aos PDFs do Fuja (docs/fujas.md, seção "Fuja oculto").
-- O Fuja está oculto e os 336 PDFs ainda trazem a marca da chapa e, em alguns, nomes de estudantes.
-- Nada é apagado: os arquivos continuam no bucket e só quem administra o projeto lê.
-- Para reabrir, depois de trocar os PDFs por versões sem a marca: public = true.
update storage.buckets set public = false where id = 'fujas';
