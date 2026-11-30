import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { useAuth } from '../../../auth';
import { creatorApi, pageUrl, type BioPage } from '../../../creator/data';
import { copyLink, Numbers, PagePicker, StatusTag, useChosenPage } from '../../../creator/parts';
import { billingApi } from '../../../common';
import { useLoad } from '../../../useLoad';
import { FONT } from '../../../theme';
import { Body, Btn, Card, Gate, Note, Row, S, Screen } from '../../../ui';

function Checklist({ page }: { page: BioPage }) {
  const key = `pe_bio_shared_${page.id}`;
  const [shared, setShared] = useState(true);
  useEffect(() => {
    SecureStore.getItemAsync(key).then((value) => setShared(value === '1'));
  }, [key]);

  const published = page.status === 'published';
  const toPage = () => router.push({ pathname: '/creator/bio/[id]', params: { id: String(page.id) } });
  const steps = [
    { label: 'Add your photo and save', done: Boolean(page.profile.avatar_url), button: 'Add photo', run: toPage },
    { label: `Add 3 links (${Math.min(page.links.length, 3)}/3)`, done: page.links.length >= 3, button: 'Add link', run: toPage },
    { label: 'Publish your page', done: published, button: 'Publish', run: toPage },
    {
      label: 'Put your link in your Instagram bio',
      done: shared,
      button: published ? 'I did it' : '',
      run: () => SecureStore.setItemAsync(key, '1').then(() => setShared(true)),
    },
  ];
  const finished = steps.filter((step) => step.done).length;
  if (finished === steps.length) return null;

  return (
    <Card title={`Get your page ready (${finished} of ${steps.length})`} icon="check-square">
      {steps.map((step) => (
        <Row key={step.label} style={{ flexWrap: 'nowrap' }}>
          <View style={{ flex: 1 }}>
            <Body muted={step.done}>
              {step.done ? '✓ ' : '○ '}
              {step.label}
            </Body>
          </View>
          {!step.done && !!step.button && (
            <View>
              <Btn title={step.button} onPress={step.run} />
            </View>
          )}
        </Row>
      ))}
    </Card>
  );
}

function Overview({ page }: { page: BioPage }) {
  const stats = useLoad(() => creatorApi.stats(page.id, 7), String(page.id));
  const kit = useLoad(() => creatorApi.kitStats(page.id), String(page.id));
  const enquiries = useLoad(() => creatorApi.enquiries(page.id), String(page.id));
  const billing = useLoad(() => billingApi());

  const published = page.status === 'published';
  const url = pageUrl(page);
  const messages = enquiries.data?.data ?? [];
  const unread = messages.filter((message) => !message.read_at).length;
  const top = [...(stats.data?.data.links ?? [])].filter((link) => link.clicks > 0).sort((a, b) => b.clicks - a.clicks).slice(0, 3);
  const known = (value: number | undefined) => (value === undefined ? '–' : String(value));
  const subscription = billing.data?.subscription;

  return (
    <>
      <Card>
        <StatusTag on={published} onText="Published" offText="Draft" />
        <Body bold>{published ? url : 'Your page is a draft. Publish it so people can open it.'}</Body>
        <Row>
          <Btn title="Edit page" icon="edit-2" kind="primary" onPress={() => router.push({ pathname: '/creator/bio/[id]', params: { id: String(page.id) } })} />
          {published && <Btn title="Copy link" icon="copy" onPress={() => copyLink(url)} />}
          {published && <Btn title="View" icon="eye" onPress={() => Linking.openURL(url)} />}
        </Row>
      </Card>

      {!!page.blocked_reason && <Note tone="error">PageEngine took this page down: {page.blocked_reason}. Contact support.</Note>}

      <Card title="Last 7 days" icon="bar-chart-2">
        <Numbers
          items={[
            ['Views', known(stats.data?.data.views)],
            ['Clicks', known(stats.data?.data.clicks)],
          ]}
        />
        <Numbers
          items={[
            ['New enquiries', known(enquiries.data ? unread : undefined), enquiries.data?.enabled === false ? 'Form is off' : 'Not read yet'],
            ['Links', String(page.links.length), 'With products'],
          ]}
        />
      </Card>

      <Checklist page={page} />

      {subscription && (
        <Card tone="lime">
          <Body small bold>
            Current plan
          </Body>
          <Text style={{ fontFamily: FONT.extrabold, fontSize: 22, color: S.ink }}>
            {subscription.is_pro ? subscription.plan_name || 'Creator' : 'Creator Free'}
          </Text>
          <Body small>
            {!subscription.is_pro ? 'Free forever. No expiry.' : subscription.expires_at_formatted ? `Active till ${subscription.expires_at_formatted}.` : 'Active.'}
          </Body>
          <Btn title={subscription.is_pro ? 'View plan' : 'Upgrade'} icon="zap" onPress={() => router.push('/creator/billing')} />
        </Card>
      )}

      <Card title="Latest enquiries" icon="inbox">
        {messages.length === 0 ? (
          <Body muted>
            {enquiries.error ? 'Could not load your enquiries.' : enquiries.data?.enabled === false ? 'The enquiry form is off.' : 'No messages yet.'}
          </Body>
        ) : (
          messages.slice(0, 3).map((message) => (
            <View key={message.id}>
              <Body bold>
                {message.name}
                {!message.read_at ? '  • New' : ''}
              </Body>
              <Body small muted>
                {message.message.slice(0, 120)}
              </Body>
            </View>
          ))
        )}
        <Btn title="View all" icon="arrow-right" onPress={() => router.navigate('/creator/enquiries')} />
      </Card>

      <Card title="Most clicked" icon="mouse-pointer">
        {top.length === 0 ? (
          <Body muted>{stats.error ? 'Could not load your stats.' : 'No clicks in the last 7 days. Your own visits are not counted.'}</Body>
        ) : (
          top.map((link) => (
            <Row key={link.id} style={{ justifyContent: 'space-between' }}>
              <Body bold>{link.title}</Body>
              <Body muted>{link.clicks} clicks</Body>
            </Row>
          ))
        )}
      </Card>

      <Card title={`Media kit is ${page.media_kit?.enabled ? 'on' : 'off'}`} icon="briefcase">
        <Body muted>
          {kit.data && kit.data.data.total > 0
            ? `Opened ${kit.data.data.week.views} times in the last 7 days.`
            : 'One link with your followers and rates, to send to brands.'}
        </Body>
        <Btn title={page.media_kit?.enabled ? 'Edit media kit' : 'Set it up'} onPress={() => router.navigate('/creator/media-kit')} />
      </Card>
    </>
  );
}

export default function CreatorHome() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useLoad(() => creatorApi.pages());
  const page = useChosenPage(data?.data);

  return (
    <Screen title={`Hi ${user?.name.split(' ')[0] ?? ''}`} subtitle="One link. Everything you make." onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && !page && (
        <Card title="Create your link-in-bio" icon="link">
          <Body>Pick your handle and add your first links. It takes a few minutes.</Body>
          <Btn title="Create my page" icon="plus" kind="primary" onPress={() => router.navigate('/creator/page')} />
        </Card>
      )}
      {page && <PagePicker pages={data!.data} value={page.id} />}
      {page && <Overview key={page.id} page={page} />}
    </Screen>
  );
}
