import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';

import { Body, Btn, Card, Chip, Input, Note, Row, S, Sheet, type IconName } from '../ui';
import { creatorApi, normalizeUrl, social, SOCIALS, socialUrl, youtubeId, type BioConfig, type BioLink, type BioPage, type LinkType } from './data';
import { ImageButton, useAction } from './parts';

type Draft = { id?: number; type: LinkType; platform: string; title: string; url: string; price: string; thumbnail: string | null };

const blank = (type: LinkType): Draft => ({ type, platform: 'instagram', title: '', url: '', price: '', thumbnail: null });

function LinkForm({ page, initial, onClose, reload }: { page: BioPage; initial: Draft; onClose: () => void; reload: () => Promise<void> }) {
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (change: Partial<Draft>) => setDraft((d) => ({ ...d, ...change }));
  const { type } = draft;
  const isSocial = type === 'social';
  const product = type === 'product';
  const video = type === 'youtube' ? youtubeId(normalizeUrl(draft.url)) : null;
  const instagram = isSocial && draft.platform === 'instagram' && draft.url.trim() ? socialUrl('instagram', draft.url) : '';

  const save = async () => {
    if (!isSocial && !draft.title.trim()) return setError('Enter a title.');
    if (!draft.url.trim()) return setError('Enter the link.');
    if (product && !draft.thumbnail) return setError('Add a product image.');

    const body = {
      type,
      // A social icon is named after its platform
      title: isSocial ? (social(draft.platform)?.label ?? 'Social') : draft.title.trim(),
      url: isSocial ? socialUrl(draft.platform, draft.url) : normalizeUrl(draft.url),
      thumbnail: draft.thumbnail,
      platform: isSocial ? draft.platform : null,
      price: product ? draft.price.trim() || null : null,
    };
    setBusy(true);
    setError('');
    try {
      await (draft.id ? creatorApi.updateLink(page.id, draft.id, body) : creatorApi.addLink(page.id, body));
      await reload();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.');
      setBusy(false);
    }
  };

  return (
    <Sheet title={`${draft.id ? 'Edit' : 'Add'} ${product ? 'product' : 'link'}`} onClose={onClose}>
      {!product && (
        <Row>
          {(
            [
              ['link', 'Button link'],
              ['social', 'Social media'],
              ['youtube', 'YouTube video'],
            ] as const
          ).map(([id, label]) => (
            <Chip key={id} label={label} selected={type === id} onPress={() => set({ type: id })} />
          ))}
        </Row>
      )}
      {isSocial ? (
        <Row>
          {SOCIALS.map((item) => (
            <Chip key={item.id} label={item.label} selected={draft.platform === item.id} onPress={() => set({ platform: item.id })} />
          ))}
        </Row>
      ) : (
        <Input label={product ? 'Product name' : 'Title'} value={draft.title} onChangeText={(title) => set({ title })} maxLength={120} />
      )}
      {product && <Input label="Price (optional)" placeholder="e.g. ₹499" value={draft.price} onChangeText={(price) => set({ price })} maxLength={30} />}
      <Input
        label={product ? 'Where to buy: shop or WhatsApp link' : 'Link'}
        placeholder={type === 'youtube' ? 'https://youtu.be/…' : isSocial ? social(draft.platform)?.hint : 'https://…, email or phone number'}
        value={draft.url}
        onChangeText={(url) => set({ url })}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={2000}
      />
      {!!instagram && <Btn title="Check this Instagram profile" icon="external-link" onPress={() => Linking.openURL(instagram)} />}
      {!!video && <Image source={{ uri: `https://i.ytimg.com/vi/${video}/hqdefault.jpg` }} style={styles.video} />}
      {type === 'youtube' && !video && !!draft.url.trim() && (
        <Note tone="warn">This is not a video link, so it will show as a plain button. Paste the link of one video.</Note>
      )}
      {(type === 'link' || product) && (
        <ImageButton value={draft.thumbnail} label={product ? 'product image' : 'thumbnail'} onChange={(thumbnail) => set({ thumbnail })} />
      )}
      {!!error && <Note tone="error">{error}</Note>}
      <Btn title="Save" kind="primary" busy={busy} onPress={save} />
    </Sheet>
  );
}

