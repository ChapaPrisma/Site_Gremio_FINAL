import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { CampusMap, type MapLine, type MapMarker } from '@/components/campus-map';
import { Chip, ChipGroup } from '@/components/chip';
import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Scene } from '@/components/scene';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { LineColors, MaxTextWidth, Spacing } from '@/constants/theme';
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

// As linhas de ônibus que entram na Cidade Universitária, o mapa com a linha
// escolhida em destaque e, quando a SPTrans responde, os ônibus andando. A lógica está em
// src/lib/buses.ts; o mapa, em src/components/campus-map.tsx.

const page: PageInfo = {
  title: 'Circulares',
  description:
    'As linhas de ônibus que entram na Cidade Universitária da USP: trajeto até o Metrô Butantã, paradas e horários.',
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
    <Screen title="Circulares" back={{ href: '/guide', label: 'Guia' }}>
      <PageHead title={page.title} />
      <Section tone="ice">
        <ThemedText type="lead" style={styles.intro}>
          Os circulares ligam o Metrô Butantã ao campus. Escolha uma linha para vê-la no mapa.
        </ThemedText>
        <DataStatus
          state={state}
          error="Não foi possível carregar as linhas."
          offline="Sem conexão: mostrando as linhas salvas neste aparelho."
        />
        {lines.length > 0 && (
          <View style={styles.groups}>
            {lineGroups.map((group) => {
              const groupLines = lines.filter((line) => line.group === group.id);
              if (!groupLines.length) return null;
              return (
                <View key={group.id} style={styles.group}>
                  <ThemedText type="heading" role="heading" aria-level={2}>
                    {group.title}
                  </ThemedText>
                  <ChipGroup role="radiogroup" label={group.title}>
                    {groupLines.map((line) => (
                      <Chip
                        key={line.id}
                        role="radio"
                        selected={line === selected}
                        color={color(line)}
                        onPress={() => choose(line.id)}>
                        {line.id}
                      </Chip>
                    ))}
                  </ChipGroup>
                </View>
              );
            })}
          </View>
        )}
        {state.status !== 'loading' && (
          <>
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
              height={460}
              onMarkerPress={setTapped}
            />
            <ThemedText aria-live="polite">
              {tappedLabel ?? 'Toque numa parada ou num ônibus para ver o nome.'}
            </ThemedText>
            <TextLink
              href={{ pathname: '/guide/campus', params: selected && { line: selected.id } }}
              type="strong">
              Ver o trajeto no campus em 3D
            </TextLink>
          </>
        )}
      </Section>

      {selected && <LineDetails line={selected} />}

      <Section tone="yellow" title="Como pedir o BUSP" split aside={<Scene name="bus" />}>
        <ThemedText type="lead">
          O BUSP é o cartão que libera os circulares de graça [A CONFERIR: quem tem direito]. Peça
          no <TextLink href={jupiterUrl}>JupiterWeb</TextLink>, em Cartões USP {'>'} Solicitação
          Bilhete USP [A CONFERIR: caminho no menu do JupiterWeb].
        </ThemedText>
      </Section>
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
    <ThemedText type="bold" aria-live="polite">
      {text}
    </ThemedText>
  );
}

function LineDetails({ line }: { line: BusLine }) {
  return (
    <Section
      title={`${line.id}: ${line.name}`}
      split
      aside={servesPoli(line) && <ThemedText type="heading">Passa na Poli</ThemedText>}>
      <ThemedText type="lead">{line.summary}</ThemedText>
      <View>
        <Fact label="Quando">{line.days}</Fact>
        <Fact label="Horário">{line.hours}</Fact>
        {line.frequency && <Fact label="Intervalo">{line.frequency}</Fact>}
        <Fact label="Quanto custa">
          {lineGroups.find((group) => group.id === line.group)?.note}
        </Fact>
      </View>
      {line.directions.map((direction) => (
        <ThemedText key={direction.headsign} style={styles.intro}>
          <ThemedText type="bold">
            Paradas no mapa{line.directions.length > 1 ? `, sentido ${direction.headsign}` : ''}
            :{' '}
          </ThemedText>
          {direction.stops.map((stop, i) => (
            <ThemedText key={i} type={isPoliStop(stop.name) ? 'bold' : 'default'}>
              {i ? ' · ' : ''}
              {stop.name}
            </ThemedText>
          ))}
        </ThemedText>
      ))}
      {line.directions.length === 0 && (
        <ThemedText>O trajeto desta linha ainda não está no mapa.</ThemedText>
      )}
      <ThemedText type="small" themeColor="textSecondary" style={styles.intro}>
        Trajetos, paradas e horários de segunda a sexta: dados abertos da SPTrans (GTFS)
        {line.gtfsValidUntil ? `, válidos até ${formatDate(line.gtfsValidUntil)}` : ''}. Posição ao
        vivo: API Olho Vivo da SPTrans.
      </ThemedText>
    </Section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ThemedText>
      <ThemedText type="bold">{label}: </ThemedText>
      {children}
    </ThemedText>
  );
}

// "2027-07-01" -> "1º/7/2027"
function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return `${day === 1 ? '1º' : day}/${month}/${year}`;
}

const styles = StyleSheet.create({
  intro: {
    maxWidth: MaxTextWidth,
  },
  groups: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.five,
    rowGap: Spacing.four,
  },
  group: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 240,
    gap: Spacing.two,
  },
});
