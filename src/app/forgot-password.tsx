import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { InlineError } from '@/components/InlineError';
import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { useAuth } from '@/data/auth';
import { validateEmail } from '@/services/validation';

/** FORGOT PASSWORD: we email a link. Opening it on this phone lets you pick a new password. */
export default function ForgotPassword() {
  const params = useLocalSearchParams<{ email?: string }>();
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState(params.email ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const emailError = validateEmail(email);

  const submit = async () => {
    setSubmitted(true);
    setError(undefined);
    if (emailError) return;
    setBusy(true);
    const result = await sendPasswordReset(email);
    setBusy(false);
    if (result.error) return setError(result.error);
    setSent(true);
  };

  if (sent) {
    return (
      <SheetScreen title="Check your email" subtitle={`If ${email.trim()} has an account, a reset link is on its way.`} footer={<Button label="Back to sign in" size="lg" fullWidth onPress={() => router.back()} />}>
        <Card>
          <AppText>Open the email on this phone and tap the link. The app opens so you can pick a new password.</AppText>
        </Card>
      </SheetScreen>
    );
  }

  return (
    <SheetScreen title="Reset your password" subtitle="We'll email you a link" footer={<Button label="Send reset link" size="lg" fullWidth loading={busy} onPress={submit} />}>
      <Card>
        <TextField
          label="Email"
          placeholder="name@school.org"
          value={email}
          onChangeText={setEmail}
          errorText={submitted ? (emailError ?? undefined) : undefined}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          autoFocus
          onSubmitEditing={submit}
        />
      </Card>
      {error ? <InlineError>{error}</InlineError> : null}
    </SheetScreen>
  );
}
