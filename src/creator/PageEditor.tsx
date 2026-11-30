import * as Linking from 'expo-linking';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import qrcode from 'qrcode-generator';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Image, View } from 'react-native';

import { creatorApi, pageUrl, type BioConfig, type BioPage, type HandleCheck } from './data';
import { LinkList } from './Links';
import { copyLink, Numbers, shareLink, StatusTag, useAction } from './parts';
import { profileKey, ProfileSection } from './ProfileSection';
import { toHandle } from '../common';
import { useLoad } from '../useLoad';
import { Body, Btn, Card, Chip, Input, Note, Row, S } from '../ui';

/** Asks the server, a moment after typing stops, whether a handle is free. */
function useHandleCheck(handle: string, pageId?: number) {
  const [result, setResult] = useState<{ handle: string; check: HandleCheck } | null>(null);
  useEffect(() => {
    if (handle.length < 3) return;
    const timer = setTimeout(() => {
      creatorApi.checkHandle(handle, pageId).then((check) => setResult({ handle, check }), () => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [handle, pageId]);
  return result?.handle === handle ? result.check : null;
}

function HandleStatus({ check, onPick }: { check: HandleCheck | null; onPick: (value: string) => void }) {
  if (!check) return null;
  return (
    <View style={{ gap: 8 }}>
      <Note tone={check.available ? 'info' : 'error'}>{check.message}</Note>
      {!check.available && (
        <Row>
          {check.suggestions?.map((suggestion) => <Chip key={suggestion} label={suggestion} onPress={() => onPick(suggestion)} />)}
        </Row>
      )}
    </View>
  );
}

export function CreatePage({ onCreated }: { onCreated: (id: number) => void }) {
  const [handle, setHandle] = useState('');
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const clean = toHandle(handle);
  const check = useHandleCheck(clean);
  const { busy, run } = useAction();

  return (
    <Card title="Create your link-in-bio" icon="link">
      <Body muted>One link for your Instagram, YouTube or resume. Free.</Body>
      <Input label="Choose your handle" value={handle} onChangeText={setHandle} autoCapitalize="none" autoCorrect={false} maxLength={50} />
      <Body small muted>
        pageengine.in/@{clean || 'yourname'}
      </Body>
      <HandleStatus check={check} onPick={setHandle} />
      <Input label="Your name" value={name} onChangeText={setName} maxLength={80} />
      <Input label="Headline (optional)" placeholder="Design student, Pune" value={headline} onChangeText={setHeadline} maxLength={120} />
      <Btn
        title="Create page"
        kind="primary"
        busy={busy === 'create'}
        disabled={!name.trim() || !check?.available}
        onPress={() =>
          run('create', async () => {
            const res = await creatorApi.create({ username: clean, name: name.trim(), headline: headline.trim() || undefined });
            onCreated(res.data.id);
          })
        }
      />
    </Card>
  );
}

function QrCard({ page }: { page: BioPage }) {
  const url = pageUrl(page);
  const image = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    return qr.createDataURL(10, 20);
  }, [url]);

  const share = async () => {
    try {
      const file = new File(Paths.cache, `${page.username}-qr.gif`);
      file.create({ overwrite: true });
      file.write(image.split(',')[1], { encoding: 'base64' });
      await Sharing.shareAsync(file.uri, { mimeType: 'image/gif' });
    } catch (e) {
      Alert.alert('Could not share the QR', e instanceof Error ? e.message : '');
    }
  };

  return (
    <Card title="QR code" icon="grid">
      <Image source={{ uri: image }} style={{ width: 180, height: 180, alignSelf: 'center' }} accessibilityLabel={`QR code for @${page.username}`} />
      <Btn title="Save or share QR" icon="download" onPress={share} />
    </Card>
  );
}

function StatsCard({ page, paid }: { page: BioPage; paid: boolean }) {
  const [days, setDays] = useState(7);
  const { data, error } = useLoad(() => creatorApi.stats(page.id, days), `${page.id}-${days}`);
  const stats = data?.data;
  const most = Math.max(1, ...(stats?.links.map((link) => link.clicks) ?? []));
  const channels: Record<string, string> = { direct: 'Direct and QR', social: 'Social apps', search: 'Search', referral: 'Other websites' };

  return (
    <Card title="Stats" icon="bar-chart-2">
      <Row>
        {(paid ? [7, 30, 90] : [7, 30]).map((value) => (
          <Chip key={value} label={`${value} days`} selected={days === value} onPress={() => setDays(value)} />
        ))}
      </Row>
      {!!error && <Note tone="error">{error}</Note>}
      {stats && (
        <>
          <Numbers
            items={[
              ['Views', String(stats.views)],
              ['Clicks', String(stats.clicks)],
              ['Click rate', `${stats.ctr}%`],
            ]}
          />
          {stats.views === 0 && stats.clicks === 0 ? (
            <Body small muted>
              No visits yet. Your own visits are not counted.
            </Body>
          ) : (
            <>
              {stats.links.map((link) => (
                <View key={link.id} style={{ gap: 4 }}>
                  <Body small>
                    {link.title} · {link.clicks} clicks · {link.ctr}%
                  </Body>
                  <View style={{ height: 6, width: `${(link.clicks / most) * 100}%`, borderRadius: 3, backgroundColor: '#7B1E4E' }} />
                </View>
              ))}
              <Body small muted>
                Visits from: {Object.entries(stats.channels).map(([key, total]) => `${channels[key] ?? key} ${total}`).join(' · ') || 'none'}
              </Body>
            </>
          )}
        </>
      )}
    </Card>
  );
}

function HandleCard({ page, reload }: { page: BioPage; reload: () => Promise<void> }) {
  const [handle, setHandle] = useState(page.username);
  const clean = toHandle(handle);
  const changed = clean.length >= 3 && clean !== page.username;
  const check = useHandleCheck(changed ? clean : '', page.id);
  const { busy, run } = useAction(reload);

  const change = () =>
    Alert.alert('Change handle?', `@${page.username} will stop working. Update the link anywhere you have shared it. New handle: @${clean}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Change handle', style: 'destructive', onPress: () => run('handle', () => creatorApi.setHandle(page.id, clean)) },
    ]);

  return (
    <Card title="Handle" icon="at-sign">
      <Input label="Your handle" value={handle} onChangeText={setHandle} autoCapitalize="none" autoCorrect={false} maxLength={50} />
      {changed && <HandleStatus check={check} onPick={setHandle} />}
      <Btn title="Change handle" busy={busy === 'handle'} disabled={!changed || !check?.available} onPress={change} />
    </Card>
  );
}

export function PageEditor({ page, config, paid, reload }: { page: BioPage; config: BioConfig; paid: boolean; reload: () => Promise<void> }) {
  const { busy, run } = useAction(reload);
  const published = page.status === 'published';
  const hasLink = page.links.some((link) => link.is_active !== false);
  const url = pageUrl(page);

  return (
    <>
      <Card title={`@${page.username}`} icon="link">
        <StatusTag on={published} onText="Published" offText="Draft" />
        <Body small bold>
          {url}
        </Body>
        <Btn
          title={published ? 'Unpublish' : 'Publish'}
          kind={published ? 'secondary' : 'primary'}
          busy={busy === 'status'}
          disabled={!!page.blocked_reason || (!published && !hasLink)}
          onPress={() => run('status', () => creatorApi.setStatus(page.id, published ? 'draft' : 'published'))}
        />
        <Row>
          <Btn title="Copy" icon="copy" onPress={() => copyLink(url)} />
          <Btn title="Share" icon="share-2" onPress={() => shareLink(url)} />
          <Btn title="Open" icon="external-link" disabled={!published} onPress={() => Linking.openURL(url)} />
        </Row>
        {!published && !hasLink && <Note>Add at least one link before publishing.</Note>}
      </Card>

      {!!page.blocked_reason && <Note tone="error">PageEngine took this page down: {page.blocked_reason}. Contact support.</Note>}

      {published && <QrCard page={page} />}
      <StatsCard page={page} paid={paid} />
      <LinkList page={page} config={config} reload={reload} />
      <LinkList page={page} config={config} products reload={reload} />
      <ProfileSection key={profileKey(page)} page={page} config={config} paid={paid} reload={reload} />
      <HandleCard key={page.username} page={page} reload={reload} />
      {!paid && (
        <Body small muted center>
          The Creator plan gives all themes, no badge and 90 day stats.
        </Body>
      )}
      <View style={{ height: 4, backgroundColor: S.bg }} />
    </>
  );
}
