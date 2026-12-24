import { StyleSheet, View } from 'react-native';

import { BlankSheet } from '@/components/blank-sheet';
import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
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

// Os projetos do Grêmio com grupos de extensão e as parcerias com empresas, com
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
    <Screen
      title="Projetos com grupos e empresas"
      back={{ href: '/union', label: 'O Grêmio' }}
      cover="gears">
      <PageHead title={page.title} />
      <Section>
        <ThemedText type="lead">
          Cada projeto do Grêmio com um grupo de extensão ou com uma empresa aparece aqui, com
          início, término previsto, o que busca atingir e as atualizações do andamento.
        </ThemedText>
        <ThemedText>
          O que uma parceria pode apoiar está em{' '}
          <TextLink href="/union/partners">Parcerias</TextLink>.
        </ThemedText>
        <DataStatus
          state={state}
          error="Não foi possível carregar os projetos."
          offline="Sem conexão: mostrando os projetos salvos neste aparelho."
        />
      </Section>

      {state.status === 'ready' && (
        <Section tone="ice">
          {sections.map((section) => {
            const list = projects.filter((project) => project.partnerKind === section.kind);
            return (
              <RuledRow key={section.kind} title={section.title}>
                {list.length === 0 ? (
                  <>
                    <ThemedText>{section.empty}</ThemedText>
                    <BlankSheet
                      label="O que cada projeto vai mostrar"
                      columns={['Projeto', 'O que busca', 'Prazo', 'Etapa']}
                    />
                  </>
                ) : (
                  list.map((project) => (
                    <ProjectItem key={project.id} project={project} today={today} />
                  ))
                )}
              </RuledRow>
            );
          })}
          <ThemedText type="small" themeColor="textSecondary">
            Quem publica os projetos é a diretoria do Grêmio. Isso vai ser feito pelo próprio site
            quando ele tiver login.
          </ThemedText>
        </Section>
      )}
    </Screen>
  );
}

function ProjectItem({ project, today }: { project: Project; today: string }) {
  // Projeto concluído não mostra o prazo que passou.
  const progress = project.status === 'done' ? null : deadlineProgress(project, today);
  const dates = [
    project.startsOn && `Início: ${formatDate(project.startsOn)}`,
    project.expectedEndOn && `Término previsto: ${formatDate(project.expectedEndOn)}`,
  ].filter(Boolean);

  return (
    <View style={styles.project}>
      <ThemedText type="heading" role="heading" aria-level={3}>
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
    </View>
  );
}

// "2027-03-01" -> "01/03/2027"
function formatDate(date: string) {
  return date.split('-').reverse().join('/');
}

const styles = StyleSheet.create({
  project: {
    gap: Spacing.one,
    marginBottom: Spacing.three,
  },
  updates: {
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
});
