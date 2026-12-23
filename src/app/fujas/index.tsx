import { Link } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { PageList } from '@/components/page-list';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { SHOW_FUJAS } from '@/constants/flags';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { bySemester, examsLabel, fetchFujaSubjects, readCachedFujaSubjects } from '@/lib/fujas';

// Tela provisória: as matérias do Fuja, por semestre. O catálogo vem de fuja_subjects e
// fuja_files; a lógica está em src/lib/fujas.ts.

const page: PageInfo = {
  title: 'Fujas',
  description:
    'Provas antigas resolvidas da P2 e da P3 da Poli, blocos de questões por assunto e guias de estudo da P3.',
};

export const generateMetadata = () => (SHOW_FUJAS ? pageMetadata(page) : null);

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
        Provas antigas da P2 e da P3 da Poli, transcritas e resolvidas, blocos de questões por
        assunto e guias de estudo da P3. Faça o enunciado no tempo da prova e só depois abra a
        resolução.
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
            <PageList
              items={group.subjects.map((subject) => ({
                key: subject.slug,
                href: { pathname: '/fujas/[subject]', params: { subject: subject.slug } },
                title: subject.name,
                // Uma cópia guardada antes da coluna area não a tem.
                description: [subject.code, examsLabel(subject), subject.area]
                  .filter(Boolean)
                  .join(' · '),
              }))}
            />
          </View>
        ))}
      {state.status === 'ready' && (
        <ThemedText type="small" themeColor="textSecondary">
          O semestre e as engenharias de cada matéria vêm do site antigo [A CONFERIR: semestre e
          engenharias de cada matéria].
        </ThemedText>
      )}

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
});
