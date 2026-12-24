import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { Fragment } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { PageHead, pageMetadata } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { SHOW_FUJAS } from '@/constants/flags';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import {
  fetchFujaSubjects,
  findSubject,
  largeFileSize,
  readCachedFujaSubjects,
  subjectSummary,
  type Exam,
  type FujaSubject,
  type Material,
  type MaterialFile,
  type MaterialKind,
} from '@/lib/fujas';

// para a P2 e a P3, o guia, as provas por ano, os
// blocos por assunto e as questões avulsas, cada um com o link do PDF. O PDF só baixa quando
// a pessoa toca: no site abre em outra aba; no app, no navegador ou leitor de PDF do sistema.

// No build do site, uma busca só serve a lista de matérias e os metadados de todas.
let subjectsForBuild: Promise<FujaSubject[]> | undefined;
const loadSubjectsForBuild = () => (subjectsForBuild ??= fetchFujaSubjects());

// Um HTML por matéria no build, com título e descrição. Matéria nova no banco abre pela
// navegação do site e pelo app, e ganha o próprio HTML no build seguinte.
export async function generateStaticParams() {
  if (!SHOW_FUJAS) return [];
  const subjects = await loadSubjectsForBuild();
  return subjects.map((subject) => ({ subject: subject.slug }));
}

export async function generateMetadata(_request: unknown, params: Record<string, unknown>) {
  const subject = findSubject(await loadSubjectsForBuild(), String(params.subject));
  if (!subject) return null;
  return pageMetadata({ title: subject.name, description: subjectSummary(subject) });
}

// Título e explicação de cada tipo de material, na ordem em que aparecem.
const sections: { kind: MaterialKind; title: string; text: string }[] = [
  {
    kind: 'guide',
    title: 'Guia',
    text: 'O que entra na prova, o que tem caído mais, checklist, armadilhas e formulário.',
  },
  {
    kind: 'exam',
    title: 'Provas anteriores',
    text: 'Faça o enunciado no tempo da prova e confira depois pela resolução.',
  },
  {
    kind: 'block',
    title: 'Blocos por assunto',
    text: 'Questões de anos diferentes sobre o mesmo assunto. O que cai em cada prova muda de turma para turma: confira no programa da sua quais blocos entram.',
  },
  {
    kind: 'mock',
    title: 'Questões avulsas',
    text: 'Todas as questões, uma por página, para montar um simulado.',
  },
];

