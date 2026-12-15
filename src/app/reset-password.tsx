import { router } from 'expo-router';
import { useState } from 'react';

import { PasswordField } from '@/components/auth/PasswordField';
import { InlineError } from '@/components/InlineError';
import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Button, Card } from '@/components/ui';
import { useAuth } from '@/data/auth';
import { validatePassword } from '@/services/validation';

/** PICK A NEW PASSWORD. The "reset password" email link opens this screen. */
export default function ResetPassword() {
  const { session, setNewPassword } = useAuth();
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const passwordError = validatePassword(password);

  const submit = async () => {
    setSubmitted(true);
    setError(undefined);
    if (passwordError) return;
    setBusy(true);
    const result = await setNewPassword(password);
    setBusy(false);
    if (result.error) return setError(result.error);
    router.dismissAll();
    router.replace('/');
  };

  if (!session) {
    return (
      <SheetScreen title="Link expired" subtitle="This reset link didn't work" footer={<Button label="Send a new link" size="lg" fullWidth onPress={() => router.replace('/forgot-password')} />}>
        <Card>
          <AppText>Reset links only work once and expire after a while. Ask for a new one.</AppText>
        </Card>
      </SheetScreen>
    );
  }

  return (
    <SheetScreen title="Pick a new password" footer={<Button label="Save password" size="lg" fullWidth loading={busy} onPress={submit} />}>
      <Card>
        <PasswordField
          label="New password"
          helperText="At least 8 characters, with a letter and a number"
          value={password}
          onChangeText={setPassword}
          errorText={submitted ? (passwordError ?? undefined) : undefined}
          autoComplete="new-password"
          textContentType="newPassword"
          autoFocus
          onSubmitEditing={submit}
        />
      </Card>
      {error ? <InlineError>{error}</InlineError> : null}
    </SheetScreen>
  );
}
