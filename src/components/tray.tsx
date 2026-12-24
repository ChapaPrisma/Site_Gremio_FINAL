import { StyleSheet, View, type ViewStyle } from 'react-native';

import { food, type Dish } from '@/art/food';
import { Fonts, TrayColors } from '@/constants/theme';
import { orLabel, trayOf } from '@/lib/tray';
import { webClass } from '@/lib/web-class';

import { Art } from './art';
import { ThemedText } from './themed-text';

// O cardápio de uma refeição na bandeja de aço do bandejão, com cada comida no seu lugar. O nome
// está sempre escrito: o desenho só ilustra. Se a USP publicar uma lista fora da ordem de sempre,
// as linhas aparecem como vieram.
export function Tray({ items }: { items: string[] }) {
  const tray = trayOf(items);
  if (!tray) {
    return (
      <View role="list" style={[styles.tray, styles.plain]}>
        {items.map((item, index) => (
          <ThemedText key={index} role="listitem" style={styles.line}>
            {item}
          </ThemedText>
        ))}
      </View>
    );
  }
  return (
    <View role="list" style={[styles.tray, webClass('tray')]}>
      <Well dish="main" name={tray.main} detail={orLabel(tray.vegetarian)} area="tray-main" />
      <Well dish="rice" name={tray.rice} area="tray-rice" />
      <View role="listitem" style={[styles.juice, webClass('tray-juice')]}>
        <ThemedText type="smallBold" style={styles.juiceText}>
          Refresco
        </ThemedText>
      </View>
      <Well dish="side" name={tray.side} area="tray-side" />
      <Well dish="salad" name={tray.salad} area="tray-small" />
      <Well dish="dessert" name={tray.dessert} area="tray-small" />
    </View>
  );
}

function Well({
  dish,
  name,
  detail,
  area,
}: {
  dish: Dish;
  name: string;
  detail?: string;
  area: string;
}) {
  const main = dish === 'main';
  return (
    <View role="listitem" style={[styles.well, main && styles.main, webClass('tray-well', area)]}>
      <Art svg={food(dish, name)} style={styles.food} />
      <ThemedText style={main ? [styles.mainName, webClass('tray-main-name')] : styles.name}>
        {name}
      </ThemedText>
      {detail && <ThemedText style={styles.detail}>{detail}</ThemedText>}
    </View>
  );
}

// O brilho do aço: o react-native-web repassa o gradiente; no app fica a cor chapada.
const steel = (color: string, gradient: string): ViewStyle => ({
  backgroundColor: color,
  ...(process.env.EXPO_OS === 'web' ? ({ backgroundImage: gradient } as object) : {}),
});

const styles = StyleSheet.create({
  // Duas colunas no celular; na web larga vira uma grade de 12 colunas (.tray em global.css).
  tray: {
    ...steel(TrayColors.rim, TrayColors.rimGradient),
    borderRadius: 32,
    padding: 12,
    gap: 11,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  plain: {
    flexDirection: 'column',
    padding: 28,
    gap: 4,
  },
  line: {
    color: TrayColors.text,
    fontSize: 19,
    lineHeight: 28,
  },
  well: {
    ...steel(TrayColors.well, TrayColors.wellGradient),
    borderRadius: 22,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '45%',
    minHeight: 150,
    paddingHorizontal: 14,
    paddingBottom: 11,
    overflow: 'hidden',
  },
  main: {
    flexBasis: '100%',
    minHeight: 278,
    paddingHorizontal: 18,
    paddingBottom: 16,
  },
  food: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 84,
    marginTop: 8,
    marginBottom: 6,
  },
  name: {
    color: TrayColors.text,
    fontFamily: Fonts.bold,
    fontSize: 17,
    lineHeight: 20,
  },
  mainName: {
    color: TrayColors.text,
    fontFamily: Fonts.heading,
    fontSize: 27,
    lineHeight: 29,
    letterSpacing: -0.6,
  },
  detail: {
    color: TrayColors.text,
    marginTop: 6,
  },
  juice: {
    backgroundColor: TrayColors.juice,
    alignItems: 'center',
    justifyContent: 'center',
    flexBasis: '100%',
    borderRadius: 22,
    paddingVertical: 8,
  },
  juiceText: {
    color: TrayColors.onJuice,
  },
});
