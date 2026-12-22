import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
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
import { readItem, writeItem } from '@/lib/storage';

// Tela provisória do Manual do bixo: os passos e a marca de visto de cada um, guardada só no
// aparelho. Os textos e a lógica estão em src/lib/first-steps.ts.

const page: PageInfo = {
  title: 'Manual do bixo',
  description:
    'Os primeiros passos de quem acabou de entrar na Poli: papelada, bandejão, sala de aula, circulares, datas, Fujas e o seu curso.',
};

export const generateMetadata = () => pageMetadata(page);

const saveSeen = (ids: string[]) => writeItem(seenStepsKey, JSON.stringify(ids));

export default function FirstStepsScreen() {
  const [seen, setSeen] = useState<string[]>([]);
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
    <Screen>
      <PageHead title={page.title} />
      <Link href="/guide">
        <ThemedText type="linkPrimary">← Guia</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Manual do bixo
      </ThemedText>
      <ThemedText>
        Acabou de entrar na Poli? Estes passos passam pelas ferramentas do site, mais ou menos na
        ordem em que você vai precisar delas. Abrir um link marca o passo como visto.
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
        {progressLabel(seen)}
      </ThemedText>

      {firstSteps.map((step) => (
        <Step
          key={step.id}
          step={step}
          seen={seen.includes(step.id)}
          onChange={(value) => mark(step.id, value)}
        />
      ))}

      <ThemedText>
        Ficou com dúvida? Pergunte ao Grêmio pessoalmente ou pelos canais em{' '}
        <Link href="/guide/contato">
          <ThemedText type="linkPrimary">Contato</ThemedText>
        </Link>
        .
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        As marcas de visto ficam só neste aparelho e não vão para nenhum servidor.
      </ThemedText>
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
    <View style={styles.step}>
      <ThemedText type="smallBold" role="heading" aria-level={2} style={styles.stepTitle}>
        {step.title}
      </ThemedText>
      <ThemedText>{step.text}</ThemedText>
      <View style={styles.links}>
        {step.links.map((link) => (
          <Link key={link.label} href={link.href} onPress={() => onChange(true)}>
            <ThemedText type="linkPrimary">{link.label}</ThemedText>
          </Link>
        ))}
      </View>
      <Checkbox checked={seen} onChange={onChange} label={`Já vi: ${step.title}`} />
    </View>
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
      <ThemedView
        type={checked ? 'backgroundSelected' : 'background'}
        style={[styles.box, { borderColor: checked ? theme.text : theme.textSecondary }]}>
        {checked && <ThemedText type="smallBold">✓</ThemedText>}
      </ThemedView>
      <ThemedText type="small" themeColor={checked ? 'text' : 'textSecondary'}>
        {checked ? 'Visto' : 'Marcar como visto'}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  step: {
    gap: Spacing.one,
  },
  stepTitle: {
    fontSize: 20,
    lineHeight: 28,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.three,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  box: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderRadius: Spacing.one,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
