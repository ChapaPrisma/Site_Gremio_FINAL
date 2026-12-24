import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Fonts, PageMargin, SignColors } from '@/constants/theme';
import { webClass } from '@/lib/web-class';

import { SignButton } from './sign-button';

export type SignMessage = { key: string; text: string; href: Href };

// O letreiro do ônibus, com o que vale agora: cada frase é um link. Na web ele corre, para quando o
// mouse ou o teclado entra nele e tem botão de pausa; quem pediu menos movimento, e o app, rolam a
// faixa com o dedo.
export function LedSign({ messages }: { messages: SignMessage[] }) {
  const [paused, setPaused] = useState(false);
  const web = process.env.EXPO_OS === 'web';

  const row = (copy: boolean) => (
    <View
      key={copy ? 'copy' : 'row'}
      role={copy ? undefined : 'list'}
      aria-hidden={copy}
      style={[styles.row, webClass('sign-row', copy && 'sign-copy')]}>
      {messages.map((message) => (
        <View key={message.key} role={copy ? undefined : 'listitem'}>
          <Link
            href={message.href}
            tabIndex={copy ? -1 : undefined}
            style={[styles.text, webClass('sign-text')]}>
            {message.text}
          </Link>
        </View>
      ))}
    </View>
  );

  return (
    <View
      role="region"
      aria-label="Agora na Poli"
      style={[styles.sign, webClass('sign', paused && 'sign-paused')]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={webClass('sign-window')}
        contentContainerStyle={[styles.track, webClass('sign-track')]}>
        {row(false)}
        {web && messages.length > 0 && row(true)}
      </ScrollView>
      {web && messages.length > 0 && (
        <SignButton paused={paused} onPress={() => setPaused((value) => !value)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sign: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SignColors.background,
  },
  track: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: PageMargin,
  },
  text: {
    color: SignColors.text,
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 28,
    paddingVertical: 10,
    paddingRight: 56,
  },
});
