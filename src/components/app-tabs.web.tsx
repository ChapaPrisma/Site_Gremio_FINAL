import { Link, usePathname, type Href } from 'expo-router';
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

// Web: o selo e a navegação no topo; no celular, as cinco abas descem para o pé da tela, ao alcance
// do polegar, e o topo fica com o selo e a busca (src/global.css). Ex-alunos e Parcerias moram dentro
// da aba O Grêmio: no computador, onde cabem, ganham um link próprio. Os apps usam app-tabs.tsx.
export default function AppTabs() {
  return (
    <Tabs style={styles.root}>
      <TabList asChild>
        <Header>
          <TabTrigger name="index" href="/" asChild>
            <NavLink icon="home" name="home">
              Início
            </NavLink>
          </TabTrigger>
          <TabTrigger name="guide" href="/guide" asChild>
            <NavLink icon="guide">Aluno</NavLink>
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
          <TabTrigger name="union" href="/union" asChild>
            <NavLink icon="union" name="union">
              O Grêmio
            </NavLink>
          </TabTrigger>
        </Header>
      </TabList>
      <TabSlot style={[styles.slot, webClass('slot')]} />
    </Tabs>
  );
}

const extras: { href: Href & string; label: string }[] = [
  { href: '/union/alumni', label: 'Ex-alunos' },
  { href: '/union/partners', label: 'Parcerias' },
];

type NavLinkProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'> & { icon: IconName; name?: string };

function NavLink({ children, isFocused, icon: iconName, name, ...props }: NavLinkProps) {
  const pathname = usePathname();
  // Em Ex-alunos e Parcerias a aba O Grêmio também está aberta: no computador, só o link próprio
  // fica marcado (.nav-union-inside); no celular, onde ele não existe, fica a aba.
  const inside = name === 'union' && extras.some((item) => item.href === pathname);
  return (
    <Pressable
      {...props}
      aria-current={isFocused ? 'page' : undefined}
      style={webClass(
        'nav-link',
        name === 'home' && 'nav-home',
        isFocused === true && 'nav-link-on',
        inside && 'nav-union-inside',
      )}>
      <Art svg={icon(iconName)} style={webClass('nav-icon')} />
      <ThemedText style={[styles.linkText, webClass('nav-text')]}>{children}</ThemedText>
    </Pressable>
  );
}

function Header({ children, ...props }: TabListProps) {
  const pathname = usePathname();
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
          {extras.map(({ href, label }) => (
            <Link
              key={label}
              href={href}
              aria-current={pathname === href ? 'page' : undefined}
              style={webClass('nav-link', 'nav-extra', pathname === href && 'nav-link-on')}>
              <ThemedText style={[styles.linkText, webClass('nav-text')]}>{label}</ThemedText>
            </Link>
          ))}
        </View>
        <Link
          href="/guide/search"
          aria-label="Buscar no site"
          aria-current={pathname === '/guide/search' ? 'page' : undefined}
          style={webClass('nav-search')}>
          <Art svg={icon('search')} style={styles.searchIcon} />
        </Link>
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
  searchIcon: {
    width: 25,
    height: 25,
  },
});
