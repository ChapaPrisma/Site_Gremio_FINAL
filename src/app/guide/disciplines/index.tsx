import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip, ChipGroup } from '@/components/chip';
import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { PageList, type PageListItem } from '@/components/page-list';
import { RuledRow } from '@/components/ruled-row';
import { Scene } from '@/components/scene';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextField } from '@/components/text-field';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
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

// A busca de disciplinas e, antes de buscar, as do 1º semestre de cada curso.
// A busca roda no aparelho, sobre o catálogo guardado (src/lib/discipline-search.ts); o
// catálogo vem do banco (src/lib/disciplines.ts), que o copia do JupiterWeb.

const page: PageInfo = {
  title: 'Disciplinas',
  description:
    'Ficha das disciplinas da Poli, com créditos, ementa, avaliação e bibliografia do JupiterWeb, e as matérias do 1º semestre de cada curso.',
};

export const generateMetadata = () => pageMetadata(page);

const maxResults = 20;
const coursesTitle = '1º semestre de cada curso';
const loadError = 'Não foi possível carregar as disciplinas.';

export default function DisciplinesScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(params.q ?? '');
  const state = useCachedData(fetchDisciplineCatalog, readCachedDisciplineCatalog);

  const catalog = state.status === 'ready' ? state.data : null;
  const [courseId, setCourseId] = useState<string | null>(null);
  const course = catalog?.courses.find((item) => item.id === courseId) ?? catalog?.courses[0];
  const byCode = useMemo(
    () => new Map(catalog?.disciplines.map((item) => [item.code, item]) ?? []),
    [catalog],
  );
  const index = useMemo(() => buildSearchIndex(catalog?.disciplines ?? []), [catalog]);
  const results = useMemo(() => searchDisciplines(index, query, maxResults), [index, query]);

  const hasQuery = query.trim() !== '';
  const searching = catalog !== null && hasQuery;
  // Sem busca, quem espera é a seção dos cursos, que já aparece no lugar em que vai ficar.
  const waitingCourses = state.status === 'loading' && !hasQuery;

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
    <Screen title="Disciplinas" back={{ href: '/guide', label: 'Guia' }}>
      <PageHead title={page.title} />
      <Section tone="yellow" split aside={<Scene name="library" />}>
        <TextField
          label="Código ou nome da disciplina"
          hint="Apelidos como “calc 2”, “algelin” e “mecflu” também funcionam."
          value={query}
          onChangeText={changeQuery}
          placeholder="MAT2453 ou cálculo 2"
          role="searchbox"
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="search"
        />
        {searching ? (
          <View style={styles.results}>
            <ThemedText type="bold" aria-live="polite">
              {resultsLabel(results.length)}
            </ThemedText>
            <PageList items={results.map((result) => item(result.code))} />
          </View>
        ) : (
          <ThemedText>
            Créditos, ementa, avaliação e bibliografia de cada disciplina, como estão no JupiterWeb.
          </ThemedText>
        )}
        {!waitingCourses && (
          <DataStatus
            inline
            state={state}
            error={loadError}
            offline="Sem conexão: buscando na lista salva neste aparelho. As fichas que você ainda não abriu precisam de internet."
          />
        )}
      </Section>

      {waitingCourses && (
        <Section title={coursesTitle}>
          <DataStatus state={state} error={loadError} />
        </Section>
      )}

      {catalog && !searching && (
        <Section title={coursesTitle}>
          <ThemedText style={styles.intro}>
            Como está a grade de cada curso no JupiterWeb. Alguns cursos começam por um ciclo básico
            comum.
          </ThemedText>
          <ChipGroup role="radiogroup" label="Curso">
            {catalog.courses.map((item) => (
              <Chip
                key={item.id}
                role="radio"
                selected={item === course}
                onPress={() => setCourseId(item.id)}>
                {/* O espaço invisível deixa "Materiais/Metalúrgica/Nuclear" quebrar nas barras. */}
                {item.name.replaceAll('/', '/\u200b')}
              </Chip>
            ))}
          </ChipGroup>
          {course && (
            <RuledRow title={course.name.replaceAll('/', '/\u200b')} level={3}>
              <PageList items={course.firstSemester.map(({ code, kind }) => item(code, kind))} />
            </RuledRow>
          )}
        </Section>
      )}

      <Section tone="ice">
        <ThemedText style={styles.intro}>
          Os dados são copiados aos poucos do JupiterWeb da USP, pelo caminho mapeado pelo projeto{' '}
          <TextLink href={uspMcpUrl}>usp-mcp</TextLink>. Reclamar de uma disciplina vai ser possível
          depois do login.
        </ThemedText>
      </Section>
    </Screen>
  );
}

function resultsLabel(count: number) {
  if (count === 0)
    return 'Nenhuma disciplina com esse código ou nome. Tente o código (está no JupiterWeb) ou só uma palavra do nome.';
  if (count === maxResults) return `As ${maxResults} disciplinas mais próximas da busca`;
  return count === 1 ? '1 disciplina encontrada' : `${count} disciplinas encontradas`;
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
  results: {
    gap: Spacing.three,
  },
  intro: {
    maxWidth: MaxTextWidth,
  },
});
