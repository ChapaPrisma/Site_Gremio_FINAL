import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { osmCopyright } from '@/components/campus-map';
import { CampusScene } from '@/components/campus-scene';
import { Chip, ChipGroup } from '@/components/chip';
import { DataStatus } from '@/components/data-status';
import { HourSlider } from '@/components/hour-slider';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen, type ScreenScroll } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Fonts, LineColors, MaxTextWidth, Spacing, TouchTarget } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useSaoPauloNow } from '@/hooks/use-sao-paulo-now';
import { useTheme } from '@/hooks/use-theme';
import { fetchBusLines, isPoliStop, readCachedBusLines, type BusLine } from '@/lib/buses';
import { sceneBuildings, sceneRestaurants } from '@/lib/campus-scene/places';
import type { SceneFocus, SceneLine } from '@/lib/campus-scene/types';
import { bienio, poliBuildings, walkLabel } from '@/lib/poli-buildings';
import {
  fetchRestaurantHours,
  formatTime,
  nowInSaoPaulo,
  readCachedRestaurantHours,
  type SaoPauloNow,
} from '@/lib/restaurants-now';
import { scrollToView } from '@/lib/scroll-to-view';
import { webClass } from '@/lib/web-class';

// A Cidade Universitária em maquete, para achar prédios, bandejões e o caminho dos ônibus. Na web, a
// maquete é em 3D (src/components/campus-scene.web.tsx); no app, um mapa em 2D com os mesmos dados.
// ?line=8084-10 abre com a linha escolhida (o id de public.bus_lines).

const page: PageInfo = {
  title: 'Campus em 3D',
  description:
    'Maquete da Cidade Universitária da USP: os prédios da Poli, os bandejões abertos em cada hora e o trajeto dos ônibus.',
};

export const generateMetadata = () => pageMetadata(page);

// Antes de o navegador dizer a hora, a tela mostra o meio-dia de um dia qualquer.
const placeholder: SaoPauloNow = { date: '2026-12-21', weekday: 1, minutes: 12 * 60 };

export default function CampusScreen() {
  const now = useSaoPauloNow();
  const [openedOn] = useState(() => nowInSaoPaulo().date);
  // Na virada da meia-noite a tela recomeça e busca o cardápio do dia novo.
  return <Campus key={now && now.date !== openedOn ? now.date : 'opened'} now={now} />;
}

function Campus({ now }: { now: SaoPauloNow | null }) {
  const params = useLocalSearchParams<{ line?: string }>();
  const hours = useCachedData(fetchRestaurantHours, readCachedRestaurantHours);
  const lines = useCachedData(fetchBusLines, readCachedBusLines);
  // null: a hora de agora.
  const [chosenMinutes, setChosenMinutes] = useState<number | null>(null);
  const [focus, setFocus] = useState<SceneFocus>({
    view: params.line ? 'line' : 'poli',
  });
  const scroll = useRef<ScreenScroll>(null);
  const stage = useRef<ComponentRef<typeof View>>(null);

  const time = useMemo(() => {
    const current = now ?? placeholder;
    return { ...current, minutes: chosenMinutes ?? current.minutes };
  }, [now, chosenMinutes]);
  const restaurants = useMemo(
    () => sceneRestaurants(hours.status === 'ready' ? hours.data : [], time),
    [hours, time],
  );
  const busLines = lines.status === 'ready' ? lines.data : [];
  const line = busLines.find((item) => item.id === params.line);
  const sceneLine = useMemo(() => {
    const index = lines.status === 'ready' ? lines.data.findIndex((l) => l.id === params.line) : -1;
    return lines.status === 'ready' && index >= 0
      ? toSceneLine(lines.data[index], colorOf(index))
      : null;
  }, [lines, params.line]);

  function chooseLine(id: string | undefined) {
    // A linha fica no endereço, para dar para compartilhar e chegar aqui pela tela Circulares.
    router.setParams({ line: id });
    if (id) setFocus({ view: 'line' });
  }

  function goTo(id: string) {
    setFocus({ view: 'place', id });
    // Na web, a maquete acompanha a rolagem (.campus-stage, em src/global.css).
    if (Platform.OS !== 'web' && scroll.current && stage.current) {
      scrollToView(scroll.current, stage.current);
    }
  }

  const selected = focus.view === 'place' ? focus.id : null;
  const timeLabel = formatTime(time.minutes);

  return (
    <Screen
      title="Campus em 3D"
      back={{ href: '/guide', label: 'Aluno' }}
      cover="campus"
      scrollRef={scroll}>
      <PageHead title={page.title} />
      <Section tone="ice">
        <ThemedText type="lead" style={styles.reading}>
          {Platform.OS === 'web'
            ? 'A Cidade Universitária em maquete. Escolha uma hora, um prédio ou uma linha de ônibus e veja no desenho.'
            : 'O mapa da Cidade Universitária. A maquete em 3D só existe no site. Escolha uma hora, um prédio ou uma linha de ônibus.'}
        </ThemedText>
        <View style={[styles.columns, webClass('campus')]}>
          <View ref={stage} style={webClass('campus-stage')}>
            <CampusScene
              date={time.date}
              minutes={time.minutes}
              buildings={sceneBuildings}
              restaurants={restaurants}
              line={sceneLine}
              focus={focus}
              onFocusChange={setFocus}
            />
          </View>

          <View style={styles.panel}>
            <View style={styles.block}>
              <View style={styles.time}>
                <ThemedText type="heading" role="heading" aria-level={2} style={styles.clock}>
                  {now ? `Bandejões às ${timeLabel}` : 'Bandejões'}
                </ThemedText>
                <Chip
                  role="button"
                  disabled={chosenMinutes === null}
                  onPress={() => setChosenMinutes(null)}>
                  Agora
                </Chip>
              </View>
              <HourSlider
                date={time.date}
                minutes={time.minutes}
                onChange={setChosenMinutes}
                label="Hora do dia"
                valueText={timeLabel}
              />
              <DataStatus
                inline
                state={hours}
                error="Não foi possível carregar os horários dos bandejões."
                offline="Sem conexão: mostrando os horários salvos neste aparelho."
              />
              {hours.status === 'ready' && (
                <View role="list">
                  {restaurants.map(({ id, name, status }) => (
                    <PlaceRow
                      key={id}
                      name={name}
                      detail={status}
                      selected={id === selected}
                      onPress={() => goTo(id)}
                    />
                  ))}
                </View>
              )}
              <ThemedText type="small" themeColor="textSecondary">
                Horários de dias letivos [A CONFERIR: horários do site antigo]. A fila na maquete só
                indica que está aberto; não mede a lotação.
              </ThemedText>
            </View>

            <View style={styles.block}>
              <ThemedText type="heading" role="heading" aria-level={2}>
                Prédios da Poli
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                O tempo a pé conta a partir do Biênio.
              </ThemedText>
              <View role="list">
                <PlaceRow
                  name={bienio.name}
                  detail={bienio.address}
                  selected={selected === 'bienio'}
                  onPress={() => goTo('bienio')}
                />
                {poliBuildings.map((building) => (
                  <PlaceRow
                    key={building.id}
                    name={building.name}
                    detail={walkLabel(building)}
                    selected={building.id === selected}
                    onPress={() => goTo(building.id)}
                  />
                ))}
              </View>
              <TextLink href="/guide/buildings" type="strong">
                Endereços e cursos de cada prédio
              </TextLink>
            </View>

            <View style={styles.block}>
              <ThemedText type="heading" role="heading" aria-level={2}>
                Ônibus
              </ThemedText>
              <DataStatus
                inline
                state={lines}
                error="Não foi possível carregar as linhas."
                offline="Sem conexão: mostrando as linhas salvas neste aparelho."
              />
              {busLines.length > 0 && (
                <ChipGroup role="radiogroup" label="Linha na maquete">
                  <Chip role="radio" selected={!line} onPress={() => chooseLine(undefined)}>
                    Nenhuma
                  </Chip>
                  {busLines.map((item, index) => (
                    <Chip
                      key={item.id}
                      role="radio"
                      selected={item === line}
                      color={colorOf(index)}
                      onPress={() => chooseLine(item.id)}>
                      {item.id}
                    </Chip>
                  ))}
                </ChipGroup>
              )}
              <View aria-live="polite" style={styles.lineText}>
                {line && <LineText line={line} />}
              </View>
              <TextLink href="/guide/buses" type="strong">
                Paradas e horários de cada linha
              </TextLink>
            </View>
          </View>
        </View>
        <ThemedText type="small" themeColor="textSecondary" style={styles.reading}>
          Planta: © <TextLink href={osmCopyright}>colaboradores do OpenStreetMap</TextLink>, licença
          ODbL. Trajetos: SPTrans. A altura dos prédios, as árvores, as pessoas e a direção da luz
          são ilustrativas. [A CONFERIR: posição dos bandejões e dos prédios, do site antigo]
        </ThemedText>
      </Section>
    </Screen>
  );
}

