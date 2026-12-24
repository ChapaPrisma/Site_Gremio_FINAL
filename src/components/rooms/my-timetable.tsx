import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { ThemedText } from '@/components/themed-text';
import { MaxTextWidth, Spacing } from '@/constants/theme';
import { canPrint, printPage } from '@/lib/print';
import { canSaveFile, saveFile } from '@/lib/save-file';
import { shareLink, timetableLink } from '@/lib/share-link';
import {
  buildTimetableIcs,
  encodeTimetable,
  timetableBlocks,
  weeklyMinutes,
  type Room,
  type Subject,
} from '@/lib/timetable';

import { TimetableDays } from './timetable-days';

// "Minha grade": fica só neste aparelho, sem servidor. Sai daqui pelo link (a grade vai no próprio
// endereço), pelo arquivo .ics (aulas semanais) e pela versão para imprimir ou salvar em PDF. Na
// impressão sai só o bloco timetable-print (resumo e aulas por dia); o resto da página fica de
// fora (src/global.css).
export function MyTimetable({
  keys,
  shared,
  subjects,
  rooms,
  today,
  onRemove,
  onClear,
  onAdoptShared,
  onLeaveShared,
}: {
  keys: string[];
  // A grade veio de um link de outra pessoa.
  shared: boolean;
  subjects: Map<string, Subject>;
  rooms: Map<number, Room>;
  today: string;
  onRemove: (key: string) => void;
  onClear: () => void;
  onAdoptShared: () => void;
  onLeaveShared: () => void;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const { blocks, missing } = timetableBlocks(keys, subjects);
  const minutes = weeklyMinutes(blocks);
  const count = keys.length - missing.length;
  const link = timetableLink(encodeTimetable(keys));

  async function share() {
    const result = await shareLink(link);
    setMessage(
      result === 'copied'
        ? `Link copiado. Quem abrir vê esta grade, com as salas: ${link}`
        : result === 'failed'
          ? `Copie o link: ${link}`
          : null,
    );
  }

  function exportIcs() {
    saveFile(
      'minha-grade-poli.ics',
      buildTimetableIcs(blocks, rooms, today),
      'text/calendar;charset=utf-8',
    );
    setMessage(
      blocks.every((block) => block.endsOn)
        ? 'O arquivo minha-grade-poli.ics foi baixado. Abra-o no celular ou importe no Google Agenda (Configurações, Importar). Cada aula se repete toda semana até o último dia de aula da turma no JupiterWeb.'
        : 'O arquivo minha-grade-poli.ics foi baixado. Abra-o no celular ou importe no Google Agenda (Configurações, Importar). Cada aula se repete toda semana; as turmas sem data de fim no JupiterWeb não param sozinhas: no fim do semestre, apague a série numa das aulas.',
    );
  }

  return (
    <View style={styles.section}>
      {shared ? (
        <View style={styles.box}>
          <ThemedText type="heading">
            Esta grade veio de um link. Ela não substitui a sua até você pedir.
          </ThemedText>
          <View style={styles.chips}>
            <Chip role="button" onPress={onAdoptShared}>
              Usar como a minha grade
            </Chip>
            <Chip role="button" onPress={onLeaveShared}>
              Voltar para a minha
            </Chip>
          </View>
        </View>
      ) : (
        <ThemedText style={styles.intro}>
          As turmas que você escolher aparecem aqui, com a sala de cada aula. A grade fica salva só
          neste aparelho.
        </ThemedText>
      )}

      {keys.length === 0 ? (
        <ThemedText type="heading" style={styles.intro}>
          Sua grade está vazia. Procure a disciplina em &quot;Onde é a minha aula&quot; ou use o
          montador.
        </ThemedText>
      ) : (
        <>
          <View nativeID="timetable-print" style={styles.section}>
            <ThemedText>
              {count} {count === 1 ? 'turma' : 'turmas'}, {Math.floor(minutes / 60)}h
              {minutes % 60 ? String(minutes % 60).padStart(2, '0') : ''} de aula por semana.
              {blocks.some((block) => block.conflict)
                ? ' Há aulas com choque de horário.'
                : ''}{' '}
              Salas segundo o USPolis: confira antes da primeira aula.
            </ThemedText>
            {missing.length > 0 && (
              <ThemedText>
                Fora das turmas deste semestre:{' '}
                {missing.map((key) => key.replace('|', ', turma ')).join('; ')}.
              </ThemedText>
            )}
            <TimetableDays blocks={blocks} rooms={rooms} />
          </View>

          {!shared && (
            <View style={styles.list}>
              {keys.map((key) => {
                const [code, section] = key.split('|');
                return (
                  <View key={key} style={styles.row}>
                    <ThemedText style={styles.grow}>
                      {code} {subjects.get(code)?.name}, turma {section}
                    </ThemedText>
                    <Chip
                      role="button"
                      label={`Tirar ${code} da grade`}
                      onPress={() => onRemove(key)}>
                      Tirar
                    </Chip>
                  </View>
                );
              })}
            </View>
          )}

          <View style={styles.chips}>
            <Chip role="button" onPress={share}>
              Compartilhar o link
            </Chip>
            {canSaveFile && blocks.length > 0 && (
              <Chip role="button" onPress={exportIcs}>
                Baixar para o calendário (.ics)
              </Chip>
            )}
            {canPrint && (
              <Chip role="button" onPress={printPage}>
                Imprimir ou salvar em PDF
              </Chip>
            )}
            {!shared && (
              <Chip
                role="button"
                onPress={() => {
                  onClear();
                  setMessage(null);
                }}>
                Limpar a grade
              </Chip>
            )}
          </View>
          {message && (
            <ThemedText aria-live="polite" selectable style={styles.intro}>
              {message}
            </ThemedText>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.three,
  },
  intro: {
    maxWidth: MaxTextWidth,
  },
  box: {
    gap: Spacing.two,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  list: {
    gap: Spacing.two,
    maxWidth: 720,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  grow: {
    flex: 1,
  },
});
