import { useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useState } from 'react';

import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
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

// A ficha de uma disciplina: créditos, onde é dada, a ficha do JupiterWeb e os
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

  const back = { href: '/guide/disciplines' as const, label: 'Disciplinas' };

  if (!discipline) {
    const notFound = state.status === 'ready';
    return (
      <Screen title={notFound ? 'Disciplina não encontrada' : undefined} back={back}>
        <PageHead title="Disciplinas" />
        <Section reading>
          <DataStatus
            state={state}
            error="Não foi possível carregar esta disciplina. Tente de novo mais tarde."
          />
          {notFound && (
            <ThemedText>
              {code} não está no catálogo da Poli que copiamos do JupiterWeb.{' '}
              <TextLink href={jupiterUrl(code) as Href}>Procurar no JupiterWeb</TextLink>
            </ThemedText>
          )}
        </Section>
      </Screen>
    );
  }

  return (
    <Screen title={discipline.name} back={back}>
      <PageHead title={discipline.name} />
      <Section tone="yellow">
        <ThemedText type="heading">{[code, credits].filter(Boolean).join(' · ')}</ThemedText>
        {state.status !== 'loading' && (
          <DataStatus
            state={state}
            error="Sem conexão: a ficha desta disciplina precisa de internet na primeira vez."
            offline="Sem conexão: mostrando a ficha salva neste aparelho."
          />
        )}
        <ThemedText>
          <TextLink href={jupiterUrl(code) as Href}>Ficha no JupiterWeb</TextLink>, com os
          requisitos e as turmas.
        </ThemedText>
      </Section>

      <Section>
        {place && (
          <RuledRow title="Onde é dada">
            <ThemedText>{place}.</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Pelo departamento da sigla; algumas turmas têm aula em outro lugar, e a sala de cada
              uma está no JupiterWeb. [A CONFERIR: prédio de cada departamento, vindo do site
              antigo]
            </ThemedText>
          </RuledRow>
        )}

        {courses.length > 0 && (
          <RuledRow title="No 1º semestre de">
            <ThemedText>{courses.join(', ')}.</ThemedText>
          </RuledRow>
        )}

        {filled.map((section) => (
          <RuledRow key={section.title} title={section.title}>
            {ficha &&
              section
                .text(ficha)
                .filter((text): text is string => Boolean(text))
                .flatMap((text) => text.split(/\n{2,}/))
                .map((paragraph, index) => <ThemedText key={index}>{paragraph}</ThemedText>)}
          </RuledRow>
        ))}

        {ficha && filled.length === 0 && (
          <ThemedText>
            {ficha.checkedAt
              ? 'O JupiterWeb não tem a ficha desta disciplina.'
              : 'A ficha desta disciplina ainda não foi copiada do JupiterWeb. As fichas chegam aos poucos, algumas a cada 15 minutos.'}
          </ThemedText>
        )}

        <ThemedText type="small" themeColor="textSecondary">
          {ficha?.checkedAt && `Copiada do JupiterWeb em ${formatDate(ficha.checkedAt)}. `}
          Reclamar de uma disciplina vai ser possível depois do login.
        </ThemedText>
      </Section>
    </Screen>
  );
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}
