import { Link } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { bySemester, examsLabel, fetchFujaSubjects, readCachedFujaSubjects } from '@/lib/fujas';

// Tela provisória: as matérias do Fuja, por semestre. O catálogo vem de fuja_subjects e
// fuja_files; a lógica está em src/lib/fujas.ts.

const page: PageInfo = {
  title: 'Fujas',
  description:
    'Provas antigas resolvidas, blocos por assunto, simulados e guias de estudo para as P2 e P3 da Poli.',
};

export const generateMetadata = () => pageMetadata(page);

const youtubeUrl = 'https://www.youtube.com/@gremiopolitecnico';
const polishareUrl = 'https://www.polishare.com.br/';

export default function FujasScreen() {
  const state = useCachedData(fetchFujaSubjects, readCachedFujaSubjects);

  return (
    <Screen>
      <PageHead title={page.title} />
      <ThemedText type="title" role="heading" aria-level={1}>
        Fujas
      </ThemedText>
      <ThemedText>
        Provas antigas da Poli transcritas e resolvidas, blocos de questões por assunto e guias de
        estudo para a P2 e a P3. Faça o enunciado no tempo da prova e só depois abra a resolução.
      </ThemedText>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar as matérias. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando a lista salva neste aparelho. Os PDFs precisam de internet.
        </ThemedText>
      )}

      {state.status === 'ready' &&
        bySemester(state.data).map((group) => (
          <View key={group.semester} style={styles.group}>
            <ThemedText type="subtitle" role="heading" aria-level={2}>
              {group.semester}º semestre
            </ThemedText>
            <View role="list" style={styles.list}>
              {group.subjects.map((subject) => (
                <View key={subject.slug} role="listitem" style={styles.item}>
                  <Link href={{ pathname: '/fujas/[subject]', params: { subject: subject.slug } }}>
                    <ThemedText type="smallBold" style={styles.subject}>
                      {subject.name}
                    </ThemedText>
                  </Link>
                  <ThemedText type="small" themeColor="textSecondary">
                    {subject.code} · {examsLabel(subject)}
                  </ThemedText>
                </View>
              ))}
            </View>
          </View>
        ))}

      <ThemedText type="subtitle" role="heading" aria-level={2}>
        Sobre o material
      </ThemedText>
      <ThemedText>
        Feito por alunos, não é gabarito oficial. As provas originais foram compartilhadas por
        alunos no{' '}
        <Link href={polishareUrl} target="_blank">
          <ThemedText type="linkPrimary">Poli-Share</ThemedText>
        </Link>
        .
      </ThemedText>
      <ThemedText>
        Achou um erro? Avise em [A PREENCHER: contato do Grêmio para erros no Fuja], com a matéria,
        o ano e o número da questão.
      </ThemedText>
      <ThemedText>
        As aulas de revisão antes das provas ficam no{' '}
        <Link href={youtubeUrl} target="_blank">
          <ThemedText type="linkPrimary">YouTube do Grêmio</ThemedText>
        </Link>{' '}
        [A CONFERIR: se o canal e as aulas de revisão continuam].
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: Spacing.two,
  },
  list: {
    gap: Spacing.three,
  },
  item: {
    gap: Spacing.half,
  },
  subject: {
    fontSize: 18,
    lineHeight: 26,
    color: '#3c87f7',
    textDecorationLine: 'underline',
  },
});
