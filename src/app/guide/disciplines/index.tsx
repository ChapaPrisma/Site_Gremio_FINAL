import { Link, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { PageList, type PageListItem } from '@/components/page-list';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import { buildSearchIndex, searchDisciplines } from '@/lib/discipline-search';
import {
  creditsText,
  fetchDisciplineCatalog,
  kindLabels,
  readCachedDisciplineCatalog,
  type CatalogDiscipline,
  type CourseDiscipline,
  uspMcpUrl,
} from '@/lib/disciplines';

// Tela provisória: a busca de disciplinas e, antes de buscar, as do 1º semestre de cada curso.
// A busca roda no aparelho, sobre o catálogo guardado (src/lib/discipline-search.ts); o
// catálogo vem do banco (src/lib/disciplines.ts), que o copia do JupiterWeb.

const page: PageInfo = {
  title: 'Disciplinas',
  description:
    'Ficha das disciplinas da Poli, com créditos, ementa, avaliação e bibliografia do JupiterWeb, e as matérias do 1º semestre de cada curso.',
};

export const generateMetadata = () => pageMetadata(page);

const maxResults = 20;

export default function DisciplinesScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(params.q ?? '');
  const state = useCachedData(fetchDisciplineCatalog, readCachedDisciplineCatalog);

  const catalog = state.status === 'ready' ? state.data : null;
  const byCode = useMemo(
    () => new Map(catalog?.disciplines.map((item) => [item.code, item]) ?? []),
    [catalog],
  );
  const index = useMemo(() => buildSearchIndex(catalog?.disciplines ?? []), [catalog]);
  const results = useMemo(() => searchDisciplines(index, query, maxResults), [index, query]);

  // A busca fica no endereço (?q=), para dar para compartilhar e voltar a ela.
  const changeQuery = (text: string) => {
    setQuery(text);
    router.setParams({ q: text || undefined });
  };

  const item = (code: string, kind?: CourseDiscipline['kind']): PageListItem => {
    const discipline = byCode.get(code);
    return {
      key: code,
      href: { pathname: '/guide/disciplines/[code]', params: { code } },
      title: discipline?.name ?? code,
      description: describe(code, discipline, kind),
    };
  };

  return (
    <Screen>
      <PageHead title={page.title} />
      <ThemedText type="title" role="heading" aria-level={1}>
        Disciplinas
      </ThemedText>
      <ThemedText>
        Créditos, ementa, avaliação e bibliografia de cada disciplina, como estão no JupiterWeb.
        Procure pelo código ou pelo nome. Apelidos como “calc 2”, “algelin” e “mecflu” também
        funcionam.
      </ThemedText>

      <View style={styles.field}>
        <ThemedText type="smallBold" nativeID="discipline-search-label">
          Código ou nome da disciplina
        </ThemedText>
        <TextInput
          value={query}
          onChangeText={changeQuery}
          placeholder="Ex.: MAT2453 ou cálculo 2"
          placeholderTextColor={theme.textSecondary}
          aria-labelledby="discipline-search-label"
          accessibilityLabel="Código ou nome da disciplina"
          role="searchbox"
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="search"
          style={[
            styles.input,
            { color: theme.text, borderColor: theme.backgroundSelected, fontFamily: Fonts.sans },
          ]}
        />
      </View>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar as disciplinas. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: buscando na lista salva neste aparelho. As fichas que você ainda não abriu
          precisam de internet.
        </ThemedText>
      )}

      {catalog && query.trim() !== '' && (
        <View style={styles.group}>
          <ThemedText type="subtitle" role="heading" aria-level={2}>
            Resultados
          </ThemedText>
          {results.length > 0 ? (
            <PageList items={results.map((result) => item(result.code))} />
          ) : (
            <ThemedText>
              Nenhuma disciplina com esse código ou nome. Tente o código (está no JupiterWeb) ou só
              uma palavra do nome.
            </ThemedText>
          )}
        </View>
      )}

      {catalog && query.trim() === '' && (
        <View style={styles.group}>
          <ThemedText type="subtitle" role="heading" aria-level={2}>
            1º semestre de cada curso
          </ThemedText>
          <ThemedText themeColor="textSecondary">
            Como está a grade de cada curso no JupiterWeb. Alguns cursos começam por um ciclo básico
            comum.
          </ThemedText>
          {catalog.courses.map((course) => (
            <View key={course.id} style={styles.course}>
              <ThemedText type="smallBold" role="heading" aria-level={3} style={styles.h3}>
                {course.name}
              </ThemedText>
              <PageList items={course.firstSemester.map(({ code, kind }) => item(code, kind))} />
            </View>
          ))}
        </View>
      )}

      <ThemedText type="small" themeColor="textSecondary">
        Os dados são copiados aos poucos do JupiterWeb da USP, pelo caminho mapeado pelo projeto{' '}
        <Link href={uspMcpUrl} target="_blank">
          <ThemedText type="linkPrimary">usp-mcp</ThemedText>
        </Link>
        . Reclamar de uma disciplina vai ser possível depois do login.
      </ThemedText>
    </Screen>
  );
}

// "MAT2453 · 6 créditos · optativa eletiva"
function describe(
  code: string,
  discipline: CatalogDiscipline | undefined,
  kind?: CourseDiscipline['kind'],
): string {
  return [
    code,
    discipline && creditsText(discipline.creditsClass, discipline.creditsWork),
    kind && kindLabels[kind],
  ]
    .filter(Boolean)
    .join(' · ');
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
    lineHeight: 24,
  },
  group: {
    gap: Spacing.three,
  },
  course: {
    gap: Spacing.two,
  },
  h3: {
    fontSize: 18,
    lineHeight: 26,
  },
});
