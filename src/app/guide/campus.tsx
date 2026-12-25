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
import type { LatLon } from '@/lib/campus-map';
import { distanceLabel, googleMapsRoute, walkingRoutesFrom } from '@/lib/campus-routes';
import {
  cepeusp,
  restaurantPlaceId,
  restaurantPlaces,
  sceneBuildings,
  sceneRestaurants,
} from '@/lib/campus-scene/places';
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
// ?line=8084-10 abre com a linha escolhida (o id de public.bus_lines), e ?to=restaurant-6, com o
// caminho a pé do Biênio até o lugar.

const page: PageInfo = {
  title: 'Campus em 3D',
  description:
    'Maquete da Cidade Universitária da USP: os prédios da Poli, os bandejões abertos em cada hora, o caminho a pé até eles e o trajeto dos ônibus.',
};

export const generateMetadata = () => pageMetadata(page);

// Antes de o navegador dizer a hora, a tela mostra o meio-dia de um dia qualquer.
const placeholder: SaoPauloNow = { date: '2026-12-21', weekday: 1, minutes: 12 * 60 };

// Os destinos do caminho a pé. chip: o nome curto, para o botão.
const places = [
  ...restaurantPlaces.map(({ id, name, position }) => ({
    id: restaurantPlaceId(id),
    name: `Bandejão ${name}`,
    chip: name,
    position,
  })),
  ...[cepeusp, ...sceneBuildings].map(({ shortName, ...place }) => ({ ...place, chip: shortName })),
];

// De onde a pessoa sai: um lugar com nome ou um ponto que ela tocou.
type Origin = { name: string | null; position: LatLon };
const fromBienio: Origin = { name: bienio.name, position: bienio.position };

export default function CampusScreen() {
  const now = useSaoPauloNow();
  const [openedOn] = useState(() => nowInSaoPaulo().date);
  // Na virada da meia-noite a tela recomeça e busca o cardápio do dia novo.
  return <Campus key={now && now.date !== openedOn ? now.date : 'opened'} now={now} />;
}

