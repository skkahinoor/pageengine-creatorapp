import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Alert, Switch, View } from 'react-native';

import {
  AGE_GROUPS,
  creatorApi,
  KIT_ACCENT,
  KIT_ACCENTS,
  KIT_FONTS,
  KIT_STYLES,
  kitUrl,
  normalizeUrl,
  SOCIALS,
  socialUrl,
  type Audience,
  type BioPage,
  type MediaKit,
} from '../../../creator/data';
import { copyLink, ImageButton, Numbers, PageScreen, shareLink, Swatches, useAction } from '../../../creator/parts';
import { useLoad } from '../../../useLoad';
import { Body, Btn, Card, Chip, Input, Note, Row } from '../../../ui';

const emptyKit: MediaKit = { enabled: false, about: '', category: '', location: '', languages: '', stats: [], rates: [], collabs: [], content: [] };
const emptyAudience: Audience = { female: null, male: null, cities: '', ages: [] };
// Contact details cannot be follower platforms
const PLATFORMS = SOCIALS.filter((item) => !['email', 'phone', 'whatsapp'].includes(item.id));

type ListKey = 'stats' | 'rates' | 'content' | 'collabs';
type RowData = Record<string, string | boolean | null | undefined>;
type Field = { key: string; label: string; max: number; url?: boolean };

const percent = (value: string) => (value.trim() === '' ? null : Math.max(0, Math.min(100, Math.round(Number(value) || 0))));

function strength(kit: MediaKit, hasPhoto: boolean) {
  const a = kit.audience;
  return [
    { label: 'Profile photo (from My Page)', done: hasPhoto },
    { label: 'About your content', done: Boolean(kit.about?.trim()) },
    { label: 'Followers on a platform', done: kit.stats.length > 0 },
    { label: 'Audience details', done: Boolean(a?.cities || a?.female != null || a?.male != null || a?.ages?.some((age) => age.percent > 0)) },
    { label: 'Top content', done: (kit.content?.length ?? 0) > 0 },
    { label: 'At least one package', done: kit.rates.length > 0 },
  ];
}

