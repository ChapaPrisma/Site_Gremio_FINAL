import { Link } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  demandKinds,
  demandMailto,
  demandsEmail,
  demandTopics,
  maxTextLength,
  missingFields,
  type DemandKind,
  type DemandTopic,
} from '@/lib/demands';

// Tela provisória: o formulário monta um e-mail para o Grêmio e abre o app de e-mail de quem
// escreve (mailto:, que funciona igual no site e no app). O site não envia nem guarda nada.
// A lógica está em src/lib/demands.ts.

const page: PageInfo = {
  title: 'Demandas',
  description:
    'Mande ao Grêmio Politécnico uma proposta, uma demanda ou uma denúncia: o formulário monta o e-mail e abre o seu app de e-mail.',
};

export const generateMetadata = () => pageMetadata(page);

const fieldErrors = {
  title: 'Escreva um título para a mensagem.',
  text: 'Conte o que você quer levar ao Grêmio.',
};

export default function DemandsScreen() {
  const theme = useTheme();
  const [kind, setKind] = useState<DemandKind>('Demanda');
  const [topic, setTopic] = useState<DemandTopic>(demandTopics[0]);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.backgroundElement },
  ];

  function send() {
    const demand = { kind, topic, title, text };
    const missing = missingFields(demand);
    if (missing.length) {
      setError(fieldErrors[missing[0]]);
      return;
    }
    if (!demandsEmail) return;
    setError(null);
    Linking.openURL(demandMailto(demandsEmail, demand)).catch(() =>
      setError('Não foi possível abrir o seu app de e-mail neste aparelho.'),
    );
  }

  return (
    <Screen>
      <PageHead title={page.title} />
      <Link href={{ pathname: '/guide/[slug]', params: { slug: 'gremio' } }}>
        <ThemedText type="linkPrimary">← O Grêmio</ThemedText>
      </Link>
      <ThemedText type="title" role="heading" aria-level={1}>
        Demandas
      </ThemedText>
      <ThemedText>
        Mande ao Grêmio uma proposta, uma demanda ou uma denúncia. O formulário monta o e-mail e
        abre o seu app de e-mail com a mensagem pronta; é você quem envia.
      </ThemedText>

      <Field label="O que você quer enviar?">
        <View style={styles.chips} role="radiogroup" aria-label="O que você quer enviar?">
          {demandKinds.map((item) => (
            <Chip key={item} selected={item === kind} onPress={() => setKind(item)}>
              {item}
            </Chip>
          ))}
        </View>
      </Field>

      <Field label="Sobre o quê?">
        <View style={styles.chips} role="radiogroup" aria-label="Sobre o quê?">
          {demandTopics.map((item) => (
            <Chip key={item} selected={item === topic} onPress={() => setTopic(item)}>
              {item}
            </Chip>
          ))}
        </View>
      </Field>

      <Field label="Título">
        <TextInput
          aria-label="Título"
          value={title}
          onChangeText={setTitle}
          maxLength={120}
          style={inputStyle}
        />
      </Field>

      <Field label="Conte com detalhes">
        <ThemedText type="small" themeColor="textSecondary">
          O que está acontecendo, onde e desde quando. Se tiver uma ideia de solução, conte também.
        </ThemedText>
        <TextInput
          aria-label="Conte com detalhes"
          value={text}
          onChangeText={setText}
          multiline
          numberOfLines={6}
          maxLength={maxTextLength}
          style={[inputStyle, styles.textarea]}
        />
        <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
          {text.length} de {maxTextLength} caracteres
        </ThemedText>
      </Field>

      <ThemedText>
        A mensagem sai do seu e-mail, com o seu endereço, e por isso não é anônima. O site não
        guarda nada do que você escreve.
      </ThemedText>
      <View>
        <ThemedText>
          Quem lê a mensagem é a diretoria do Grêmio. Por quanto tempo ela fica guardada:
        </ThemedText>
        <ThemedText>
          [A PREENCHER: por quanto tempo o Grêmio guarda os e-mails de demandas]
        </ThemedText>
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Evite pôr nome ou dados de outras pessoas, e informações de saúde, religião ou opinião
        política, quando não forem necessários.
      </ThemedText>

      {!demandsEmail && (
        <View>
          <ThemedText>
            O envio ainda não funciona: falta definir para onde a mensagem vai.
          </ThemedText>
          <ThemedText>[A PREENCHER: e-mail do Grêmio para demandas]</ThemedText>
        </View>
      )}
      {error && (
        <ThemedText role="alert" style={styles.error}>
          {error}
        </ThemedText>
      )}

      <Pressable
        role="button"
        onPress={send}
        disabled={!demandsEmail}
        aria-disabled={!demandsEmail}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <ThemedView
          type={demandsEmail ? 'backgroundSelected' : 'backgroundElement'}
          style={styles.buttonInner}>
          <ThemedText type="smallBold" themeColor={demandsEmail ? 'text' : 'textSecondary'}>
            Abrir no meu e-mail
          </ThemedText>
        </ThemedView>
      </Pressable>
      {demandsEmail && (
        <ThemedText type="small" themeColor="textSecondary">
          Se nada abrir, envie o texto para {demandsEmail}.
        </ThemedText>
      )}

      <ThemedText>
        Problema de estrutura no campus, como bebedouro quebrado ou poste apagado? Veja também o{' '}
        <Link href="/guide/problems">
          <ThemedText type="linkPrimary">mapa de problemas</ThemedText>
        </Link>
        .
      </ThemedText>
    </Screen>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <ThemedText type="smallBold">{label}</ThemedText>
      {children}
    </View>
  );
}

function Chip({
  children,
  selected,
  onPress,
}: {
  children: ReactNode;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable role="radio" aria-checked={selected} onPress={onPress}>
      <ThemedView type={selected ? 'backgroundSelected' : 'backgroundElement'} style={styles.chip}>
        <ThemedText type="small" themeColor={selected ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  input: {
    fontFamily: Fonts?.sans,
    fontSize: 16,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
  },
  textarea: {
    minHeight: 140,
    textAlignVertical: 'top',
  },
  error: {
    fontWeight: 700,
  },
  button: {
    alignSelf: 'flex-start',
  },
  buttonInner: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
});
