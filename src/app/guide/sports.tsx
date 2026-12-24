import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ButtonLink } from '@/components/button-link';
import { DataStatus } from '@/components/data-status';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Photo, photoCredit } from '@/components/photo';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import {
  fetchMatches,
  kickoff,
  readCachedMatches,
  splitMatches,
  sports,
  type Match,
} from '@/lib/matches';
import { webClass } from '@/lib/web-class';

// A área da Atlética: o placar, os próximos jogos, os resultados, as modalidades e os campeonatos. Os
// jogos vêm de public.matches (src/lib/matches.ts), que a Atlética vai escrever depois do login.

const page: PageInfo = {
  title: 'Atlética',
  description:
    'Os esportes da Poli: próximos jogos, resultados, modalidades, BichUSP, InterUSP e como entrar num time.',
};

export const generateMetadata = () => pageMetadata(page);

const championships = [
  { photo: 'bichusp', href: '/guide/bichusp', title: 'BichUSP', text: 'Só para quem é calouro.' },
  {
    photo: 'interusp',
    href: '/guide/interusp',
    title: 'InterUSP',
    text: 'Um feriado inteiro de jogo, bateria e torcida.',
  },
] as const;

export default function SportsScreen() {
  const state = useCachedData(fetchMatches, readCachedMatches);
  const { next, results } = splitMatches(state.status === 'ready' ? state.data : []);

  return (
    <Screen title="Atlética" back={{ href: '/guide', label: 'Aluno' }} cover="sports">
      <PageHead title={page.title} />
      <Section tone="green" title={next.length > 0 ? 'Próximo jogo' : 'Placar'}>
        <DataStatus
          state={state}
          error="Não foi possível carregar os jogos."
          offline="Sem conexão: mostrando os jogos salvos neste aparelho."
          inline
        />
        {state.status === 'ready' && <Scoreboard match={next[0] ?? results[0]} />}
        {state.status === 'ready' && next.length === 0 && (
          <ThemedText type="lead" style={styles.lead}>
            {results.length > 0
              ? 'Nenhum jogo marcado por enquanto. No placar, o último resultado.'
              : 'Nenhum jogo publicado ainda. Quando o site tiver login, a Atlética e os times lançam as partidas e os resultados aqui.'}
          </ThemedText>
        )}
        {state.status === 'ready' && next.length === 0 && (
          <ButtonLink href="/guide/button-football" outline>
            Enquanto isso, futebol de botão
          </ButtonLink>
        )}
      </Section>
      {next.length > 1 && <Fixtures title="Os seguintes" matches={next.slice(1)} />}
      {results.length > 0 && <Fixtures title="Resultados" matches={results} />}
      <Section title="Escolha a sua camisa">
        <ThemedText type="lead" style={styles.lead}>
          Não precisa saber jogar: muita gente aprendeu a regra no treino de sábado e entrou em
          quadra no domingo.
        </ThemedText>
        <Sports />
        <ThemedText type="small" themeColor="textSecondary">
          [A CONFERIR: modalidades da página do BichUSP do site antigo. A PREENCHER: dias de treino,
          lugar e contato de cada time]
        </ThemedText>
      </Section>
      <Section tone="yellow" title="Os campeonatos">
        <View style={[styles.championships, webClass('photos')]}>
          {championships.map((item) => (
            <View key={item.title} style={styles.championship}>
              <Photo name={item.photo} captioned={false} />
              <TextLink href={item.href} type="large">
                {item.title}
              </TextLink>
              <ThemedText>{item.text}</ThemedText>
            </View>
          ))}
        </View>
        <ThemedText>
          Dentro da Poli, os cursos disputam o{' '}
          <TextLink href="/guide/integrapoli">IntegraPoli</TextLink>.
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {photoCredit}
        </ThemedText>
      </Section>
      <Section title="Como entrar num time" split>
        <ThemedText type="lead">
          Os esportes da Poli ficam com a Atlética, a AAAP [A CONFERIR: nome da entidade]. Na Semana
          de Recepção ela monta uma mesa: é o jeito mais fácil de começar.
        </ThemedText>
        <ThemedText>[A PREENCHER: contato da Atlética e como entrar no meio do ano]</ThemedText>
        <ButtonLink href="/guide/semana-de-recepcao" outline>
          Semana de Recepção
        </ButtonLink>
      </Section>
    </Screen>
  );
}

