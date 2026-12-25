import type { Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EventItems } from '@/components/agenda/event-items';
import { MonthView } from '@/components/agenda/month-view';
import { TrackPicker } from '@/components/agenda/track-picker';
import { Button } from '@/components/button';
import { Chip, ChipGroup } from '@/components/chip';
import { DataStatus } from '@/components/data-status';
import { FlipText } from '@/components/flip-text';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { TrackMark } from '@/components/track-mark';
import { YearTiles } from '@/components/year-tiles';
import { Fonts, MaxTextWidth, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useFollowing } from '@/hooks/use-following';
import { fetchEvents, readCachedEvents } from '@/lib/agenda';
import {
  addMonths,
  buildIcs,
  countdown,
  groupByMonth,
  monthLabel,
  rangeLabel,
  todayInSaoPaulo,
  upcoming,
  yearToShow,
  type CalendarEvent,
} from '@/lib/calendar';
import { fetchExtensionGroups, readCachedExtensionGroups } from '@/lib/extension-groups';
import { canSaveFile, saveFile } from '@/lib/save-file';
import { allTracks, eventsFor, type Following, type Track } from '@/lib/tracks';

// A pessoa escolhe o que acompanha (src/lib/tracks.ts) e vê as mesmas datas de três jeitos: quanto
// falta para a próxima, o ano inteiro com os logos e um mês em grade (ou a
// lista). A lógica está em src/lib/calendar.ts e os dados em src/lib/agenda.ts.

const page: PageInfo = {
  title: 'Agenda',
  description:
    'Escolha o que acompanhar na Poli: aulas, matrícula, provas, centros acadêmicos, Atlética e grupos de extensão. Leve as datas ao calendário do celular.',
};

export const generateMetadata = () => pageMetadata(page);

type ViewMode = 'month' | 'list';

