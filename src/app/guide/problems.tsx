import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { CampusMap, type MapMarker } from '@/components/campus-map';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { LineColors, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import {
  categoryLabel,
  fetchProblems,
  problemCategories,
  readCachedProblems,
  statusLabels,
  type CampusProblem,
  type ProblemCategory,
} from '@/lib/problems';

// Tela provisória: os problemas do campus registrados no mapa, por categoria. Os dados vêm de
// public.campus_problems (src/lib/problems.ts); o mapa é src/components/campus-map.tsx.
// Só leitura: registrar e apoiar esperam a decisão entre registro anônimo e com login.

const page: PageInfo = {
  title: 'Mapa de problemas',
  description:
    'Os problemas do campus da Poli marcados no mapa: bebedouros, banheiros, iluminação, limpeza, estrutura, ar, Wi-Fi, acessibilidade e segurança.',
};

export const generateMetadata = () => pageMetadata(page);

// Uma cor por categoria, na ordem da legenda: as nove cores de linha do tema para as nove
// categorias com nome, e a cor do texto para "outro problema".
function categoryColor(category: ProblemCategory, otherColor: string) {
  if (category === 'other') return otherColor;
  return LineColors[
    problemCategories.findIndex((item) => item.id === category) % LineColors.length
  ];
}

export default function ProblemsScreen() {
  const theme = useTheme();
  const state = useCachedData(fetchProblems, readCachedProblems);
  const colorOf = (category: ProblemCategory) => categoryColor(category, theme.text);
  const [tapped, setTapped] = useState<string | null>(null);
  const problems = state.status === 'ready' ? state.data : [];

  const markers: MapMarker[] = problems.map((problem) => ({
    id: String(problem.id),
    position: problem.position,
    label: `${categoryLabel(problem.category)}: ${problem.body}`,
    color: colorOf(problem.category),
    size: 6,
  }));
  const tappedLabel = markers.find((marker) => marker.id === tapped)?.label;

  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href={{ pathname: '/guide/[slug]', params: { slug: 'gremio' } }}>
        <ThemedText type="linkPrimary">← O Grêmio</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Mapa de problemas
      </ThemedText>
      <ThemedText>
        Bebedouro quebrado, banheiro sem papel, poste apagado, sala sem ar: cada problema registrado
        aparece no mapa do campus, com a situação e quantas pessoas também o viram.
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        O registro de problemas ainda não está aberto. Para falar de um problema agora, use o{' '}
        <Link href="/guide/demands">
          <ThemedText type="linkPrimary">formulário de demandas</ThemedText>
        </Link>
        .
      </ThemedText>

      <CampusMap
        accessibilityLabel={
          problems.length
            ? `Mapa da Cidade Universitária com ${problems.length} problemas registrados`
            : 'Mapa da Cidade Universitária, sem problemas registrados'
        }
        markers={markers}
        onMarkerPress={setTapped}
      />
      {problems.length > 0 && (
        <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
          {tappedLabel ?? 'Toque num ponto para ver o problema.'}
        </ThemedText>
      )}

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar os problemas. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando os problemas salvos neste aparelho.
        </ThemedText>
      )}
      {state.status === 'ready' && problems.length === 0 && (
        <ThemedText>Nenhum problema registrado ainda.</ThemedText>
      )}

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Categorias
      </ThemedText>
      <View role="list" style={styles.legend}>
        {problemCategories.map((item) => (
          <View key={item.id} role="listitem" style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: colorOf(item.id) }]} />
            <ThemedText type="small">{item.label}</ThemedText>
          </View>
        ))}
      </View>

      {problems.length > 0 && (
        <>
          <ThemedText type="subtitle" role="heading" aria-level={2}>
            Registros
          </ThemedText>
          <View role="list" style={styles.list}>
            {problems.map((problem) => (
              <Problem key={problem.id} problem={problem} />
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

function Problem({ problem }: { problem: CampusProblem }) {
  return (
    <View role="listitem" style={styles.item}>
      <ThemedText>{problem.body}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {categoryLabel(problem.category)} · {statusLabels[problem.status]} ·{' '}
        {problem.supports === 1
          ? '1 pessoa também viu'
          : `${problem.supports} pessoas também viram`}{' '}
        · {formatDate(problem.createdAt)}
      </ThemedText>
    </View>
  );
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    columnGap: Spacing.four,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  swatch: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  list: {
    gap: Spacing.three,
  },
  item: {
    gap: Spacing.half,
  },
});
