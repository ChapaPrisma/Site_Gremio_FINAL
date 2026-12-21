import { Link } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { CampusMap, type MapLine, type MapMarker } from '@/components/campus-map';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { LineColors, Spacing } from '@/constants/theme';
import { useBusPositions } from '@/hooks/use-bus-positions';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import {
  ageLabel,
  fetchBusLines,
  isPoliStop,
  lineGroups,
  linePoints,
  readCachedBusLines,
  servesPoli,
  uniqueStops,
  type BusLine,
  type BusPositions,
} from '@/lib/buses';

// Tela provisória: as linhas de ônibus que entram na Cidade Universitária, o mapa com a linha
// escolhida em destaque e, quando a SPTrans responde, os ônibus andando. A lógica está em
// src/lib/buses.ts; o mapa, em src/components/campus-map.tsx.

const page: PageInfo = {
  title: 'Circulares',
  description:
    'As linhas de ônibus que entram na Cidade Universitária da USP: trajeto até o Metrô Butantã, paradas, horários e onde cada ônibus está agora.',
};

export const generateMetadata = () => pageMetadata(page);

// A linha que abre escolhida: o circular que passa na Poli com mais ônibus.
const firstLine = '8084-10';
// O ponto de partida dos circulares: a parada do Terminal Metrô Butantã no GTFS da SPTrans.
const metroButanta = [-23.57171, -46.70931] as const;
const jupiterUrl = 'https://uspdigital.usp.br/jupiterweb/';

export default function BusesScreen() {
  const theme = useTheme();
  const state = useCachedData(fetchBusLines, readCachedBusLines);
  const positions = useBusPositions();
  const [selectedId, setSelectedId] = useState(firstLine);
  const [tapped, setTapped] = useState<string | null>(null);

  const lines = state.status === 'ready' ? state.data : [];
  const selected = lines.find((line) => line.id === selectedId) ?? lines[0];
  const color = (line: BusLine) => LineColors[lines.indexOf(line) % LineColors.length];

  // Memorizado: o mapa só reenquadra quando a linha escolhida muda.
  const fitTo = useMemo(() => (selected ? linePoints(selected) : []), [selected]);

  const mapLines: MapLine[] = lines
    .filter((line) => line !== selected)
    .map((line) => ({
      id: line.id,
      segments: line.directions.flatMap((d) => d.segments),
      color: color(line),
      width: 2,
      opacity: 0.25,
    }));
  if (selected) {
    mapLines.push({
      id: selected.id,
      segments: selected.directions.flatMap((d) => d.segments),
      color: color(selected),
      width: 5,
    });
  }

  const markers: MapMarker[] = [
    {
      id: 'metro-butanta',
      position: metroButanta,
      label: 'Metrô Butantã',
      color: theme.text,
      size: 4,
      hollow: true,
      showLabel: true,
    },
  ];
  if (selected) {
    uniqueStops(selected).forEach((stop, i) =>
      markers.push({
        id: `stop-${i}`,
        position: [stop.lat, stop.lon],
        label: `Parada ${stop.name}`,
        color: color(selected),
        size: 4,
        hollow: true,
      }),
    );
    const vehicles = positions?.ok ? (positions.lines[selected.id] ?? []) : [];
    vehicles.forEach((v, i) =>
      markers.push({
        id: `bus-${i}`,
        position: [v.lat, v.lon],
        label: `Ônibus da linha ${selected.id}, posição ${ageLabel(v.reportedAt)}${v.accessible ? ', acessível' : ''}`,
        color: color(selected),
        size: 7,
      }),
    );
  }
  const tappedLabel = markers.find((marker) => marker.id === tapped)?.label;

  function choose(id: string) {
    setSelectedId(id);
    setTapped(null);
  }

  return (
    <Screen>
      <PageHead title={page.title} />
      <ThemedText type="title" role="heading" aria-level={1}>
        Circulares
      </ThemedText>
      <ThemedText>
        As linhas de ônibus que entram na Cidade Universitária, com trajeto, paradas e horário. Os
        circulares ligam o Metrô Butantã ao campus. Escolha uma linha para vê-la no mapa.
      </ThemedText>

      <LiveStatus positions={positions} selected={selected} />

      <CampusMap
        accessibilityLabel={
          selected
            ? `Mapa da Cidade Universitária com o trajeto e as paradas da linha ${selected.id}`
            : 'Mapa da Cidade Universitária'
        }
        lines={mapLines}
        markers={markers}
        fitTo={fitTo}
        onMarkerPress={setTapped}
      />
      <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
        {tappedLabel ?? 'Toque numa parada ou num ônibus para ver o nome.'}
      </ThemedText>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar as linhas. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando as linhas salvas neste aparelho.
        </ThemedText>
      )}

      {state.status === 'ready' && (
        <>
          {lineGroups.map((group) => {
            const groupLines = lines.filter((line) => line.group === group.id);
            if (!groupLines.length) return null;
            return (
              <View key={group.id} style={styles.group}>
                <ThemedText type="smallBold" role="heading" aria-level={2}>
                  {group.title}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {group.note}
                </ThemedText>
                <View style={styles.chips} role="radiogroup" aria-label={group.title}>
                  {groupLines.map((line) => (
                    <Chip
                      key={line.id}
                      selected={line === selected}
                      color={color(line)}
                      onPress={() => choose(line.id)}>
                      {line.id}
                    </Chip>
                  ))}
                </View>
              </View>
            );
          })}

          {selected && (
            <LineDetails line={selected} positions={positions} color={color(selected)} />
          )}

          <ThemedText type="small" themeColor="textSecondary">
            Trajetos, paradas e horários de segunda a sexta: dados abertos da SPTrans (GTFS)
            {selected?.gtfsValidUntil ? `, válidos até ${formatDate(selected.gtfsValidUntil)}` : ''}
            . Posição ao vivo: API Olho Vivo da SPTrans.
          </ThemedText>
        </>
      )}

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Como pedir o BUSP
      </ThemedText>
      <ThemedText>
        O BUSP é o cartão que libera os circulares de graça [A CONFERIR: quem tem direito]. Peça no{' '}
        <Link href={jupiterUrl} target="_blank">
          <ThemedText type="linkPrimary">JupiterWeb</ThemedText>
        </Link>
        , em Cartões USP {'>'} Solicitação Bilhete USP [A CONFERIR: caminho no menu do JupiterWeb].
      </ThemedText>
    </Screen>
  );
}

