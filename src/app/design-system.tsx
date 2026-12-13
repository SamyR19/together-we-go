import { Plus, X } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import {
  AppText,
  Button,
  Card,
  IconButton,
  Screen,
  STATUS_META,
  StatusBadge,
  TextField,
} from '@/components/ui';
import { useTheme, type StatusKind } from '@/theme';

/**
 * A gallery of every building block, in one place.
 * Use it to check how things look in light mode, dark mode, and with
 * big text turned on. Judges can see it too.
 */
export default function DesignSystemScreen() {
  const { colors, spacing } = useTheme();
  const [tripName, setTripName] = useState('');
  const [saving, setSaving] = useState(false);
  const nameError = tripName.length > 80 ? 'Trip names can be up to 80 characters.' : undefined;

  return (
    <Screen>
      <Section title="Text">
        <AppText variant="display">Display</AppText>
        <AppText variant="title">Title</AppText>
        <AppText variant="heading">Heading</AppText>
        <AppText>Body text is 17 points, the iPhone default.</AppText>
        <AppText variant="small" tone="muted">
          Muted text still passes the 4.5 to 1 contrast rule.
        </AppText>
      </Section>

      <Section title="Buttons">
        <Button label="Primary action" onPress={() => {}} />
        <Button label="Secondary" variant="secondary" onPress={() => {}} />
        <Button label="Ghost" variant="ghost" onPress={() => {}} />
        <Button label="Delete trip" variant="danger" onPress={() => {}} />
        <Button label="Disabled" disabled />
        <Button
          label="Save"
          loading={saving}
          onPress={() => {
            setSaving(true);
            setTimeout(() => setSaving(false), 1500);
          }}
        />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <IconButton accessibilityLabel="Add idea" icon={<Plus color={colors.text} />} />
          <IconButton accessibilityLabel="Close" icon={<X color={colors.text} />} />
        </View>
      </Section>

      <Section title="Status badges">
        <AppText variant="small" tone="muted">
          Each one has a color, an icon, AND a word, so it works without color.
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {(Object.keys(STATUS_META) as StatusKind[]).map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </View>
      </Section>

      <Section title="Text fields">
        <TextField
          label="Trip name"
          placeholder="Chicago weekend"
          helperText="Up to 80 characters"
          value={tripName}
          onChangeText={setTripName}
          errorText={nameError}
        />
        <TextField label="Join code" errorText="That code didn't match any trip." value="ABC12" />
      </Section>

      <Section title="Cards">
        <Card
          onPress={() => {}}
          accessibilityLabel="Kayak tour, Saturday 2 PM, confirmed"
          accessibilityHint="Opens the plan item">
          <AppText variant="heading">Kayak tour</AppText>
          <AppText tone="muted">Saturday, 2:00 to 4:00 PM</AppText>
          <StatusBadge status="confirmed" />
        </Card>
        <Card>
          <AppText variant="heading">Art museum</AppText>
          <AppText tone="muted">Backup if it rains</AppText>
          <StatusBadge status="backup" />
        </Card>
      </Section>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="title">{title}</AppText>
      {children}
    </View>
  );
}
