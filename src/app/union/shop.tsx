import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';

// A Loja, que ainda não abriu: nada está à venda e nada é cobrado.

const page: PageInfo = {
  title: 'Loja',
  description: 'A loja do Grêmio Politécnico ainda não abriu. Veja o que ela quer ter.',
};

export const generateMetadata = () => pageMetadata(page);

export default function ShopScreen() {
  return (
    <Screen title="Loja" back={{ href: '/union', label: 'O Grêmio' }} cover="shop">
      <PageHead title={page.title} />
      <Section title="O que a loja quer ter">
        <ThemedText type="lead">A loja ainda não abriu, e nada está à venda por aqui.</ThemedText>
        <RuledRow title="Para vestir">
          <ThemedText>
            Camisetas de algodão, moletons e corta-ventos com desenho do Grêmio.
          </ThemedText>
        </RuledRow>
        <RuledRow title="Para levar">
          <ThemedText>Ecobags, mochilas, canecas e tirantes.</ThemedText>
        </RuledRow>
        <RuledRow title="Para o dia corrido">
          <ThemedText>
            Pedir e pagar o almoço do Triedro pelo celular, antes de chegar. Ainda é só uma ideia.
          </ThemedText>
        </RuledRow>
        <RuledRow title="Para onde vai o dinheiro">
          <ThemedText>
            O lucro apoia os projetos sociais do Grêmio, e as vendas aparecem somadas na
            Transparência, sem o nome de quem comprou.
          </ThemedText>
        </RuledRow>
        <ThemedText type="small" themeColor="textSecondary">
          [A CONFERIR: planos do site antigo. A PREENCHER: quando abre, preços e onde retirar]
        </ThemedText>
      </Section>
    </Screen>
  );
}
