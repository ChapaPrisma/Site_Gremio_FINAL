import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { food } from '@/art/food';
import { cook } from '@/art/people';
import { Art } from '@/components/art';
import { Chip, ChipGroup } from '@/components/chip';
import { DataStatus } from '@/components/data-status';
import { Knockout, type Contender } from '@/components/knockout';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen, type ScreenScroll } from '@/components/screen';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Tray } from '@/components/tray';
import { Fonts, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import { daysBetween, todayInSaoPaulo, weekdays, weekdayOf } from '@/lib/calendar';
import {
  fetchWeekMenus,
  readCachedWeekMenus,
  type Meal,
  type MealMenu,
  type MenuDay,
  type RestaurantDay,
} from '@/lib/menus';
import { formatTime, nowInSaoPaulo } from '@/lib/restaurants-now';
import { orLabel, trayOf } from '@/lib/tray';
import { webClass } from '@/lib/web-class';

// Um bandejão, um dia e uma refeição por vez, na bandeja; os outros três, logo abaixo. A lógica
// está em src/lib/menus.ts e src/lib/tray.ts. O Início abre esta tela já no almoço ou jantar
// tocado, pelos parâmetros do endereço (day, meal, restaurant).

const page: PageInfo = {
  title: 'Cardápio',
  description: 'Cardápio dos bandejões da Cidade Universitária, atualizado a partir da USP.',
};

export const generateMetadata = () => pageMetadata(page);

const mealNames: Record<Meal, string> = { lunch: 'Almoço', dinner: 'Jantar' };
const meals: Meal[] = ['lunch', 'dinner'];
// Depois deste horário, o cardápio de hoje abre no jantar.
const lunchEnds = 14 * 60;

type Choice = { date?: string; meal?: Meal; restaurantId?: number };

export default function MenuScreen() {
  const state = useCachedData(fetchWeekMenus, readCachedWeekMenus);
  const params = useLocalSearchParams<{ day?: string; meal?: string; restaurant?: string }>();
  const [choice, setChoice] = useState<Choice>({});
  const scroll = useRef<ScreenScroll>(null);

  const days = state.status === 'ready' ? state.data.days : [];
  const today = todayInSaoPaulo();
  const day = days.find((item) => item.date === (choice.date ?? params.day)) ?? days[0];
  const meal = choice.meal ?? mealParam(params.meal) ?? defaultMeal(day, today);
  const wanted = choice.restaurantId ?? Number(params.restaurant);
  const restaurant =
    day?.restaurants.find((item) => item.restaurantId === wanted) ??
    day?.restaurants.find((item) => openMeal(item, meal)) ??
    day?.restaurants[0];

  const choose = (change: Choice) => setChoice((current) => ({ ...current, ...change }));

  return (
    <Screen title="Cardápio" scrollRef={scroll}>
      <PageHead title={page.title} />
      <Section tone="yellow">
        <DataStatus
          state={state}
          error="Não foi possível carregar o cardápio. Tente de novo mais tarde."
          offline="Sem conexão: mostrando o cardápio salvo neste aparelho."
        />
        {state.status === 'ready' && days.length === 0 && (
          <ThemedText type="lead">
            A USP ainda não publicou o cardápio dos próximos dias.
          </ThemedText>
        )}
        {day && restaurant && (
          <>
            <View style={styles.filters}>
              <ChipGroup role="tablist" label="Dia">
                {days.map((item) => (
                  <Chip
                    key={item.date}
                    role="tab"
                    selected={item.date === day.date}
                    detail={`${Number(item.date.slice(8))}/${item.date.slice(5, 7)}`}
                    onPress={() => choose({ date: item.date })}>
                    {shortDay(item.date, today)}
                  </Chip>
                ))}
              </ChipGroup>
              <ChipGroup role="radiogroup" label="Refeição">
                {meals.map((item) => (
                  <Chip
                    key={item}
                    role="radio"
                    selected={item === meal}
                    onPress={() => choose({ meal: item })}>
                    {mealNames[item]}
                  </Chip>
                ))}
              </ChipGroup>
            </View>
            <Served
              restaurant={restaurant}
              meal={meal}
              when={longDay(day.date, today)}
              checkedAt={state.status === 'ready' ? state.data.checkedAt : null}
            />
          </>
        )}
      </Section>

      {day && restaurant && (
        <Section title="Nos outros bandejões">
          <View style={styles.others}>
            {day.restaurants
              .filter((item) => item !== restaurant)
              .map((item) => (
                <Other
                  key={item.restaurantId}
                  restaurant={item}
                  meal={meal}
                  onPress={() => choose({ restaurantId: item.restaurantId })}
                />
              ))}
          </View>
        </Section>
      )}

      <Knockout
        tone="ice"
        title="Mata-mata da semana"
        description="Não sabe em que dia ir? Escolha entre dois pratos até sobrar um. No fim, você vê onde e quando ele sai."
        contenders={weekDishes(days)}
        renderWinner={(dish) => (
          <>
            <View role="list">
              {dish.servings.map((serving) => (
                <ThemedText
                  key={`${serving.date}${serving.meal}${serving.restaurantId}`}
                  role="listitem">
                  {serving.name}: {mealNames[serving.meal].toLowerCase()},{' '}
                  {longDay(serving.date, today)}
                </ThemedText>
              ))}
            </View>
            <Chip
              role="button"
              onPress={() => {
                choose(dish.servings[0]);
                scroll.current?.scrollTo({ y: 0, animated: true });
              }}>
              Ver na bandeja
            </Chip>
          </>
        )}
      />
    </Screen>
  );
}

// O bandejão escolhido: a bandeja, ou a cozinheira de mãos vazias quando não há refeição.
function Served({
  restaurant,
  meal,
  when,
  checkedAt,
}: {
  restaurant: RestaurantDay;
  meal: Meal;
  when: string;
  checkedAt: string | null;
}) {
  const theme = useTheme();
  const menu = openMeal(restaurant, meal);
  const published = restaurant.meals.some((item) => item.meal === meal);
  const notes = [menu?.note, restaurant.weekNote].filter(
    (note) => note !== null && note !== undefined,
  );

  return (
    <>
      <View style={styles.servedTitle}>
        <ThemedText type="subtitle" role="heading" aria-level={2}>
          {restaurant.name}
        </ThemedText>
        <ThemedText type="bold">
          {mealNames[meal]}, {when}
          {menu?.opens && menu.closes && `, das ${clock(menu.opens)} às ${clock(menu.closes)}`}
        </ThemedText>
      </View>
      {menu ? (
        <Tray items={menu.items} />
      ) : (
        <View style={[styles.closed, { backgroundColor: theme.backgroundElement }]}>
          <Art svg={cook} style={styles.cook} />
          <View style={styles.closedText}>
            <ThemedText style={styles.closedTitle} themeColor="heading">
              {published
                ? `${restaurant.name} não serve ${mealNames[meal].toLowerCase()} neste dia.`
                : `A USP não publicou o ${mealNames[meal].toLowerCase()} de ${restaurant.name} para este dia.`}
            </ThemedText>
            <ThemedText>Escolha outro bandejão, outro dia ou a outra refeição.</ThemedText>
          </View>
        </View>
      )}
      <View style={styles.notes}>
        {notes.map((note) => (
          <ThemedText key={note} type="small">
            {note}
          </ThemedText>
        ))}
        <ThemedText type="small">
          {menu && (
            <>
              {menu.calories !== null && `${menu.calories} kcal. `}
              {trayOf(menu.items) && 'Acompanha minipão. Os desenhos são ilustrativos. '}
            </>
          )}
          {checkedAt && `Conferido na USP em ${formatDateTime(checkedAt)}.`}
        </ThemedText>
      </View>
    </>
  );
}

function Other({
  restaurant,
  meal,
  onPress,
}: {
  restaurant: RestaurantDay;
  meal: Meal;
  onPress: () => void;
}) {
  const theme = useTheme();
  const menu = openMeal(restaurant, meal);
  const tray = menu && trayOf(menu.items);
  const published = restaurant.meals.some((item) => item.meal === meal);
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.other,
        { borderColor: theme.border },
        pressed && styles.pressed,
        webClass('row-button'),
      ]}>
      <ThemedText type="heading" role="heading" aria-level={3} style={webClass('row-button-title')}>
        {restaurant.name}
      </ThemedText>
      {menu ? (
        <>
          <ThemedText style={styles.otherDish}>
            {tray ? tray.main : menu.items.join(', ')}
          </ThemedText>
          {tray && <ThemedText themeColor="textSecondary">{orLabel(tray.vegetarian)}</ThemedText>}
        </>
      ) : (
        <ThemedText themeColor="textSecondary">
          {published ? 'Fechado' : 'Sem cardápio publicado'}
        </ThemedText>
      )}
    </Pressable>
  );
}

