import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CampusMap, type MapMarker } from '@/components/campus-map';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Fonts, LineColors, MaxTextWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { bienio, poliBuildings, poliFrame, walkLabel } from '@/lib/poli-buildings';
import { webClass } from '@/lib/web-class';

// Os prédios de cada curso no mapa do campus e a lista com os minutos a pé desde
// o Biênio. Os dados estão em src/lib/poli-buildings.ts; o mapa, em src/components/campus-map.tsx.

const page: PageInfo = {
  title: 'Onde fica cada engenharia',
  description:
    'O prédio de cada curso da Poli no mapa da Cidade Universitária, com endereço e quantos minutos a pé ele fica do Biênio.',
};

export const generateMetadata = () => pageMetadata(page);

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
      shortLabel: 'Biênio',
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
      showLabel: true,
      // Só o primeiro nome: "Mecânica, Mecatrônica e Naval" cobriria o prédio vizinho.
      shortLabel: building.name.split(/,| e /)[0],
      // Vizinha do Biênio: ao lado, um nome cobriria o outro.
      labelBelow: building.id === 'producao',
    })),
  ];
  const tappedLabel = markers.find((marker) => marker.id === tapped)?.label;

  return (
    <Screen
      title="Onde fica cada engenharia"
      back={{ href: '/guide', label: 'Aluno' }}
      cover="campus">
      <PageHead title={page.title} />
      <Section tone="ice">
        <ThemedText type="lead" style={styles.intro}>
          Nos primeiros anos, todo mundo tem aula no Biênio. Depois, cada curso vai para o prédio do
          seu departamento. Os minutos são a pé, saindo do Biênio.
        </ThemedText>
        <CampusMap
          accessibilityLabel="Mapa da Cidade Universitária com o Biênio e os prédios de cada curso da Poli"
          markers={markers}
          fitTo={poliFrame}
          height={440}
          onMarkerPress={setTapped}
        />
        <ThemedText aria-live="polite">
          {tappedLabel ??
            'Cada prédio tem a cor dele na lista abaixo. Toque num ponto para ver a distância.'}
        </ThemedText>
        <TextLink href="/guide/campus" type="strong">
          Ver o campus em 3D
        </TextLink>
      </Section>

      <Section title="Os prédios">
        <View role="list" style={[styles.list, webClass('two-columns')]}>
          <View role="listitem" style={styles.item}>
            <ThemedText style={styles.name}>Biênio</ThemedText>
            <ThemedText>Os primeiros anos de todos os cursos.</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {bienio.address}
            </ThemedText>
          </View>
          {poliBuildings.map((building, index) => (
            <View key={building.id} role="listitem" style={styles.item}>
              <View style={styles.nameRow}>
                <View style={[styles.swatch, { backgroundColor: colorOf(index) }]} />
                <ThemedText style={styles.name}>{building.name}</ThemedText>
              </View>
              <ThemedText>
                <ThemedText type="bold">{walkLabel(building)}.</ThemedText> {building.courses}.
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {building.address}. Departamentos: {building.departments.join('; ')}.
              </ThemedText>
            </View>
          ))}
        </View>
        <ThemedText style={styles.intro}>
          O centro acadêmico e as matérias de cada curso estão em{' '}
          <TextLink href={{ pathname: '/guide/[slug]', params: { slug: 'cursos' } }}>
            Cursos e CAs
          </TextLink>
          .
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.intro}>
          [A CONFERIR: prédios, endereços e minutos vêm do site antigo, que tirou os endereços do
          Guia de Contatos da Poli (versão 2025.v8) e calculou os minutos pelos caminhos do
          OpenStreetMap, contando as subidas. Atalhos por dentro dos prédios podem encurtar o
          caminho.]
        </ThemedText>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    maxWidth: MaxTextWidth,
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 44,
    rowGap: Spacing.four,
  },
  item: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '45%',
    minWidth: 260,
    gap: Spacing.half,
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 26,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
});