function Scoreboard({ match }: { match: Match | undefined }) {
  const theme = useTheme();
  const digit = (value: number | undefined, key: string) => (
    <View key={key} style={[styles.digit, { backgroundColor: theme.selected }, webClass('digit')]}>
      <ThemedText themeColor="onSelected" style={[styles.number, webClass('digit-number')]}>
        {value ?? '–'}
      </ThemedText>
    </View>
  );
  return (
    <View style={styles.board}>
      {match && (
        <ThemedText type="heading">
          {[match.sport, match.competition].filter(Boolean).join(', ')}
        </ThemedText>
      )}
      <View
        role="img"
        aria-label={
          match
            ? `Poli ${match.score?.poli ?? ''} contra ${match.opponent} ${match.score?.opponent ?? ''}`
            : 'Placar vazio'
        }
        style={[styles.teams, webClass('scoreboard')]}>
        <ThemedText themeColor="heading" style={[styles.team, webClass('scoreboard-team')]}>
          Poli
        </ThemedText>
        {digit(match?.score?.poli, 'poli')}
        <ThemedText type="heading">x</ThemedText>
        {digit(match?.score?.opponent, 'opponent')}
        <ThemedText
          themeColor="heading"
          style={[styles.team, styles.opponent, webClass('scoreboard-team')]}>
          {match?.opponent ?? '?'}
        </ThemedText>
      </View>
      {match && <MatchDetails match={match} />}
    </View>
  );
}

function MatchDetails({ match }: { match: Match }) {
  return (
    <>
      <ThemedText>
        {kickoff(match.startsAt)}
        {match.venue && `, ${match.venue}`}
      </ThemedText>
      {match.streamUrl && (
        <TextLink
          href={match.streamUrl as Href}
          type="strong"
          label={`Assistir: ${match.sport}, Poli contra ${match.opponent}`}>
          Assistir
        </TextLink>
      )}
    </>
  );
}

function Fixtures({ title, matches }: { title: string; matches: Match[] }) {
  return (
    <Section title={title} split>
      <View role="list" style={styles.fixtures}>
        {matches.map((match) => (
          <View key={match.id} role="listitem">
            <ThemedText type="heading">
              {match.score
                ? `Poli ${match.score.poli} x ${match.score.opponent} ${match.opponent}`
                : `Poli x ${match.opponent}`}
            </ThemedText>
            <ThemedText>{[match.sport, match.competition].filter(Boolean).join(', ')}</ThemedText>
            <MatchDetails match={match} />
          </View>
        ))}
      </View>
    </Section>
  );
}

// As modalidades como um varal de camisas.
function Sports() {
  const theme = useTheme();
  return (
    <View role="list" style={[styles.jerseys, webClass('jerseys')]}>
      {sports.map((name, index) => (
        <View
          key={name}
          role="listitem"
          style={[
            styles.jersey,
            { backgroundColor: index % 2 ? theme.accent : theme.brand },
            webClass('jersey'),
          ]}>
          <ThemedText
            themeColor={index % 2 ? 'onAccent' : 'onBrand'}
            style={styles.jerseyNumber}
            aria-hidden>
            {index + 1}
          </ThemedText>
          <ThemedText themeColor={index % 2 ? 'onAccent' : 'onBrand'} style={styles.jerseyName}>
            {name}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lead: {
    maxWidth: 680,
  },
  board: {
    gap: Spacing.two,
  },
  teams: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  team: {
    flex: 1,
    fontFamily: Fonts.heading,
    fontSize: 28,
    lineHeight: 32,
    textAlign: 'right',
  },
  opponent: {
    textAlign: 'left',
  },
  digit: {
    minWidth: 68,
    alignItems: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  number: {
    fontFamily: Fonts.heading,
    fontSize: 56,
    lineHeight: 62,
    fontVariant: ['tabular-nums'],
  },
  fixtures: {
    gap: 28,
  },
  jerseys: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  jersey: {
    width: 150,
    height: 156,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 26,
  },
  jerseyNumber: {
    fontFamily: Fonts.heading,
    fontSize: 50,
    lineHeight: 52,
  },
  jerseyName: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
  },
  championships: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: 28,
  },
  championship: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 300,
    gap: Spacing.two,
  },
});
