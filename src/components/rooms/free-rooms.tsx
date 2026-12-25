import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip, ChipGroup } from '@/components/chip';
import { Dialog } from '@/components/dialog';
import { RuledRow } from '@/components/ruled-row';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Fonts, MaxTextWidth, RoomColors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { addDays } from '@/lib/calendar';
import { daysShown, type RoomsData } from '@/lib/rooms';
import {
  dayEnd,
  dayStart,
  filterRooms,
  formatTime,
  freeCurve,
  occupationLabel,
  occupationsByRoom,
  roomsByBuilding,
  roomStatus,
  roomTone,
  statusLabel,
  syncMinutesBetween,
  weekdayOf,
  weekdayShort,
  type Occupation,
  type Room,
} from '@/lib/timetable';
import { webClass } from '@/lib/web-class';

import { DayCurve } from './day-curve';

// Salas livres: o número grande e a curva do dia na abertura e, embaixo, um quadrado por sala, que
// muda de cor com o horário. "Livre" quer dizer sem aula, prova, reunião ou evento registrado no
// USPolis.

const uspolisUrl = 'https://www.uspolis.com.br/public/allocations';
const capacities = [0, 20, 40, 80];

const dayLabel = (date: string, today: string) => {
  if (date === today) return 'Hoje';
  if (date === addDays(today, 1)) return 'Amanhã';
  const [, month, day] = date.split('-').map(Number);
  return `${weekdayShort[weekdayOf(date)]} ${day}/${month}`;
};