const colorOf = (index: number) => LineColors[index % LineColors.length];

const toSceneLine = (line: BusLine, color: string): SceneLine => ({
  id: line.id,
  color,
  segments: line.directions.flatMap((direction) => direction.segments),
});

function LineText({ line }: { line: BusLine }) {
  const poliStops = [
    ...new Set(line.directions.flatMap((d) => d.stops.map((stop) => stop.name).filter(isPoliStop))),
  ];
  return (
    <>
      <ThemedText>
        <ThemedText type="bold">{line.id}: </ThemedText>
        {line.summary}
      </ThemedText>
      <ThemedText>
        {poliStops.length > 0
          ? `Paradas na porta de prédios da Poli: ${poliStops.join(', ')}.`
          : 'Não para na porta de nenhum prédio da Poli.'}
      </ThemedText>
      {Platform.OS === 'web' && (
        <ThemedText type="small" themeColor="textSecondary">
          A maquete mostra só o trecho dentro do campus. O ônibus dela demonstra o trajeto: não é a
          posição ao vivo.
        </ThemedText>
      )}
    </>
  );
}

// Um lugar da lista: tocar leva a maquete até ele.
function PlaceRow({
  name,
  detail,
  selected,
  onPress,
}: {
  name: string;
  detail: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <View role="listitem">
      <Pressable
        role="button"
        aria-pressed={selected}
        onPress={onPress}
        style={[
          styles.row,
          { borderColor: theme.backgroundSelected },
          selected && { backgroundColor: theme.selected },
          webClass('row-button'),
        ]}>
        <ThemedText
          themeColor={selected ? 'onSelected' : 'text'}
          style={[styles.rowName, webClass('row-button-title')]}>
          {name}
        </ThemedText>
        <ThemedText type="small" themeColor={selected ? 'onSelected' : 'textSecondary'}>
          {detail}
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  reading: {
    maxWidth: MaxTextWidth,
  },
  columns: {
    gap: Spacing.four,
  },
  panel: {
    gap: Spacing.five,
    minWidth: 0,
  },
  block: {
    gap: Spacing.two,
  },
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  clock: {
    fontVariant: ['tabular-nums'],
  },
  lineText: {
    gap: Spacing.one,
  },
  row: {
    minHeight: TouchTarget,
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: Spacing.two,
    marginHorizontal: -Spacing.two,
    borderBottomWidth: 1,
  },
  rowName: {
    fontFamily: Fonts.bold,
  },
});
