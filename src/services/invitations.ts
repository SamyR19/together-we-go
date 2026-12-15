import { friendlyError } from '@/services/errors';
import { supabase } from '@/lib/supabase';

/**
 * TRIP INVITATIONS: trips someone added you to that you haven't answered.
 * They live in trip_members with join_status = 'invited'.
 */
export type Invitation = {
  tripId: string;
  title: string;
  destination?: string;
  startDate?: string;
  endDate?: string;
  cover?: string;
  invitedBy?: string;
  memberCount?: number;
};

/** True when the database doesn't have the invitation functions yet. */
const missingFunction = (msg: string) => /my_invitations|respond_to_invitation|function|schema cache/i.test(msg);

/**
 * Your open invitations. Uses my_invitations() for names and dates; if that
 * function isn't in the database yet, it still finds your invited rows
 * (without trip names, because you can't read a trip until you join).
 */
export async function loadInvitations(userId: string): Promise<{ invitations: Invitation[]; error?: string; limited?: boolean }> {
  const rich = await supabase.rpc('my_invitations');
  if (!rich.error) {
    return {
      invitations: (rich.data ?? []).map((r) => ({
        tripId: r.trip_id,
        title: r.title,
        destination: r.destination ?? undefined,
        startDate: r.start_date ?? undefined,
        endDate: r.end_date ?? undefined,
        cover: r.cover ?? undefined,
        invitedBy: r.invited_by ?? undefined,
        memberCount: r.member_count,
      })),
    };
  }
  if (!missingFunction(rich.error.message)) return { invitations: [], error: friendlyError(rich.error.message) };
  const plain = await supabase.from('trip_members').select('trip_id').eq('user_id', userId).eq('join_status', 'invited');
  if (plain.error) return { invitations: [], error: friendlyError(plain.error.message) };
  return { invitations: plain.data.map((r) => ({ tripId: r.trip_id, title: 'A trip invitation' })), limited: true };
}

/** Accept or decline. Declining always works; accepting needs the new database function. */
export async function answerInvitation(userId: string, tripId: string, accept: boolean): Promise<{ error?: string }> {
  const res = await supabase.rpc('respond_to_invitation', { p_trip_id: tripId, p_accept: accept });
  if (!res.error) return {};
  if (missingFunction(res.error.message)) {
    if (!accept) {
      const left = await supabase.from('trip_members').update({ join_status: 'left' }).eq('trip_id', tripId).eq('user_id', userId);
      return left.error ? { error: friendlyError(left.error.message) } : {};
    }
    return { error: 'Accepting invites needs a quick database update. For now, ask the organizer for the join code and use Join with code.' };
  }
  return { error: friendlyError(res.error.message) };
}
