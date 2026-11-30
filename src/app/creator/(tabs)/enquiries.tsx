import * as Linking from 'expo-linking';
import { Alert } from 'react-native';

import { creatorApi, type BioPage, type Enquiry } from '../../../creator/data';
import { PageScreen, StatusTag, useAction } from '../../../creator/parts';
import { useLoad } from '../../../useLoad';
import { Body, Btn, Card, Gate, Row } from '../../../ui';

const replyLink = (contact: string) => (contact.includes('@') ? `mailto:${contact}` : `tel:${contact.replace(/[^+0-9]/g, '')}`);

function Inbox({ page }: { page: BioPage }) {
  const { data, error, loading, reload } = useLoad(() => creatorApi.enquiries(page.id), String(page.id));
  const { busy, run } = useAction(reload);
  const unread = data?.data.filter((enquiry) => !enquiry.read_at).length ?? 0;
  const markRead = (enquiry: Enquiry) => run('read', () => creatorApi.readEnquiry(page.id, enquiry.id));

  const remove = (enquiry: Enquiry) =>
    Alert.alert(`Delete message from ${enquiry.name}?`, 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => run('delete', () => creatorApi.deleteEnquiry(page.id, enquiry.id)) },
    ]);

  return (
    <>
      <Gate loading={loading} error={error} retry={reload} ready={!!data} />
      {data && (
        <>
          <Card tone="lime" title={`Enquiry form is ${data.enabled ? 'on' : 'off'}`} icon="inbox">
            <Body small>
              {data.enabled
                ? page.status === 'published'
                  ? 'Visitors can send you a message from your page.'
                  : 'It will show on your page once you publish it.'
                : 'Turn it on to show "Send an enquiry" on your page.'}
            </Body>
            <Btn
              title={data.enabled ? 'Turn off' : 'Turn on'}
              kind="primary"
              busy={busy === 'toggle'}
              onPress={() => run('toggle', () => creatorApi.update(page.id, { enquiries: !data.enabled }))}
            />
          </Card>

          {data.data.length === 0 ? (
            <Card>
              <Body muted center>
                No messages yet. They appear here when someone fills the form on your page.
              </Body>
            </Card>
          ) : (
            <Body bold>
              {unread} new · {data.data.length} total
            </Body>
          )}

          {data.data.map((enquiry) => (
            <Card key={enquiry.id} title={enquiry.name} icon="user">
              {!enquiry.read_at && <StatusTag on={false} onText="" offText="New" />}
              <Body small muted>
                {enquiry.contact} · {new Date(enquiry.created_at).toLocaleString('en-IN')}
              </Body>
              <Body>{enquiry.message}</Body>
              <Row>
                <Btn
                  title="Reply"
                  icon="corner-up-left"
                  kind="primary"
                  onPress={() => {
                    if (!enquiry.read_at) markRead(enquiry);
                    Linking.openURL(replyLink(enquiry.contact)).catch(() => Alert.alert('No app to reply with', enquiry.contact));
                  }}
                />
                {!enquiry.read_at && <Btn title="Mark read" icon="check" disabled={!!busy} onPress={() => markRead(enquiry)} />}
                <Btn icon="trash-2" kind="danger" label={`Delete message from ${enquiry.name}`} disabled={!!busy} onPress={() => remove(enquiry)} />
              </Row>
            </Card>
          ))}
        </>
      )}
    </>
  );
}

export default function Enquiries() {
  return (
    <PageScreen title="Enquiries" subtitle="Messages from brands" emptyText="Create your page first, then you can collect enquiries.">
      {(page) => <Inbox key={page.id} page={page} />}
    </PageScreen>
  );
}