export default function AgendaScreen() {
  const state = useCachedData(fetchEvents, readCachedEvents);
  // Calculado a cada render: no app a aba fica aberta por dias. Só aparece depois que os
  // dados chegam, já no aparelho, porque o HTML estático não sabe que dia é.
  const today = todayInSaoPaulo();
  const [view, setView] = useState<ViewMode>('month');
  const groups = useCachedData(fetchExtensionGroups, readCachedExtensionGroups);
  const [following, setFollowing] = useFollowing();
  const [choosing, setChoosing] = useState(false);
  // Sem escolha, o mês abre na próxima data, e não num mês vazio de férias.
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const [chosenMonth, setChosenMonth] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [exported, setExported] = useState<number | null>(null);

  const all = useMemo(() => (state.status === 'ready' ? state.data : []), [state]);
  const events = useMemo(() => eventsFor(all, following), [all, following]);
  const trackList = useMemo(
    () => allTracks(groups.status === 'ready' ? groups.data : [], all),
    [groups, all],
  );
  const tracks = useMemo(() => new Map(trackList.map((track) => [track.id, track])), [trackList]);
  const counts = useMemo(() => {
    const result = new Map<string, number>();
    for (const { track } of all) result.set(track, (result.get(track) ?? 0) + 1);
    return result;
  }, [all]);
  const sources = [...new Map(all.map((event) => [event.sourceName, event.sourceUrl]))];
  const year = yearToShow(all, today);
  const coming = upcoming(events, today);
  const nextDay = coming[0] && (coming[0].startsOn > today ? coming[0].startsOn : today);
  const selected = chosenDay ?? nextDay ?? today;
  const month = chosenMonth ?? selected.slice(0, 7);
  const pickedEvent = events.find((event) => event.id === picked);
  // A data em destaque: a escolhida no painel ou a próxima importante.
  const featured = pickedEvent ?? coming.find((event) => event.important) ?? coming[0];

  function follow(next: Following) {
    setFollowing(next);
    // A mensagem do último .ics falava da escolha anterior.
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
          <Section tone="ice" title={`O ano de ${year}`}>
            <ThemedText aria-live="polite" style={styles.summary}>
              {summaryOf(following, all.length - events.length)}
            </ThemedText>
            <View style={styles.choices}>
              <Button onPress={() => setChoosing(true)}>Escolher o que acompanhar</Button>
              <Chip
                role="checkbox"
                selected={following.showAll}
                onPress={() => follow({ ...following, showAll: !following.showAll })}>
                Ver tudo
              </Chip>
            </View>
            {choosing && (
              <TrackPicker
                tracks={trackList}
                counts={counts}
                following={following}
                onChange={follow}
                onClose={() => setChoosing(false)}
              />
            )}
            <YearTiles
              year={year}
              events={events}
              tracks={tracks}
              levels={following.levels}
              selected={featured}
              onSelect={(event) => setPicked(event.id)}
            />
            {/* A resposta fica perto do toque: no celular, o destaque lá de cima já saiu da tela. */}
            {pickedEvent ? (
              <View style={styles.picked}>
                <TrackMark track={tracks.get(pickedEvent.track)!} style={styles.pickedMark} />
                <ThemedText style={styles.pickedText}>
                  <ThemedText type="bold">{pickedEvent.title}</ThemedText>
                  {`, ${rangeLabel(pickedEvent)}. ${countdown(pickedEvent, today)}.`}
                </ThemedText>
              </View>
            ) : (
              <ThemedText>
                Toque num logo ou num ponto para ver que data é e quanto falta.
              </ThemedText>
            )}
          </Section>

          <Section>
            <ChipGroup role="tablist" label="Como ver">
              <Chip role="tab" selected={view === 'month'} onPress={() => setView('month')}>
                Mês
              </Chip>
              <Chip role="tab" selected={view === 'list'} onPress={() => setView('list')}>
                Lista
              </Chip>
            </ChipGroup>
            {view === 'list' ? (
              <EventList events={events} tracks={tracks} today={today} />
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
                    ? `As próximas datas que aparecem aqui${following.showAll ? '' : ', só do que você acompanha'}. As importantes, em negrito na lista, têm alarme às 9h da véspera no calendário do iPhone; o Google Agenda ignora alarmes de arquivos importados.`
                    : `${exported} ${exported === 1 ? 'data foi' : 'datas foram'} para o arquivo agenda-poli.ics. Abra-o no celular para juntar ao seu calendário. Ele não se atualiza sozinho: baixe de novo quando entrarem datas novas.`}
                </ThemedText>
              </>
            )}
            <ThemedText>
              Por enquanto, só o Calendário Escolar da USP tem datas. Provas, centros acadêmicos,
              Atlética, grupos de extensão e palestras já podem ser marcados: as datas aparecem
              quando forem cadastradas.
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

// "Você acompanha 3 trilhas, 1 como importante. Outras 9 datas estão escondidas."
function summaryOf({ levels, showAll }: Following, hidden: number) {
  const chosen = Object.values(levels);
  if (chosen.length === 0 && !showAll) {
    return 'Você ainda não acompanha nada. Escolha o que quer ver no calendário.';
  }
  const important = chosen.filter((level) => level === 'important').length;
  const following =
    chosen.length === 0
      ? 'Você ainda não acompanha nada.'
      : `Você acompanha ${chosen.length} ${chosen.length === 1 ? 'trilha' : 'trilhas'}, ${important} como importante.`;
  if (showAll) return `${following} O calendário mostra tudo.`;
  if (hidden === 0) return following;
  return `${following} ${hidden === 1 ? 'Outra data está escondida' : `Outras ${hidden} datas estão escondidas`}.`;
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
}: {
  events: CalendarEvent[];
  tracks: ReadonlyMap<string, Track>;
  today: string;
}) {
  const groups = groupByMonth(events, today);
  if (groups.length === 0) {
    return <ThemedText>Nenhuma data pela frente no que você acompanha.</ThemedText>;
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
  summary: {
    maxWidth: MaxTextWidth,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.three,
  },
  groups: {
    marginTop: Spacing.two,
  },
  picked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  pickedMark: {
    width: 44,
    height: 44,
  },
  pickedText: {
    flex: 1,
  },
});