function IconButton({ icon, label, onPress, disabled }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={[styles.icon, disabled && { opacity: 0.35 }]}>
      <Feather name={icon} size={18} color={icon === 'trash-2' ? S.danger : S.ink} />
    </Pressable>
  );
}

/** Links and socials, or products: both are lists of the page's links. */
export function LinkList({ page, config, products, reload }: { page: BioPage; config: BioConfig; products?: boolean; reload: () => Promise<void> }) {
  const [editing, setEditing] = useState<Draft | null>(null);
  const { busy, run } = useAction(reload);
  const items = page.links.filter((link) => (link.type === 'product') === Boolean(products));
  const full = page.links.length >= config.max_links;

  /** Swaps with the neighbour in this list; the other list keeps its order. */
  const move = (index: number, step: -1 | 1) => {
    const ids = page.links.map((link) => link.id);
    const a = ids.indexOf(items[index].id);
    const b = ids.indexOf(items[index + step].id);
    [ids[a], ids[b]] = [ids[b], ids[a]];
    run('move', () => creatorApi.reorder(page.id, ids));
  };

  const remove = (link: BioLink) =>
    Alert.alert(`Delete "${link.title}"?`, 'It and its click history will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run('delete', () => creatorApi.deleteLink(page.id, link.id)) },
    ]);

  return (
    <Card title={`${products ? 'Products' : 'Links and socials'} (${items.length})`} icon={products ? 'shopping-bag' : 'link'}>
      {products && (
        <Body small muted>
          Things you sell. Each needs a name, an image and the link where people buy it.
        </Body>
      )}
      <Btn title={products ? 'Add product' : 'Add link'} icon="plus" kind="primary" disabled={full} onPress={() => setEditing(blank(products ? 'product' : 'link'))} />
      {full && <Note>You can add up to {config.max_links} links and products.</Note>}

      {items.map((link, index) => {
        const hidden = link.is_active === false;
        return (
          <View key={link.id} style={styles.item}>
            <View style={[styles.itemHead, hidden && { opacity: 0.5 }]}>
              {!!link.thumbnail && <Image source={{ uri: link.thumbnail }} style={styles.thumb} />}
              <View style={{ flex: 1 }}>
                <Body bold>{link.title}</Body>
                <Body small muted>
                  {products ? link.price || 'No price' : link.type} · {link.url}
                </Body>
              </View>
            </View>
            <Row>
              <IconButton icon="arrow-up" label={`Move ${link.title} up`} disabled={!!busy || index === 0} onPress={() => move(index, -1)} />
              <IconButton icon="arrow-down" label={`Move ${link.title} down`} disabled={!!busy || index === items.length - 1} onPress={() => move(index, 1)} />
              <IconButton
                icon={hidden ? 'eye-off' : 'eye'}
                label={hidden ? `Show ${link.title}` : `Hide ${link.title}`}
                disabled={!!busy}
                onPress={() => run('hide', () => creatorApi.updateLink(page.id, link.id, { is_active: hidden }))}
              />
              <IconButton
                icon="edit-2"
                label={`Edit ${link.title}`}
                onPress={() =>
                  setEditing({
                    id: link.id,
                    type: link.type,
                    platform: link.platform ?? 'website',
                    title: link.title,
                    url: link.url,
                    price: link.price ?? '',
                    thumbnail: link.thumbnail ?? null,
                  })
                }
              />
              <IconButton icon="trash-2" label={`Delete ${link.title}`} disabled={!!busy} onPress={() => remove(link)} />
            </Row>
          </View>
        );
      })}
      {editing && <LinkForm page={page} initial={editing} reload={reload} onClose={() => setEditing(null)} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  video: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12 },
  item: { gap: 8, paddingTop: 10, borderTopWidth: 1, borderColor: '#E4E4E9' },
  itemHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 44, height: 44, borderRadius: 8 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#D9DCE3', borderRadius: 12 },
});
