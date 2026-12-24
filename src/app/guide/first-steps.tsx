import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { icon } from '@/art/icons';
import { Art } from '@/components/art';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { guideItems, PageList } from '@/components/page-list';
import { RuledRow } from '@/components/ruled-row';
import { SceneArt } from '@/components/scene';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Spacing, TouchTarget } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import {
  firstSteps,
  markStep,
  mergeSeenSteps,
  parseSeenSteps,
  progressLabel,
  seenStepsKey,
  type FirstStep,
} from '@/lib/first-steps';
import { childrenOf, fetchPages, readCachedPages } from '@/lib/pages';
import { readItem, writeItem } from '@/lib/storage';
import { webClass } from '@/lib/web-class';

// Manual do bixo: os passos, com a marca de visto de cada um guardada só no aparelho
// (src/lib/first-steps.ts), e os guias de cada assunto (public.pages, filhas de "ingressante").

const page: PageInfo = {
  title: 'Manual do bixo',
  description:
    'Os primeiros passos de quem acabou de entrar na Poli: papelada, bandejão, sala de aula, circulares, datas e o seu curso.',
};

export const generateMetadata = () => pageMetadata(page);

// As páginas de texto que os passos já apontam.
const linked = new Set(
  firstSteps.flatMap((step) => step.links.map((link) => String(link.href).split('/').at(-1)!)),
);

const saveSeen = (ids: string[]) => writeItem(seenStepsKey, JSON.stringify(ids));

export default function FirstStepsScreen() {
  const [seen, setSeen] = useState<string[]>([]);
  // Um guia novo, criado no banco, que nenhum passo aponta ainda.
  const state = useCachedData(fetchPages, readCachedPages);
  const pages = state.status === 'ready' ? state.data : [];
  const guides = childrenOf(pages, 'ingressante').filter((item) => !linked.has(item.slug));
  // Até a leitura do aparelho terminar, nada é gravado: um toque nesse meio-tempo gravaria por
  // cima dos passos já vistos. Quando a leitura chega, ela se junta ao que foi marcado.
  const loaded = useRef(false);

  useEffect(() => {
    let active = true;
    readItem(seenStepsKey).then((raw) => {
      if (!active) return;
      const stored = parseSeenSteps(raw);
      loaded.current = true;
      setSeen((touched) => {
        const merged = mergeSeenSteps(stored, touched);
        if (merged.length > stored.length) saveSeen(merged);
        return merged;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  function mark(id: string, value: boolean) {
    setSeen((current) => {
      const next = markStep(current, id, value);
      if (loaded.current) saveSeen(next);
      return next;
    });
  }

  return (
    <Screen title="Manual do bixo" back={{ href: '/guide', label: 'Aluno' }} cover="hallway">
      <PageHead title={page.title} />
      <Section tone="yellow">
        <ThemedText type="lead">
          Acabou de entrar na Poli? Cada passo leva a uma ferramenta do site, mais ou menos na ordem
          em que você vai precisar delas. Abrir um link marca o passo como visto.
        </ThemedText>
        <ThemedText type="heading" aria-live="polite">
          {progressLabel(seen)}
        </ThemedText>
        <ThemedText type="small">
          As marcas de visto ficam só neste aparelho e não vão para nenhum servidor.
        </ThemedText>
      </Section>
      <Section>
        <View>
          {firstSteps.map((step) => (
            <Step
              key={step.id}
              step={step}
              seen={seen.includes(step.id)}
              onChange={(value) => mark(step.id, value)}
            />
          ))}
        </View>
        <ThemedText>
          Ficou com dúvida? Pergunte ao Grêmio pessoalmente ou pelos canais em{' '}
          <TextLink href="/union/contato">Contato</TextLink>.
        </ThemedText>
      </Section>
      {guides.length > 0 && (
        <Section tone="ice" title="Para ler também" split>
          <PageList items={guideItems(guides)} />
        </Section>
      )}
    </Screen>
  );
}

function Step({
  step,
  seen,
  onChange,
}: {
  step: FirstStep;
  seen: boolean;
  onChange: (seen: boolean) => void;
}) {
  return (
    <RuledRow
      title={step.title}
      aside={<Checkbox checked={seen} onChange={onChange} label={`Já vi: ${step.title}`} />}>
      <View style={webClass('step', 'live')}>
        <View style={styles.what}>
          <ThemedText>{step.text}</ThemedText>
          <View style={styles.links}>
            {step.links.map((link) => (
              <TextLink
                key={link.label}
                href={link.href}
                type="strong"
                onPress={() => onChange(true)}>
                {link.label}
              </TextLink>
            ))}
          </View>
        </View>
        {/* Só na tela larga: no celular, a lista precisa caber em poucas roladas. */}
        {process.env.EXPO_OS === 'web' && (
          <View style={webClass('step-art')}>
            <SceneArt name={step.scene} />
          </View>
        )}
      </View>
    </RuledRow>
  );
}

function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  const theme = useTheme();
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onPress={() => onChange(!checked)}
      style={({ pressed }) => [styles.checkbox, pressed && styles.pressed]}>
      <View
        style={[
          styles.box,
          { borderColor: theme.border },
          checked && { backgroundColor: theme.selected },
        ]}>
        {checked && <Art svg={icon('check')} color={theme.onSelected} style={styles.check} />}
      </View>
      <ThemedText type="smallBold" themeColor="link">
        {checked ? 'Visto' : 'Marcar como visto'}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  what: {
    flexShrink: 1,
    gap: Spacing.three,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.four,
    rowGap: Spacing.two,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
    minHeight: TouchTarget,
  },
  box: {
    width: 26,
    height: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 20,
    height: 20,
  },
  pressed: {
    opacity: 0.7,
  },
});
