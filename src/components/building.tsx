import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { food } from '@/art/food';
import { counter } from '@/art/building';
import { scenes, type SceneName } from '@/art/scenes';
import { BuildingColors, Fonts, SceneColors, Spacing } from '@/constants/theme';
import { useCachedData, type CachedData } from '@/hooks/use-cached-data';
import { useSaoPauloNow } from '@/hooks/use-sao-paulo-now';
import { fetchBusFrequencies, readCachedBusFrequencies } from '@/lib/buses';
import { countdown, upcoming, type CalendarEvent } from '@/lib/calendar';
import {
  formatTime,
  restaurantNow,
  type RestaurantHours,
  type SaoPauloNow,
} from '@/lib/restaurants-now';
import { skyAt } from '@/lib/campus-scene/sky';
import { useScrollMotion } from '@/lib/scroll-motion';
import type { MotionSetup } from '@/lib/scroll-motion.web';
import { mainDish } from '@/lib/tray';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { Chip } from './chip';
import { HourSlider } from './hour-slider';
import { SceneArt } from './scene';
import { ThemedText } from './themed-text';
import { Toned } from './toned';

// O Prédio: a área do aluno em corte. Cada cômodo é uma ferramenta, com o que ela diz agora na placa.
// O controle da hora muda o céu e mostra quais bandejões estarão abertos. As cenas são de src/art/.

