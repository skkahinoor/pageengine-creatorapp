import { useLocalSearchParams } from 'expo-router';

import { creatorApi, DEFAULT_CONFIG } from '../../../creator/data';
import { PageEditor } from '../../../creator/PageEditor';
import { billingApi } from '../../../common';
import { useLoad } from '../../../useLoad';
import { Body, Card, Gate, Screen } from '../../../ui';

export default function EditPage() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { data, error, loading, reload } = useLoad(() => creatorApi.pages());
  const billing = useLoad(() => billingApi());
  const page = data?.data.find((item) => item.id === id);

  return (
    <Screen title={page ? `@${page.username}` : 'Edit page'} back onRefresh={reload} refreshing={loading && !!data}>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && !page && (
        <Card>
          <Body>This page was not found.</Body>
        </Card>
      )}
      {page && <PageEditor page={page} config={data!.config ?? DEFAULT_CONFIG} paid={Boolean(billing.data?.subscription.is_pro)} reload={reload} />}
    </Screen>
  );
}
