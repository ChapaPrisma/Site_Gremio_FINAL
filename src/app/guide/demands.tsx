import { useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Linking, StyleSheet, View, type TextInputInstance } from 'react-native';

import { talk } from '@/art/people';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { Chip, ChipGroup } from '@/components/chip';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen, type ScreenScroll } from '@/components/screen';
import { Section } from '@/components/section';
import { TextField } from '@/components/text-field';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { webClass } from '@/lib/web-class';
import {
  demandKinds,
  demandMailto,
  demandsEmail,
  demandText,
  demandTopics,
  maxTextLength,
  missingFields,
  type DemandKind,
  type DemandTopic,
} from '@/lib/demands';
import { focusView, scrollToView } from '@/lib/scroll-to-view';
import { shareText } from '@/lib/share-link';

// O formulário monta um e-mail para o Grêmio e abre o app de e-mail de quem
// escreve (mailto:, que funciona igual no site e no app). O site não envia nem guarda nada.
// A lógica está em src/lib/demands.ts.

const page: PageInfo = {
  title: 'Demandas',
  description:
    'Uma proposta, uma demanda ou uma denúncia para o Grêmio Politécnico: o formulário monta a mensagem para você.',
};

export const generateMetadata = () => pageMetadata(page);

const fieldErrors = {
  topic: 'Escolha um assunto.',
  title: 'Escreva um título para a mensagem.',
  text: 'Conte o que você quer levar ao Grêmio.',
};

export default function DemandsScreen() {
  const theme = useTheme();
  const [kind, setKind] = useState<DemandKind>('Demanda');
  const [topic, setTopic] = useState<DemandTopic | null>(null);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [missing, setMissing] = useState<'topic' | 'title' | 'text' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const scroll = useRef<ScreenScroll>(null);
  const topicField = useRef<ComponentRef<typeof View>>(null);
  const titleField = useRef<TextInputInstance>(null);
  const textField = useRef<TextInputInstance>(null);

  // O campo que falta pode estar fora da tela: leva a pessoa até ele.
  function goTo(field: 'topic' | 'title' | 'text') {
    if (field === 'title') titleField.current?.focus();
    else if (field === 'text') textField.current?.focus();
    else if (topicField.current && scroll.current) {
      scrollToView(scroll.current, topicField.current);
      focusView(topicField.current);
    }
  }

  function send() {
    const demand = { kind, topic, title, text };
    const [first] = missingFields(demand);
    setMissing(first ?? null);
    setCopied(false);
    if (first) goTo(first);
    if (first || !topic) return;
    setError(null);
    if (!demandsEmail) {
      shareText(demandText({ ...demand, topic })).then((result) => {
        setCopied(result === 'copied');
        if (result === 'failed') setError('Não foi possível copiar a mensagem neste aparelho.');
      });
      return;
    }
    Linking.openURL(demandMailto(demandsEmail, { ...demand, topic })).catch(() =>
      setError('Não foi possível abrir o seu app de e-mail neste aparelho.'),
    );
  }

  return (
    <Screen
      title="Demandas"
      scrollRef={scroll}
      back={{ href: '/guide', label: 'Aluno' }}
      cover="counter">
      <PageHead title={page.title} />
      <Section>
        <View style={styles.columns}>
          <View style={styles.form}>
            <ThemedText type="lead">
              {demandsEmail
                ? 'Mande ao Grêmio uma proposta, uma demanda ou uma denúncia. O formulário monta o e-mail e abre o seu app de e-mail com a mensagem pronta; é você quem envia.'
                : 'Uma proposta, uma demanda ou uma denúncia para o Grêmio. O formulário monta a mensagem e você copia.'}
            </ThemedText>

            {!demandsEmail && (
              <View style={[styles.warning, { borderColor: theme.accent }]}>
                <ThemedText type="bold">
                  O Grêmio ainda não tem um e-mail para isto. Por enquanto, copie a mensagem pronta
                  e leve à sede: o endereço está em{' '}
                  <TextLink href={{ pathname: '/union/[slug]', params: { slug: 'contato' } }}>
                    Contato
                  </TextLink>
                  .
                </ThemedText>
                <ThemedText>[A PREENCHER: e-mail do Grêmio para demandas]</ThemedText>
              </View>
            )}

            <Choice label="O que você quer enviar?">
              {demandKinds.map((item) => (
                <Chip
                  key={item}
                  role="radio"
                  selected={item === kind}
                  onPress={() => setKind(item)}>
                  {item}
                </Chip>
              ))}
            </Choice>
            {demandsEmail && kind === 'Denúncia' && (
              <ThemedText type="bold" aria-live="polite">
                Esta denúncia não é anônima: ela sai do seu e-mail, com o seu endereço.
              </ThemedText>
            )}
            <Choice
              ref={topicField}
              label="Sobre o quê?"
              error={missing === 'topic' ? fieldErrors.topic : null}>
              {demandTopics.map((item) => (
                <Chip
                  key={item}
                  role="radio"
                  selected={item === topic}
                  onPress={() => setTopic(item)}>
                  {item}
                </Chip>
              ))}
            </Choice>

            <TextField
              label="Título"
              inputRef={titleField}
              value={title}
              onChangeText={setTitle}
              maxLength={120}
              error={missing === 'title' ? fieldErrors.title : null}
            />
            <View style={styles.message}>
              <TextField
                label="Conte com detalhes"
                inputRef={textField}
                hint="O que está acontecendo, onde e desde quando. Se tiver uma ideia de solução, conte também."
                value={text}
                onChangeText={setText}
                multiline
                numberOfLines={6}
                maxLength={maxTextLength}
                error={missing === 'text' ? fieldErrors.text : null}
              />
              <ThemedText type="small" themeColor="textSecondary" aria-live="polite">
                {text.length} de {maxTextLength} caracteres
              </ThemedText>
            </View>

            {error && (
              <ThemedText type="bold" themeColor="danger" role="alert">
                {error}
              </ThemedText>
            )}
            <Button onPress={send}>
              {demandsEmail ? 'Abrir no meu e-mail' : 'Copiar a mensagem'}
            </Button>
            {missing && (
              <ThemedText type="smallBold" themeColor="danger">
                Falta um campo: {fieldErrors[missing]}
              </ThemedText>
            )}
            {copied && (
              <ThemedText type="bold" role="status">
                Mensagem copiada.
              </ThemedText>
            )}
            {demandsEmail && (
              <ThemedText type="small" themeColor="textSecondary">
                Se nada abrir, envie o texto para {demandsEmail}.
              </ThemedText>
            )}
          </View>

          <View style={styles.aside}>
            <Speech>{title.trim() || 'O que você quer levar ao Grêmio?'}</Speech>
            <ThemedText>
              {demandsEmail
                ? 'A mensagem sai do seu e-mail, com o seu endereço, e por isso não é anônima. '
                : ''}
              O site não guarda nada do que você escreve.
            </ThemedText>
            <View>
              <ThemedText>
                Quem lê a mensagem é a diretoria do Grêmio. Por quanto tempo ela fica guardada:
              </ThemedText>
              <ThemedText>
                [A PREENCHER: por quanto tempo o Grêmio guarda os e-mails de demandas]
              </ThemedText>
            </View>
            <ThemedText>
              Evite pôr nome ou dados de outras pessoas, e informações de saúde, religião ou opinião
              política, quando não forem necessários.
            </ThemedText>
            <ThemedText>
              Problema de estrutura no campus, como bebedouro quebrado ou poste apagado? Veja também
              o <TextLink href="/guide/problems">mapa de problemas</TextLink>.
            </ThemedText>
          </View>
        </View>
      </Section>
    </Screen>
  );
}

