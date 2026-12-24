import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';

const sources: { what: string; name: string; href: string; note?: string }[] = [
  {
    what: 'Cardápio',
    name: 'página dos restaurantes da USP',
    href: 'https://uspdigital.usp.br/rucard/Jsp/cardapioSAS.jsp',
  },
  {
    what: 'Datas',
    name: 'Calendário Escolar 2027',
    href: 'https://prg.usp.br/wp-content/uploads/Calendario-Escolar-2027.pdf',
  },
  { what: 'Salas', name: 'USPolis', href: 'https://www.uspolis.com.br/public/allocations' },
  {
    what: 'Disciplinas e turmas',
    name: 'JupiterWeb',
    href: 'https://uspdigital.usp.br/jupiterweb/',
  },
  {
    what: 'Ônibus',
    name: 'dados abertos da SPTrans',
    href: 'https://www.sptrans.com.br/desenvolvedores/',
  },
  {
    what: 'Mapas e maquete',
    name: 'colaboradores do OpenStreetMap',
    href: 'https://www.openstreetmap.org/copyright',
    note: ', licença ODbL',
  },
];

const page: PageInfo = {
  title: 'Sobre',
  description:
    'Quem mantém o site do Grêmio Politécnico, de onde vêm os dados e o que ainda falta.',
};

export const generateMetadata = () => pageMetadata(page);

export default function AboutScreen() {
  return (
    <Screen title="Sobre" back={{ href: '/', label: 'Início' }} cover="builder">
      <PageHead title={page.title} />
      <Section>
        <RuledRow title="Quem cuida">
          <ThemedText>
            O Grêmio Politécnico. Achou um erro ou quer ajudar? Fale pelo{' '}
            <TextLink href={{ pathname: '/union/[slug]', params: { slug: 'contato' } }}>
              Contato
            </TextLink>
            .
          </ThemedText>
        </RuledRow>
        <RuledRow title="Como o site muda">
          <ThemedText>
            Toda mudança entra com um resumo do que mudou e por quê. As escolhas maiores ficam
            escritas junto com o código, para a próxima gestão entender o site sem depender de quem
            já saiu.
          </ThemedText>
        </RuledRow>
        <RuledRow title="De onde vêm os dados">
          <View role="list" style={styles.sources}>
            {sources.map(({ what, name, href, note }) => (
              <ThemedText key={what} role="listitem">
                <ThemedText type="bold">{what}: </ThemedText>
                <TextLink href={href as Href}>{name}</TextLink>
                {note}
              </ThemedText>
            ))}
          </View>
        </RuledRow>
        <RuledRow title="Quem abriu o caminho">
          <ThemedText>
            Dois projetos de alunos ensinaram este site a ler os sistemas da USP: o{' '}
            <TextLink href="https://github.com/CaioCastro1/mcp-usp">usp-mcp</TextLink>, nas
            disciplinas, e o <TextLink href="https://github.com/matrusp/matrusp">MatrUSP</TextLink>,
            no montador de grade.
          </ThemedText>
          <ThemedText>
            As fotos vêm do arquivo do{' '}
            <TextLink href="https://www.politecnicos.com.br/">Politécnicos</TextLink> [A CONFERIR: a
            autorização para este site]. A gravura do rodapé é da antiga sede do Grêmio [A
            PREENCHER: autoria e ano].
          </ThemedText>
        </RuledRow>
        <RuledRow title="Os seus dados">
          <ThemedText>
            Dá para usar o site inteiro sem se identificar. O que você marca, como os passos do
            Manual do bixo e a sua grade, fica só no seu aparelho.
          </ThemedText>
        </RuledRow>
        <RuledRow title="O que ainda falta">
          <ThemedText>
            A lista do que o site e o app devem ter está em{' '}
            <TextLink href="/guide/features">Funcionalidades</TextLink>.
          </ThemedText>
        </RuledRow>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sources: {
    gap: 6,
  },
});
