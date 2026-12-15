import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useAuth } from '@/data/auth';
import { loadInvitations, type Invitation } from '@/services/invitations';

type InvitationsState = { invitations: Invitation[]; loading: boolean; error?: string; limited?: boolean };

/** Your open trip invitations. Reloads every time the screen comes back into view. */
export function useInvitations() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [state, setState] = useState<InvitationsState>({ invitations: [], loading: !!userId });

  const reload = useCallback(async () => {
    if (!userId) return setState({ invitations: [], loading: false });
    setState((s) => ({ ...s, loading: true }));
    const result = await loadInvitations(userId);
    setState({ ...result, loading: false });
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return { ...state, reload, userId };
}
