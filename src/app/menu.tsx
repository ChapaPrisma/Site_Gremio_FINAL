import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { food } from '@/art/food';
import { cook } from '@/art/people';
import { Art } from '@/components/art';
import { Chip, ChipGroup } from '@/components/chip';
import { CampusMap } from '@/components/campus-map';
import { DataStatus } from '@/components/data-status';
import { Knockout, type Contender } from '@/components/knockout';
import { PageHead, pageMetadata, type PageInfo } from '@/components/page-head';
import { Screen, type ScreenScroll } from '@/components/screen';
import { Section } from '@/components/section';
import { TextLink } from '@/components/text-link';
import { ThemedText } from '@/components/themed-text';
import { Tray } from '@/components/tray';
import { Fonts, SceneColors, Spacing } from '@/constants/theme';
import { useCachedData } from '@/hooks/use-cached-data';
import { useTheme } from '@/hooks/use-theme';
import { distanceLabel, walkingRoutesFrom } from '@/lib/campus-routes';
import { restaurantPlaceId, restaurantPlaces } from '@/lib/campus-scene/places';
import { longDay, shortDay, todayInSaoPaulo } from '@/lib/calendar';
import {
  fetchWeekMenus,
  mealNames,
  nextMeal,
  openMeal,
  readCachedWeekMenus,
  type Meal,
  type MenuDay,
  type RestaurantDay,
} from '@/lib/menus';
import { bienio } from '@/lib/poli-buildings';
import { formatTime, joinNames, nowInSaoPaulo } from '@/lib/restaurants-now';
import { focusView, scrollToView } from '@/lib/scroll-to-view';
import { orLabel, trayOf } from '@/lib/tray';
import { webClass } from '@/lib/web-class';

// Um bandejão, um dia e uma refeição por vez, na bandeja; os outros três, logo abaixo. A lógica
// está em src/lib/menus.ts e src/lib/tray.ts. A escolha fica no endereço (day, meal, restaurant):
// dá para mandar o link de um prato, e o Início abre esta tela já no almoço ou jantar tocado.

const page: PageInfo = {
  title: 'Cardápio',
  description: 'Cardápio dos bandejões da Cidade Universitária, atualizado a partir da USP.',
};

export const generateMetadata = () => pageMetadata(page);

const meals: Meal[] = ['lunch', 'dinner'];
// Depois deste horário, o cardápio de hoje abre no jantar.
const lunchEnds = 14 * 60;

export default function MenuScreen() {
  const state = useCachedData(fetchWeekMenus, readCachedWeekMenus);
  const params = useLocalSearchParams<{ day?: string; meal?: string; restaurant?: string }>();
  const scroll = useRef<ScreenScroll>(null);
  const served = useRef<ComponentRef<typeof View>>(null);

  const days = state.status === 'ready' ? state.data.days : [];
  const today = todayInSaoPaulo();
  const day = days.find((item) => item.date === params.day) ?? days[0];
  const meal = mealParam(params.meal) ?? defaultMeal(day, today);
  const restaurant =
    day?.restaurants.find((item) => String(item.restaurantId) === params.restaurant) ??
    day?.restaurants.find((item) => openMeal(item, meal)) ??
    day?.restaurants[0];

  const next = day && nextMeal(days, day.date);

  const choose = (change: { day?: string; meal?: Meal; restaurant?: string }) =>
    router.setParams(change);

  // Escolhido longe da bandeja (os outros bandejões, o mata-mata): a tela volta até ela, e o leitor
  // de tela também.
  function showOnTray(change: Parameters<typeof choose>[0]) {
    choose(change);
    setTimeout(() => {
      if (!served.current || !scroll.current) return;
      scrollToView(scroll.current, served.current, 'start');
      focusView(served.current);
    }, 50);
  }

  return (
    <Screen title="Cardápio" cover="buffet" scrollRef={scroll}>
      <PageHead title={page.title} />
      <Section tone="yellow">
        <DataStatus
          state={state}
          error="Não foi possível carregar o cardápio."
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
                    onPress={() => choose({ day: item.date })}>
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
              ref={served}
              checkedAt={state.status === 'ready' ? state.data.checkedAt : null}
              next={
                next && {
                  label: `${mealNames[next.meal]} ${longDay(next.date, today)}: ${joinNames(next.restaurants.map((item) => item.name))}`,
                  onPress: () =>
                    choose({
                      day: next.date,
                      meal: next.meal,
                      restaurant: String(next.restaurants[0].restaurantId),
                    }),
                }
              }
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
                  onPress={() => showOnTray({ restaurant: String(item.restaurantId) })}
                />
              ))}
          </View>
        </Section>
      )}

      {restaurant && <WayThere id={restaurant.restaurantId} name={restaurant.name} />}

      <Knockout
        tone="ice"
        title="Mata-mata da semana"
        description="Não sabe em que dia ir? Escolha entre dois pratos até sobrar um, ou pare quando quiser. No fim, você vê onde e quando ele sai."
        contenders={weekDishes(days)}
        drawn={8}
        remainingHint="Qualquer um destes serve. Veja onde e quando cada um sai e escolha pelo dia ou pelo bandejão."
        renderDetails={(dish) => (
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
                const [{ date, meal, restaurantId }] = dish.servings;
                showOnTray({ day: date, meal, restaurant: String(restaurantId) });
              }}>
              Ver na bandeja
            </Chip>
          </>
        )}
      />
    </Screen>
  );
}