const openMeal = (restaurant: RestaurantDay, meal: Meal): MealMenu | undefined =>
  restaurant.meals.find((item) => item.meal === meal && !item.isClosed && item.items.length > 0);

const mealParam = (value?: string): Meal | undefined => meals.find((meal) => meal === value);

// Almoço, a não ser que ele já tenha passado hoje ou que o dia só tenha jantar.
function defaultMeal(day: MenuDay | undefined, today: string): Meal {
  const serves = (meal: Meal) => day?.restaurants.some((restaurant) => openMeal(restaurant, meal));
  if (!serves('dinner')) return 'lunch';
  const lunchIsOver = day?.date === today && nowInSaoPaulo().minutes >= lunchEnds;
  return lunchIsOver || !serves('lunch') ? 'dinner' : 'lunch';
}

type Serving = { restaurantId: number; name: string; date: string; meal: Meal };
type WeekDish = Contender & { servings: Serving[] };

// Os pratos dos próximos dias, cada um uma vez, com todos os lugares e dias em que ele sai.
function weekDishes(days: MenuDay[]): WeekDish[] {
  const dishes = new Map<string, WeekDish>();
  for (const { date, restaurants } of days) {
    for (const restaurant of restaurants) {
      for (const meal of meals) {
        const tray = trayOf(openMeal(restaurant, meal)?.items ?? []);
        if (!tray) continue;
        const dish = dishes.get(tray.main) ?? {
          key: tray.main,
          name: tray.main,
          detail: orLabel(tray.vegetarian),
          art: food('main', tray.main),
          servings: [],
        };
        dish.servings.push({
          restaurantId: restaurant.restaurantId,
          name: restaurant.name,
          date,
          meal,
        });
        dishes.set(tray.main, dish);
      }
    }
  }
  return [...dishes.values()];
}

