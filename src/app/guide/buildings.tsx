import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CampusMap, type MapMarker } from '@/components/campus-map';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { LineColors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { bienio, poliBuildings, walkLabel } from '@/lib/poli-buildings';

// Tela provisória: os prédios de cada curso no mapa do campus e a lista com os minutos a pé desde
// o Biênio. Os dados estão em src/lib/poli-buildings.ts; o mapa, em src/components/campus-map.tsx.

const page: PageInfo = {
  title: 'Onde fica cada engenharia',
  description:
    'O prédio de cada curso da Poli no mapa da Cidade Universitária, com endereço e quantos minutos a pé ele fica do Biênio.',
};

export const generateMetadata = () => pageMetadata(page);

// Fora do componente: a lista não muda, então o mapa só enquadra uma vez.
const fitTo = [bienio.position, ...poliBuildings.map((building) => building.position)];
// Uma cor por prédio, a mesma no mapa e na lista, para achar cada um sem depender do toque.
const colorOf = (index: number) => LineColors[index % LineColors.length];

export default function BuildingsScreen() {
  const theme = useTheme();
  const [tapped, setTapped] = useState<string | null>(null);

  const markers: MapMarker[] = [
    {
      id: 'bienio',
      position: bienio.position,
      label: 'Biênio, o ponto de partida',
      color: theme.text,
      size: 6,
      hollow: true,
      showLabel: true,
    },
    ...poliBuildings.map((building, index) => ({
      id: building.id,
      position: building.position,
      label: `${building.name}: ${walkLabel(building)}`,
      color: colorOf(index),
      size: 7,
    })),
  ];
  const tappedLabel = markers.find((marker) => marker.id === tapped)?.label;

  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href={{ pathname: '/guide/[slug]', params: { slug: 'cursos' } }}>
        <ThemedText type="linkPrimary">← Cursos e CAs</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Onde fica cada engenharia
      </ThemedText>
      <ThemedText>
        Nos primeiros anos, todo mundo tem aula no Biênio. Depois, cada curso vai para o prédio do
        seu departamento. Os minutos são a pé, saindo do Biênio.
      </ThemedText>

      <CampusMap
        accessibilityLabel="Mapa da Cidade Universitária com o Biênio e os prédios de cada curso da Poli"
        markers={markers}
        fitTo={fitTo}
        onMarkerPress={setTapped}
      />
      <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
        {tappedLabel ??
          'Cada prédio tem a cor dele na lista abaixo. Toque num prédio para ver o nome.'}
      </ThemedText>

      <View role="list" style={styles.list}>
        <View role="listitem" style={styles.item}>
          <ThemedText type="smallBold" style={styles.name}>
            Biênio
          </ThemedText>
          <ThemedText type="small">Os primeiros anos de todos os cursos.</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {bienio.address}
          </ThemedText>
        </View>
        {poliBuildings.map((building, index) => (
          <View key={building.id} role="listitem" style={styles.item}>
            <View style={styles.nameRow}>
              <View style={[styles.swatch, { backgroundColor: colorOf(index) }]} />
              <ThemedText type="smallBold" style={styles.name}>
                {building.name}
              </ThemedText>
            </View>
            <ThemedText type="small">
              <ThemedText type="smallBold">{walkLabel(building)}.</ThemedText> {building.courses}.
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {building.address}. Departamentos: {building.departments.join('; ')}.
            </ThemedText>
          </View>
        ))}
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        [A CONFERIR: prédios, endereços e minutos vêm do site antigo, que tirou os endereços do Guia
        de Contatos da Poli (versão 2025.v8) e calculou os minutos pelos caminhos do OpenStreetMap,
        contando as subidas. Atalhos por dentro dos prédios podem encurtar o caminho.]
      </ThemedText>
      <ThemedText>
        O centro acadêmico e as matérias de cada curso estão em{' '}
        <Link href={{ pathname: '/guide/[slug]', params: { slug: 'cursos' } }}>
          <ThemedText type="linkPrimary">Cursos e CAs</ThemedText>
        </Link>
        .
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  item: {
    gap: Spacing.half,
  },
  name: {
    fontSize: 18,
    lineHeight: 26,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
});
