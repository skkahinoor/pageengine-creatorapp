import { Feather } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';

import { FONT } from '../theme';
import type { IconName } from '../ui';
import { styledTheme, youtubeId, type BioLink, type Look, type Profile } from './data';

const ICONS: Record<string, IconName> = {
  instagram: 'instagram',
  youtube: 'youtube',
  facebook: 'facebook',
  x: 'twitter',
  linkedin: 'linkedin',
  github: 'github',
  email: 'mail',
  phone: 'phone',
  whatsapp: 'message-circle',
  telegram: 'send',
};

type Props = {
  profile: Profile;
  links: BioLink[];
  theme: string;
  look: Look;
  buttonStyle: string;
  productView: 'grid' | 'list';
  mediaKit?: boolean;
  enquiries?: boolean;
  watermarkRemoved?: boolean;
};

/** A phone drawing of the public page, so changes can be seen before saving. */
export function BioPreview({ profile, links, theme: id, look, buttonStyle, productView, mediaKit, enquiries, watermarkRemoved }: Props) {
  const theme = styledTheme(id, look);
  const active = links.filter((link) => link.is_active !== false);
  const socials = active.filter((link) => link.type === 'social');
  const buttons = active.filter((link) => link.type === 'link' || link.type === 'youtube');
  const products = active.filter((link) => link.type === 'product');
  const family = look.font === 'serif' ? 'serif' : look.font === 'mono' ? 'monospace' : look.font === 'clean' ? undefined : FONT.bold;

  const outline = buttonStyle === 'outline';
  const button = {
    backgroundColor: outline ? 'transparent' : theme.card,
    borderColor: outline || buttonStyle === 'shadow' ? theme.text : theme.border,
    borderRadius: buttonStyle === 'pill' ? 999 : buttonStyle === 'square' ? 0 : 14,
    borderWidth: outline || buttonStyle === 'shadow' ? 2 : 1,
    borderBottomWidth: buttonStyle === 'shadow' ? 5 : outline ? 2 : 1,
  };
  const buttonText = { color: outline ? theme.text : theme.cardText, fontFamily: family };
  const avatarRadius = look.avatar === 'square' ? 0 : look.avatar === 'rounded' ? 22 : 44;

  return (
    <View style={[styles.page, { backgroundColor: theme.page }]}>
      {!!profile.cover_url && <Image source={{ uri: profile.cover_url }} style={styles.cover} />}
      {profile.avatar_url ? (
        <Image source={{ uri: profile.avatar_url }} style={[styles.avatar, { borderRadius: avatarRadius }]} />
      ) : (
        <View style={[styles.avatar, { borderRadius: avatarRadius, backgroundColor: theme.card }]}>
          <Text style={[styles.initial, { color: theme.cardText }]}>{profile.name.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <Text style={[styles.name, { color: theme.text, fontFamily: family }]}>{profile.name}</Text>
      {!!profile.headline && <Text style={[styles.text, { color: theme.muted }]}>{profile.headline}</Text>}
      {!!profile.bio && <Text style={[styles.text, { color: theme.muted }]}>{profile.bio}</Text>}

      {socials.length > 0 && (
        <View style={styles.socials}>
          {socials.map((link) => (
            <Feather key={link.id} name={ICONS[link.platform ?? ''] ?? 'globe'} size={24} color={theme.text} />
          ))}
        </View>
      )}

      {buttons.map((link) => {
        const video = link.type === 'youtube' ? youtubeId(link.url) : null;
        return (
          <View key={link.id} style={[styles.button, button, !!video && { padding: 8, borderRadius: Math.min(button.borderRadius, 14) }]}>
            {!!video && <Image source={{ uri: `https://i.ytimg.com/vi/${video}/hqdefault.jpg` }} style={styles.video} />}
            <View style={styles.buttonRow}>
              {!video && !!link.thumbnail && <Image source={{ uri: link.thumbnail }} style={styles.buttonImage} />}
              <Text style={[styles.buttonText, buttonText]}>{link.title}</Text>
            </View>
          </View>
        );
      })}

      {products.length > 0 && (
        <View style={styles.products}>
          {products.map((link) => (
            <View
              key={link.id}
              style={[styles.product, { backgroundColor: theme.card, borderColor: theme.border }, productView === 'list' ? styles.productList : styles.productGrid]}>
              {!!link.thumbnail && <Image source={{ uri: link.thumbnail }} style={productView === 'list' ? styles.listImage : styles.gridImage} />}
              <View style={{ flexShrink: 1, padding: 8 }}>
                <Text style={[styles.buttonText, { color: theme.cardText, textAlign: 'left' }]}>{link.title}</Text>
                {!!link.price && <Text style={[styles.price, { color: theme.cardText }]}>{link.price}</Text>}
              </View>
            </View>
          ))}
        </View>
      )}

      {mediaKit && (
        <View style={[styles.button, button]}>
          <Text style={[styles.buttonText, buttonText]}>View media kit</Text>
        </View>
      )}
      {enquiries && (
        <View style={[styles.button, button]}>
          <Text style={[styles.buttonText, buttonText]}>Send an enquiry</Text>
        </View>
      )}
      {!watermarkRemoved && <Text style={[styles.badge, { color: theme.muted }]}>Built by PageEngine</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { alignItems: 'center', gap: 10, padding: 18, borderRadius: 24, overflow: 'hidden' },
  cover: { alignSelf: 'stretch', height: 96, borderRadius: 14 },
  avatar: { width: 88, height: 88, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: FONT.extrabold, fontSize: 32 },
  name: { fontSize: 20, textAlign: 'center' },
  text: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  socials: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 18, paddingVertical: 4 },
  button: { alignSelf: 'stretch', minHeight: 50, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8 },
  buttonRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonImage: { width: 32, height: 32, borderRadius: 8 },
  buttonText: { flexShrink: 1, fontSize: 14, textAlign: 'center' },
  video: { width: '100%', aspectRatio: 16 / 9, borderRadius: 10, marginBottom: 6 },
  products: { alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  product: { borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  productGrid: { width: '47%', flexGrow: 1 },
  productList: { width: '100%', flexDirection: 'row', alignItems: 'center' },
  gridImage: { width: '100%', aspectRatio: 1 },
  listImage: { width: 72, height: 72 },
  price: { fontFamily: FONT.extrabold, fontSize: 13 },
  badge: { fontFamily: FONT.semibold, fontSize: 11, marginTop: 8 },
});