function Editor({ page, reload }: { page: BioPage; reload: () => Promise<void> }) {
  const saved: MediaKit = { ...emptyKit, ...page.media_kit };
  const [kit, setKit] = useState<MediaKit>(saved);
  const { busy, run } = useAction(reload);
  const views = useLoad(() => creatorApi.kitStats(page.id), String(page.id));

  const dirty = JSON.stringify(kit) !== JSON.stringify(saved);
  const url = kitUrl(page);
  const live = saved.enabled && page.status === 'published';
  const audience = { ...emptyAudience, ...kit.audience };
  const steps = strength(kit, Boolean(page.profile.avatar_url));
  const done = Math.round((steps.filter((step) => step.done).length / steps.length) * 100);
  const set = (change: Partial<MediaKit>) => setKit((k) => ({ ...k, ...change }));
  const setAudience = (change: Partial<Audience>) => setKit((k) => ({ ...k, audience: { ...emptyAudience, ...k.audience, ...change } }));
  const ageTotal = (audience.ages ?? []).reduce((sum, age) => sum + age.percent, 0);
  const genderTotal = (audience.female ?? 0) + (audience.male ?? 0);

  const setAge = (label: string, value: string) => {
    const number = percent(value);
    const ages = audience.ages ?? [];
    setAudience({
      ages: AGE_GROUPS.flatMap((group) => (group === label ? (number === null ? [] : [{ label, percent: number }]) : ages.filter((age) => age.label === group))),
    });
  };

  const save = (next: MediaKit, message: string) =>
    run('save', async () => {
      // People type a username or a full link, the same as for social links on My Page
      await creatorApi.update(page.id, {
        media_kit: {
          ...next,
          stats: next.stats.map((s) => ({ ...s, url: s.url?.trim() ? socialUrl(s.platform, s.url) : null })),
          content: (next.content ?? []).map((item) => ({ ...item, url: normalizeUrl(item.url) })),
          collabs: next.collabs.map((c) => ({ ...c, url: c.url?.trim() ? normalizeUrl(c.url) : null })),
        },
      });
      setKit(next);
      Alert.alert(message);
    });

  // The cover is the same picture as on My Page and is saved at once
  const cover = (cover_url: string | null) => run('cover', () => creatorApi.update(page.id, { cover_url }));

  const rows = (key: ListKey) => ((kit[key] ?? []) as unknown as RowData[]);
  const setRows = (key: ListKey, next: RowData[]) => setKit((k) => ({ ...k, [key]: next }) as MediaKit);
  const editRow = (key: ListKey, index: number, change: RowData) =>
    setRows(key, rows(key).map((row, i) => (i === index ? { ...row, ...change } : row)));

  const list = (key: ListKey, fields: Field[], add: string, max: number, blank: RowData, extra?: (row: RowData, index: number) => React.ReactNode) => (
    <>
      {rows(key).map((row, index) => (
        <View key={index} style={{ gap: 8, paddingTop: 10, borderTopWidth: 1, borderColor: '#E4E4E9' }}>
          {extra?.(row, index)}
          {fields.map((field) => (
            <Input
              key={field.key}
              label={field.label}
              value={String(row[field.key] ?? '')}
              onChangeText={(value) => editRow(key, index, { [field.key]: value })}
              maxLength={field.max}
              autoCapitalize={field.url ? 'none' : 'sentences'}
              autoCorrect={!field.url}
            />
          ))}
          <Btn title="Remove" icon="trash-2" kind="danger" onPress={() => setRows(key, rows(key).filter((_, i) => i !== index))} />
        </View>
      ))}
      <Btn title={add} icon="plus" disabled={rows(key).length >= max} onPress={() => setRows(key, [...rows(key), { ...blank }])} />
    </>
  );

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
      <Card tone="lime" title={`Media kit is ${saved.enabled ? 'on' : 'off'}`} icon="briefcase">
        <Body small>
          {!saved.enabled
            ? 'Fill it in, then turn it on to get a link you can send to brands.'
            : page.status === 'published'
              ? url
              : 'Publish your page so brands can open it.'}
        </Body>
        <Btn
          title={saved.enabled ? 'Turn off' : 'Turn on'}
          kind="primary"
          busy={busy === 'save'}
          onPress={() => save({ ...kit, enabled: !saved.enabled }, saved.enabled ? 'Media kit turned off' : 'Media kit turned on')}
        />
        {live && (
          <Row>
            <Btn title="Copy" icon="copy" onPress={() => copyLink(url)} />
            <Btn title="Share" icon="share-2" onPress={() => shareLink(url)} />
            <Btn title="View" icon="eye" onPress={() => Linking.openURL(url)} />
          </Row>
        )}
      </Card>

      {views.data && (
        <Card title="Media kit views" icon="eye">
          <Numbers
            items={[
              ['7 days', String(views.data.data.week.views)],
              ['30 days', String(views.data.data.month.views)],
              ['All time', String(views.data.data.total)],
            ]}
          />
          <Body small muted>
            {views.data.data.last_viewed_at ? `Last opened ${new Date(views.data.data.last_viewed_at).toLocaleString('en-IN')}.` : 'Not opened yet.'} Your own
            visits are not counted.
          </Body>
        </Card>
      )}

      <Card title={`Kit strength: ${done}%`} icon="check-square">
        {steps.map((step) => (
          <Body key={step.label} muted={step.done} bold={!step.done}>
            {step.done ? '✓ ' : '○ '}
            {step.label}
          </Body>
        ))}
      </Card>

      <Card title="Cover image" icon="image">
        <Body small muted>
          Best size 1600 × 400 px, under 2 MB. It is the same cover as on My Page and is saved as soon as you upload it.
        </Body>
        <ImageButton value={page.profile.cover_url} label="cover" wide onChange={cover} />
      </Card>

      <Card title="Design" icon="layout">
        {choices('Theme', KIT_STYLES, kit.style ?? 'editorial', (style) => set({ style }))}
        <Body small muted>
          {KIT_STYLES.find((s) => s.id === (kit.style ?? 'editorial'))?.hint}
        </Body>
        {choices('Font', KIT_FONTS, kit.font ?? 'auto', (font) => set({ font }))}
        <Swatches label="Colour" colors={KIT_ACCENTS} value={kit.accent ?? KIT_ACCENT} onChange={(accent) => set({ accent })} />
      </Card>

      <Card title="About your content" icon="info">
        <Body small muted>
          Your name, photo and headline come from My Page.
        </Body>
        <Input label="About" placeholder="What you make and who watches it" value={kit.about ?? ''} onChangeText={(about) => set({ about })} multiline maxLength={600} />
        <Input label="Category" placeholder="Food, travel" value={kit.category ?? ''} onChangeText={(category) => set({ category })} maxLength={80} />
        <Input label="City" placeholder="Cuttack" value={kit.location ?? ''} onChangeText={(location) => set({ location })} maxLength={80} />
        <Input label="Languages" placeholder="Hindi, Odia" value={kit.languages ?? ''} onChangeText={(languages) => set({ languages })} maxLength={80} />
      </Card>

      <Card title="Followers" icon="users">
        {list(
          'stats',
          [
            { key: 'followers', label: 'Followers, e.g. 12K', max: 20 },
            { key: 'avg_views', label: 'Average views (optional)', max: 20 },
            { key: 'engagement', label: 'Engagement, e.g. 4.5%', max: 10 },
            { key: 'url', label: 'Profile link or username', max: 2000, url: true },
          ],
          'Add platform',
          8,
          { platform: 'instagram', followers: '', avg_views: '', url: '', engagement: '' },
          (row, index) => (
            <Row>
              {PLATFORMS.map((item) => (
                <Chip key={item.id} label={item.label} selected={row.platform === item.id} onPress={() => editRow('stats', index, { platform: item.id })} />
              ))}
            </Row>
          ),
        )}
      </Card>

      <Card title="Your audience" icon="pie-chart">
        <Body small muted>
          Copy these from Instagram or YouTube insights. Leave a box empty to hide it.
        </Body>
        <Input label="Women %" value={audience.female == null ? '' : String(audience.female)} onChangeText={(v) => setAudience({ female: percent(v) })} keyboardType="number-pad" maxLength={3} />
        <Input label="Men %" value={audience.male == null ? '' : String(audience.male)} onChangeText={(v) => setAudience({ male: percent(v) })} keyboardType="number-pad" maxLength={3} />
        {genderTotal > 100 && <Note tone="warn">Women and men add up to {genderTotal}%. It should be 100% or less.</Note>}
        {AGE_GROUPS.map((group) => (
          <Input
            key={group}
            label={`Age ${group} %`}
            value={String(audience.ages?.find((age) => age.label === group)?.percent ?? '')}
            onChangeText={(value) => setAge(group, value)}
            keyboardType="number-pad"
            maxLength={3}
          />
        ))}
        {ageTotal > 100 && <Note tone="warn">Age adds up to {ageTotal}%. It should be 100% or less.</Note>}
        <Input label="Top places" placeholder="Bhubaneswar, Cuttack, Puri" value={audience.cities ?? ''} onChangeText={(cities) => setAudience({ cities })} maxLength={150} />
      </Card>

      <Card title="Top content" icon="play-circle">
        <Body small muted>
          Your best 6 posts or videos. YouTube links show their thumbnail.
        </Body>
        {list(
          'content',
          [
            { key: 'title', label: 'Title', max: 100 },
            { key: 'url', label: 'Link to the post or video', max: 2000, url: true },
            { key: 'views', label: 'Views (optional)', max: 20 },
          ],
          'Add content',
          6,
          { title: '', url: '', views: '' },
        )}
      </Card>

      <Card title="Packages and rates" icon="tag">
        <Body small muted>
          Anyone with your media kit link can see these. Leave empty to share rates only on request.
        </Body>
        {list(
          'rates',
          [
            { key: 'title', label: 'What you offer, e.g. 1 Instagram reel', max: 80 },
            { key: 'price', label: 'Price, e.g. ₹5,000', max: 40 },
            { key: 'details', label: 'What is included (optional)', max: 300 },
          ],
          'Add rate',
          10,
          { title: '', price: '', details: '' },
          (row, index) => (
            <Row style={{ justifyContent: 'space-between' }}>
              <Body>Highlight as most popular</Body>
              <Switch value={!!row.popular} onValueChange={(popular) => editRow('rates', index, { popular })} accessibilityLabel="Most popular" />
            </Row>
          ),
        )}
      </Card>

      <Card title="Past collaborations" icon="award">
        {list(
          'collabs',
          [
            { key: 'brand', label: 'Brand name', max: 80 },
            { key: 'note', label: 'What you did (optional)', max: 200 },
            { key: 'url', label: 'Link to the post or video (optional)', max: 2000, url: true },
          ],
          'Add collaboration',
          12,
          { brand: '', note: '', url: '' },
        )}
      </Card>

      <Card title="Contact line" icon="message-square">
        <Input
          label="Shown above the enquiry form"
          placeholder="I reply to brand messages within 2 days."
          value={kit.reply_note ?? ''}
          onChangeText={(reply_note) => set({ reply_note })}
          maxLength={160}
        />
      </Card>

      {dirty && <Note tone="warn">You have unsaved changes.</Note>}
      <Btn title={dirty ? 'Save changes' : 'Saved'} icon="save" kind="primary" busy={busy === 'save'} disabled={!dirty || !!busy} onPress={() => save(kit, 'Media kit saved')} />
    </>
  );
}

export default function MediaKitScreen() {
  return (
    <PageScreen title="Media Kit" subtitle="Your numbers and rates, for brands" emptyText="Create your page first, then you can build your media kit.">
      {/* the form restarts only when the saved kit changes, so typing is not lost on a refresh */}
      {(page, _config, reload) => <Editor key={`${page.id}-${JSON.stringify(page.media_kit ?? null)}`} page={page} reload={reload} />}
    </PageScreen>
  );
}
