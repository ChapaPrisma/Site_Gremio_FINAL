import type { SceneFocus } from '@/lib/campus-scene/types';

import { Chip, ChipGroup } from './chip';

// Os dois enquadramentos prontos da maquete e do mapa que a substitui.
export function SceneViews({ onFocusChange }: { onFocusChange: (focus: SceneFocus) => void }) {
  return (
    <ChipGroup>
      <Chip role="button" onPress={() => onFocusChange({ view: 'poli' })}>
        Ver a Poli
      </Chip>
      <Chip role="button" onPress={() => onFocusChange({ view: 'campus' })}>
        Campus todo
      </Chip>
    </ChipGroup>
  );
}
