import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  formatTime,
  mealSlots,
  restaurantNow,
  type Meal,
  type MealSlot,
  type RestaurantHours,
  type SaoPauloNow,
} from '@/lib/restaurants-now';
import { mainDish } from '@/lib/tray';
import { webClass } from '@/lib/web-class';

import { ThemedText } from './themed-text';

// O dia dos bandejões, das 6h às 21h: uma faixa por restaurante, com cada refeição no seu horário e
// um traço em "agora". No celular o nome e o prato ficam em cima da faixa. Num dia em que ninguém
// abre, só a situação de cada um.

const start = 6 * 60;
const end = 21 * 60;
const at = (minutes: number) =>
  `${(Math.min(Math.max(minutes, start), end) - start) / ((end - start) / 100)}%` as const;
const hours = [6, 8, 10, 14, 16, 18, 20];
const mealNames: Record<Meal, string> = {
  breakfast: 'Café da manhã',
  lunch: 'Almoço',
  dinner: 'Jantar',
};

export function MealTimeline({
  restaurants,
  now,
}: {
  restaurants: RestaurantHours[];
  now: SaoPauloNow;
}) {
  const theme = useTheme();
  const showNow = now.minutes >= start && now.minutes <= end;
  if (!restaurants.some((restaurant) => mealSlots(restaurant, now).length > 0)) {
    return (
      <View role="list" style={styles.closed}>
        {restaurants.map((restaurant) => (
          <ThemedText key={restaurant.id} role="listitem" type="lead">
            <ThemedText type="lead" style={styles.closedName}>
              {restaurant.name}:{' '}
            </ThemedText>
            {restaurantNow(restaurant, now).status}
          </ThemedText>
        ))}
      </View>
    );
  }
  return (
    <View style={[styles.root, webClass('tl')]}>
      <View aria-hidden pointerEvents="none" style={[styles.scale, webClass('tl-scale')]}>
        {hours
          // A hora que ficaria embaixo da etiqueta "Agora" não aparece.
          .filter((hour) => !showNow || Math.abs(hour * 60 - now.minutes) > 85)
          .map((hour) => (
            <ThemedText
              key={hour}
              type="small"
              themeColor="textSecondary"
              style={[
                styles.hour,
                { left: at(hour * 60) },
                webClass('tl-hour', hour % 4 === 2 && 'tl-minor'),
              ]}>
              {hour}h
            </ThemedText>
          ))}
        {showNow && (
          <View style={[styles.now, { left: at(now.minutes), backgroundColor: theme.accent }]}>
            <View style={[styles.nowLabel, { backgroundColor: theme.accent }]}>
              <ThemedText type="smallBold" themeColor="onAccent" style={styles.nowText}>
                Agora, {formatTime(now.minutes)}
              </ThemedText>
            </View>
          </View>
        )}
      </View>
      <View role="list" style={styles.rows}>
        {restaurants.map((restaurant) => (
          <Row key={restaurant.id} restaurant={restaurant} now={now} />
        ))}
      </View>
    </View>
  );
}

function Row({ restaurant, now }: { restaurant: RestaurantHours; now: SaoPauloNow }) {
  const theme = useTheme();
  const status = restaurantNow(restaurant, now);
  const slots = mealSlots(restaurant, now);
  return (
    <View role="listitem" style={[styles.row, webClass('tl-row')]}>
      <View style={[styles.name, { backgroundColor: theme.background }, webClass('tl-name')]}>
        <ThemedText>
          <ThemedText type="bold">{restaurant.name}: </ThemedText>
          {status.status}
        </ThemedText>
        {status.dish.length > 0 && (
          <ThemedText type="small" themeColor="textSecondary" style={webClass('tl-dish')}>
            {mainDish(status.dish)}
          </ThemedText>
        )}
      </View>
      <View
        style={[styles.track, { backgroundColor: theme.backgroundElement }, webClass('tl-track')]}>
        {slots.map((slot) => (
          <Slot key={slot.meal} slot={slot} restaurant={restaurant} now={now} />
        ))}
      </View>
    </View>
  );
}

function Slot({
  slot,
  restaurant,
  now,
}: {
  slot: MealSlot;
  restaurant: RestaurantHours;
  now: SaoPauloNow;
}) {
  const theme = useTheme();
  const open = now.minutes >= slot.opens && now.minutes < slot.closes;
  const dish = slot.dish.length > 0 ? mainDish(slot.dish) : null;
  const time = `das ${formatTime(slot.opens)} às ${formatTime(slot.closes)}`;
  const box = [
    styles.slot,
    {
      left: at(slot.opens),
      right: `${100 - parseFloat(at(slot.closes))}%` as const,
      backgroundColor: open ? theme.selected : theme.backgroundSelected,
    },
    webClass('tl-slot'),
  ];
  const text = (
    <>
      <ThemedText
        type="smallBold"
        themeColor={open ? 'onSelected' : 'text'}
        style={[styles.meal, webClass('tl-slot-meal')]}>
        {slot.meal === 'breakfast' ? 'Café' : mealNames[slot.meal]}
      </ThemedText>
      <ThemedText
        numberOfLines={2}
        themeColor={open ? 'onSelected' : 'text'}
        style={[styles.slotText, webClass('tl-slot-text')]}>
        {dish ?? 'Café'}
      </ThemedText>
    </>
  );
  if (slot.meal === 'breakfast') {
    return (
      <View style={box} role="img" aria-label={`${mealNames.breakfast}, ${time}`}>
        {text}
      </View>
    );
  }
  return (
    <Link
      href={{
        pathname: '/menu',
        params: { day: now.date, meal: slot.meal, restaurant: String(restaurant.id) },
      }}
      aria-label={`${mealNames[slot.meal]}, ${restaurant.name}, ${time}: ${dish}`}
      style={box}>
      {text}
    </Link>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingTop: 42,
  },
  closed: {
    gap: Spacing.one,
  },
  closedName: {
    fontFamily: Fonts.bold,
  },
  scale: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  hour: {
    position: 'absolute',
    top: 6,
  },
  now: {
    position: 'absolute',
    top: 32,
    bottom: 0,
    width: 4,
    marginLeft: -2,
  },
  nowLabel: {
    position: 'absolute',
    bottom: '100%',
    left: -52,
    width: 108,
    paddingVertical: 5,
    alignItems: 'center',
  },
  nowText: {
    fontVariant: ['tabular-nums'],
  },
  rows: {
    gap: Spacing.three,
  },
  row: {
    gap: Spacing.one,
  },
  name: {
    alignSelf: 'flex-start',
    paddingRight: Spacing.two,
  },
  track: {
    height: 32,
  },
  slot: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: process.env.EXPO_OS === 'web' ? 12 : 0,
  },
  // Na faixa estreita do celular cabe só o nome da refeição.
  meal: {
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
  },
  // No app, o prato já está escrito em cima da faixa.
  slotText: {
    fontFamily: Fonts.semibold,
    fontSize: 15,
    lineHeight: 17,
    ...(process.env.EXPO_OS === 'web' ? {} : { display: 'none' }),
  },
});
