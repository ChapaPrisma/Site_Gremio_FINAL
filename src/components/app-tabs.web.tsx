import { Link } from 'expo-router';
import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
  type TabListProps,
} from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { icon, type IconName } from '@/art/icons';
import { SHOW_FUJAS } from '@/constants/flags';
import { Fonts, MaxContentWidth, PageMargin, Spacing } from '@/constants/theme';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { Minerva } from './minerva';
import { ThemedText } from './themed-text';

// Web: o selo e a navegação no topo; no celular, a navegação desce para o pé da tela, ao alcance do
// polegar (src/global.css). Os apps usam app-tabs.tsx, com as abas nativas de cada sistema.
export default function AppTabs() {
  return (
    <Tabs style={styles.root}>
      <TabList asChild>
        <Header>
          <TabTrigger name="index" href="/" asChild>
            <NavLink icon="home">Início</NavLink>
          </TabTrigger>
          <TabTrigger name="menu" href="/menu" asChild>
            <NavLink icon="menu">Cardápio</NavLink>
          </TabTrigger>
          {SHOW_FUJAS && (
            <TabTrigger name="fujas" href="/fujas" asChild>
              <NavLink icon="exam">Fujas</NavLink>
            </TabTrigger>
          )}
          <TabTrigger name="agenda" href="/agenda" asChild>
            <NavLink icon="agenda">Agenda</NavLink>
          </TabTrigger>
          <TabTrigger name="guide" href="/guide" asChild>
            <NavLink icon="guide">Guia</NavLink>
          </TabTrigger>
        </Header>
      </TabList>
      <TabSlot style={[styles.slot, webClass('slot')]} />
    </Tabs>
  );
}

type NavLinkProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: IconName };

function NavLink({ children, isFocused, icon: name, ...props }: NavLinkProps) {
  return (
    <Pressable
      {...props}
      aria-current={isFocused ? 'page' : undefined}
      style={webClass('nav-link', isFocused === true && 'nav-link-on')}>
      <Art svg={icon(name)} style={webClass('nav-icon')} />
      <ThemedText style={[styles.linkText, webClass('nav-text')]}>{children}</ThemedText>
    </Pressable>
  );
}

function Header({ children, ...props }: TabListProps) {
  return (
    <View {...props} role="banner" style={[styles.header, webClass('tone-brand', 'topbar')]}>
      <View style={styles.headerInner}>
        <Link href="/" aria-label="Grêmio Politécnico, início" style={webClass('brand')}>
          <Minerva size={46} />
          <ThemedText style={[styles.brandText, webClass('brand-text')]}>
            Grêmio Politécnico
          </ThemedText>
        </Link>
        <View role="navigation" aria-label="Principal" style={webClass('nav')}>
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  slot: {
    flex: 1,
  },
  header: {
    paddingHorizontal: PageMargin,
    alignItems: 'center',
    // A barra de baixo do celular fica por cima do conteúdo.
    zIndex: 2,
  },
  headerInner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  brandText: {
    fontFamily: Fonts.bold,
    fontSize: 19,
    lineHeight: 24,
  },
  linkText: {
    fontFamily: Fonts.semibold,
  },
});
