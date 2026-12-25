import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { icon } from '@/art/icons';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { Chip, ChipGroup } from '@/components/chip';
import { Dialog } from '@/components/dialog';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { TrackMark } from '@/components/track-mark';
import { Spacing, TouchTarget } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { normalize } from '@/lib/search';
import { trackKinds, withLevel, type Following, type Level, type Track } from '@/lib/tracks';
import { webClass } from '@/lib/web-class';

const levels: { level: Level | null; name: string }[] = [
  { level: null, name: 'Não' },
  { level: 'discreet', name: 'Discreto' },
  { level: 'important', name: 'Importante' },
];

// "O que acompanhar": as trilhas por tipo, que abrem e fecham, com uma busca. Vale na hora.
export function TrackPicker({
  tracks,
  counts,
  following,
  onChange,
  onClose,
}: {
  tracks: Track[];
  // Quantas datas cada trilha tem.
  counts: ReadonlyMap<string, number>;
  following: Following;
  onChange: (next: Following) => void;
  onClose: () => void;
}) {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>('usp');
  const words = normalize(query).split(' ').filter(Boolean);
  const matches = ({ name, detail = '' }: Track) =>
    words.every((word) => normalize(`${name} ${detail}`).includes(word));
  const groups = trackKinds
    .map((group) => ({
      ...group,
      all: tracks.filter(({ kind }) => kind === group.kind),
    }))
    .map((group) => ({ ...group, found: group.all.filter(matches) }))
    .filter(({ found }) => found.length > 0);

  return (
    <Dialog
      title="O que acompanhar"
      onClose={onClose}
      footer={<Button onPress={onClose}>Pronto</Button>}>
      <ThemedText>
        <ThemedText type="bold">Importante</ThemedText> aparece com o logo no dia e leva alarme para
        o calendário do celular. <ThemedText type="bold">Discreto</ThemedText> é só um ponto no dia.
        A escolha fica guardada neste aparelho.
      </ThemedText>
      <TextField
        label="Procurar"
        placeholder="Remo, Poli Júnior, elétrica"
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />
      {groups.length === 0 && <ThemedText type="bold">Nenhuma trilha com esse nome.</ThemedText>}
      {groups.map(({ kind, name, detail, all, found }) => {
        const followed = all.filter(({ id }) => following.levels[id]).length;
        const isOpen = words.length > 0 || open === kind;
        return (
          <View key={kind} style={[styles.group, { borderColor: theme.border }]}>
            <Pressable
              role="button"
              aria-expanded={isOpen}
              onPress={() => setOpen(isOpen ? null : kind)}
              style={[styles.head, webClass('row-button')]}>
              <View style={styles.headText}>
                <ThemedText type="heading" style={webClass('row-button-title')}>
                  {name}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {followed > 0 ? `Você acompanha ${followed} de ${all.length}` : detail}
                </ThemedText>
              </View>
              <Art
                svg={icon(isOpen ? 'minus' : 'plus')}
                color={theme.link}
                style={styles.headIcon}
              />
            </Pressable>
            {isOpen && (
              <View role="list">
                {found.map((track) => {
                  const count = counts.get(track.id) ?? 0;
                  const current = following.levels[track.id] ?? null;
                  return (
                    <View
                      key={track.id}
                      role="listitem"
                      style={[styles.track, { borderColor: theme.backgroundSelected }]}>
                      <TrackMark track={track} style={styles.mark} />
                      <View style={styles.trackText}>
                        <ThemedText type="bold">{track.name}</ThemedText>
                        <ThemedText type="small" themeColor="textSecondary">
                          {track.detail && `${track.detail}. `}
                          {count === 0
                            ? 'Sem datas ainda'
                            : `${count} ${count === 1 ? 'data' : 'datas'}`}
                        </ThemedText>
                        <ChipGroup role="radiogroup" label={track.name}>
                          {levels.map(({ level, name: levelName }) => (
                            <Chip
                              key={levelName}
                              role="radio"
                              selected={current === level}
                              onPress={() => onChange(withLevel(following, track.id, level))}>
                              {levelName}
                            </Chip>
                          ))}
                        </ChipGroup>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  group: {
    borderTopWidth: 3,
  },
  head: {
    minHeight: TouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  headText: {
    flex: 1,
  },
  headIcon: {
    width: 24,
    height: 24,
  },
  track: {
    flexDirection: 'row',
    gap: 14,
    borderTopWidth: 1,
    paddingVertical: 12,
  },
  mark: {
    width: 44,
    height: 44,
  },
  trackText: {
    flex: 1,
    gap: 6,
  },
});
