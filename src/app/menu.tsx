import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import {
  fetchWeekMenus,
  readCachedWeekMenus,
  todayInSaoPaulo,
  type Meal,
  type RestaurantDay,
  type WeekMenus,
} from '@/lib/menus';

// Tela provisória: mostra tudo o que o backend entrega, sem identidade visual.
// A lógica está em src/lib/menus.ts; quando o design chegar, só esta tela muda.

const page: PageInfo = {
  title: 'Cardápio',
  description: 'Cardápio dos bandejões da Cidade Universitária, atualizado a partir da USP.',
};

export const generateMetadata = () => pageMetadata(page);

const mealNames: Record<Meal, string> = { lunch: 'Almoço', dinner: 'Jantar' };

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; week: WeekMenus; offline: boolean };

export default function MenuScreen() {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let fresh = false;
    // Mostra a cópia guardada na hora e troca pela versão do banco quando ela chega.
    readCachedWeekMenus().then((cached) => {
      if (active && !fresh && cached) setState({ status: 'ready', week: cached, offline: false });
    });
    fetchWeekMenus()
      .then((week) => {
        fresh = true;
        if (active) setState({ status: 'ready', week, offline: false });
      })
      .catch(async () => {
        const cached = await readCachedWeekMenus();
        if (!active) return;
        setState(cached ? { status: 'ready', week: cached, offline: true } : { status: 'error' });
      });
    return () => {
      active = false;
    };
  }, []);

  const days = state.status === 'ready' ? state.week.days : [];
  const day = days.find((item) => item.date === selectedDate) ?? days[0];

  return (
    <Screen>
      <PageHead title={page.title} />
      <ThemedText type="title" role="heading" aria-level={1}>
        Cardápio
      </ThemedText>

      {state.status === 'loading' && <ActivityIndicator accessibilityLabel="Carregando" />}
      {state.status === 'error' && (
        <ThemedText>Não foi possível carregar o cardápio. Tente de novo mais tarde.</ThemedText>
      )}
      {state.status === 'ready' && state.offline && (
        <ThemedText themeColor="textSecondary">
          Sem conexão: mostrando o cardápio salvo neste aparelho.
        </ThemedText>
      )}
      {state.status === 'ready' && days.length === 0 && (
        <ThemedText>A USP ainda não publicou o cardápio dos próximos dias.</ThemedText>
      )}

      {days.length > 0 && (
        <View style={styles.days} role="tablist" aria-label="Dia">
          {days.map((item) => {
            const selected = item.date === day?.date;
            return (
              <Pressable
                key={item.date}
                role="tab"
                aria-selected={selected}
                onPress={() => setSelectedDate(item.date)}>
                <ThemedView
                  type={selected ? 'backgroundSelected' : 'backgroundElement'}
                  style={styles.day}>
                  <ThemedText type="small" themeColor={selected ? 'text' : 'textSecondary'}>
                    {dayLabel(item.date)}
                  </ThemedText>
                </ThemedView>
              </Pressable>
            );
          })}
        </View>
      )}

      {day?.restaurants.map((restaurant) => (
        <RestaurantMenu key={restaurant.restaurantId} restaurant={restaurant} />
      ))}

      {state.status === 'ready' && state.week.checkedAt && (
        <ThemedText type="small" themeColor="textSecondary">
          Conferido na USP em {formatDateTime(state.week.checkedAt)}.
        </ThemedText>
      )}
    </Screen>
  );
}

function RestaurantMenu({ restaurant }: { restaurant: RestaurantDay }) {
  return (
    <View style={styles.restaurant}>
      <ThemedText type="subtitle" role="heading" aria-level={2}>
        {restaurant.name}
      </ThemedText>
      {restaurant.meals.length === 0 && (
        <ThemedText themeColor="textSecondary">Sem cardápio publicado para este dia.</ThemedText>
      )}
      {restaurant.meals.map((meal) => (
        <View key={meal.meal} style={styles.meal}>
          <ThemedText type="smallBold" role="heading" aria-level={3}>
            {mealNames[meal.meal]}
          </ThemedText>
          {meal.isClosed ? (
            <ThemedText themeColor="textSecondary">Fechado</ThemedText>
          ) : (
            <View role="list">
              {meal.items.map((item, index) => (
                <ThemedText key={index} role="listitem">
                  {item}
                </ThemedText>
              ))}
            </View>
          )}
          {meal.calories !== null && (
            <ThemedText type="small" themeColor="textSecondary">
              {meal.calories} kcal
            </ThemedText>
          )}
          {meal.note && (
            <ThemedText type="small" themeColor="textSecondary">
              {meal.note}
            </ThemedText>
          )}
        </View>
      ))}
      {restaurant.weekNote && (
        <ThemedText type="small" themeColor="textSecondary">
          {restaurant.weekNote}
        </ThemedText>
      )}
    </View>
  );
}

// "Hoje", "Amanhã" ou o dia da semana com a data: "sáb., 20/12".
function dayLabel(date: string) {
  const today = todayInSaoPaulo();
  const tomorrow = todayInSaoPaulo(new Date(Date.now() + 24 * 60 * 60 * 1000));
  if (date === today) return 'Hoje';
  if (date === tomorrow) return 'Amanhã';
  // Meio-dia em UTC evita que o fuso mude o dia.
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
}

function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso));
}

const styles = StyleSheet.create({
  days: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  day: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  restaurant: {
    gap: Spacing.two,
  },
  meal: {
    gap: Spacing.half,
  },
});
