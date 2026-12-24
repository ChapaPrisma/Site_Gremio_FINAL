import { StyleSheet, View } from 'react-native';

import { classTile } from '@/art/class-tiles';
import { Art } from '@/components/art';
import { ButtonLink } from '@/components/button-link';
import { ClassTileMaker } from '@/components/class-tile-maker';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';

// Para quem já se formou: o azulejo da turma, que já funciona, e o que vem com as contas de acesso (a
// rede das turmas). Nenhum dado de ex-aluno é pedido nem guardado: ver docs/lgpd.md.

const page: PageInfo = {
  title: 'Ex-alunos',
  description:
    'Para quem se formou na Poli: o azulejo da sua turma para baixar, a rede de turmas que o Grêmio está preparando e como ajudar quem estuda hoje.',
};

export const generateMetadata = () => pageMetadata(page);

const cover = [
  [0, 1958],
  [7, 1987],
  [3, 2004],
  [10, 1971],
  [4, 2016],
  [2, 1933],
].map(([course, year]) => classTile(course, year));

export default function AlumniScreen() {
  return (
    <Screen
      title="Ex-alunos"
      back={{ href: '/union', label: 'O Grêmio' }}
      cover={{
        tone: 'night',
        art: (
          <View aria-hidden style={styles.cover}>
            {cover.map((svg, index) => (
              <Art key={index} svg={svg} style={styles.coverTile} />
            ))}
          </View>
        ),
      }}>
      <PageHead title={page.title} />
      <Section title="Ache o azulejo da sua turma">
        <ThemedText type="lead" style={styles.lead}>
          Cada engenharia tem um emblema, nas cores do seu centrinho, e cada ano, a sua moldura.
          Escolha os dois, baixe a imagem e mande no grupo da turma.
        </ThemedText>
        <ClassTileMaker wall />
      </Section>
      <Section tone="yellow" title="O que estamos preparando">
        <RuledRow title="Procurar turmas antigas">
          <ThemedText>
            Achar uma turma pela engenharia, pelo ano ou pelo esporte, com a foto de quem quiser
            aparecer. Só entra quem se cadastrar, e cada pessoa escolhe o que mostra e apaga quando
            quiser.
          </ThemedText>
          <ThemedText type="bold">Começa quando o site tiver login.</ThemedText>
        </RuledRow>
        <RuledRow title="Mural de memórias">
          <ThemedText>
            Fotos de recepção, campeonato e formatura mandadas por quem viveu, ao lado do azulejo de
            cada turma.
          </ThemedText>
          <ThemedText type="bold">Começa quando o site tiver login.</ThemedText>
        </RuledRow>
        <RuledRow title="Voltar para falar">
          <ThemedText>
            As Aulas Magnas da Minerva querem mostrar aos alunos os caminhos que um politécnico pode
            seguir. Quem já fez o caminho conta melhor.
          </ThemedText>
          <ButtonLink href="/guide/minerva" outline>
            Ver a Minerva
          </ButtonLink>
        </RuledRow>
      </Section>
      <Section title="Ajudar quem estuda hoje" split>
        <ThemedText type="lead">
          Uma vaga de estágio, uma visita à fábrica, material para um grupo de extensão, uma
          conversa sobre carreira: quase tudo o que um ex-aluno pode oferecer vira projeto.
        </ThemedText>
        <ThemedText>
          Duas instituições também ligam os formados à Escola: o Poli Alumni, antiga Associação dos
          Engenheiros Politécnicos, e o Amigos da Poli, que mantém um fundo patrimonial. [A
          CONFERIR: texto do site antigo. A PREENCHER: links oficiais]
        </ThemedText>
        <ButtonLink href="/union/partners">Ver o que dá para apoiar</ButtonLink>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cover: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  coverTile: {
    width: '33.333%',
    aspectRatio: 1,
  },
  lead: {
    maxWidth: 680,
  },
});
