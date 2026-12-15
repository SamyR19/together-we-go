import { Button, Host, Text } from '@expo/ui/swift-ui';
import { buttonStyle, controlSize, font, frame, tint } from '@expo/ui/swift-ui/modifiers';
import * as Haptics from 'expo-haptics';

import { BRAND_BLUE } from './GlassButton';

/**
 * Apple's OWN Liquid Glass button (SwiftUI `.buttonStyle(.glassProminent)`
 * or `.glass`), drawn by iOS itself through Expo UI. This is the exact same
 * button Apple uses in its apps on iOS 26.
 */
export function NativeGlassButton({
  label,
  onPress,
  prominent,
  fullWidth,
  large,
}: {
  label: string;
  onPress: () => void;
  prominent: boolean;
  fullWidth?: boolean;
  large?: boolean;
}) {
  return (
    <Host matchContents={{ vertical: true, horizontal: !fullWidth }} style={fullWidth ? { alignSelf: 'stretch' } : { alignSelf: 'flex-start' }}>
      <Button
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        modifiers={[buttonStyle(prominent ? 'glassProminent' : 'glass'), controlSize(large ? 'extraLarge' : 'large'), ...(prominent ? [tint(BRAND_BLUE)] : [])]}>
        <Text modifiers={[font({ size: large ? 19 : 16, weight: 'semibold' }), ...(fullWidth ? [frame({ maxWidth: 10000 })] : [])]}>{label}</Text>
      </Button>
    </Host>
  );
}