function Campus({ now }: { now: SaoPauloNow | null }) {
  const params = useLocalSearchParams<{ line?: string; to?: string }>();
  const hours = useCachedData(fetchRestaurantHours, readCachedRestaurantHours);
  const lines = useCachedData(fetchBusLines, readCachedBusLines);
  // null: a hora de agora.
  const [chosenMinutes, setChosenMinutes] = useState<number | null>(null);
  const [focus, setFocus] = useState<SceneFocus>(
    params.to ? { view: 'route', id: params.to } : { view: params.line ? 'line' : 'poli' },
  );
  const [origin, setOrigin] = useState<Origin | null>(params.to ? fromBienio : null);
  // null: o bandejão mais perto.
  const [destination, setDestination] = useState<string | null>(params.to ?? null);
  // A pessoa tocou num ponto longe de qualquer caminho.
  const [missed, setMissed] = useState(false);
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

  // Os lugares, do mais perto ao mais longe da saída.
  // O HTML gerado no build não conhece o endereço: o caminho de ?to= só entra depois da hidratação.
  const hydrated = now !== null;
  const routeTo = useMemo(
    () => (hydrated && origin ? walkingRoutesFrom(origin.position) : null),
    [hydrated, origin],
  );
  const reachable = useMemo(
    () =>
      routeTo
        ? places
            .map((place) => ({ ...place, route: routeTo(place.position) }))
            .sort((a, b) => a.route.meters - b.route.meters)
        : [],
    [routeTo],
  );
  const nearest = reachable.find(({ id }) => isRestaurant(id));
  const target = reachable.find(({ id }) => id === destination) ?? nearest;
  const meals = restaurants.find(({ id }) => id === target?.id);

  const walkFrom = (id: string) => {
    const place = reachable.find((item) => item.id === id);
    return place && `${place.route.minutes} min a pé da saída`;
  };

  function startFrom(next: Origin) {
    const known = walkingRoutesFrom(next.position) !== null;
    setMissed(!known);
    if (!known) return;
    setOrigin(next);
    // O destino escolhido continua; sem um, a maquete enquadra o caminho até o bandejão mais perto.
    setFocus({ view: 'route', id: destination ?? '' });
  }

  function clearRoute() {
    setOrigin(null);
    setDestination(null);
    setFocus({ view: 'poli' });
  }

  function choosePlace(id: string) {
    if (origin) {
      setDestination(id);
      setFocus({ view: 'route', id });
    } else setFocus({ view: 'place', id });
  }

  function chooseLine(id: string | undefined) {
    // A linha fica no endereço, para dar para compartilhar e chegar aqui pela tela Circulares.
    router.setParams({ line: id });
    if (id) setFocus({ view: 'line' });
  }

  function goTo(id: string) {
    choosePlace(id);
    // Na web, a maquete acompanha a rolagem (.campus-stage, em src/global.css).
    if (Platform.OS !== 'web' && scroll.current && stage.current) {
      scrollToView(scroll.current, stage.current);
    }
  }

  const selected = target?.id ?? ('id' in focus ? focus.id : null);
  const here = origin ? undefined : places.find(({ id }) => id === selected);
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
            ? 'A Cidade Universitária em maquete. Toque num ponto para ver o caminho a pé, ou escolha uma hora, um prédio ou uma linha de ônibus.'
            : 'O mapa da Cidade Universitária. A maquete em 3D só existe no site. Toque num ponto para ver o caminho a pé, ou escolha uma hora, um prédio ou uma linha de ônibus.'}
        </ThemedText>
        <View style={[styles.columns, webClass('campus')]}>
          <View ref={stage} style={webClass('campus-stage')}>
            <CampusScene
              date={time.date}
              minutes={time.minutes}
              buildings={sceneBuildings}
              restaurants={restaurants}
              line={sceneLine}
              route={target?.route ?? null}
              focus={focus}
              onPlacePress={choosePlace}
              onPointPress={(position) => startFrom({ name: null, position })}
              onFocusChange={setFocus}
            />
          </View>

          <View style={styles.panel}>
            <View style={styles.block}>
              <ThemedText type="heading" role="heading" aria-level={2}>
                Caminho a pé
              </ThemedText>
              <View aria-live="polite" style={styles.lineText}>
                {origin && target ? (
                  <>
                    <ThemedText type="lead">
                      {target.route.minutes} min até {theName(target)}
                    </ThemedText>
                    <ThemedText>
                      {distanceLabel(target.route.meters)} saindo{' '}
                      {origin.name ? `de: ${origin.name}` : 'do ponto que você tocou'}
                      {target === nearest && '. É o bandejão mais perto'}.
                      {meals && ` ${meals.status}.`}
                    </ThemedText>
                  </>
                ) : (
                  <ThemedText>
                    Toque em qualquer ponto do desenho para dizer de onde você sai. O caminho vai
                    até o bandejão mais perto, e depois dá para trocar o destino.
                  </ThemedText>
                )}
                {missed && (
                  <ThemedText type="bold">
                    Esse ponto fica longe dos caminhos do campus. Toque mais perto de uma rua.
                  </ThemedText>
                )}
              </View>
              {origin && target ? (
                <>
                  <ChipGroup role="radiogroup" label="Destino">
                    {reachable
                      .filter(({ id }) => isRestaurant(id) || id === cepeusp.id || id === target.id)
                      .map((place) => (
                        <Chip
                          key={place.id}
                          role="radio"
                          selected={place === target}
                          onPress={() => choosePlace(place.id)}>
                          {place.chip}, {place.route.minutes} min
                        </Chip>
                      ))}
                  </ChipGroup>
                  <ThemedText type="small" themeColor="textSecondary">
                    Para ir a outro lugar, toque nele no desenho ou nas listas abaixo. Para sair de
                    outro ponto, toque no chão. O tempo não conta as subidas.
                  </ThemedText>
                  <ChipGroup>
                    <Chip role="button" onPress={clearRoute}>
                      Apagar o caminho
                    </Chip>
                  </ChipGroup>
                  <TextLink href={googleMapsRoute(origin.position, target.position)} type="strong">
                    Abrir no Google Maps
                  </TextLink>
                </>
              ) : (
                <ChipGroup>
                  {here && here.id !== 'bienio' && (
                    <Chip
                      role="button"
                      onPress={() => startFrom({ name: here.name, position: here.position })}>
                      Sair de: {here.chip}
                    </Chip>
                  )}
                  <Chip role="button" onPress={() => startFrom(fromBienio)}>
                    Sair de: Biênio
                  </Chip>
                </ChipGroup>
              )}
            </View>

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
                {target
                  ? 'O tempo a pé conta a partir da saída que você escolheu.'
                  : 'O tempo a pé conta a partir do Biênio.'}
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
                    detail={walkFrom(building.id) ?? walkLabel(building)}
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
                Esporte
              </ThemedText>
              <View role="list">
                <PlaceRow
                  name={cepeusp.name}
                  detail="Centro de Práticas Esportivas: quadras, piscinas, pistas e velódromo"
                  selected={selected === cepeusp.id}
                  onPress={() => goTo(cepeusp.id)}
                />
              </View>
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
          são ilustrativas. [A CONFERIR: posição dos bandejões e dos prédios, do site antigo, e
          entrada do CEPEUSP]
        </ThemedText>
      </Section>
    </Screen>
  );
}

const isRestaurant = (id: string) => id.startsWith('restaurant-');

// "o Bandejão Central", "o CEPEUSP", "o prédio Mecânica, Mecatrônica e Naval".
const theName = ({ id, name }: { id: string; name: string }) =>
  isRestaurant(id) || id === cepeusp.id || id === 'bienio' ? `o ${name}` : `o prédio ${name}`;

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
