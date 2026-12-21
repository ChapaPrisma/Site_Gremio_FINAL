import { Link, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import { fetchEvents, readCachedEvents } from '@/lib/agenda';
import {
  addMonths,
  buildIcs,
  dayLabel,
  eventsOn,
  filterByTrack,
  groupByMonth,
  monthGrid,
  monthLabel,
  nextAfter,
  rangeLabel,
  todayInSaoPaulo,
  tracksOf,
  upcoming,
  weekdays,
  type CalendarEvent,
} from '@/lib/calendar';
import { canSaveFile, saveFile } from '@/lib/save-file';

// Tela provisória: mostra tudo o que o backend entrega, sem identidade visual.
// A lógica está em src/lib/calendar.ts e os dados em src/lib/agenda.ts; quando o design
// chegar, só esta tela muda.
//
// Começa na lista: no celular ela mostra o título de cada data, que não cabe numa grade de
// 7 colunas em 375 px. A grade serve para ver um mês de relance e conferir um dia.

const page: PageInfo = {
  title: 'Agenda',
  description:
    'Datas do Calendário Escolar da USP: aulas, feriados, matrícula e ingresso pela Fuvest, em lista ou mês a mês, para levar ao calendário do celular.',
};

export const generateMetadata = () => pageMetadata(page);

type ViewMode = 'list' | 'month';

export default function AgendaScreen() {
  const state = useCachedData(fetchEvents, readCachedEvents);
  // Calculado a cada render: no app a aba fica aberta por dias. Só aparece depois que os
  // dados chegam, já no aparelho, porque o HTML estático não sabe que dia é.
  const today = todayInSaoPaulo();
  const [view, setView] = useState<ViewMode>('list');
  const [track, setTrack] = useState<string | null>(null);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState(today);
  const [exported, setExported] = useState<number | null>(null);

  const all = state.status === 'ready' ? state.data : [];
  const events = filterByTrack(all, track);
  const tracks = tracksOf(all);
  const sources = [...new Map(all.map((event) => [event.sourceName, event.sourceUrl]))];

  function chooseTrack(name: string | null) {
    setTrack(name);
    // A mensagem do último .ics falava de outra trilha.
    setExported(null);
  }

  function selectDay(date: string) {
    setSelected(date);
    setMonth(date.slice(0, 7));
  }

  function changeMonth(count: number) {
    const next = addMonths(month, count);
    setMonth(next);
    if (selected.slice(0, 7) !== next) setSelected(`${next}-01`);
  }

  function exportIcs() {
    const coming = upcoming(events, today);
    saveFile('agenda-poli.ics', buildIcs(coming), 'text/calendar;charset=utf-8');
    setExported(coming.length);
  }

  return (
    <Screen>
      <PageHead title={page.title} />
      <ThemedText type="title" role="heading" aria-level={1}>
        Agenda
      </ThemedText>
      <ThemedText>
        Por enquanto, só as datas do Calendário Escolar da USP. Provas, Atlética, centros acadêmicos
        e grupos de extensão ainda não têm datas aqui.
      </ThemedText>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar a agenda. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando a agenda salva neste aparelho.
        </ThemedText>
      )}

      {state.status === 'ready' && (
        <>
          <View style={styles.controls}>
            <View style={styles.chips} role="tablist" aria-label="Como ver">
              <Chip role="tab" selected={view === 'list'} onPress={() => setView('list')}>
                Lista
              </Chip>
              <Chip role="tab" selected={view === 'month'} onPress={() => setView('month')}>
                Mês
              </Chip>
            </View>

            <View style={styles.chips} role="radiogroup" aria-label="Trilha">
              <Chip role="radio" selected={track === null} onPress={() => chooseTrack(null)}>
                Todas as trilhas
              </Chip>
              {tracks.map((name) => (
                <Chip
                  key={name}
                  role="radio"
                  selected={track === name}
                  onPress={() => chooseTrack(name)}>
                  {name}
                </Chip>
              ))}
            </View>

            {canSaveFile && (
              <View style={styles.export}>
                <Pressable
                  role="button"
                  onPress={exportIcs}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <ThemedView type="backgroundElement" style={styles.button}>
                    <ThemedText type="smallBold">Baixar para o calendário (.ics)</ThemedText>
                  </ThemedView>
                </Pressable>
                <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
                  {exported === null
                    ? `As próximas datas ${track === null ? 'de todas as trilhas' : 'da trilha escolhida'}. As importantes têm alarme às 9h da véspera no calendário do iPhone; o Google Agenda ignora alarmes de arquivos importados.`
                    : `${exported} ${exported === 1 ? 'data foi' : 'datas foram'} para o arquivo agenda-poli.ics. Abra-o no celular para juntar ao seu calendário. Ele não se atualiza sozinho: baixe de novo quando entrarem datas novas.`}
                </ThemedText>
              </View>
            )}
          </View>

          {view === 'list' ? (
            <EventList events={events} today={today} filtered={track !== null} />
          ) : (
            <MonthView
              events={events}
              today={today}
              month={month}
              selected={selected}
              onSelect={selectDay}
              onChangeMonth={changeMonth}
            />
          )}

          {sources.map(([name, url]) =>
            url ? (
              <Link key={name} href={url as Href}>
                <ThemedText type="linkPrimary" style={styles.link}>
                  Fonte: {name}
                </ThemedText>
              </Link>
            ) : (
              <ThemedText key={name} type="small" themeColor="textSecondary">
                Fonte: {name}
              </ThemedText>
            ),
          )}
        </>
      )}
    </Screen>
  );
}

