import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { door, type DoorName } from '@/art/doors';
import { Fonts, MaxContentWidth, PageMargin, Spacing, type Tone } from '@/constants/theme';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';
import { Toned } from './toned';

// As portas por público: aluno, bixo, ex-aluno, quem quer fazer parceria. O Início mostra as quatro. Passar
// o mouse abre a porta de novo.

type Door = {
  name: DoorName;
  tone: Tone;
  // Parede de dentro e folha da porta.
  colors: [wall: string, leaf: string];
  title: string;
  text: string;
  link: string;
  href: Href;
};

const doors: Door[] = [
  {
    name: 'student',
    tone: 'sun',
    colors: ['#a9d8f0', '#e4572e'],
    title: 'Estudo na Poli',
    text: 'O bandejão de hoje, uma sala livre, o circular e a próxima prova.',
    link: 'Área do aluno',
    href: '/guide',
  },
  {
    name: 'newcomer',
    tone: 'mint',
    colors: ['#ffd96b', '#3f66dc'],
    title: 'Acabei de entrar',
    text: 'Matrícula, BUSP, carteirinha e recepção, na ordem em que aparecem.',
    link: 'Manual do bixo',
    href: '/guide/first-steps',
  },
  {
    name: 'graduate',
    tone: 'peach',
    colors: ['#c4d1fb', '#222e84'],
    title: 'Já me formei',
    text: 'O azulejo da sua turma e o caminho de volta para o Grêmio.',
    link: 'Ex-alunos',
    href: '/union/alumni',
  },
  {
    name: 'partner',
    tone: 'lilac',
    colors: ['#f6b79b', '#4c9d63'],
    title: 'Quero apoiar',
    text: 'O que empresas e grupos constroem com os alunos, e como começar.',
    link: 'Parcerias',
    href: '/union/partners',
  },
];

// "names" escolhe quais portas mostrar; sem ele, as quatro.
export function Doors({
  title = 'Qual é a sua porta?',
  names,
}: {
  title?: string;
  names?: DoorName[];
}) {
  const shown = names ? doors.filter((item) => names.includes(item.name)) : doors;
  return (
    <View style={styles.band}>
      <ThemedText type="subtitle" role="heading" aria-level={2} style={styles.title}>
        {title}
      </ThemedText>
      <View role="list" style={webClass('doors', names !== undefined && 'doors-few')}>
        {shown.map((item) => (
          <DoorPanel key={item.name} door={item} />
        ))}
      </View>
    </View>
  );
}

function DoorPanel({ door: { name, tone, colors, title, text, link, href } }: { door: Door }) {
  return (
    <Toned tone={tone} role="listitem" style={styles.panel} classes={['door', 'live']}>
      <View style={[styles.text, webClass('door-text')]}>
        <ThemedText role="heading" aria-level={3} themeColor="heading" style={styles.name}>
          {title}
        </ThemedText>
        <ThemedText>{text}</ThemedText>
        <TextLink href={href} type="strong" style={webClass('door-link')}>
          {link}
        </TextLink>
      </View>
      <Art svg={door(name, ...colors)} style={[styles.art, webClass('door-art')]} />
    </Toned>
  );
}

const styles = StyleSheet.create({
  band: {
    paddingTop: 56,
    gap: 28,
  },
  title: {
    width: '100%',
    maxWidth: MaxContentWidth + PageMargin * 2,
    alignSelf: 'center',
    paddingHorizontal: PageMargin,
  },
  panel: {
    overflow: 'hidden',
    paddingTop: 28,
    gap: Spacing.three,
  },
  text: {
    paddingHorizontal: PageMargin,
    gap: Spacing.two,
  },
  name: {
    fontFamily: Fonts.heading,
    fontSize: 28,
    lineHeight: 30,
    letterSpacing: -0.7,
  },
  art: {
    alignSelf: 'center',
    width: 220,
    aspectRatio: 1,
  },
});
