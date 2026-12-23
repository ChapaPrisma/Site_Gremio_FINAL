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

import { SHOW_FUJAS } from '@/constants/flags';
import { MaxContentWidth, Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

// Web: barra de navegação no topo, como num site. O celular usa app-tabs.tsx.
export default function AppTabs() {
  return (
    <Tabs style={styles.root}>
      <TabList asChild>
        <Header>
          <TabTrigger name="index" href="/" asChild>
            <NavLink>Início</NavLink>
          </TabTrigger>
          <TabTrigger name="menu" href="/menu" asChild>
            <NavLink>Cardápio</NavLink>
          </TabTrigger>
          {SHOW_FUJAS && (
            <TabTrigger name="fujas" href="/fujas" asChild>
              <NavLink>Fujas</NavLink>
            </TabTrigger>
          )}
          <TabTrigger name="agenda" href="/agenda" asChild>
            <NavLink>Agenda</NavLink>
          </TabTrigger>
          <TabTrigger name="guide" href="/guide" asChild>
            <NavLink>Guia</NavLink>
          </TabTrigger>
        </Header>
      </TabList>
      <TabSlot style={styles.slot} />
    </Tabs>
  );
}

type NavLinkProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<ComponentProps<typeof Pressable>, 'ref'>;

function NavLink({ children, isFocused, ...props }: NavLinkProps) {
  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView type={isFocused ? 'backgroundSelected' : 'backgroundElement'} style={styles.link}>
        <ThemedText type="small" themeColor={isFocused ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

function Header(props: TabListProps) {
  return (
    <ThemedView type="backgroundElement" style={styles.header}>
      <View {...props} role="navigation" style={styles.headerInner}>
        <ThemedText type="smallBold" style={styles.brand}>
          Grêmio Politécnico
        </ThemedText>
        {props.children}
      </View>
    </ThemedView>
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
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
  },
  headerInner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.two,
  },
  brand: {
    marginRight: 'auto',
  },
  pressed: {
    opacity: 0.7,
  },
  link: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
});
