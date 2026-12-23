import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import {
  cleanCode,
  creditsText,
  fetchFicha,
  fetchGradeDisciplines,
  fichaDescription,
  firstSemesterCourses,
  jupiterUrl,
  placeOf,
  readCachedDisciplineCatalog,
  readCachedFicha,
  type CatalogDiscipline,
  type DisciplineCatalog,
  type Ficha,
  type GradeDiscipline,
} from '@/lib/disciplines';

// Tela provisória da ficha de uma disciplina: créditos, onde é dada, a ficha do JupiterWeb e os
// cursos que a têm no 1º semestre. Os dados vêm de public.disciplines (src/lib/disciplines.ts).

// No build do site, uma busca só serve a lista de páginas e os metadados de todas.
let gradeForBuild: Promise<GradeDiscipline[]> | undefined;
const loadGradeForBuild = () => (gradeForBuild ??= fetchGradeDisciplines());

// Um HTML, com título e descrição, por disciplina que está na grade de algum curso da Poli. As
// outras do catálogo abrem pela busca do site e pelo app, sem HTML próprio.
export async function generateStaticParams() {
  const grade = await loadGradeForBuild();
  return grade.map((item) => ({ code: item.code }));
}

export async function generateMetadata(_request: unknown, params: Record<string, unknown>) {
  const grade = await loadGradeForBuild();
  const item = grade.find((discipline) => discipline.code === String(params.code));
  if (!item) return null;
  return pageMetadata({ title: item.name, description: fichaDescription(item) });
}

export default function DisciplineScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  // A chave recria a tela quando se vai de uma ficha a outra, para buscar a ficha nova.
  return <DisciplineContent key={code} code={cleanCode(String(code ?? ''))} />;
}

// As partes da ficha, na ordem em que aparecem.
const sections: { title: string; text: (ficha: Ficha) => (string | null)[] }[] = [
  { title: 'Do que trata', text: (ficha) => [ficha.summary] },
  { title: 'Objetivos', text: (ficha) => [ficha.objectives] },
  { title: 'Programa', text: (ficha) => [ficha.program] },
  { title: 'Avaliação', text: (ficha) => [ficha.evaluation, ficha.criteria] },
  { title: 'Recuperação', text: (ficha) => [ficha.recovery] },
  { title: 'Bibliografia', text: (ficha) => [ficha.bibliography] },
];

function DisciplineContent({ code }: { code: string }) {
  const state = useCachedData(
    () => fetchFicha(code),
    () => readCachedFicha(code),
  );
  // A cópia do catálogo que a busca guardou no aparelho, se houver. Não pede nada à rede: serve
  // só quando a ficha não chega (sem internet e nunca aberta).
  const [catalog, setCatalog] = useState<DisciplineCatalog | null>(null);
  useEffect(() => {
    let active = true;
    readCachedDisciplineCatalog().then((saved) => active && setCatalog(saved));
    return () => {
      active = false;
    };
  }, []);
  const ficha = state.status === 'ready' ? state.data : null;
  const fromCatalog = catalog?.disciplines.find((item) => item.code === code);
  const discipline: Ficha | CatalogDiscipline | null | undefined = ficha ?? fromCatalog;
  const courses =
    ficha?.courses ??
    (catalog ? firstSemesterCourses(catalog, code).map((course) => course.name) : []);

  const filled = ficha ? sections.filter((section) => section.text(ficha).some(Boolean)) : [];
  const place = placeOf(code);
  const credits = discipline ? creditsText(discipline.creditsClass, discipline.creditsWork) : '';

  return (
    <Screen>
      <PageHead title={discipline?.name ?? 'Disciplinas'} />
      <Link href="/guide/disciplines">
        <ThemedText type="linkPrimary">← Disciplinas</ThemedText>
      </Link>

      {state.status === 'loading' && !discipline && (
        <ActivityIndicator accessibilityLabel="Carregando" />
      )}
      {state.status === 'error' && !discipline && (
        <ThemedText>
          Não foi possível carregar esta disciplina. Tente de novo mais tarde.
        </ThemedText>
      )}
      {state.status === 'ready' && !discipline && (
        <>
          <ThemedText type="title" role="heading" aria-level={1}>
            Disciplina não encontrada
          </ThemedText>
          <ThemedText>
            {code} não está no catálogo da Poli que copiamos do JupiterWeb.{' '}
            <Link href={jupiterUrl(code) as Href} target="_blank">
              <ThemedText type="linkPrimary">Procurar no JupiterWeb</ThemedText>
            </Link>
          </ThemedText>
        </>
      )}

      {discipline && (
        <>
          <ThemedText type="title" role="heading" aria-level={1}>
            {discipline.name}
          </ThemedText>
          <ThemedText themeColor="textSecondary">
            {[code, credits].filter(Boolean).join(' · ')}
          </ThemedText>
          {state.status === 'ready' && state.offline && (
            <ThemedText themeColor="textSecondary">
              Sem conexão: mostrando a ficha salva neste aparelho.
            </ThemedText>
          )}
          {state.status === 'error' && (
            <ThemedText themeColor="textSecondary">
              Sem conexão: a ficha desta disciplina precisa de internet na primeira vez.
            </ThemedText>
          )}

          {place && (
            <View style={styles.section}>
              <ThemedText type="subtitle" role="heading" aria-level={2}>
                Onde é dada
              </ThemedText>
              <ThemedText>{place}.</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Pelo departamento da sigla; algumas turmas têm aula em outro lugar, e a sala de cada
                uma está no JupiterWeb. [A CONFERIR: prédio de cada departamento, vindo do site
                antigo]
              </ThemedText>
            </View>
          )}

          {courses.length > 0 && (
            <View style={styles.section}>
              <ThemedText type="subtitle" role="heading" aria-level={2}>
                No 1º semestre de
              </ThemedText>
              <ThemedText>{courses.join(', ')}.</ThemedText>
            </View>
          )}

          {filled.map((section) => (
            <View key={section.title} style={styles.section}>
              <ThemedText type="subtitle" role="heading" aria-level={2}>
                {section.title}
              </ThemedText>
              {ficha &&
                section
                  .text(ficha)
                  .filter((text): text is string => Boolean(text))
                  .flatMap((text) => text.split(/\n{2,}/))
                  .map((paragraph, index) => <ThemedText key={index}>{paragraph}</ThemedText>)}
            </View>
          ))}

          {ficha && filled.length === 0 && (
            <ThemedText>
              {ficha.checkedAt
                ? 'O JupiterWeb não tem a ficha desta disciplina.'
                : 'A ficha desta disciplina ainda não foi copiada do JupiterWeb. As fichas chegam aos poucos, algumas a cada 15 minutos.'}
            </ThemedText>
          )}

          <ThemedText>
            <Link href={jupiterUrl(code) as Href} target="_blank">
              <ThemedText type="linkPrimary">Ficha no JupiterWeb</ThemedText>
            </Link>
            , com os requisitos e as turmas.
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {ficha?.checkedAt && `Copiada do JupiterWeb em ${formatDate(ficha.checkedAt)}. `}
            Reclamar de uma disciplina vai ser possível depois do login.
          </ThemedText>
        </>
      )}
    </Screen>
  );
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
});
