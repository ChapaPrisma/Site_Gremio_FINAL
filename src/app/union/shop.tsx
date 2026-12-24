import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { prints, shirt, shirtColors, type Print, type ShirtColor } from '@/art/shirt';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { Chip, ChipGroup } from '@/components/chip';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { RuledRow } from '@/components/ruled-row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { canSaveImage, saveTileImage } from '@/lib/class-tile-image';
import { webClass } from '@/lib/web-class';

// A Loja, que ainda não abriu: nada está à venda e nada é cobrado. Enquanto isso, a pessoa monta a
// camiseta que gostaria de ver nela. Nada é enviado: o desenho fica no aparelho.

const page: PageInfo = {
  title: 'Loja',
  description:
    'A loja do Grêmio Politécnico ainda não abriu. Desenhe a camiseta que você gostaria de encontrar nela.',
};

export const generateMetadata = () => pageMetadata(page);

const colorNames: Record<ShirtColor, string> = {
  azul: 'Azul',
  noite: 'Azul-escuro',
  amarelo: 'Amarelo',
  branco: 'Branco',
  tijolo: 'Tijolo',
  verde: 'Verde',
};

export default function ShopScreen() {
  const [color, setColor] = useState<ShirtColor>('azul');
  const [print, setPrint] = useState<Print>('painel');
  const [pattern, setPattern] = useState(0);
  const drawing = shirt(color, print, pattern);
  const hasTiles = print !== 'lisa' && print !== 'numero';

  return (
    <Screen title="Loja" back={{ href: '/union', label: 'O Grêmio' }} cover="shop">
      <PageHead title={page.title} />
      <Section title="Monte a sua camiseta">
        <ThemedText type="lead">
          A loja ainda não abriu. Enquanto ela não chega, desenhe a peça que você compraria.
        </ThemedText>
        <View style={styles.maker}>
          <View style={[styles.stage, webClass('shirt-stage')]}>
            <Art
              key={`${color}-${print}-${pattern}`}
              svg={drawing}
              label={`Camiseta: cor ${colorNames[color].toLowerCase()}, estampa ${prints[print].toLowerCase()}`}
              style={[styles.shirt, webClass('shirt')]}
            />
          </View>
          <View style={styles.controls}>
            <View style={styles.field}>
              <ThemedText type="heading" role="heading" aria-level={3}>
                Cor
              </ThemedText>
              <ChipGroup role="radiogroup" label="Cor da camiseta">
                {(Object.keys(shirtColors) as ShirtColor[]).map((name) => (
                  <Chip
                    key={name}
                    role="radio"
                    color={shirtColors[name]}
                    selected={name === color}
                    onPress={() => setColor(name)}>
                    {colorNames[name]}
                  </Chip>
                ))}
              </ChipGroup>
            </View>
            <View style={styles.field}>
              <ThemedText type="heading" role="heading" aria-level={3}>
                Estampa
              </ThemedText>
              <ChipGroup role="radiogroup" label="Estampa da camiseta">
                {(Object.keys(prints) as Print[]).map((name) => (
                  <Chip
                    key={name}
                    role="radio"
                    selected={name === print}
                    onPress={() => setPrint(name)}>
                    {prints[name]}
                  </Chip>
                ))}
              </ChipGroup>
            </View>
            {hasTiles && (
              <Chip role="button" onPress={() => setPattern((value) => value + 1)}>
                Trocar os azulejos
              </Chip>
            )}
            {canSaveImage && (
              <Button
                onPress={() =>
                  saveTileImage(
                    drawing,
                    'A minha camiseta',
                    'Desenhada no site do Grêmio Politécnico',
                  )
                }>
                Baixar o desenho
              </Button>
            )}
          </View>
        </View>
      </Section>
      <Section tone="ice" title="O que a loja quer ter">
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

const styles = StyleSheet.create({
  maker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 56,
    rowGap: Spacing.four,
  },
  stage: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 300,
    alignItems: 'center',
  },
  shirt: {
    width: '100%',
    maxWidth: 520,
    aspectRatio: 1,
  },
  controls: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 320,
    minWidth: 0,
    gap: Spacing.four,
    alignItems: 'flex-start',
  },
  field: {
    gap: Spacing.two,
  },
});
