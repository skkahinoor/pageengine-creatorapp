import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { Alert, Image, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { useLoad } from '../useLoad';
import { pickAndUpload } from '../common';
import { FONT } from '../theme';
import { Body, Btn, Card, Chip, Gate, Input, Row, S, Screen, usePalette } from '../ui';
import { creatorApi, DEFAULT_CONFIG, type BioConfig, type BioPage } from './data';

export const copyLink = (url: string) => Clipboard.setStringAsync(url).then(() => Alert.alert('Link copied'));
export const shareLink = (url: string) => Share.share({ message: url });

let chosenId = 0;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function choosePage(id: number) {
  chosenId = id;
  listeners.forEach((listener) => listener());
}

/** A creator may have several pages; this is the one picked last (the newest until then). */
export function useChosenPage(pages: BioPage[] | undefined) {
  const id = useSyncExternalStore(subscribe, () => chosenId);
  return pages?.find((page) => page.id === id) ?? pages?.[0];
}

/** Hidden while there is only one page. */
export function PagePicker({ pages, value }: { pages: BioPage[]; value: number }) {
  if (pages.length < 2) return null;
  return (
    <Row>
      {pages.map((page) => (
        <Chip key={page.id} label={`@${page.username}`} selected={page.id === value} onPress={() => choosePage(page.id)} />
      ))}
    </Row>
  );
}

/** The screens that work on one page share this loading and the page picker. */
export function PageScreen({ title, subtitle, emptyText, children }: {
  title: string;
  subtitle?: string;
  /** Shown with a button to My Page while there is no page yet. */
  emptyText: string;
  children: (page: BioPage, config: BioConfig, reload: () => Promise<void>) => ReactNode;
}) {
  const { data, error, loading, reload } = useLoad(() => creatorApi.pages());
  const page = useChosenPage(data?.data);

  return (
    <Screen title={title} subtitle={subtitle} onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && !page && (
        <Card>
          <Body>{emptyText}</Body>
          <Btn title="Create my page" icon="plus" kind="primary" onPress={() => router.navigate('/creator/page')} />
        </Card>
      )}
      {page && <PagePicker pages={data!.data} value={page.id} />}
      {page && children(page, data!.config ?? DEFAULT_CONFIG, reload)}
    </Screen>
  );
}

/** Runs one change at a time and shows what went wrong. */
export function useAction(after?: () => Promise<unknown>) {
  const [busy, setBusy] = useState('');
  const run = async (name: string, action: () => Promise<unknown>) => {
    setBusy(name);
    try {
      await action();
      await after?.();
      return true;
    } catch (e) {
      Alert.alert('Something went wrong', e instanceof Error ? e.message : '');
      return false;
    } finally {
      setBusy('');
    }
  };
  return { busy, run };
}

export function ImageButton({ value, label, onChange, round, wide }: {
  value?: string | null;
  label: string;
  onChange: (url: string | null) => void;
  round?: boolean;
  wide?: boolean;
}) {
  const [busy, setBusy] = useState(false);

  const upload = async () => {
    setBusy(true);
    try {
      const url = await pickAndUpload();
      if (url) onChange(url);
    } catch (e) {
      Alert.alert('Could not upload', e instanceof Error ? e.message : '');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 8 }}>
      {!!value && wide && <Image source={{ uri: value }} style={styles.cover} resizeMode="cover" />}
      <Row>
        {!!value && !wide && <Image source={{ uri: value }} style={[styles.thumb, round && { borderRadius: 28 }]} />}
        <Btn title={value ? `Change ${label}` : `Upload ${label}`} icon="image" busy={busy} onPress={upload} />
        {!!value && <Btn title="Remove" onPress={() => onChange(null)} />}
      </Row>
    </View>
  );
}

export function Swatches({ label, colors, value, onChange, themeLabel }: {
  label: string;
  colors: string[];
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  themeLabel?: string;
}) {
  const P = usePalette();
  const [custom, setCustom] = useState('');

  return (
    <View style={{ gap: 8 }}>
      <Body small bold>
        {label}
      </Body>
      <Row>
        {themeLabel && (
          <View>
            <Btn title={themeLabel} icon={value ? undefined : 'check'} onPress={() => onChange(null)} />
          </View>
        )}
        {colors.map((color) => (
          <Pressable
            key={color}
            onPress={() => onChange(color)}
            accessibilityRole="button"
            accessibilityLabel={`Colour ${color}`}
            accessibilityState={{ selected: value === color }}
            style={[styles.swatch, { backgroundColor: color }, value === color && { borderWidth: 4, borderColor: P.green === color ? P.lime : P.green }]}
          />
        ))}
      </Row>
      <Input
        label="Or type a colour code"
        placeholder="#7b1e4e"
        value={custom || value || ''}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={7}
        onChangeText={(text) => {
          setCustom(text);
          if (/^#[0-9a-fA-F]{6}$/.test(text)) {
            onChange(text.toLowerCase());
            setCustom('');
          }
        }}
        onBlur={() => setCustom('')}
      />
    </View>
  );
}

export function Numbers({ items }: { items: [string, string, string?][] }) {
  return (
    <View style={styles.numbers}>
      {items.map(([label, value, hint]) => (
        <View key={label} style={styles.number}>
          <Text style={styles.value}>{value}</Text>
          <Body small bold center>
            {label}
          </Body>
          {!!hint && (
            <Body small muted center>
              {hint}
            </Body>
          )}
        </View>
      ))}
    </View>
  );
}

export function StatusTag({ on, onText, offText }: { on: boolean; onText: string; offText: string }) {
  return <Text style={[styles.tag, { backgroundColor: on ? '#D1FAE5' : '#FEF3C7' }]}>{on ? onText : offText}</Text>;
}

const styles = StyleSheet.create({
  cover: { width: '100%', height: 90, borderRadius: 12, backgroundColor: '#F4F5F8' },
  thumb: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#F4F5F8' },
  swatch: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: '#D9DCE3' },
  numbers: { flexDirection: 'row', gap: 8 },
  number: { flex: 1, alignItems: 'center', padding: 10, borderWidth: 1, borderColor: '#E4E4E9', borderRadius: 12 },
  value: { fontFamily: FONT.extrabold, fontSize: 22, color: S.ink },
  tag: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    fontFamily: FONT.bold,
    fontSize: 12,
    color: S.ink,
  },
});
