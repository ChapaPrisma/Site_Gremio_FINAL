import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { gremioServicesPoint } from '@/lib/services';

import { CampusMap } from './campus-map';
import { ThemedText } from './themed-text';

// O mapa da página "Serviços" do guia: um marcador só para a Copiadora Politécnica, a Lanchonete
// Triedro e a Poliglota Idiomas, que ficam juntas no prédio do Biênio. Os textos de cada uma
// continuam na própria página (public.pages); aqui fica só onde elas estão.
export function ServicesMap() {
  const theme = useTheme();
  // Memorizado: o mapa só enquadra uma vez.
  const fitTo = useMemo(() => [gremioServicesPoint], []);

  return (
    <View style={styles.root}>
      <CampusMap
        accessibilityLabel="Mapa da Cidade Universitária com os serviços do Grêmio no prédio do Biênio"
        markers={[
          {
            id: 'gremio-services',
            position: gremioServicesPoint,
            label: 'Serviços do Grêmio',
            color: theme.text,
            size: 7,
            showLabel: true,
          },
        ]}
        fitTo={fitTo}
        height={300}
      />
      <ThemedText type="small" themeColor="textSecondary">
        Copiadora, Triedro e Poliglota: prédio do Biênio. [A CONFERIR: ponto no mapa, do site
        antigo]
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Spacing.one,
  },
});
