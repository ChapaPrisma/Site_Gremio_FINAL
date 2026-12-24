-- Linhas 8012-10 e 8022-10: dias e horário como o GTFS da SPTrans traz (calendário USD, todos os
-- dias, com partidas de hora em hora entre 1h e 4h). O site antigo dizia que elas rodam nos fins
-- de semana e feriados quase o dia todo; a diferença fica no marcador [A CONFERIR].
update public.bus_lines
set days = 'Todos os dias, de madrugada [A CONFERIR: é o que o GTFS traz; o site antigo dizia sábados, domingos e feriados]',
    hours = '1h às 4h [A CONFERIR: é o que o GTFS traz; o site antigo dizia quase o dia todo nos fins de semana]',
    frequency = 'De hora em hora'
where id in ('8012-10', '8022-10');
