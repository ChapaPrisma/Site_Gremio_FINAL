import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip, ChipGroup } from '@/components/chip';
import { RuledRow } from '@/components/ruled-row';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import type { RoomsData } from '@/lib/rooms';
import { webClass } from '@/lib/web-class';
import {
  formatTime,
  roomsByBuilding,
  statusLabel,
  syncMinutesBetween,
  type Room,
} from '@/lib/timetable';

// Salas livres agora, por prédio. "Livre" quer dizer sem aula, prova, reunião ou evento
// registrado no USPolis.
//
// O mapa de salas livres entra aqui, acima da lista, com o CampusMap (src/components/campus-map.tsx):
// um marcador por prédio com o número de salas livres, na posição de src/lib/poli-buildings.ts, e o
// toque no prédio filtrando a lista abaixo. Falta casar os nomes de prédio do USPolis com os de lá.

// Quantas salas de cada prédio aparecem de início: as que ficam livres por mais tempo.
const firstRooms = 8;

const uspolisUrl = 'https://www.uspolis.com.br/public/allocations';

export function FreeRooms({
  data,
  today,
  minute,
  weekday,
  now,
}: {
  data: RoomsData;
  today: string;
  minute: number;
  // 0 é segunda.
  weekday: number;
  // Agora, em milissegundos, para saber há quanto tempo o USPolis foi consultado.
  now: number;
}) {
  const [building, setBuilding] = useState<string | null>(null);
  const [onlyFree, setOnlyFree] = useState(true);
  // Os prédios com a lista de salas aberta inteira.
  const [expanded, setExpanded] = useState<string[]>([]);

  if (data.rooms.length === 0) {
    return (
      <ThemedText>
        As salas ainda não chegaram do USPolis. A busca roda de hora em hora, das 6h às 23h.
      </ThemedText>
    );
  }
  if (data.date !== today) {
    return (
      <ThemedText>
        As salas salvas neste aparelho são de outro dia. Com internet, a lista de hoje aparece aqui.
      </ThemedText>
    );
  }

  const buildings = roomsByBuilding(data.rooms, data.occupations, minute);
  const total = buildings.reduce((sum, group) => sum + group.total, 0);
  const free = buildings.reduce(
    (sum, group) => sum + group.rooms.filter(({ status }) => status.free).length,
    0,
  );
  // Atraso da última consulta, sem contar a pausa da madrugada (a busca roda das 6h às 23h).
  const minutesLate = data.uspolisCheckedAt
    ? syncMinutesBetween(new Date(data.uspolisCheckedAt).getTime(), now)
    : null;
  const shown = buildings.filter((group) => building === null || group.building === building);

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" style={styles.intro}>
        Às {formatTime(minute)}, {free} de {total} salas estão sem nada registrado no USPolis.
      </ThemedText>
      {minutesLate !== null && minutesLate > 3 * 60 && (
        <ThemedText type="bold">
          O USPolis não responde desde{' '}
          {new Date(data.uspolisCheckedAt!).toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'America/Sao_Paulo',
          })}
          . O que foi marcado depois disso não aparece.
        </ThemedText>
      )}
      {weekday >= 5 && (
        <ThemedText>
          Fim de semana: quase não há aulas, mas os prédios podem estar fechados.
        </ThemedText>
      )}
      {free === total && weekday < 5 && (
        <ThemedText>
          Nenhuma sala tem aula ou evento registrado agora. Em férias e feriados, os prédios podem
          estar fechados.
        </ThemedText>
      )}
      {(minute < 7 * 60 || minute >= 23 * 60) && (
        <ThemedText>Fora do horário de aulas: os prédios podem estar fechados.</ThemedText>
      )}
      <ThemedText style={styles.intro}>
        O USPolis depende de alguém registrar cada atividade. Uma sala livre aqui pode estar em uso.
        Para reservar, use o <TextLink href={uspolisUrl}>USPolis</TextLink>.
      </ThemedText>

      <ChipGroup role="radiogroup" label="Prédio">
        <Chip role="radio" selected={building === null} onPress={() => setBuilding(null)}>
          Todos os prédios
        </Chip>
        {buildings.map((group) => (
          <Chip
            key={group.building}
            role="radio"
            selected={building === group.building}
            onPress={() => setBuilding(group.building)}>
            {group.building}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup>
        <Chip role="checkbox" selected={onlyFree} onPress={() => setOnlyFree(!onlyFree)}>
          Só as livres
        </Chip>
      </ChipGroup>

      {shown.map((group) => {
        const freeHere = group.rooms.filter(({ status }) => status.free);
        const all = onlyFree ? freeHere : group.rooms;
        const whole = building !== null || expanded.includes(group.building);
        const list = whole || all.length <= firstRooms + 2 ? all : all.slice(0, firstRooms);
        return (
          <RuledRow
            key={group.building}
            title={`${group.building}: ${freeHere.length} de ${group.total} livres`}>
            {list.length === 0 ? (
              <ThemedText themeColor="textSecondary">
                Nenhuma sala livre neste prédio agora.
              </ThemedText>
            ) : (
              <View role="list" style={[styles.list, webClass('two-columns')]}>
                {list.map(({ room, status }) => (
                  <ThemedText key={room.id} role="listitem">
                    <ThemedText type="bold">{room.name}</ThemedText>
                    {roomDetails(room)} · {statusLabel(status)}
                  </ThemedText>
                ))}
              </View>
            )}
            {list.length < all.length && (
              <ChipGroup>
                <Chip role="button" onPress={() => setExpanded([...expanded, group.building])}>
                  {`Ver as ${all.length} salas`}
                </Chip>
              </ChipGroup>
            )}
          </RuledRow>
        );
      })}
    </View>
  );
}

function roomDetails(room: Room) {
  const parts = [
    room.capacity ? `${room.capacity} lugares` : null,
    room.floor === null ? null : room.floor === 0 ? 'térreo' : `${room.floor}º andar`,
    room.accessible ? 'acessível' : null,
  ].filter(Boolean);
  return parts.length ? ` · ${parts.join(', ')}` : '';
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.three,
  },
  intro: {
    maxWidth: MaxTextWidth,
  },
  list: {
    rowGap: Spacing.one,
    columnGap: Spacing.five,
  },
});