function Choice({
  label,
  error,
  ref,
  children,
}: {
  label: string;
  ref?: Ref<ComponentRef<typeof View>>;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <View ref={ref} tabIndex={-1} style={[styles.choice, webClass('focus-target')]}>
      <ThemedText type="bold" themeColor="heading">
        {label}
      </ThemedText>
      <ChipGroup role="radiogroup" label={label}>
        {children}
      </ChipGroup>
      {error && (
        <ThemedText type="bold" themeColor="danger" role="alert">
          {error}
        </ThemedText>
      )}
    </View>
  );
}

// O título que a pessoa escreve vira a fala do desenho. Só enfeite: o campo já diz o mesmo.
function Speech({ children }: { children: string }) {
  const theme = useTheme();
  return (
    <View aria-hidden style={[styles.speech, { backgroundColor: theme.backgroundElement }]}>
      <View
        style={[styles.balloon, { borderColor: theme.border, backgroundColor: theme.background }]}>
        <ThemedText type="bold" numberOfLines={4}>
          {children}
        </ThemedText>
        <View
          style={[styles.tail, { borderColor: theme.border, backgroundColor: theme.background }]}
        />
      </View>
      <Art svg={talk} style={styles.talk} />
    </View>
  );
}

const styles = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 64,
    rowGap: Spacing.five,
  },
  form: {
    flexGrow: 2,
    flexShrink: 1,
    flexBasis: 480,
    minWidth: 0,
    maxWidth: 720,
    gap: Spacing.four,
  },
  aside: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 280,
    gap: Spacing.three,
  },
  warning: {
    borderTopWidth: 4,
    paddingTop: Spacing.three,
  },
  choice: {
    gap: Spacing.two,
  },
  message: {
    gap: Spacing.one,
  },
  speech: {
    paddingTop: 22,
    paddingHorizontal: 22,
    maxWidth: 420,
  },
  balloon: {
    borderWidth: 2,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 18,
    minHeight: 78,
    justifyContent: 'center',
  },
  tail: {
    position: 'absolute',
    bottom: -10,
    left: '26%',
    width: 17,
    height: 17,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '45deg' }],
  },
  talk: {
    width: '100%',
    aspectRatio: 200 / 116,
  },
});
