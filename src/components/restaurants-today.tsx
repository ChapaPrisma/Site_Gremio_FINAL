import { StyleSheet, View } from 'react-native';

import { cook, queue } from '@/art/people';
import { Spacing } from '@/constants/theme';
import { useCachedData, type CachedData } from '@/hooks/use-cached-data';
import { longDay } from '@/lib/calendar';
import { fetchWeekMenus, mealNames, nextMeal, openMeal, readCachedWeekMenus } from '@/lib/menus';
import {
  headline,
  joinNames,
  mealSlots,
  type RestaurantHours,
  type SaoPauloNow,
} from '@/lib/restaurants-now';
import { mainDish } from '@/lib/tray';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { DataStatus } from './data-status';
import { MealTimeline } from './meal-timeline';
import { Section } from './section';
import { TextLink } from './text-link';
import { ThemedText } from './themed-text';

// O dia dos bandejões na área do aluno: a linha do tempo e a fila.
export function RestaurantsToday({
  state,
  now,
}: {
  state: CachedData<RestaurantHours[]>;
  now: SaoPauloNow | null;
}) {
  const restaurants = state.status === 'ready' ? state.data : [];
  const slots = now ? restaurants.flatMap((restaurant) => mealSlots(restaurant, now)) : [];
  const serving = slots.length > 0;
  const over = now && state.status === 'ready' && slots.every((slot) => slot.closes <= now.minutes);

  return (
    <Section title="Bandejões hoje">
      <DataStatus
        state={state}
        error="Não foi possível carregar os bandejões."
        offline="Sem conexão: mostrando os horários salvos neste aparelho."
      />
      {now && restaurants.length > 0 && !over && (
        <MealTimeline restaurants={restaurants} now={now} />
      )}
      {over && (
        <>
          <ThemedText type="heading">{headline(restaurants, now)}</ThemedText>
          <NextMeal today={now.date} />
        </>
      )}
      {/* Só depois dos bandejões: antes, este bloco subiria na tela quando eles chegassem. */}
      {now && state.status !== 'loading' && (
        <View style={[styles.below, webClass('home-below')]}>
          <ThemedText type="small" themeColor="textSecondary" style={styles.notes}>
            Horários de dias letivos [A CONFERIR: horários do site antigo]. Em feriados e férias,
            vale o que a USP publica. A semana inteira está no{' '}
            <TextLink href="/menu">Cardápio</TextLink>.
          </ThemedText>
          {/* A fila anda em cima da faixa amarela de baixo. Num dia sem bandejão, só a cozinheira. */}
          {state.status === 'ready' && (
            <Art
              svg={serving ? line : cook}
              style={[serving ? styles.queue : styles.cook, webClass('figure')]}
            />
          )}
        </View>
      )}
    </Section>
  );
}

const line = queue();

// Quando não há mais nada para hoje: onde e quando é a próxima refeição.
function NextMeal({ today }: { today: string }) {
  const state = useCachedData(fetchWeekMenus, readCachedWeekMenus);
  const next = state.status === 'ready' ? nextMeal(state.data.days, today) : undefined;
  if (!next) return null;
  const [first] = next.restaurants;
  return (
    <ThemedText type="lead">
      Próximo {mealNames[next.meal].toLowerCase()}: {longDay(next.date, today)} (
      {joinNames(next.restaurants.map((restaurant) => restaurant.name))}).{' '}
      <TextLink
        href={{
          pathname: '/menu',
          params: { day: next.date, meal: next.meal, restaurant: String(first.restaurantId) },
        }}>
        {mainDish(openMeal(first, next.meal)?.items ?? [])}
      </TextLink>
    </ThemedText>
  );
}

const styles = StyleSheet.create({
  below: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: Spacing.five,
    rowGap: Spacing.four,
    marginTop: Spacing.three,
    marginBottom: -44,
  },
  notes: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 420,
    maxWidth: 620,
    paddingBottom: 38,
  },
  queue: {
    width: '100%',
    maxWidth: 440,
    aspectRatio: 440 / 124,
  },
  cook: {
    width: 140,
    height: 180,
  },
});
