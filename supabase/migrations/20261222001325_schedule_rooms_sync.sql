-- Agendamentos das buscas de Salas e grade (o horário do pg_cron é UTC; São Paulo é UTC-3).
--
-- AINDA NÃO APLICADA EM PRODUÇÃO: aplique depois de *_create_rooms.sql e da publicação da Edge
-- Function sync-class-sections (supabase/functions/sync-class-sections).
--
-- Para ver as execuções: select * from cron.job_run_details order by start_time desc;

-- USPolis: de hora em hora, das 6h às 23h de São Paulo (9h às 2h em UTC), no minuto 15.
-- private.sync_rooms tem a própria trava de 1 hora: nem uma chamada manual fora de hora
-- consulta o USPolis antes do tempo.
select cron.schedule('sync-rooms', '15 0-2,9-23 * * *', $$select private.sync_rooms()$$);

-- JupiterWeb: pede à Edge Function uma rodada de turmas. Ela responde na hora e trabalha em
-- segundo plano: até 30 disciplinas, uma página por vez, com pausa de 1,5 s.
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

-- De 15 em 15 minutos, das 3h às 5h45 de São Paulo (6h às 8h45 em UTC): 12 rodadas de até 30
-- disciplinas por noite. Cada disciplina vale 3 dias, então o milhar de disciplinas da Poli e
-- das que o USPolis tem se renova em cerca de 3 noites. De madrugada, o JupiterWeb está calmo.
select cron.schedule('sync-class-sections', '*/15 6-8 * * *', $$select private.request_class_sections_sync()$$);