// O caminho a pé do Biênio até o bandejão escolhido. Outra saída, só na maquete.
function WayThere({ id, name }: { id: number; name: string }) {
  const place = restaurantPlaces.find((item) => item.id === id);
  const route = useMemo(
    () => (place ? walkingRoutesFrom(bienio.position)?.(place.position) : null),
    [place],
  );
  if (!place || !route) return null;
  return (
    <Section title={`Como chegar ao bandejão ${name}`}>
      <View style={styles.way}>
        <View style={styles.wayText}>
          <ThemedText type="lead">{route.minutes} min a pé do Biênio</ThemedText>
          <ThemedText>
            São {distanceLabel(route.meters)}, sem contar as subidas. Na maquete do campus dá para
            sair de qualquer outro ponto.
          </ThemedText>
          <TextLink
            href={{ pathname: '/guide/campus', params: { to: restaurantPlaceId(id) } }}
            type="strong">
            Ver o caminho em 3D
          </TextLink>
        </View>
        <View style={styles.wayMap}>
          <CampusMap
            accessibilityLabel={`Mapa do caminho a pé do Biênio até o bandejão ${name}`}
            height={300}
            lines={[{ id: 'walk', segments: [route.points], color: SceneColors.walk, width: 5 }]}
            markers={[
              {
                id: 'bienio',
                position: bienio.position,
                label: bienio.name,
                color: SceneColors.walk,
                size: 8,
                showLabel: true,
              },
              {
                id: 'restaurant',
                position: place.position,
                label: `Bandejão ${name}`,
                color: SceneColors.restaurantOpen,
                size: 8,
                showLabel: true,
              },
            ]}
            fitTo={route.points}
          />
        </View>
      </View>
    </Section>
  );
}

// O bandejão escolhido: a bandeja, ou a cozinheira de mãos vazias quando não há refeição.
function Served({
  restaurant,
  meal,
  when,
  checkedAt,
  next,
  ref,
}: {
  restaurant: RestaurantDay;
  meal: Meal;
  when: string;
  checkedAt: string | null;
  // A próxima refeição servida, para quando não há nada na escolhida.
  next?: { label: string; onPress: () => void };
  ref: Ref<ComponentRef<typeof View>>;
}) {
  const theme = useTheme();
  const menu = openMeal(restaurant, meal);
  const published = restaurant.meals.some((item) => item.meal === meal);
  const notes = [menu?.note, restaurant.weekNote].filter(
    (note) => note !== null && note !== undefined,
  );

  return (
    <>
      <View ref={ref} tabIndex={-1} style={[styles.servedTitle, webClass('focus-target')]}>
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
          <Art svg={cook} style={[styles.cook, webClass('figure')]} />
          <View style={styles.closedText}>
            <ThemedText style={styles.closedTitle} themeColor="heading">
              {published
                ? `${restaurant.name}: sem ${mealNames[meal].toLowerCase()} neste dia.`
                : `${restaurant.name}: a USP não publicou o ${mealNames[meal].toLowerCase()} deste dia.`}
            </ThemedText>
            {next ? (
              <>
                <ThemedText>O próximo cardápio publicado:</ThemedText>
                <ChipGroup>
                  <Chip role="button" onPress={next.onPress}>
                    {next.label}
                  </Chip>
                </ChipGroup>
              </>
            ) : (
              <ThemedText>Escolha outro bandejão, outro dia ou a outra refeição.</ThemedText>
            )}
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
              {trayOf(menu.items) && 'Acompanha minipão e refresco. Os desenhos são ilustrativos. '}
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
      {menu && (
        <ThemedText type="bold" themeColor="link" style={styles.otherLink}>
          Ver na bandeja
        </ThemedText>
      )}
    </Pressable>
  );
}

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
  way: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.five,
    rowGap: Spacing.three,
  },
  wayText: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 280,
    gap: Spacing.two,
  },
  wayMap: {
    flexGrow: 2,
    flexShrink: 1,
    flexBasis: 320,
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
  otherLink: {
    textDecorationLine: 'underline',
  },
  pressed: {
    opacity: 0.6,
  },
});
