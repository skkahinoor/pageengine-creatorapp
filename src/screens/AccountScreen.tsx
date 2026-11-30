import { useState } from 'react';

import { api } from '../api';
import { useAuth } from '../auth';
import { Body, Btn, Card, Input, Note, Screen } from '../ui';

const EMPTY = { current_password: '', password: '', password_confirmation: '' };

export function AccountScreen() {
  const { user, rename } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [passwords, setPasswords] = useState(EMPTY);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const run = async (key: string, action: () => Promise<unknown>, success: string) => {
    setBusy(key);
    setMessage(null);
    try {
      await action();
      setMessage({ text: success });
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : 'Could not save.', error: true });
    } finally {
      setBusy('');
    }
  };

  const password = (label: string, key: keyof typeof EMPTY) => (
    <Input label={label} value={passwords[key]} onChangeText={(value) => setPasswords((p) => ({ ...p, [key]: value }))} secureTextEntry autoCapitalize="none" />
  );

  return (
    <Screen title="My Account" back>
      {message && <Note tone={message.error ? 'error' : 'info'}>{message.text}</Note>}

      <Card title="Profile" icon="user">
        <Body muted>{user?.email}</Body>
        <Input label="Name" value={name} onChangeText={setName} maxLength={255} />
        <Btn
          title="Save name"
          kind="primary"
          busy={busy === 'name'}
          disabled={!name.trim()}
          onPress={() => run('name', () => rename(name.trim()), 'Name saved.')}
        />
      </Card>

      <Card title="Change password" icon="lock">
        {password('Current password', 'current_password')}
        {password('New password (8+ characters)', 'password')}
        {password('Confirm new password', 'password_confirmation')}
        <Btn
          title="Change password"
          busy={busy === 'password'}
          disabled={!passwords.current_password || passwords.password.length < 8}
          onPress={() =>
            run(
              'password',
              async () => {
                await api('/profile/password', { method: 'PUT', body: passwords });
                setPasswords(EMPTY);
              },
              'Password changed.',
            )
          }
        />
      </Card>
    </Screen>
  );
}
