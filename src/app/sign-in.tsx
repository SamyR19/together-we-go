import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { PasswordField } from '@/components/auth/PasswordField';
import { InlineError } from '@/components/InlineError';
import { SheetScreen } from '@/components/SheetScreen';
import { Button, Card, TextField } from '@/components/ui';
import { useAuth } from '@/data/auth';
import { validateEmail } from '@/services/validation';

/** SIGN IN with your email and password. */
export default function SignIn() {
  const params = useLocalSearchParams<{ email?: string }>();
  const { signIn } = useAuth();
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const emailError = validateEmail(email);
  const passwordError = password.length === 0 ? 'Enter your password.' : null;

  const submit = async () => {
    setSubmitted(true);
    setError(undefined);
    if (emailError || passwordError) return;
    setBusy(true);
    const result = await signIn(email, password);
    setBusy(false);
    if (result.error) return setError(result.error);
    router.dismissAll();
    router.replace('/');
  };

  return (
    <SheetScreen title="Sign in" subtitle="Welcome back" footer={<Button label="Sign in" size="lg" fullWidth loading={busy} onPress={submit} />}>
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
          textContentType="username"
          autoFocus={!params.email}
        />
        <PasswordField
          label="Password"
          value={password}
          onChangeText={setPassword}
          errorText={submitted ? (passwordError ?? undefined) : undefined}
          autoComplete="current-password"
          textContentType="password"
          onSubmitEditing={submit}
          autoFocus={!!params.email}
        />
      </Card>
      {error ? <InlineError>{error}</InlineError> : null}
      <Button label="Forgot password?" variant="ghost" fullWidth onPress={() => router.push({ pathname: '/forgot-password', params: { email: email.trim() } })} />
      <Button label="Create an account instead" variant="ghost" fullWidth onPress={() => router.replace('/sign-up')} />
    </SheetScreen>
  );
}
