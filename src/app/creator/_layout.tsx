import { Stack } from 'expo-router';

import { CREATOR_PALETTE, PaletteContext } from '../../ui';

export default function CreatorLayout() {
  return (
    <PaletteContext.Provider value={CREATOR_PALETTE}>
      <Stack screenOptions={{ headerShown: false }} />
    </PaletteContext.Provider>
  );
}
