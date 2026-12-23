import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/chip';
import { PageHead, pageMetadata } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { SHOW_FUJAS } from '@/constants/flags';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import {
  clockLabel,
  fetchExamQuestions,
  filterQuestions,
  finishMock,
  formatNumber,
  listLabel,
  mockDuration,
  newMock,
  pageUrl,
  pauseMock,
  readCachedExamQuestions,
  readMock,
  remainingMs,
  startMock,
  writeMock,
  xRay,
  type ExamQuestions,
  type MockState,
  type Paper,
  type Question,
} from '@/lib/fuja-questions';
import {
  fetchFujaSubjects,
  findSubject,
  readCachedFujaSubjects,
  type Exam,
  type FujaSubject,
} from '@/lib/fujas';

// Tela provisória de uma prova (P2 ou P3) de uma matéria do Fuja: o Raio-X (o que mais cai e
// quanto vale), o simulado com cronômetro e o banco de questões com filtro. Os dados vêm de
// src/lib/fuja-questions.ts; o simulado fica só neste aparelho.

let subjectsForBuild: Promise<FujaSubject[]> | undefined;
const loadSubjectsForBuild = () => (subjectsForBuild ??= fetchFujaSubjects());

// Um HTML por matéria e prova com questões analisadas.
export async function generateStaticParams(request?: { params?: { subject?: string } }) {
  if (!SHOW_FUJAS) return [];
  const subjects = await loadSubjectsForBuild();
  const parent = request?.params?.subject;
  return subjects
    .filter((subject) => !parent || subject.slug === parent)
    .flatMap((subject) =>
      (subject.analyzed ?? []).map((exam) => ({ subject: subject.slug, exam })),
    );
}

export async function generateMetadata(_request: unknown, params: Record<string, unknown>) {
  const subject = findSubject(await loadSubjectsForBuild(), String(params.subject));
  const exam = parseExam(params.exam);
  if (!subject || !exam) return null;
  return pageMetadata(examPage(subject, exam));
}

function parseExam(value: unknown): Exam | null {
  return value === 'p2' || value === 'p3' ? value : null;
}

function examPage(subject: FujaSubject, exam: Exam) {
  const label = exam.toUpperCase();
  return {
    title: `${subject.name}: Raio-X da ${label}`,
    description: `O que mais cai na ${label} de ${subject.name} (${subject.code}), as questões das provas anteriores por tópico e padrão, e um simulado com cronômetro.`,
  };
}

export default function FujaExamScreen() {
  const params = useLocalSearchParams<{ subject: string; exam: string }>();
  const slug = params.subject;
  const exam = parseExam(params.exam);
  const catalog = useCachedData(fetchFujaSubjects, readCachedFujaSubjects);
  const subject = catalog.status === 'ready' ? findSubject(catalog.data, slug) : undefined;
  const state = useCachedData(
    () => (exam ? fetchExamQuestions(slug, exam) : Promise.resolve(null)),
    () => (exam ? readCachedExamQuestions(slug, exam) : Promise.resolve(null)),
  );
  const data = state.status === 'ready' ? state.data : null;
  const title = subject && exam ? examPage(subject, exam).title : 'Raio-X';

  return (
    <Screen>
      <PageHead title={title} />
      <Link href={subject ? { pathname: '/fujas/[subject]', params: { subject: slug } } : '/fujas'}>
        <ThemedText type="linkPrimary">← {subject?.name ?? 'Fujas'}</ThemedText>
      </Link>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar esta prova. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && !data && (
        <>
          <ThemedText type="title" role="heading" aria-level={1}>
            Prova não encontrada
          </ThemedText>
          <ThemedText>Esta matéria ainda não tem as questões desta prova analisadas.</ThemedText>
        </>
      )}

      {data && exam && (
        <>
          <ThemedText type="title" role="heading" aria-level={1}>
            {title}
          </ThemedText>
          {state.status === 'ready' && state.offline && (
            <ThemedText themeColor="textSecondary">
              Sem conexão: mostrando a cópia salva neste aparelho. Os PDFs precisam de internet.
            </ThemedText>
          )}
          <XRaySection data={data} />
          <MockSection data={data} slug={slug} exam={exam} />
          <BankSection data={data} />
          <ThemedText type="small" themeColor="textSecondary">
            Feito por alunos, não é gabarito oficial. Achou um erro numa questão? Avise em [A
            PREENCHER: canal para avisar erro no Fuja], com a matéria, o ano e o número da questão.
          </ThemedText>
        </>
      )}
    </Screen>
  );
}

