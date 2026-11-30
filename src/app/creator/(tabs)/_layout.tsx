import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';

import { FONT } from '../../../theme';
import { usePalette, type IconName } from '../../../ui';

// Same four as the website's phone menu, then everything else under More
const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'page', title: 'My Pages', icon: 'link' },
  { name: 'media-kit', title: 'Media Kit', icon: 'briefcase' },
  { name: 'enquiries', title: 'Enquiries', icon: 'inbox' },
  { name: 'more', title: 'More', icon: 'grid' },
];

export default function CreatorTabs() {
  const P = usePalette();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: P.green,
        tabBarInactiveTintColor: '#746870',
        tabBarLabelStyle: { fontFamily: FONT.bold, fontSize: 11 },
        tabBarHideOnKeyboard: true,
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: tab.title, tabBarIcon: ({ color }) => <Feather name={tab.icon} size={22} color={color as string} /> }}
        />
      ))}
    </Tabs>
  );
}
