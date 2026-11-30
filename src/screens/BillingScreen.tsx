import * as Linking from 'expo-linking';

import { SITE_URL } from '../api';
import { useAuth } from '../auth';
import { billingApi } from '../common';
import { useLoad } from '../useLoad';
import { Body, Btn, Card, Gate, Note, Screen } from '../ui';

// Payment runs on the website: the Razorpay checkout cannot run inside Expo Go
export function BillingScreen() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useLoad(() => billingApi());
  const subscription = data?.subscription;

  return (
    <Screen title="Plan & Billing" back onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />

      {data && subscription && (
        <>
          <Note>
            {subscription.is_pro
              ? `${subscription.plan_name} is active. ${subscription.auto_renew ? 'Renews on' : 'Expires on'}: ${subscription.expires_at_formatted ?? '—'}`
              : 'You are on the free plan.'}
          </Note>

          {data.packages.map((pack) => {
            const current = pack.slug === subscription.plan;
            return (
              <Card key={pack.id} title={`${pack.name}${current ? ' (your plan)' : ''}`} icon={current ? 'check-circle' : 'zap'} tone={current ? 'lime' : 'white'}>
                <Body bold>{Number(pack.price_monthly) ? `₹${Number(pack.price_monthly)} / month` : 'Free'}</Body>
                {(pack.bullet_points ?? pack.features ?? []).map((point) => (
                  <Body key={point} small>
                    • {point}
                  </Body>
                ))}
              </Card>
            );
          })}

          <Btn title="Manage plan on website" icon="external-link" kind="primary" onPress={() => Linking.openURL(`${SITE_URL}/${user?.account_type}/billing`)} />
          <Body small muted center>
            Payments and invoices are on the website. When you come back, pull down to refresh.
          </Body>

          {data.transactions.length > 0 && (
            <Card title="Payments" icon="list">
              {data.transactions.map((t) => (
                <Body key={t.id} small>
                  {new Date(t.created_at).toLocaleDateString('en-IN')} · {t.currency === 'USD' ? '$' : '₹'}{Number(t.amount)} · {t.status ?? ''}
                </Body>
              ))}
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
