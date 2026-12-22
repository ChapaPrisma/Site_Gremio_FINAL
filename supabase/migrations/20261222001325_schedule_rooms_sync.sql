-- Agendamentos das buscas de Salas e grade (o horário do pg_cron é UTC; São Paulo é UTC-3).
--
-- AINDA NÃO APLICADA EM PRODUÇÃO: aplique depois de *_create_rooms.sql e da publicação da Edge
-- Function sync-class-sections (supabase/functions/sync-class-sections), com verify_jwt desligado.
--
-- Para ver as execuções: select * from cron.job_run_details order by start_time desc;

-- USPolis: de hora em hora, das 6h às 23h de São Paulo (9h às 2h em UTC), no minuto 15.
-- private.sync_rooms tem a própria trava de 1 hora: nem uma chamada manual fora de hora
-- consulta o USPolis antes do tempo.
select cron.schedule('sync-rooms', '15 0-2,9-23 * * *', $$select private.sync_rooms()$$);

-- JupiterWeb: pede à Edge Function uma rodada de turmas. Ela responde na hora e trabalha em
-- segundo plano: até 15 disciplinas, uma página por vez, com pausa de 1,5 s. Fora da janela das
-- 3h às 6h, private.claim_class_section_batch não entrega nada e a função não consulta a USP.
create or replace function private.request_class_sections_sync()
returns void
language plpgsql
set search_path = ''
as $$
declare
  response extensions.http_response;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '20');
  response := extensions.http_post(
    'https://pltakuckkespejbqgviw.supabase.co/functions/v1/sync-class-sections', '{}', 'application/json');
  if response.status >= 300 then
    insert into private.class_section_sync_log (ok, detail)
    values (false, format('Edge Function respondeu HTTP %s: %s', response.status, left(response.content, 300)));
  end if;
end;
$$;

revoke all on function private.request_class_sections_sync() from public, anon, authenticated;

-- De 10 em 10 minutos, das 3h às 5h50 de São Paulo (6h às 8h50 em UTC): 18 rodadas de até 15
-- disciplinas, cerca de 270 páginas por noite. A fila tem umas 1.700 disciplinas (dezembro de
-- 2026): a primeira volta leva cerca de uma semana; depois, as que têm turmas são lidas de novo em
-- geral a cada 3 dias, e as sem oferecimento a cada 2 semanas.
select cron.schedule('sync-class-sections', '*/10 6-8 * * *', $$select private.request_class_sections_sync()$$);
