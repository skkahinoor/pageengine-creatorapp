import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { creatorApi, pageUrl, type BioPage } from '../../../creator/data';
import { CreatePage } from '../../../creator/PageEditor';
import { choosePage, StatusTag, useAction } from '../../../creator/parts';
import { billingApi } from '../../../common';
import { useLoad } from '../../../useLoad';
import { Body, Btn, Card, Gate, Note, Row, Screen, Sheet } from '../../../ui';

const open = (id: number) => {
  choosePage(id);
  router.push({ pathname: '/creator/bio/[id]', params: { id: String(id) } });
};

export default function MyPages() {
  const { data, error, loading, reload } = useLoad(() => creatorApi.pages());
  const { busy, run } = useAction(reload);
  const [creating, setCreating] = useState(false);

  const billing = useLoad(() => billingApi());
  const subscription = billing.data?.subscription;

  const pages = data?.data ?? [];
  // The plan decides first: a paid creator is never limited or called free. Null means no limit
  const serverLimit = data?.config?.page_limit === undefined ? 1 : data.config.page_limit;
  const limit = subscription?.is_pro ? null : serverLimit;
  // Until the plan is known nothing is said about being full
  const full = Boolean(subscription) && limit !== null && pages.length >= limit;
  const planName = subscription ? (subscription.is_pro ? subscription.plan_name || 'Creator' : 'Creator Free') : '';

  const created = async (id: number) => {
    setCreating(false);
    await reload();
    open(id);
  };

  const remove = (page: BioPage) =>
    Alert.alert(
      `Delete @${page.username}?`,
      'The page, its links, stats and enquiries will be removed. Its address stops working. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => run(`delete-${page.id}`, () => creatorApi.remove(page.id)) },
      ],
    );

  return (
    <Screen
      title="My Pages"
      subtitle={
        data && subscription
          ? limit === null
            ? `${planName} · ${pages.length} ${pages.length === 1 ? 'page' : 'pages'}, no limit`
            : `${planName} · ${pages.length} of ${limit} used`
          : 'Your link-in-bio pages'
      }
      onRefresh={() => {
        reload();
        billing.reload();
      }}
      refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {!!billing.error && !subscription && <Note tone="error">Could not load your plan: {billing.error}</Note>}

      {data && pages.length === 0 && <CreatePage onCreated={created} />}

      {pages.length > 0 && <Btn title="Create page" icon="plus" kind="primary" disabled={full} onPress={() => setCreating(true)} />}
      {pages.length > 0 && full && (
        <>
          <Note tone="warn">
            Your free plan allows {limit} {limit === 1 ? 'page' : 'pages'}. Upgrade to create as many as you like.
          </Note>
          <Btn title="View plans" icon="zap" onPress={() => router.push('/creator/billing')} />
        </>
      )}

      {pages.map((page) => {
        const published = page.status === 'published';
        return (
          <Card key={page.id} title={page.profile.name} icon="link">
            <StatusTag on={published && !page.blocked_reason} onText="Published" offText={page.blocked_reason ? 'Taken down' : 'Draft'} />
            <Body small muted>
              @{page.username} · {page.links.length} {page.links.length === 1 ? 'link' : 'links'}
            </Body>
            <Row>
              <Btn title="Edit" icon="edit-2" kind="primary" onPress={() => open(page.id)} />
              {published && !page.blocked_reason && <Btn title="Visit" icon="external-link" onPress={() => Linking.openURL(pageUrl(page))} />}
              <Btn icon="trash-2" kind="danger" label={`Delete @${page.username}`} busy={busy === `delete-${page.id}`} disabled={!!busy} onPress={() => remove(page)} />
            </Row>
          </Card>
        );
      })}

      {creating && (
        <Sheet title="New page" onClose={() => setCreating(false)}>
          <CreatePage onCreated={created} />
        </Sheet>
      )}
    </Screen>
  );
}
