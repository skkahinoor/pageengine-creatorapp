import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FONT } from '../theme';
import { Body, Btn, Card, Chip, Input, Note, Row, S, Sheet, usePalette } from '../ui';
import { BioPreview } from './BioPreview';
import {
  AVATAR_SHAPES,
  BIO_FONTS,
  BUTTON_STYLES,
  creatorApi,
  NO_LOOK,
  SWATCHES,
  THEMES,
  type BioConfig,
  type BioPage,
  type Look,
  type Profile,
} from './data';
import { ImageButton, Swatches, useAction } from './parts';

/** What this card saves. A change here, from the server, restarts the form. */
export const profileKey = (page: BioPage) =>
  JSON.stringify([page.profile, page.theme, page.look, page.button_style, page.product_view]);

export function ProfileSection({ page, config, paid, reload }: {
  page: BioPage;
  config: BioConfig;
  paid: boolean;
  reload: () => Promise<void>;
}) {
  const P = usePalette();
  const savedLook: Look = { ...NO_LOOK, ...page.look };
  const [profile, setProfile] = useState<Profile>(page.profile);
  const [theme, setTheme] = useState(page.theme);
  const [look, setLook] = useState<Look>(savedLook);
  const [buttonStyle, setButtonStyle] = useState(page.button_style ?? 'rounded');
  const [productView, setProductView] = useState(page.product_view ?? 'grid');
  const [about, setAbout] = useState('');
  const [aiNote, setAiNote] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const { busy, run } = useAction(reload);

  // A free creator may preview a paid theme, but cannot save it
  const locked = (id: string) => !paid && config.premium_themes.includes(id) && page.theme !== id;
  const dirty =
    JSON.stringify([profile, theme, look, buttonStyle, productView]) !==
    JSON.stringify([page.profile, page.theme, savedLook, page.button_style ?? 'rounded', page.product_view ?? 'grid']);
  const set = (change: Partial<Profile>) => setProfile((p) => ({ ...p, ...change }));

  const save = () =>
    run('save', async () => {
      await creatorApi.update(page.id, {
        name: profile.name.trim(),
        headline: profile.headline?.trim() || null,
        bio: profile.bio?.trim() || null,
        avatar_url: profile.avatar_url,
        cover_url: profile.cover_url ?? null,
        theme,
        button_style: buttonStyle,
        product_view: productView,
        look,
      });
      Alert.alert('Saved');
    });

  const suggest = () =>
    run('ai', async () => {
      const res = await creatorApi.suggest(page.id, about.trim());
      set(res.data);
      setAiNote(`Review the text, then save. ${res.remaining} suggestions left today.`);
    });

  const choices = (title: string, options: { id: string; label: string }[], value: string, onChange: (id: string) => void) => (
    <View style={{ gap: 8 }}>
      <Body small bold>
        {title}
      </Body>
      <Row>
        {options.map((option) => (
          <Chip key={option.id} label={option.label} selected={value === option.id} onPress={() => onChange(option.id)} />
        ))}
      </Row>
    </View>
  );

  return (
    <>
      <Card title="Profile" icon="user">
        <ImageButton value={profile.cover_url} label="cover" wide onChange={(cover_url) => set({ cover_url })} />
        <ImageButton value={profile.avatar_url} label="photo" round onChange={(avatar_url) => set({ avatar_url })} />
        <Input label="Name" value={profile.name} onChangeText={(name) => set({ name })} maxLength={80} />
        {config.ai_enabled && (
          <View style={[styles.ai, { backgroundColor: P.soft }]}>
            <Input label="What do you do?" placeholder="e.g. food vlogger from Cuttack" value={about} onChangeText={setAbout} maxLength={300} />
            <Btn title="Suggest with AI" icon="zap" busy={busy === 'ai'} disabled={about.trim().length < 3 || !!busy} onPress={suggest} />
            {!!aiNote && <Body small>{aiNote}</Body>}
          </View>
        )}
        <Input label="Headline" value={profile.headline ?? ''} onChangeText={(headline) => set({ headline })} maxLength={120} />
        <Input label="Bio" value={profile.bio ?? ''} onChangeText={(bio) => set({ bio })} maxLength={500} multiline />
      </Card>

      <Card title="Theme" icon="layout">
        <Body small muted>
          Swipe to see all {THEMES.length} themes.
        </Body>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {THEMES.map((option) => {
            const selected = theme === option.id;
            const premium = config.premium_themes.includes(option.id);
            return (
              <View key={option.id} style={[styles.theme, selected && { borderColor: P.green, borderWidth: 3 }]}>
                <View style={[styles.picture, { backgroundColor: option.page }]} accessible={false}>
                  <View style={[styles.dot, { backgroundColor: option.card, borderColor: option.border }]} />
                  <View style={[styles.line, { backgroundColor: option.card, borderColor: option.border }]} />
                  <View style={[styles.line, { backgroundColor: option.card, borderColor: option.border }]} />
                </View>
                <View style={{ padding: 10, gap: 8 }}>
                  <View style={styles.head}>
                    <Text style={styles.themeName}>{option.label}</Text>
                    <Text style={[styles.badge, premium && styles.paid]}>{premium ? 'PAID' : 'FREE'}</Text>
                  </View>
                  <Btn title="Preview" icon="eye" label={`Preview ${option.label} theme`} onPress={() => setPreview(option.id)} />
                  <Btn
                    title={selected ? 'Selected' : locked(option.id) ? 'Upgrade' : 'Select'}
                    icon={selected ? 'check' : locked(option.id) ? 'lock' : undefined}
                    kind={selected || !locked(option.id) ? 'primary' : 'secondary'}
                    label={`${selected ? 'Selected' : 'Select'} ${option.label} theme`}
                    onPress={() => (locked(option.id) ? router.push('/creator/billing') : setTheme(option.id))}
                  />
                </View>
              </View>
            );
          })}
        </ScrollView>
      </Card>

      <Card title="Customise" icon="sliders">
        {choices('Font', BIO_FONTS, look.font ?? 'default', (font) => setLook((l) => ({ ...l, font })))}
        <Swatches label="Background colour" colors={SWATCHES} value={look.bg} themeLabel="From theme" onChange={(bg) => setLook((l) => ({ ...l, bg }))} />
        <Swatches label="Button colour" colors={SWATCHES} value={look.button} themeLabel="From theme" onChange={(button) => setLook((l) => ({ ...l, button }))} />
        {choices('Photo shape', AVATAR_SHAPES, look.avatar ?? 'circle', (avatar) => setLook((l) => ({ ...l, avatar })))}
        {choices('Button style', BUTTON_STYLES, buttonStyle, setButtonStyle)}
        {choices(
          'Products open as',
          [
            { id: 'grid', label: 'Grid' },
            { id: 'list', label: 'List' },
          ],
          productView,
          (view) => setProductView(view as 'grid' | 'list'),
        )}
        {Object.values(look).some(Boolean) && <Btn title="Reset customisation" onPress={() => setLook(NO_LOOK)} />}
      </Card>

      <Card title="Save your changes" icon="save">
        {dirty && <Note tone="warn">You have unsaved changes.</Note>}
        <Btn title="Preview my page" icon="eye" onPress={() => setPreview(theme)} />
        <Btn title={dirty ? 'Save changes' : 'Saved'} icon="save" kind="primary" busy={busy === 'save'} disabled={!dirty || !profile.name.trim() || !!busy} onPress={save} />
      </Card>

      {preview && (
        <Sheet title={`Preview: ${THEMES.find((t) => t.id === preview)?.label ?? preview}`} onClose={() => setPreview(null)}>
          <BioPreview
            profile={profile}
            links={page.links}
            theme={preview}
            look={look}
            buttonStyle={buttonStyle}
            productView={productView}
            mediaKit={page.media_kit?.enabled}
            enquiries={page.enquiries}
            watermarkRemoved={page.watermark_removed}
          />
          <Body small muted center>
            A close picture of your page. Open your published link to see the real one.
          </Body>
        </Sheet>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  ai: { gap: 8, padding: 12, borderRadius: 12 },
  theme: { width: 170, borderWidth: 2, borderColor: '#E4E4E9', borderRadius: 16, overflow: 'hidden', backgroundColor: '#FFFFFF' },
  picture: { height: 112, alignItems: 'center', justifyContent: 'center', gap: 8 },
  dot: { width: 30, height: 30, borderRadius: 15, borderWidth: 1 },
  line: { width: '70%', height: 16, borderRadius: 8, borderWidth: 1 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  themeName: { fontFamily: FONT.extrabold, fontSize: 15, color: S.ink },
  badge: { overflow: 'hidden', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: '#D1FAE5', fontFamily: FONT.extrabold, fontSize: 10, color: S.ink },
  paid: { backgroundColor: S.ink, color: '#FFFFFF' },
});