export function FreeRooms({
  data,
  today,
  minute: nowMinute,
  now,
}: {
  data: RoomsData;
  today: string;
  minute: number;
  // Agora, em milissegundos, para saber há quanto tempo o USPolis foi consultado.
  now: number;
}) {
  // Sem escolha, a tela segue o relógio.
  const [chosen, setChosen] = useState<{ date: string; minute: number } | null>(null);
  const [building, setBuilding] = useState<string | null>(null);
  const [minCapacity, setMinCapacity] = useState(0);
  const [accessible, setAccessible] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);
  const [open, setOpen] = useState<Room | null>(null);

  const { date, minute } = chosen ?? { date: today, minute: nowMinute };
  const byRoom = useMemo(() => occupationsByRoom(data.occupations, date), [data, date]);
  const rooms = useMemo(
    () => filterRooms(data.rooms, { building, minCapacity, accessible }),
    [data, building, minCapacity, accessible],
  );
  const points = useMemo(() => freeCurve(rooms, byRoom), [rooms, byRoom]);

  const lastDay = addDays(data.date, daysShown - 1);
  const days = Array.from({ length: daysShown }, (_, index) => addDays(today, index)).filter(
    (day) => day >= data.date && day <= lastDay,
  );
  if (data.rooms.length === 0 || days.length === 0) {
    return (
      <Section tone="yellow">
        <ThemedText type="lead" style={styles.text}>
          {data.rooms.length === 0
            ? 'As salas ainda não chegaram do USPolis. A busca roda de hora em hora, das 6h às 23h.'
            : 'As salas salvas neste aparelho são de outra semana. Com internet, a lista de hoje aparece aqui.'}
        </ThemedText>
      </Section>
    );
  }

  const buildings = roomsByBuilding(rooms, byRoom, minute);
  const free = rooms.filter((room) => roomStatus(byRoom.get(room.id) ?? [], minute).free).length;
  const filtered = building !== null || minCapacity > 0 || accessible;
  const allBuildings = [...new Set(filterRooms(data.rooms, noFilter).map((room) => room.building))];
  allBuildings.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  // Atraso da última consulta, sem contar a pausa da madrugada (a busca roda das 6h às 23h).
  const minutesLate = data.uspolisCheckedAt
    ? syncMinutesBetween(new Date(data.uspolisCheckedAt).getTime(), now)
    : null;
  const when =
    chosen === null
      ? 'agora'
      : `${date === today ? '' : `${dayLabel(date, today).toLowerCase()}, `}às ${formatTime(minute)}`;
  const shown = buildings
    .map((group) => ({
      ...group,
      free: group.rooms.filter(({ status }) => status.free).length,
      rooms: group.rooms.filter(({ status }) => !onlyFree || status.free),
    }))
    .filter((group) => group.rooms.length > 0);

  return (
    <>
      <Section tone="yellow">
        <View style={styles.pulse} aria-live="polite">
          <ThemedText type="title" style={styles.number}>
            {free}
          </ThemedText>
          <View style={styles.pulseText}>
            <ThemedText type="heading">
              {free === 1 ? 'sala livre' : 'salas livres'} {when}, segundo o USPolis
            </ThemedText>
            <ThemedText>
              de {rooms.length} {filtered ? 'com os filtros escolhidos' : 'na Poli'}
              {chosen === null ? `, às ${formatTime(minute)}` : ''}.
              {minute < dayStart || minute >= dayEnd ? ' Fora do horário de aulas.' : ''}
            </ThemedText>
          </View>
        </View>
        <DayCurve
          points={points}
          total={rooms.length}
          minute={minute}
          onChange={(next) => setChosen({ date, minute: next })}
        />
        <View style={styles.when}>
          <ChipGroup role="radiogroup" label="Dia">
            {days.map((day) => (
              <Chip
                key={day}
                role="radio"
                selected={day === date}
                onPress={() => setChosen({ date: day, minute })}>
                {dayLabel(day, today)}
              </Chip>
            ))}
          </ChipGroup>
          {chosen !== null && (
            <Chip role="button" onPress={() => setChosen(null)}>
              Voltar para agora
            </Chip>
          )}
        </View>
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
      </Section>

      <Section title="Salas livres">
        <ThemedText style={styles.text}>
          Cada quadrado é uma sala. Toque nela para ver o dia inteiro. O USPolis depende de alguém
          registrar cada atividade: uma sala livre aqui pode estar em uso
          {weekdayOf(date) >= 5 ? ', e no fim de semana os prédios podem estar fechados' : ''}.
        </ThemedText>
        <View style={styles.filters}>
          <ChipGroup role="radiogroup" label="Prédio">
            <Chip role="radio" selected={building === null} onPress={() => setBuilding(null)}>
              Todos os prédios
            </Chip>
            {allBuildings.map((name) => (
              <Chip
                key={name}
                role="radio"
                selected={building === name}
                onPress={() => setBuilding(name)}>
                {name}
              </Chip>
            ))}
          </ChipGroup>
          <View style={styles.when}>
            <ChipGroup role="radiogroup" label="Quantas pessoas">
              {capacities.map((value) => (
                <Chip
                  key={value}
                  role="radio"
                  selected={minCapacity === value}
                  onPress={() => setMinCapacity(value)}>
                  {value === 0 ? 'Qualquer tamanho' : `${value} ou mais`}
                </Chip>
              ))}
            </ChipGroup>
            <ChipGroup>
              <Chip
                role="checkbox"
                selected={accessible}
                onPress={() => setAccessible(!accessible)}>
                Acessível
              </Chip>
              <Chip role="checkbox" selected={onlyFree} onPress={() => setOnlyFree(!onlyFree)}>
                Só as livres
              </Chip>
            </ChipGroup>
          </View>
        </View>
        <View style={styles.legend}>
          <LegendItem color={RoomColors.free}>Livre</LegendItem>
          <LegendItem color={RoomColors.short}>Livre por menos de 1h</LegendItem>
          <LegendItem>Ocupada</LegendItem>
        </View>

        {shown.length === 0 && (
          <ThemedText type="heading">
            Nenhuma sala com esses filtros. Tente outro tamanho ou outro prédio.
          </ThemedText>
        )}
        <View>
          {shown.map((group) => (
            <RuledRow
              key={group.building}
              level={3}
              title={group.building}
              aside={
                <ThemedText themeColor="textSecondary">
                  {group.free} de {group.total} livres
                </ThemedText>
              }>
              <View
                role="list"
                aria-label={`Salas: ${group.building}`}
                style={[styles.tiles, webClass('room-tiles')]}>
                {group.rooms.map(({ room, status }) => (
                  <RoomTile
                    key={room.id}
                    room={room}
                    tone={roomTone(status, minute)}
                    label={statusLabel(status)}
                    until={
                      status.until === null ? 'o resto do dia' : `até ${formatTime(status.until)}`
                    }
                    onPress={() => setOpen(room)}
                  />
                ))}
              </View>
            </RuledRow>
          ))}
        </View>
        <ThemedText style={styles.text}>
          Para reservar uma sala, use o <TextLink href={uspolisUrl}>USPolis</TextLink>.
        </ThemedText>
      </Section>

      {open && (
        <RoomDialog
          room={open}
          occupations={byRoom.get(open.id) ?? []}
          when={`${dayLabel(date, today)}, às ${formatTime(minute)}`}
          minute={minute}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

const noFilter = { building: null, minCapacity: 0, accessible: false };

function LegendItem({ color, children }: { color?: string; children: string }) {
  const theme = useTheme();
  return (
    <View style={styles.legendItem}>
      <View
        style={[
          styles.legendColor,
          { backgroundColor: color ?? theme.backgroundElement, borderColor: theme.border },
        ]}
      />
      <ThemedText type="small">{children}</ThemedText>
    </View>
  );
}

function RoomTile({
  room,
  tone,
  label,
  until,
  onPress,
}: {
  room: Room;
  tone: 'free' | 'short' | 'busy';
  label: string;
  until: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const colors = {
    free: { background: RoomColors.free, text: RoomColors.onFree },
    short: { background: RoomColors.short, text: RoomColors.onShort },
    busy: { background: theme.backgroundElement, text: theme.textSecondary },
  }[tone];
  return (
    <View role="listitem" style={styles.cell}>
      <Pressable
        role="button"
        aria-label={`${room.name}: ${label}`}
        onPress={onPress}
        style={[styles.tile, { backgroundColor: colors.background }, webClass('room-tile')]}>
        <ThemedText type="smallBold" numberOfLines={2} style={{ color: colors.text }}>
          {room.name}
        </ThemedText>
        <ThemedText type="small" style={[styles.tileText, { color: colors.text }]}>
          {until}
        </ThemedText>
      </Pressable>
    </View>
  );
}

// O detalhe de uma sala: o que se sabe dela, o estado no horário escolhido e o dia inteiro.
function RoomDialog({
  room,
  occupations,
  when,
  minute,
  onClose,
}: {
  room: Room;
  occupations: Occupation[];
  when: string;
  minute: number;
  onClose: () => void;
}) {
  const theme = useTheme();
  const details = [
    room.building,
    room.capacity ? `até ${room.capacity} pessoas` : null,
    room.floor === null ? null : room.floor === 0 ? 'térreo' : `${room.floor}º andar`,
    room.accessible ? 'acessível' : null,
  ].filter(Boolean);
  const place = (value: number) =>
    ((Math.min(dayEnd, Math.max(dayStart, value)) - dayStart) / (dayEnd - dayStart)) * 100;
  return (
    <Dialog title={room.name} onClose={onClose}>
      <ThemedText>{details.join(', ')}.</ThemedText>
      <ThemedText type="heading">
        {when}: {statusLabel(roomStatus(occupations, minute))}.
      </ThemedText>
      <View aria-hidden>
        <View style={[styles.line, { backgroundColor: RoomColors.free }]}>
          {occupations.map((item) => (
            <View
              key={`${item.startsMin}-${item.endsMin}`}
              style={[
                styles.lineBusy,
                {
                  left: `${place(item.startsMin)}%`,
                  width: `${place(item.endsMin) - place(item.startsMin)}%`,
                  backgroundColor: theme.backgroundSelected,
                },
              ]}
            />
          ))}
          <View
            style={[styles.lineNow, { left: `${place(minute)}%`, backgroundColor: theme.text }]}
          />
        </View>
        <View style={styles.lineHours}>
          {[7, 11, 15, 19, 23].map((hour) => (
            <ThemedText key={hour} type="small" themeColor="textSecondary">
              {hour}h
            </ThemedText>
          ))}
        </View>
      </View>
      {occupations.length === 0 ? (
        <ThemedText>Nenhuma ocupação registrada neste dia.</ThemedText>
      ) : (
        <View role="list">
          {[...occupations]
            .sort((a, b) => a.startsMin - b.startsMin)
            .map((item) => (
              <ThemedText key={`${item.startsMin}-${item.endsMin}`} role="listitem">
                <ThemedText type="bold">
                  {formatTime(item.startsMin)}–{formatTime(item.endsMin)}
                </ThemedText>{' '}
                {occupationLabel(item)}
              </ThemedText>
            ))}
        </View>
      )}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  text: {
    maxWidth: MaxTextWidth,
  },
  pulse: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: Spacing.four,
  },
  number: {
    fontFamily: Fonts.heading,
    fontSize: 112,
    lineHeight: 116,
    letterSpacing: -5,
    fontVariant: ['tabular-nums'],
  },
  pulseText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 220,
    maxWidth: 420,
  },
  when: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
    rowGap: Spacing.two,
  },
  filters: {
    gap: Spacing.three,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
    rowGap: Spacing.two,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  legendColor: {
    width: 20,
    height: 20,
    borderWidth: 1,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
  },
  cell: {
    // Na web, a grade de CSS decide a largura (src/areas.css, .room-tiles).
    minWidth: 124,
  },
  tile: {
    minHeight: 88,
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: 8,
  },
  tileText: {
    lineHeight: 19,
  },
  line: {
    height: 28,
  },
  lineBusy: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  lineNow: {
    position: 'absolute',
    top: -4,
    bottom: -4,
    width: 3,
    marginLeft: -1,
  },
  lineHours: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