function LiveStatus({
  positions,
  selected,
}: {
  positions: BusPositions | null;
  selected: BusLine | undefined;
}) {
  let text = 'Procurando os ônibus...';
  if (positions && !positions.ok) {
    text =
      'A posição ao vivo dos ônibus não está funcionando agora. Trajetos, paradas e horários continuam valendo.';
  } else if (positions?.ok && selected) {
    const count = positions.lines[selected.id]?.length ?? 0;
    const time = new Date(positions.fetchedAt).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo',
    });
    text =
      count === 0
        ? `Ao vivo, às ${time}: nenhum ônibus da linha ${selected.id} rodando agora.`
        : `Ao vivo, às ${time}: ${count} ônibus da linha ${selected.id} no mapa.`;
  }
  return (
    <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
      {text}
    </ThemedText>
  );
}

function LineDetails({
  line,
  positions,
  color,
}: {
  line: BusLine;
  positions: BusPositions | null;
  color: string;
}) {
  return (
    <ThemedView type="backgroundElement" style={[styles.details, { borderLeftColor: color }]}>
      <ThemedText type="subtitle" role="heading" aria-level={2} style={styles.lineTitle}>
        {line.id}: {line.name}
      </ThemedText>
      {servesPoli(line) && <ThemedText type="smallBold">Passa na Poli</ThemedText>}
      <ThemedText>{line.summary}</ThemedText>
      <Fact label="Quando">{line.days}</Fact>
      <Fact label="Horário">{line.hours}</Fact>
      {line.frequency && <Fact label="Intervalo">{line.frequency}</Fact>}
      {positions?.ok && (
        <Fact label="Agora">{countLabel(positions.lines[line.id]?.length ?? 0)}</Fact>
      )}
      {line.directions.map((direction) => (
        <ThemedText key={direction.headsign} type="small">
          <ThemedText type="smallBold">
            Paradas no mapa{line.directions.length > 1 ? `, sentido ${direction.headsign}` : ''}
            :{' '}
          </ThemedText>
          {direction.stops.map((stop, i) => (
            <ThemedText key={i} type={isPoliStop(stop.name) ? 'smallBold' : 'small'}>
              {i ? ' · ' : ''}
              {stop.name}
            </ThemedText>
          ))}
        </ThemedText>
      ))}
      {line.directions.length === 0 && (
        <ThemedText type="small">O trajeto desta linha ainda não está no mapa.</ThemedText>
      )}
    </ThemedView>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ThemedText>
      <ThemedText type="smallBold">{label}: </ThemedText>
      {children}
    </ThemedText>
  );
}

function Chip({
  children,
  selected,
  color,
  onPress,
}: {
  children: ReactNode;
  selected: boolean;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable role="radio" aria-checked={selected} onPress={onPress}>
      <ThemedView
        type={selected ? 'backgroundSelected' : 'backgroundElement'}
        style={[styles.chip, { borderColor: selected ? color : 'transparent' }]}>
        <View style={[styles.swatch, { backgroundColor: color }]} />
        <ThemedText type="small" themeColor={selected ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

function countLabel(count: number) {
  if (count === 0) return 'nenhum ônibus rodando';
  return `${count} ônibus rodando`;
}

// "2027-07-01" -> "1º/7/2027"
function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return `${day === 1 ? '1º' : day}/${month}/${year}`;
}

const styles = StyleSheet.create({
  group: {
    gap: Spacing.one,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 2,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  details: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.two,
    borderLeftWidth: 6,
  },
  lineTitle: {
    fontSize: 24,
    lineHeight: 32,
  },
});
