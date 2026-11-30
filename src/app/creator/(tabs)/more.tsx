import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Alert, Pressable, View } from 'react-native';

import { SITE_URL } from '../../../api';
import { useAuth } from '../../../auth';
import { Body, Btn, Card, Screen, usePalette, type IconName } from '../../../ui';

export default function More() {
  const { user, signOut } = useAuth();
  const P = usePalette();

  const items: { icon: IconName; title: string; hint: string; onPress: () => void }[] = [
    { icon: 'at-sign', title: 'Custom Domain', hint: 'Opens on the website', onPress: () => Linking.openURL(`${SITE_URL}/creator/domain`) },
    { icon: 'credit-card', title: 'Plan & Billing', hint: 'Your plan and payments', onPress: () => router.push('/creator/billing') },
    { icon: 'user', title: 'My Account', hint: 'Name and password', onPress: () => router.push('/creator/account') },
  ];

  const logout = () =>
    Alert.alert('Log out?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <Screen title="More" subtitle={user?.email}>
      <Card>
        {items.map((item, index) => (
          <Pressable
            key={item.title}
            onPress={item.onPress}
            accessibilityRole="button"
            style={({ pressed }) => [
              { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56 },
              index > 0 && { borderTopWidth: 1, borderColor: P.border, paddingTop: 8 },
              pressed && { opacity: 0.6 },
            ]}>
            <Feather name={item.icon} size={20} color={P.green} />
            <View style={{ flex: 1 }}>
              <Body bold>{item.title}</Body>
              <Body small muted>
                {item.hint}
              </Body>
            </View>
            <Feather name="chevron-right" size={20} color={P.muted} />
          </Pressable>
        ))}
      </Card>
      <Btn title="Log out" icon="log-out" kind="danger" onPress={logout} />
    </Screen>
  );
}
