import { router } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import { useEffect } from 'react';

import { useAuth } from '@/data/auth';
import { useStore } from '@/data/store';
import { extractUrl } from '@/services/importLink';

/**
 * SHARE TO TOGETHER WE GO
 * When someone taps Share → Together We Go in TikTok, Instagram, YouTube,
 * Safari, or Maps, iOS opens our app with the link. This waits until you're
 * signed in and your trips have loaded, then opens "Save to a trip".
 * (Signed out? The link waits until you sign in.)
 */
export function ShareIntentHandler() {
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext();
  const { session } = useAuth();
  const { ready } = useStore();

  useEffect(() => {
    if (!hasShareIntent || !session || !ready) return;
    const link = shareIntent.webUrl ?? extractUrl(shareIntent.text ?? '');
    resetShareIntent();
    router.push({ pathname: '/import', params: { url: link ?? shareIntent.text ?? '' } });
  }, [hasShareIntent, shareIntent, session, ready, resetShareIntent]);

  return null;
}