const setup: MotionSetup = ({ gsap, root, scroller }) => {
  const bus = root.querySelector('.street-bus');
  const street = root.querySelector('.street');
  if (!bus || !street) return;
  gsap.fromTo(
    bus,
    { x: 0 },
    {
      x: () => Math.max(0, street.clientWidth - bus.clientWidth - 40) * 0.55,
      ease: 'none',
      scrollTrigger: {
        trigger: street,
        scroller,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    },
  );
};

// Quem fica até tarde: a oficina dos grupos e a quadra.
const lateRooms = new Set<SceneName>(['workshop', 'sports']);

export function Building({
  restaurants,
  events,
}: {
  restaurants: CachedData<RestaurantHours[]>;
  events: CachedData<CalendarEvent[]>;
}) {
  const now = useSaoPauloNow();
  // null: acompanha o relógio.
  const [chosen, setChosen] = useState<number | null>(null);
  const buses = useCachedData(fetchBusFrequencies, readCachedBusFrequencies);
  const ref = useScrollMotion(setup);

  const at = now && { ...now, minutes: chosen ?? now.minutes };
  const next =
    now && events.status === 'ready' ? upcoming(events.data, now.date).find(isImportant) : null;
  const line = buses.status === 'ready' ? buses.data.find((bus) => bus.frequency) : undefined;
  const { daylight, warmth } = at ? skyAt(at.date, at.minutes) : { daylight: 1, warmth: 0 };
  const night = daylight < 0.35;

  return (
    <View
      ref={ref}
      style={[
        styles.sky,
        { backgroundColor: SceneColors.skyDay },
        webClass('sky', night && 'sky-night'),
        process.env.EXPO_OS === 'web' && sky(daylight, warmth),
      ]}>
      <View style={[styles.top, webClass('building-top')]}>
        <ThemedText
          role="heading"
          aria-level={1}
          style={[
            styles.sign,
            { color: night ? SceneColors.glow : ink },
            webClass('building-sign'),
          ]}>
          Área do aluno
        </ThemedText>
        {/* A hora só existe no aparelho: o espaço fica guardado até ela chegar. */}
        <View style={[styles.hour, webClass('building-hour')]}>
          {at && (
            <>
              <View style={styles.clock}>
                <ThemedText style={[styles.time, { color: night ? paper : ink }]}>
                  {chosen === null ? 'Agora, ' : 'Hoje, às '}
                  {formatTime(at.minutes)}
                </ThemedText>
                {chosen !== null && (
                  <Chip role="button" selected onPress={() => setChosen(null)}>
                    Voltar para agora
                  </Chip>
                )}
              </View>
              <HourSlider
                date={at.date}
                minutes={at.minutes}
                onChange={setChosen}
                label="Hora do dia no prédio"
                valueText={formatTime(at.minutes)}
              />
            </>
          )}
        </View>
      </View>

      <View style={[styles.building, webClass('building')]}>
        <View role="list" style={[styles.floor, webClass('floor', 'floor-food')]}>
          {restaurants.status === 'ready'
            ? restaurants.data.map((restaurant) => (
                <Counter key={restaurant.id} restaurant={restaurant} now={at} />
              ))
            : [0, 1, 2, 3].map((index) => (
                <Toned
                  key={index}
                  tone="sun"
                  style={styles.counter}
                  classes={['room', 'room-counter']}
                />
              ))}
        </View>
        <View role="list" style={[styles.floor, webClass('floor', 'floor-study')]}>
          <Room
            night={night}
            href="/agenda"
            scene="agenda"
            title="Agenda"
            detail={
              next && now
                ? `${countdown(next, now.date)}: ${next.title}`
                : 'Matrícula, provas e eventos'
            }
          />
          <Room
            night={night}
            href="/guide/rooms"
            scene="classroom"
            title="Salas e grade"
            detail="Ache uma sala livre agora"
          />
          <Room
            night={night}
            href="/guide/disciplines"
            scene="library"
            title="Disciplinas"
            detail="Créditos, ementa e provas"
          />
        </View>
        <View role="list" style={[styles.floor, webClass('floor', 'floor-life')]}>
          <Room
            night={night}
            href="/guide/extension-groups"
            scene="workshop"
            title="Grupos de extensão"
            detail="Foguete, baja, teatro, consultoria"
          />
          <Room
            night={night}
            href="/guide/sports"
            scene="sports"
            title="Atlética"
            detail="Modalidades, jogos e resultados"
          />
          <Room
            night={night}
            href="/guide/demands"
            scene="counter"
            title="Demandas"
            detail="Fale com o Grêmio"
          />
        </View>
        <View role="list" style={[styles.floor, webClass('floor', 'floor-ground')]}>
          <Room
            night={night}
            href="/guide/first-steps"
            scene="hallway"
            title="Manual do bixo"
            detail="Acabou de entrar?"
          />
          <Room
            night={night}
            href="/guide/campus"
            scene="campus"
            title="Campus em 3D"
            detail="Ache o prédio da sua aula"
          />
          <Room
            night={night}
            href="/union/shop"
            scene="shop"
            title="Loja"
            detail="Desenhe a sua camiseta"
          />
          <Room
            night={night}
            href="/guide/problems"
            scene="leak"
            title="Mapa de problemas"
            detail="O que está quebrado"
          />
        </View>
      </View>

      <View style={[styles.street, webClass('street')]}>
        <Link
          href="/guide/buses"
          style={[styles.busLink, webClass('street-bus', 'live')]}
          aria-label="Circulares: horários, paradas e onde estão os ônibus">
          <View style={styles.bus}>
            <SceneArt name="bus" />
          </View>
          <View style={[styles.plate, styles.busPlate]}>
            <ThemedText style={[styles.plateTitle, styles.ink]}>Circulares</ThemedText>
            <ThemedText type="small" style={styles.ink}>
              {line
                ? `${line.id.split('-')[0]} ${lower(line.frequency!.split(',')[0])} em dia útil`
                : 'Horários e paradas'}
            </ThemedText>
          </View>
        </Link>
      </View>
    </View>
  );
}

const isImportant = (event: CalendarEvent) => event.important;
const lower = (text: string) => text[0].toLowerCase() + text.slice(1);
const percent = (value: number) => `${Math.round(value * 100)}%`;
// Um degradê de uma cor só: o React Native Web descarta color-mix() em backgroundColor.
const sky = (daylight: number, warmth: number) => {
  const color = `color-mix(in srgb, ${SceneColors.skyWarm} ${percent(warmth * 0.75)}, color-mix(in srgb, ${SceneColors.skyDay} ${percent(daylight)}, ${SceneColors.skyNight}))`;
  return { backgroundImage: `linear-gradient(${color}, ${color})` } as object;
};

// Um cômodo inteiro é o link. A placa é o nome dele e o que há de novo.
function Room({
  night,
  href,
  scene,
  title,
  detail,
}: {
  night: boolean;
  href: Href;
  scene: SceneName;
  title: string;
  detail: string;
}) {
  const dark = night && !lateRooms.has(scene);
  return (
    <Toned
      tone={scenes[scene].wall}
      role="listitem"
      style={styles.room}
      classes={['room', `room-${scene}`, dark && 'room-dark']}>
      <Link href={href} style={[styles.roomLink, webClass('room-link', 'live')]}>
        <View style={[styles.plate, webClass('plate')]}>
          <ThemedText style={[styles.plateTitle, styles.ink]}>{title}</ThemedText>
          <ThemedText type="small" numberOfLines={2} style={styles.ink}>
            {detail}
          </ThemedText>
        </View>
        <View style={[styles.scene, webClass('room-scene')]}>
          <SceneArt name={scene} />
        </View>
        {/* De noite, a luz apagada; na web, as pessoas também saem (src/areas.css). */}
        {dark && <View aria-hidden style={styles.dark} pointerEvents="none" />}
      </Link>
    </Toned>
  );
}

const cooks = ['duda', 'caio', 'eva', 'ana', 'bia'] as const;

// O balcão de um bandejão: servindo, com o prato da hora; fechado, com a porta de aço abaixada.
function Counter({ restaurant, now }: { restaurant: RestaurantHours; now: SaoPauloNow | null }) {
  const status = now ? restaurantNow(restaurant, now) : null;
  const dish = status?.dish.length ? mainDish(status.dish) : null;
  const open = status?.open ?? false;
  return (
    <Toned tone="sun" role="listitem" style={styles.counter} classes={['room', 'room-counter']}>
      <Link
        href={{ pathname: '/menu', params: { restaurant: String(restaurant.id) } }}
        style={[styles.roomLink, styles.counterLink, webClass('room-link', 'live')]}>
        <View style={[styles.plate, webClass('plate')]}>
          <ThemedText style={[styles.plateTitle, styles.ink]}>{restaurant.name}</ThemedText>
        </View>
        <View style={webClass('counter-art')}>
          <Art svg={counter(cooks[restaurant.id % cooks.length], open)} style={styles.counterArt} />
          {open && dish && <Art svg={food('main', dish)} style={styles.dish} />}
          <View
            style={[styles.shutter, webClass('shutter', open && 'shutter-open')]}
            pointerEvents="none"
          />
        </View>
        <View style={[styles.counterText, webClass('counter-text')]}>
          <ThemedText type="bold" numberOfLines={2} style={styles.ink}>
            {dish ?? status?.status ?? 'Cardápio da semana'}
          </ThemedText>
          {status && (
            <ThemedText type="small" style={styles.ink}>
              {dish ? status.status : 'Ver a semana'}
            </ThemedText>
          )}
        </View>
      </Link>
    </Toned>
  );
}

// O Prédio é um desenho: as linhas e as placas têm a mesma tinta no claro e no escuro.
const { ink, paper } = BuildingColors;
const line = 3;

const styles = StyleSheet.create({
  sky: {
    overflow: 'hidden',
  },
  top: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  sign: {
    fontFamily: Fonts.heading,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -1.2,
  },
  hour: {
    minHeight: 98,
    gap: Spacing.one,
    paddingBottom: Spacing.two,
  },
  clock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    gap: Spacing.two,
  },
  time: {
    fontFamily: Fonts.heading,
    fontSize: 23,
    lineHeight: 30,
    fontVariant: ['tabular-nums'],
  },
  building: {
    marginHorizontal: 10,
    padding: 10,
    paddingBottom: 0,
    gap: 10,
    borderWidth: line,
    borderBottomWidth: 0,
    borderColor: ink,
    backgroundColor: BuildingColors.slab,
  },
  floor: {
    gap: 10,
  },
  room: {
    borderWidth: line,
    borderColor: ink,
    overflow: 'hidden',
  },
  roomLink: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  dark: {
    ...StyleSheet.absoluteFill,
    backgroundColor: BuildingColors.dark,
  },
  scene: {
    alignSelf: 'stretch',
    paddingHorizontal: 8,
  },
  plate: {
    zIndex: 1,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    backgroundColor: paper,
    borderColor: ink,
    borderRightWidth: line,
    borderBottomWidth: line,
    paddingVertical: 4,
    paddingHorizontal: 11,
  },
  plateTitle: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 23,
  },
  ink: {
    color: ink,
  },
  counter: {
    borderWidth: line,
    borderColor: ink,
    overflow: 'hidden',
    minHeight: 210,
  },
  counterLink: {
    gap: 0,
  },
  counterArt: {
    width: '100%',
    aspectRatio: 260 / 124,
  },
  dish: {
    position: 'absolute',
    left: '14%',
    bottom: '37%',
    width: '46%',
    aspectRatio: 320 / 170,
  },
  shutter: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderBottomWidth: 9,
    borderColor: BuildingColors.shutterEdge,
    backgroundColor: BuildingColors.shutter,
  },
  counterText: {
    backgroundColor: paper,
    borderTopWidth: line,
    borderColor: ink,
    paddingVertical: 9,
    paddingHorizontal: 12,
    minHeight: 92,
  },
  street: {
    minHeight: 128,
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.three,
    borderTopWidth: line,
    borderColor: ink,
    backgroundColor: BuildingColors.street,
  },
  busLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    gap: Spacing.three,
  },
  bus: {
    width: 300,
    flexShrink: 1,
    marginTop: -34,
    alignSelf: 'flex-end',
  },
  busPlate: {
    flexShrink: 1,
    minWidth: 150,
    borderWidth: line,
    alignSelf: 'center',
  },
});