// "Hoje", "Amanhã" ou o dia da semana, com a data embaixo.
function shortDay(date: string, today: string) {
  const days = daysBetween(today, date);
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Amanhã';
  const name = weekdays[weekdayOf(date)];
  return name[0].toUpperCase() + name.slice(1);
}

// "hoje", "amanhã" ou "segunda, 28/12", no meio de uma frase.
function longDay(date: string, today: string) {
  const day = shortDay(date, today).toLowerCase();
  return daysBetween(today, date) < 2
    ? day
    : `${day}, ${Number(date.slice(8))}/${date.slice(5, 7)}`;
}

function clock(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  return formatTime(hours * 60 + minutes);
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
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    columnGap: Spacing.four,
    rowGap: Spacing.three,
  },
  servedTitle: {
    gap: Spacing.half,
    marginTop: Spacing.two,
  },
  notes: {
    gap: Spacing.one,
  },
  closed: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    columnGap: 34,
    rowGap: Spacing.three,
    paddingHorizontal: 28,
    paddingTop: 28,
  },
  cook: {
    width: 132,
    height: 170,
  },
  closedText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 240,
    gap: Spacing.two,
    paddingBottom: 34,
  },
  closedTitle: {
    fontFamily: Fonts.heading,
    fontSize: 25,
    lineHeight: 29,
    letterSpacing: -0.5,
  },
  others: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.four,
  },
  other: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 260,
    borderTopWidth: 4,
    paddingTop: 14,
    gap: Spacing.one,
  },
  otherDish: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 25,
  },
  pressed: {
    opacity: 0.6,
  },
});
