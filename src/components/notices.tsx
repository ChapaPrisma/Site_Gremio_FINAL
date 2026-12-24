import type { Href } from 'expo-router';
import { View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { activeNotices, fetchNotices, readCachedNotices } from '@/lib/notices';

import { Section } from './section';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

// Avisos do Grêmio que ainda valem. Sem nenhum, a seção não aparece.
export function Notices() {
  const state = useCachedData(fetchNotices, readCachedNotices);
  const notices = state.status === 'ready' ? activeNotices(state.data) : [];
  if (!notices.length) return null;

  return (
    <Section tone="ice" title="Avisos" split>
      {notices.map((notice) => (
        <View key={notice.id} style={{ gap: Spacing.one }}>
          <ThemedText type="heading" role="heading" aria-level={3}>
            {notice.title}
          </ThemedText>
          {notice.body && <ThemedText>{notice.body}</ThemedText>}
          {notice.linkUrl && (
            <TextLink href={notice.linkUrl as Href} type="strong">
              Mais informações
            </TextLink>
          )}
        </View>
      ))}
    </Section>
  );
}
