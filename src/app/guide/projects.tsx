import { Link } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { todayInSaoPaulo } from '@/lib/calendar';
import {
  deadlineProgress,
  fetchProjects,
  readCachedProjects,
  statusLabels,
  type PartnerKind,
  type Project,
} from '@/lib/projects';

// Tela provisória: os projetos do Grêmio com grupos de extensão e as parcerias com empresas, com
// prazo e andamento. Os dados vêm de public.projects e public.project_updates
// (src/lib/projects.ts). Só leitura: a diretoria vai lançar depois que o site tiver login.

const page: PageInfo = {
  title: 'Projetos com grupos e empresas',
  description:
    'Os projetos do Grêmio Politécnico com os grupos de extensão e as parcerias com empresas: início, término previsto, objetivo e andamento.',
};

export const generateMetadata = () => pageMetadata(page);

const sections: { kind: PartnerKind; title: string; empty: string }[] = [
  {
    kind: 'extension_group',
    title: 'Com grupos de extensão',
    empty: 'Nenhum projeto com grupos de extensão foi publicado ainda.',
  },
  {
    kind: 'company',
    title: 'Com empresas',
    empty: 'Nenhuma parceria com empresa foi publicada ainda.',
  },
];

export default function ProjectsScreen() {
  const state = useCachedData(fetchProjects, readCachedProjects);
  const projects = state.status === 'ready' ? state.data : [];
  const today = todayInSaoPaulo();

  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href={{ pathname: '/guide/[slug]', params: { slug: 'gremio' } }}>
        <ThemedText type="linkPrimary">← O Grêmio</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Projetos com grupos e empresas
      </ThemedText>
      <ThemedText>
        Cada projeto do Grêmio com um grupo de extensão ou com uma empresa aparece aqui, com início,
        término previsto, o que busca atingir e as atualizações do andamento. O que uma parceria
        pode apoiar está em{' '}
        <Link href={{ pathname: '/guide/[slug]', params: { slug: 'parcerias' } }}>
          <ThemedText type="linkPrimary">Conexão com empresas</ThemedText>
        </Link>
        .
      </ThemedText>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar os projetos. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando os projetos salvos neste aparelho.
        </ThemedText>
      )}

      {state.status === 'ready' &&
        sections.map((section) => {
          const list = projects.filter((project) => project.partnerKind === section.kind);
          return (
            <View key={section.kind} style={styles.section}>
              <ThemedText type="subtitle" role="heading" aria-level={2}>
                {section.title}
              </ThemedText>
              {list.length === 0 ? (
                <ThemedText themeColor="textSecondary">{section.empty}</ThemedText>
              ) : (
                list.map((project) => (
                  <ProjectCard key={project.id} project={project} today={today} />
                ))
              )}
            </View>
          );
        })}

      <ThemedText type="small" themeColor="textSecondary">
        Quem publica os projetos é a diretoria do Grêmio. Isso vai ser feito pelo próprio site
        quando ele tiver login.
      </ThemedText>
    </Screen>
  );
}

function ProjectCard({ project, today }: { project: Project; today: string }) {
  // Projeto concluído não mostra o prazo que passou.
  const progress = project.status === 'done' ? null : deadlineProgress(project, today);
  const dates = [
    project.startsOn && `Início: ${formatDate(project.startsOn)}`,
    project.expectedEndOn && `Término previsto: ${formatDate(project.expectedEndOn)}`,
  ].filter(Boolean);

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedText type="smallBold" role="heading" aria-level={3} style={styles.cardTitle}>
        {project.title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {statusLabels[project.status]}
        {project.partnerName ? `, com ${project.partnerName}` : ''}
      </ThemedText>
      {dates.length > 0 && <ThemedText type="small">{dates.join(' · ')}</ThemedText>}
      {progress !== null && (
        <ThemedText type="small">{Math.round(progress * 100)}% do prazo já passou.</ThemedText>
      )}
      <ThemedText>{project.description}</ThemedText>
      {project.updates.length > 0 && (
        <View role="list" style={styles.updates}>
          {project.updates.map((update) => (
            <ThemedText key={update.id} role="listitem" type="small">
              <ThemedText type="smallBold">{formatDate(update.postedOn)}: </ThemedText>
              {update.body}
            </ThemedText>
          ))}
        </View>
      )}
    </ThemedView>
  );
}

// "2027-03-01" -> "01/03/2027"
function formatDate(date: string) {
  return date.split('-').reverse().join('/');
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.three,
  },
  card: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  cardTitle: {
    fontSize: 18,
    lineHeight: 26,
  },
  updates: {
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
});
