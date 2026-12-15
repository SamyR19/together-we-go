import { router } from 'expo-router';
import { useState } from 'react';

import { PasswordField } from '@/components/auth/PasswordField';
import { InlineError } from '@/components/InlineError';
import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { useAuth } from '@/data/auth';
import { validateEmail, validateName, validatePassword } from '@/services/validation';

/** CREATE AN ACCOUNT: first name, email, password. Then your trips sync between phones. */
export default function SignUp() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [confirmSent, setConfirmSent] = useState(false);

  const errors = { name: validateName(name), email: validateEmail(email), password: validatePassword(password) };

  const submit = async () => {
    setSubmitted(true);
    setError(undefined);
    if (errors.name || errors.email || errors.password) return;
    setBusy(true);
    const result = await signUp(name, email, password);
    setBusy(false);
    if (result.error) return setError(result.error);
    if (result.needsConfirm) return setConfirmSent(true);
    router.dismissAll();
    router.replace('/');
  };

  if (confirmSent) {
    return (
      <SheetScreen
        title="Check your email"
        subtitle={`We sent a link to ${email.trim()}`}
        footer={<Button label="I confirmed it, sign in" size="lg" fullWidth onPress={() => router.replace({ pathname: '/sign-in', params: { email: email.trim() } })} />}>
        <Card>
          <AppText>Tap the link in the email to turn on your account. Then come back and sign in.</AppText>
          <AppText variant="small" tone="muted">
            Don&apos;t see it? Check your spam folder.
          </AppText>
        </Card>
      </SheetScreen>
    );
  }

  return (
    <SheetScreen
      title="Create an account"
      subtitle="So your friends see the same trip on their phones"
      footer={<Button label="Create account" size="lg" fullWidth loading={busy} onPress={submit} />}>
      <Card>
        <TextField
          label="First name"
          placeholder="Sam"
          value={name}
          onChangeText={setName}
          errorText={submitted ? (errors.name ?? undefined) : undefined}
          autoComplete="given-name"
          textContentType="givenName"
          maxLength={40}
          autoFocus
        />
        <TextField
          label="Email"
          placeholder="name@school.org"
          value={email}
          onChangeText={setEmail}
          errorText={submitted ? (errors.email ?? undefined) : undefined}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
        />
        <PasswordField
          label="Password"
          helperText="At least 8 characters, with a letter and a number"
          value={password}
          onChangeText={setPassword}
          errorText={submitted ? (errors.password ?? undefined) : undefined}
          autoComplete="new-password"
          textContentType="newPassword"
          onSubmitEditing={submit}
        />
      </Card>
      {error ? <InlineError>{error}</InlineError> : null}
      <Button label="I already have an account" variant="ghost" fullWidth onPress={() => router.replace('/sign-in')} />
    </SheetScreen>
  );
}
