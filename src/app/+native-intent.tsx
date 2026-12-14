/**
 * The share extension opens the app with a link like
 * togetherwego://dataUrl=togetherwegoShareKey. That isn't a screen, so we
 * send it to the home screen and let ShareIntentHandler take over.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  if (path.includes('dataUrl=')) return '/';
  return path;
}
