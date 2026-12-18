-- Busca o cardápio a cada 3 horas, aos 7 minutos (o horário do pg_cron é UTC).
-- Por que 3 horas: a USP publica a semana inteira de uma vez e às vezes corrige um dia no meio
-- da semana. São 4 restaurantes × 8 buscas = 32 pedidos por dia, uma carga desprezível para a USP.
-- Para ver as execuções: select * from cron.job_run_details order by start_time desc;
-- Para ver o resultado por restaurante: select * from private.menu_sync_log order by id desc;

create extension if not exists pg_cron;

select cron.schedule('sync-menus', '7 */3 * * *', $$select private.sync_menus()$$);
