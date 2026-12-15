import { Eye, EyeOff } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { AppText, TextField, type TextFieldProps } from '@/components/ui';
import { useTheme } from '@/theme';

/** A password box with a "Show" button, so people can check what they typed. */
export function PasswordField(props: Omit<TextFieldProps, 'secureTextEntry'>) {
  const { colors, spacing } = useTheme();
  const [shown, setShown] = useState(false);
  return (
    <View style={{ gap: spacing.xs }}>
      <TextField {...props} secureTextEntry={!shown} autoCapitalize="none" autoCorrect={false} />
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: shown }}
        accessibilityLabel="Show password"
        onPress={() => setShown(!shown)}
        hitSlop={8}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 44 }}>
        <Icon sf={shown ? 'eye.slash' : 'eye'} fallback={shown ? EyeOff : Eye} size={16} color={colors.primary} />
        <AppText variant="label" tone="primary">
          {shown ? 'Hide password' : 'Show password'}
        </AppText>
      </Pressable>
    </View>
  );
}