function XRaySection({ data }: { data: ExamQuestions }) {
  const ray = xRay(data);
  const n = ray.papers.length;
  const provas = n === 1 ? 'prova' : 'provas';
  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" role="heading" aria-level={2}>
        O que mais cai
      </ThemedText>
      {data.summary && <ThemedText>{data.summary}</ThemedText>}
      <ThemedText>
        Baseado em {n} {provas}: {listLabel(ray.papers.map((paper) => paper.label))}.
        {ray.excluded.length > 0 &&
          ` Fora das contas, por ter origem incerta: ${listLabel(ray.excluded.map((paper) => paper.label))}.`}
      </ThemedText>
      <View style={styles.notice}>
        <ThemedText>
          {n < 4 ? (
            <>
              <Text style={styles.bold}>Poucas provas, tendência fraca.</Text> Com {n} {provas}, os
              números abaixo mostram o que já caiu, não o que vai cair.
            </>
          ) : (
            <>
              <Text style={styles.bold}>Lembre:</Text> os números abaixo mostram o que caiu nessas
              provas, não o que vai cair.
            </>
          )}
        </ThemedText>
        {data.draft && (
          <ThemedText themeColor="textSecondary">
            A lista de tópicos e padrões ainda é uma proposta e pode mudar.
          </ThemedText>
        )}
        <ThemedText themeColor="textSecondary">
          {ray.weightedPapers === 0
            ? 'As provas não informam o valor de cada questão, então o peso dos tópicos fica de fora.'
            : `O peso é a média, por prova, dos pontos das questões com o tópico, numa prova de 10${
                ray.weightedPapers < n
                  ? `; só ${ray.weightedPapers} das ${n} provas ${ray.weightedPapers === 1 ? 'informa' : 'informam'} o valor de cada questão, e o tópico que só caiu nas outras fica sem peso`
                  : ''
              }. Uma questão com dois tópicos conta para os dois, por isso a soma passa de 10.`}
        </ThemedText>
      </View>
      <View
        role="list"
        aria-label="Tópicos, do que mais caiu ao que menos caiu"
        style={styles.list}>
        {ray.topics.map(({ topic, papers, weight }) => (
          <View key={topic.slug} role="listitem" style={styles.item}>
            <ThemedText type="smallBold">{topic.name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {papers === 0
                ? 'Não caiu nessas provas'
                : `Em ${papers} de ${n} ${provas}${
                    weight ? ` · cerca de ${formatNumber(weight)} de 10 pontos` : ''
                  }`}
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

const sourceText = {
  paper: 'o tempo desta prova',
  suggested: 'esta prova não informa a duração; é a sugerida para os simulados desta matéria',
  median: 'esta prova não informa a duração; é a das outras provas desta matéria',
  fallback: 'o material não informa a duração',
};

function MockSection({ data, slug, exam }: { data: ExamQuestions; slug: string; exam: Exam }) {
  const [mock, setMock] = useState<MockState | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const paper = data.papers.find((item) => item.id === mock?.paperId) ?? null;

  const update = (next: MockState | null) => {
    setMock(next);
    setNow(Date.now());
    writeMock(slug, exam, next);
  };

  // Retoma o simulado guardado no aparelho, se for de uma prova que ainda existe. Se o tempo
  // acabou com a tela fechada, ele volta encerrado.
  useEffect(() => {
    readMock(slug, exam).then((saved) => {
      if (!saved || !data.papers.some((item) => item.id === saved.paperId)) return;
      const t = Date.now();
      if (saved.endsAt !== null && saved.endsAt <= t) update(finishMock(saved, t));
      else setMock(saved);
    });
    // Só ao abrir a tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const running = mock !== null && mock.endsAt !== null && !mock.finished;
  useEffect(() => {
    if (!mock || !running) return;
    const timer = setInterval(() => {
      const t = Date.now();
      if (mock.endsAt !== null && mock.endsAt <= t) update(finishMock(mock, t));
      else setNow(t);
    }, 500);
    return () => clearInterval(timer);
    // update só grava o estado: não precisa reiniciar o relógio.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mock, running]);

  const left = mock ? remainingMs(mock, now) : 0;
  const started =
    mock !== null && (mock.endsAt !== null || mock.remainingMs < mock.minutes * 60_000);
  const choose = (item: Paper) => update(newMock(item.id, mockDuration(data, item).minutes));
  const adjust = (delta: number) => {
    if (!mock) return;
    const minutes = Math.max(10, mock.minutes + delta);
    update({ ...mock, minutes, remainingMs: minutes * 60_000 });
  };

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Simulado
      </ThemedText>
      <ThemedText>
        Escolha uma prova, faça no tempo dela e só depois abra a resolução. O cronômetro fica só
        neste aparelho.
      </ThemedText>
      <View style={styles.chips} role="radiogroup" aria-label="Prova do simulado">
        {data.papers.map((item) => (
          <Chip
            key={item.id}
            role="radio"
            selected={item.id === mock?.paperId}
            disabled={started && !mock?.finished}
            onPress={() => choose(item)}>
            {item.label}
          </Chip>
        ))}
      </View>

      {mock && paper && (
        <View style={styles.mock}>
          {paper.note && (
            <ThemedText type="small" themeColor="textSecondary">
              {paper.note}
            </ThemedText>
          )}
          <ThemedText type="small" themeColor="textSecondary">
            {mock.minutes} min
            {mock.minutes === mockDuration(data, paper).minutes
              ? ` (${sourceText[mockDuration(data, paper).source]})`
              : ''}
            {!started && '. Ajuste ao tempo da sua turma.'}
          </ThemedText>
          <ThemedText
            type="subtitle"
            style={styles.clock}
            role="timer"
            aria-label={`Tempo restante: ${clockLabel(left)}`}>
            {clockLabel(left)}
          </ThemedText>

          {!mock.finished && (
            <View style={styles.chips}>
              {!started && (
                <>
                  <Chip role="button" label="Menos 10 minutos" onPress={() => adjust(-10)}>
                    −10 min
                  </Chip>
                  <Chip role="button" label="Mais 10 minutos" onPress={() => adjust(10)}>
                    +10 min
                  </Chip>
                </>
              )}
              {running ? (
                <Chip role="button" onPress={() => update(pauseMock(mock, Date.now()))}>
                  Pausar
                </Chip>
              ) : (
                <Chip role="button" onPress={() => update(startMock(mock, Date.now()))}>
                  {started ? 'Continuar' : 'Começar'}
                </Chip>
              )}
              {started && (
                <Chip role="button" onPress={() => update(finishMock(mock, Date.now()))}>
                  Encerrar
                </Chip>
              )}
            </View>
          )}

          <PdfLink url={paper.statementUrl} label={`Abrir o enunciado de ${paper.label}`} />
          {mock.finished && (
            <>
              <ThemedText aria-live="polite">
                {left === 0 ? 'Tempo esgotado.' : `Encerrado com ${clockLabel(left)} de sobra.`}{' '}
                Confira pela resolução.
              </ThemedText>
              <PdfLink url={paper.solutionUrl} label={`Abrir a resolução de ${paper.label}`} />
              <View style={styles.chips}>
                <Chip role="button" onPress={() => update(null)}>
                  Novo simulado
                </Chip>
              </View>
            </>
          )}
        </View>
      )}
    </View>
  );
}

function BankSection({ data }: { data: ExamQuestions }) {
  const [topic, setTopic] = useState<string | null>(null);
  const [pattern, setPattern] = useState<string | null>(null);
  const questions = filterQuestions(data, topic, pattern);
  const selectedPattern = data.patterns.find((item) => item.code === pattern);

  return (
    <View style={styles.section}>
      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Banco de questões
      </ThemedText>
      <ThemedText>
        Filtre por tópico ou por padrão de questão. Cada link abre o PDF na página da questão.
      </ThemedText>

      <ThemedText type="smallBold" role="heading" aria-level={3}>
        Tópico
      </ThemedText>
      <View style={styles.chips} role="radiogroup" aria-label="Tópico">
        <Chip role="radio" selected={topic === null} onPress={() => setTopic(null)}>
          Todos
        </Chip>
        {data.topics.map((item) => (
          <Chip
            key={item.slug}
            role="radio"
            selected={topic === item.slug}
            onPress={() => setTopic(item.slug)}>
            {item.name}
          </Chip>
        ))}
      </View>

      <ThemedText type="smallBold" role="heading" aria-level={3}>
        Padrão
      </ThemedText>
      <View style={styles.chips} role="radiogroup" aria-label="Padrão">
        <Chip role="radio" selected={pattern === null} onPress={() => setPattern(null)}>
          Todos
        </Chip>
        {data.patterns.map((item) => (
          <Chip
            key={item.code}
            role="radio"
            selected={pattern === item.code}
            onPress={() => setPattern(item.code)}>
            {item.name}
          </Chip>
        ))}
      </View>
      {selectedPattern && (
        <View style={styles.notice}>
          <ThemedText>
            <Text style={styles.bold}>Como reconhecer:</Text> {selectedPattern.recognize}
          </ThemedText>
          <ThemedText>
            <Text style={styles.bold}>Como atacar:</Text> {selectedPattern.method}
          </ThemedText>
        </View>
      )}

      <ThemedText themeColor="textSecondary" aria-live="polite">
        {questions.length === 0
          ? 'Nenhuma questão com esses filtros. Tire um deles para ver mais.'
          : `${questions.length} ${questions.length === 1 ? 'questão' : 'questões'}`}
      </ThemedText>
      <View role="list" style={styles.list}>
        {questions.map((question) => (
          <QuestionItem key={question.id} data={data} question={question} />
        ))}
      </View>
    </View>
  );
}

function QuestionItem({ data, question }: { data: ExamQuestions; question: Question }) {
  const paper = data.papers.find((item) => item.id === question.paperId);
  if (!paper) return null;
  const topics = question.topics
    .map((slug) => data.topics.find((item) => item.slug === slug)?.name ?? slug)
    .join(', ');
  const pattern = data.patterns.find((item) => item.code === question.patterns[0])?.name;
  const name = `${paper.label}, questão ${question.number}`;
  return (
    <View role="listitem" style={styles.item}>
      <ThemedText type="smallBold">
        {paper.label} · Questão {question.number}
        {question.points !== null &&
          ` · ${formatNumber(question.points, 2)} ${question.points === 1 ? 'ponto' : 'pontos'}`}
      </ThemedText>
      <ThemedText>{question.summary}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {topics}
        {pattern && ` · ${pattern}`}
      </ThemedText>
      {question.voided && (
        <ThemedText type="small" themeColor="textSecondary">
          Anulada na prova original, mantida para treino.
        </ThemedText>
      )}
      {paper.complementary && (
        <ThemedText type="small" themeColor="textSecondary">
          Material complementar, de origem incerta: fora das contas do Raio-X.
        </ThemedText>
      )}
      <ThemedText>
        <PdfLink
          url={pageUrl(paper.statementUrl, question.statementPage)}
          text={`Enunciado, p. ${question.statementPage}`}
          label={`Enunciado: ${name}, página ${question.statementPage}`}
        />
        {' · '}
        <PdfLink
          url={pageUrl(paper.solutionUrl, question.solutionPage)}
          text={`Resolução, p. ${question.solutionPage}`}
          label={`Resolução: ${name}, página ${question.solutionPage}`}
        />
      </ThemedText>
    </View>
  );
}

// Link do PDF: no site abre em outra aba; no app, no navegador ou leitor de PDF do sistema.
function PdfLink({ url, label, text }: { url: string; label: string; text?: string }) {
  return (
    <Link href={url as Href} target="_blank" aria-label={`${label}, PDF`}>
      <ThemedText type="linkPrimary" style={styles.pdf}>
        {text ?? label}
      </ThemedText>
    </Link>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two,
  },
  notice: {
    gap: Spacing.one,
  },
  list: {
    gap: Spacing.three,
    marginTop: Spacing.one,
  },
  item: {
    gap: Spacing.half,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  mock: {
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  clock: {
    fontVariant: ['tabular-nums'],
  },
  bold: {
    fontWeight: 700,
  },
  pdf: {
    fontSize: 16,
    lineHeight: 24,
    textDecorationLine: 'underline',
  },
});