export default function FujaSubjectScreen() {
  const { subject: slug } = useLocalSearchParams<{ subject: string }>();
  const state = useCachedData(fetchFujaSubjects, readCachedFujaSubjects);
  const subject = state.status === 'ready' ? findSubject(state.data, slug) : undefined;

  return (
    <Screen
      title={subject?.name ?? (state.status === 'ready' ? 'Matéria não encontrada' : undefined)}
      back={{ href: '/fujas', label: 'Fujas' }}>
      <PageHead title={subject?.name ?? 'Fujas'} />
      <Section>
        {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
        {state.status === 'error' && (
          <ThemedText>Não foi possível carregar esta matéria. Tente de novo mais tarde.</ThemedText>
        )}
        {state.status === 'ready' && !subject && (
          <>
            <ThemedText>Esta matéria não está no Fuja ou foi removida.</ThemedText>
          </>
        )}

        {subject && (
          <>
            <ThemedText themeColor="textSecondary">
              {subject.code} ·{' '}
              <TextLink
                href={{ pathname: '/guide/disciplines/[code]', params: { code: subject.code } }}>
                Ficha da disciplina
              </TextLink>
            </ThemedText>
            {state.status === 'ready' && state.offline && (
              <ThemedText themeColor="textSecondary">
                Sem conexão: mostrando a lista salva neste aparelho. Os PDFs precisam de internet.
              </ThemedText>
            )}
            {subject.exams.map(({ exam, materials }) => (
              <View key={exam} style={styles.exam}>
                <ThemedText type="subtitle" role="heading" aria-level={2}>
                  {exam.toUpperCase()}
                </ThemedText>
                {subject.analyzed?.includes(exam) && (
                  <Link
                    href={{
                      pathname: '/fujas/[subject]/[exam]',
                      params: { subject: subject.slug, exam },
                    }}>
                    <ThemedText type="bold" themeColor="link" style={styles.pdf}>
                      Raio-X, banco de questões e simulado da {exam.toUpperCase()}
                    </ThemedText>
                  </Link>
                )}
                {sections.map((section) => {
                  const items = materials.filter((material) => material.kind === section.kind);
                  if (items.length === 0) return null;
                  return (
                    <View key={section.kind} style={styles.section}>
                      <ThemedText type="smallBold" role="heading" aria-level={3} style={styles.h3}>
                        {section.title}
                      </ThemedText>
                      {firstExamWith(subject, section.kind) === exam && (
                        <ThemedText type="small" themeColor="textSecondary">
                          {section.text}
                        </ThemedText>
                      )}
                      <View role="list" style={styles.list}>
                        {items.map((material) => (
                          <MaterialRow
                            key={`${material.kind}-${material.title}`}
                            material={material}
                            exam={exam}
                          />
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            ))}
            <ThemedText type="subtitle" role="heading" aria-level={2}>
              Como ler uma resolução
            </ThemedText>
            <View role="list" style={styles.list}>
              {readingGuide.map(([label, text]) => (
                <ThemedText key={label} role="listitem">
                  <Text style={styles.title}>{label}:</Text> {text}
                </ThemedText>
              ))}
            </View>
            <ThemedText type="small" themeColor="textSecondary">
              Feito por alunos, não é gabarito oficial.
            </ThemedText>
          </>
        )}
      </Section>
    </Screen>
  );
}

// A explicação de cada tipo de material aparece só na primeira prova que o tem, para não
// repetir o mesmo texto na P2 e na P3.
function firstExamWith(subject: FujaSubject, kind: MaterialKind): Exam | undefined {
  return subject.exams.find((item) => item.materials.some((material) => material.kind === kind))
    ?.exam;
}

// Os quadros que aparecem nas resoluções em PDF.
const readingGuide = [
  ['Ideia-chave', 'o que reconhecer no enunciado e que ferramenta resolve.'],
  ['Armadilha', 'o erro mais comum na questão, e como evitar.'],
  ['Checagem', 'como conferir a resposta: unidade, sinal, caso limite ou conta de volta.'],
  [
    'N. do T.',
    'nota do transcritor, onde a prova original tem erro, trecho ilegível ou mais de uma leitura.',
  ],
];

const versionLabels = { statement: 'Enunciado', solution: 'Resolução' };

// Guia e questões avulsas são um só material na seção: o título já está no cabeçalho dela.
function MaterialRow({ material, exam }: { material: Material; exam: Exam }) {
  return (
    <View role="listitem" style={styles.item}>
      <ThemedText>
        {(material.kind === 'exam' || material.kind === 'block') && (
          <Text style={styles.title}>{material.title}: </Text>
        )}
        {material.files.map((file, index) => (
          <Fragment key={file.url}>
            {index > 0 && ' · '}
            <PdfLink file={file} material={material} exam={exam} />
          </Fragment>
        ))}
      </ThemedText>
      {material.note && (
        <ThemedText type="small" themeColor="textSecondary">
          {material.note}
        </ThemedText>
      )}
    </View>
  );
}

// O link do PDF, com o tamanho quando o arquivo é grande. O nome acessível diz de que
// material é ("Resolução: 2024, P2"), porque há vários "Resolução" na mesma tela.
function PdfLink({ file, material, exam }: { file: MaterialFile; material: Material; exam: Exam }) {
  const label = file.version ? versionLabels[file.version] : material.title;
  const size = largeFileSize(file.sizeBytes);
  const name = file.version ? `${label}: ${material.title}, ${exam.toUpperCase()}` : label;
  return (
    <Link
      href={file.url as Href}
      target="_blank"
      aria-label={size ? `${name}, PDF de ${size}` : `${name}, PDF`}>
      <ThemedText type="bold" themeColor="link" style={styles.pdf}>
        {label}
      </ThemedText>
      {size && (
        <ThemedText type="small" themeColor="textSecondary">
          {' '}
          ({size})
        </ThemedText>
      )}
    </Link>
  );
}

const styles = StyleSheet.create({
  exam: {
    gap: Spacing.three,
  },
  section: {
    gap: Spacing.one,
  },
  h3: {
    fontSize: 18,
    lineHeight: 26,
  },
  list: {
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  item: {
    gap: Spacing.half,
  },
  title: {},
  pdf: {
    fontSize: 16,
    lineHeight: 24,
    textDecorationLine: 'underline',
  },
});
