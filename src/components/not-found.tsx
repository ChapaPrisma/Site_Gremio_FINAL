import type { Href } from 'expo-router';

import { ButtonFootball } from './button-football';
import { Section } from './section';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

// O que aparece num endereço que não existe: o caminho de volta e o campo de futebol de botão, em
// que cada botão abre uma página. Serve para a 404 do site e para as páginas do Guia.
export function NotFound({ href, label }: { href: Href; label: string }) {
  return (
    <Section>
      <ThemedText type="lead">
        Este endereço não existe ou mudou de lugar. <TextLink href={href}>{label}</TextLink>
      </ThemedText>
      <ThemedText>
        Ou escolha pelo campo: cada botão abre uma página. Toque num deles, ou puxe para trás e
        solte para chutar.
      </ThemedText>
      <ButtonFootball />
    </Section>
  );
}