// Botão em forma de etiqueta: aba (Lista/Mês), opção de filtro ou ação simples (Hoje).
function Chip({
  children,
  role,
  selected = false,
  onPress,
}: {
  children: ReactNode;
  role: 'tab' | 'radio' | 'button';
  selected?: boolean;
  onPress: () => void;
}) {
  const state =
    role === 'tab'
      ? { 'aria-selected': selected }
      : role === 'radio'
        ? { 'aria-checked': selected }
        : {};
  return (
    <Pressable role={role} {...state} onPress={onPress}>
      <ThemedView type={selected ? 'backgroundSelected' : 'backgroundElement'} style={styles.chip}>
        <ThemedText type="small" themeColor={selected ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

function EventList({
  events,
  today,
  filtered,
}: {
  events: CalendarEvent[];
  today: string;
  filtered: boolean;
}) {
  const groups = groupByMonth(events, today);
  if (groups.length === 0) {
    return <ThemedText>Nenhuma data pela frente{filtered ? ' nesta trilha' : ''}.</ThemedText>;
  }
  return (
    <View style={styles.groups}>
      {groups.map((group) => (
        <View key={group.month} style={styles.group}>
          <ThemedText type="subtitle" role="heading" aria-level={2}>
            {monthLabel(group.month)}
          </ThemedText>
          <EventItems events={group.events} />
        </View>
      ))}
    </View>
  );
}

function EventItems({ events }: { events: CalendarEvent[] }) {
  return (
    <View role="list" style={styles.events}>
      {events.map((event) => (
        <View key={event.id} role="listitem" style={styles.event}>
          <ThemedText type="small" themeColor="textSecondary">
            {rangeLabel(event)}
          </ThemedText>
          <ThemedText type="smallBold">{event.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {event.track}
            {event.important && ' · Importante'}
          </ThemedText>
          {event.note && <ThemedText type="small">{event.note}</ThemedText>}
        </View>
      ))}
    </View>
  );
}

function MonthView({
  events,
  today,
  month,
  selected,
  onSelect,
  onChangeMonth,
}: {
  events: CalendarEvent[];
  today: string;
  month: string;
  selected: string;
  onSelect: (date: string) => void;
  onChangeMonth: (count: number) => void;
}) {
  const theme = useTheme();
  const dayEvents = eventsOn(events, selected);
  const next = dayEvents.length === 0 ? nextAfter(events, selected) : undefined;
  const heading = dayLabel(selected);

  return (
    <View style={styles.month}>
      <View style={styles.monthNav}>
        <Pressable role="button" aria-label="Mês anterior" onPress={() => onChangeMonth(-1)}>
          <ThemedView type="backgroundElement" style={styles.arrow}>
            <ThemedText>‹</ThemedText>
          </ThemedView>
        </Pressable>
        <ThemedText role="heading" aria-level={2} aria-live="polite" style={styles.monthName}>
          {monthLabel(month)}
        </ThemedText>
        <Pressable role="button" aria-label="Próximo mês" onPress={() => onChangeMonth(1)}>
          <ThemedView type="backgroundElement" style={styles.arrow}>
            <ThemedText>›</ThemedText>
          </ThemedView>
        </Pressable>
        <Chip role="button" onPress={() => onSelect(today)}>
          Hoje
        </Chip>
      </View>

      <View>
        <View style={styles.week}>
          {weekdays.map((name) => (
            <View key={name} style={styles.cell} aria-label={name}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
                {name[0].toUpperCase()}
              </ThemedText>
            </View>
          ))}
        </View>
        {monthGrid(month).map((week) => (
          <View key={week[0]} style={styles.week}>
            {week.map((date) => {
              const onDay = eventsOn(events, date);
              const isSelected = date === selected;
              const isToday = date === today;
              const count = onDay.length;
              const label = `${dayLabel(date)}${isToday ? ', hoje' : ''}${count ? `: ${count} ${count === 1 ? 'data' : 'datas'}` : ''}`;
              // Um traço só, para "tem data neste dia". A importância aparece na lista do dia.
              const mark = count ? theme.text : 'transparent';
              return (
                <Pressable
                  key={date}
                  role="button"
                  aria-label={label}
                  aria-pressed={isSelected}
                  onPress={() => onSelect(date)}
                  style={styles.cell}>
                  <ThemedView
                    type={isSelected ? 'backgroundSelected' : 'background'}
                    style={styles.day}>
                    <ThemedText
                      type={isToday ? 'smallBold' : 'small'}
                      themeColor={date.slice(0, 7) === month ? 'text' : 'textSecondary'}
                      style={isToday && styles.today}>
                      {Number(date.slice(8))}
                    </ThemedText>
                    <View style={[styles.mark, { backgroundColor: mark }]} />
                  </ThemedView>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Os dias com traço têm datas. Toque num dia para ver quais.
      </ThemedText>

      <View style={styles.group}>
        <ThemedText type="smallBold" role="heading" aria-level={3}>
          {heading[0].toUpperCase()}
          {heading.slice(1)}
        </ThemedText>
        {dayEvents.length > 0 ? (
          <EventItems events={dayEvents} />
        ) : (
          <ThemedText themeColor="textSecondary">Nenhuma data neste dia.</ThemedText>
        )}
        {next && (
          <Pressable role="button" onPress={() => onSelect(next.startsOn)}>
            <ThemedText type="linkPrimary" style={styles.link}>
              Próxima data: {next.title}, {rangeLabel(next)}
            </ThemedText>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  controls: {
    gap: Spacing.three,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  export: {
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  button: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
  groups: {
    gap: Spacing.four,
  },
  group: {
    gap: Spacing.two,
  },
  events: {
    gap: Spacing.three,
  },
  event: {
    gap: Spacing.half,
  },
  month: {
    gap: Spacing.three,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  monthName: {
    flex: 1,
    fontWeight: 600,
    textAlign: 'center',
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  week: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    padding: Spacing.half,
  },
  center: {
    textAlign: 'center',
  },
  day: {
    height: 44,
    borderRadius: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.half,
  },
  today: {
    textDecorationLine: 'underline',
  },
  mark: {
    width: 16,
    height: 3,
    borderRadius: Spacing.half,
  },
  link: {
    textDecorationLine: 'underline',
  },
});
