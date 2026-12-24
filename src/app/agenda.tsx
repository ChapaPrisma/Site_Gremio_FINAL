import type { Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { trackTile } from '@/art/tiles';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { Chip, ChipGroup } from '@/components/chip';
import { DataStatus } from '@/components/data-status';
import { FlipText } from '@/components/flip-text';
import { IconButton } from '@/components/icon-button';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { YearTiles } from '@/components/year-tiles';
import { Fonts, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import { fetchEvents, readCachedEvents } from '@/lib/agenda';
import {
  addMonths,
  buildIcs,
  countdown,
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
  yearToShow,
  type CalendarEvent,
} from '@/lib/calendar';
import { canSaveFile, saveFile } from '@/lib/save-file';
import { webClass } from '@/lib/web-class';

// Três jeitos de ver as mesmas datas: quanto falta para a próxima, o ano em azulejos e a lista (ou
// a grade de um mês). A lógica está em src/lib/calendar.ts e os dados em src/lib/agenda.ts.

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
  // Sem escolha, o mês abre na próxima data, e não num mês vazio de férias.
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const [chosenMonth, setChosenMonth] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [exported, setExported] = useState<number | null>(null);

  const all = state.status === 'ready' ? state.data : [];
  const events = filterByTrack(all, track);
  const tracks = tracksOf(all);
  const sources = [...new Map(all.map((event) => [event.sourceName, event.sourceUrl]))];
  const year = yearToShow(all, today);
  const coming = upcoming(events, today);
  const nextDay = coming[0] && (coming[0].startsOn > today ? coming[0].startsOn : today);
  const selected = chosenDay ?? nextDay ?? today;
  const month = chosenMonth ?? selected.slice(0, 7);
  const pickedEvent = events.find((event) => event.id === picked);
  // A data em destaque: a escolhida no painel ou a próxima importante.
  const featured = pickedEvent ?? coming.find((event) => event.important) ?? coming[0];

  function chooseTrack(name: string | null) {
    setTrack(name);
    setPicked(null);
    // A mensagem do último .ics falava de outra trilha.
    setExported(null);
  }

  function selectDay(date: string) {
    setChosenDay(date);
    setChosenMonth(date.slice(0, 7));
  }

  function changeMonth(count: number) {
    const next = addMonths(month, count);
    setChosenMonth(next);
    if (selected.slice(0, 7) !== next) setChosenDay(`${next}-01`);
  }

  function exportIcs() {
    saveFile('agenda-poli.ics', buildIcs(coming), 'text/calendar;charset=utf-8');
    setExported(coming.length);
  }

  return (
    <Screen title="Agenda" cover="agenda">
      <PageHead title={page.title} />
      {(state.status !== 'ready' || state.offline) && (
        <Section>
          <DataStatus
            state={state}
            error="Não foi possível carregar a agenda."
            offline="Sem conexão: mostrando a agenda salva neste aparelho."
          />
        </Section>
      )}

      {featured && <Featured event={featured} today={today} />}

      {state.status === 'ready' && (
        <>
          <Section tone="ice" title={`${year} em azulejos`}>
            <ChipGroup role="radiogroup" label="Trilha">
              <Chip role="radio" selected={track === null} onPress={() => chooseTrack(null)}>
                Todas as trilhas
              </Chip>
              {tracks.map((name, index) => (
                <Chip
                  key={name}
                  role="radio"
                  selected={track === name}
                  art={trackTile(index)}
                  onPress={() => chooseTrack(name)}>
                  {name}
                </Chip>
              ))}
            </ChipGroup>
            <YearTiles
              year={year}
              events={events}
              tracks={tracks}
              selected={featured}
              onSelect={(event) => setPicked(event.id)}
            />
            {/* A resposta fica perto do toque: no celular, o destaque lá de cima já saiu da tela. */}
            {pickedEvent ? (
              <View style={styles.picked}>
                <Art svg={trackTile(tracks.indexOf(pickedEvent.track))} style={styles.pickedTile} />
                <ThemedText style={styles.pickedText}>
                  <ThemedText type="bold">{pickedEvent.title}</ThemedText>
                  {`, ${rangeLabel(pickedEvent)}. ${countdown(pickedEvent, today)}.`}
                </ThemedText>
              </View>
            ) : (
              <ThemedText>Toque num azulejo para ver que data é e quanto falta.</ThemedText>
            )}
          </Section>

          <Section>
            <ChipGroup role="tablist" label="Como ver">
              <Chip role="tab" selected={view === 'list'} onPress={() => setView('list')}>
                Lista
              </Chip>
              <Chip role="tab" selected={view === 'month'} onPress={() => setView('month')}>
                Mês
              </Chip>
            </ChipGroup>
            {view === 'list' ? (
              <EventList events={events} tracks={tracks} today={today} filtered={track !== null} />
            ) : (
              <MonthView
                events={events}
                tracks={tracks}
                today={today}
                month={month}
                selected={selected}
                onSelect={selectDay}
                onChangeMonth={changeMonth}
              />
            )}
          </Section>

          <Section
            tone="ice"
            title={canSaveFile ? 'No seu calendário' : 'De onde vêm as datas'}
            split>
            {canSaveFile && (
              <>
                <Button onPress={exportIcs}>Baixar para o calendário (.ics)</Button>
                <ThemedText aria-live="polite">
                  {exported === null
                    ? `As próximas datas ${track === null ? 'de todas as trilhas' : 'da trilha escolhida'}. As importantes, em negrito na lista, têm alarme às 9h da véspera no calendário do iPhone; o Google Agenda ignora alarmes de arquivos importados.`
                    : `${exported} ${exported === 1 ? 'data foi' : 'datas foram'} para o arquivo agenda-poli.ics. Abra-o no celular para juntar ao seu calendário. Ele não se atualiza sozinho: baixe de novo quando entrarem datas novas.`}
                </ThemedText>
              </>
            )}
            <ThemedText>
              Por enquanto, só as datas do Calendário Escolar da USP. Provas, Atlética, centros
              acadêmicos e grupos de extensão ainda não têm datas aqui.
            </ThemedText>
            {sources.map(([name, url]) =>
              url ? (
                <TextLink key={name} href={url as Href} type="strong">
                  {`Fonte: ${name}`}
                </TextLink>
              ) : (
                <ThemedText key={name} type="small" themeColor="textSecondary">
                  Fonte: {name}
                </ThemedText>
              ),
            )}
          </Section>
        </>
      )}
    </Screen>
  );
}

// Quanto falta para uma data, bem grande.
function Featured({ event, today }: { event: CalendarEvent; today: string }) {
  return (
    <Section tone="yellow">
      <View style={styles.featured} aria-live="polite">
        <FlipText style={styles.countdown}>{countdown(event, today)}</FlipText>
        <View style={styles.featuredText}>
          <ThemedText style={styles.featuredTitle} themeColor="heading">
            {event.title}
          </ThemedText>
          <ThemedText type="lead">{rangeLabel(event)}</ThemedText>
        </View>
      </View>
    </Section>
  );
}

function EventList({
  events,
  tracks,
  today,
  filtered,
}: {
  events: CalendarEvent[];
  tracks: string[];
  today: string;
  filtered: boolean;
}) {
  const groups = groupByMonth(events, today);
  if (groups.length === 0) {
    return <ThemedText>Nenhuma data pela frente{filtered ? ' nesta trilha' : ''}.</ThemedText>;
  }
  return (
    <View style={styles.groups} role="region" aria-label="Lista de datas">
      {groups.map((group) => (
        <RuledRow key={group.month} title={monthLabel(group.month)}>
          <EventItems events={group.events} tracks={tracks} />
        </RuledRow>
      ))}
    </View>
  );
}

function EventItems({ events, tracks }: { events: CalendarEvent[]; tracks: string[] }) {
  return (
    <View role="list" style={styles.events}>
      {events.map((event) => (
        <View key={event.id} role="listitem" style={styles.event}>
          <Art
            svg={trackTile(tracks.indexOf(event.track))}
            label={event.track}
            style={styles.eventTile}
          />
          <View style={styles.eventText}>
            <ThemedText type="bold" themeColor="heading" style={styles.eventDate}>
              {rangeLabel(event)}
            </ThemedText>
            <View style={styles.eventWhat}>
              <ThemedText type={event.important ? 'bold' : 'default'}>{event.title}</ThemedText>
              {event.note && (
                <ThemedText type="small" themeColor="textSecondary">
                  {event.note}
                </ThemedText>
              )}
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

function MonthView({
  events,
  tracks,
  today,
  month,
  selected,
  onSelect,
  onChangeMonth,
}: {
  events: CalendarEvent[];
  tracks: string[];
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
        <ThemedText
          type="subtitle"
          role="heading"
          aria-level={2}
          aria-live="polite"
          style={styles.monthName}>
          {monthLabel(month)}
        </ThemedText>
        <View style={styles.arrows}>
          <IconButton name="previous" label="Mês anterior" onPress={() => onChangeMonth(-1)} />
          <IconButton name="next" label="Próximo mês" onPress={() => onChangeMonth(1)} />
          <Chip role="button" onPress={() => onSelect(today)}>
            Hoje
          </Chip>
        </View>
      </View>

      <View style={styles.weeks}>
        <View style={styles.week}>
          {weekdays.map((name) => (
            <View key={name} style={styles.cell} aria-label={name}>
              <ThemedText type="smallBold" style={styles.weekday}>
                {name.slice(0, 3)}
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
              return (
                <Pressable
                  key={date}
                  role="button"
                  aria-label={label}
                  aria-pressed={isSelected}
                  onPress={() => onSelect(date)}
                  style={styles.cell}>
                  <View
                    style={[
                      styles.day,
                      { borderColor: isSelected ? theme.border : theme.backgroundElement },
                      webClass('day'),
                    ]}>
                    <ThemedText
                      type={isToday ? 'smallBold' : 'small'}
                      themeColor={date.slice(0, 7) === month ? 'text' : 'textSecondary'}
                      style={isToday && styles.today}>
                      {Number(date.slice(8))}
                    </ThemedText>
                    <View style={styles.dayTiles}>
                      {onDay.slice(0, 2).map((event) => (
                        <Art
                          key={event.id}
                          svg={trackTile(tracks.indexOf(event.track))}
                          style={styles.dayTile}
                        />
                      ))}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Os dias com azulejo têm datas. Toque num dia para ver quais.
      </ThemedText>

      <View style={styles.selectedDay}>
        <ThemedText type="heading" role="heading" aria-level={3}>
          {heading[0].toUpperCase()}
          {heading.slice(1)}
        </ThemedText>
        {dayEvents.length > 0 ? (
          <EventItems events={dayEvents} tracks={tracks} />
        ) : (
          <ThemedText themeColor="textSecondary">Nenhuma data neste dia.</ThemedText>
        )}
        {next && (
          <Pressable role="button" onPress={() => onSelect(next.startsOn)} style={styles.nextDate}>
            <ThemedText type="bold" themeColor="link" style={styles.link}>
              Próxima data: {next.title}, {rangeLabel(next)}
            </ThemedText>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  featured: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: Spacing.five,
    rowGap: Spacing.three,
  },
  countdown: {
    flexShrink: 1,
  },
  featuredText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 300,
    gap: Spacing.one,
  },
  featuredTitle: {
    fontFamily: Fonts.bold,
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  groups: {
    marginTop: Spacing.two,
  },
  events: {
    gap: Spacing.three,
  },
  event: {
    flexDirection: 'row',
    gap: 14,
  },
  eventTile: {
    width: 26,
    height: 26,
  },
  eventText: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.three,
  },
  picked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  pickedTile: {
    width: 44,
    height: 44,
  },
  pickedText: {
    flex: 1,
  },
  eventDate: {
    flexBasis: 260,
  },
  eventWhat: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 240,
  },
  month: {
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  monthNav: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  monthName: {
    flexShrink: 1,
  },
  arrows: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  weeks: {
    maxWidth: 860,
  },
  week: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    padding: 2,
  },
  weekday: {
    paddingLeft: Spacing.one,
  },
  day: {
    minHeight: 58,
    borderWidth: 2,
    paddingVertical: 3,
    paddingHorizontal: 5,
    justifyContent: 'space-between',
  },
  dayTiles: {
    flexDirection: 'row',
    gap: 2,
    height: 17,
  },
  dayTile: {
    width: 17,
    height: 17,
  },
  today: {
    textDecorationLine: 'underline',
  },
  selectedDay: {
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  nextDate: {
    minHeight: 44,
    justifyContent: 'center',
  },
  link: {
    textDecorationLine: 'underline',
  },
});
