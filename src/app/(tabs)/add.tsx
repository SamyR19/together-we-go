import { Redirect } from 'expo-router';

/** The "+" tab never shows its own page. The tab bar opens the New Trip sheet instead. */
export default function AddTab() {
  return <Redirect href="/new-trip" />;
}
