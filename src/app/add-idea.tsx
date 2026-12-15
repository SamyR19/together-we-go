import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { ClipboardPaste, ImageIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { SheetScreen } from '@/components/SheetScreen';
import { Missing } from '@/components/trip/Missing';
import { AppText, Button, Card, StatusBadge, TextField } from '@/components/ui';
import { newId } from '@/data/ids';
import { useTrip, useStore } from '@/data/store';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { PlaceCategory, SourceType } from '@/domain/types';
import { findDuplicate, guessCategory, parseSharedLink } from '@/services/importLink';
import { guessFromScreenshot } from '@/services/screenshotText';
import { canReadScreenshots, textFromImage } from '@/services/textFromImage';
import { parseMoney, validatePlaceName } from '@/services/validation';
import { useTheme } from '@/theme';

/**
 * ADD AN IDEA (also the end of the social import flow).
 * 1. Paste or share a link. 2. We guess what we can. 3. You confirm.
 */
export default function AddIdea() {
  const { id, url: sharedUrl } = useLocalSearchParams<{ id: string; url?: string }>();
  const trip = useTrip(id);
  const { dispatch } = useStore();
  const { colors, spacing } = useTheme();

  // If the app was opened from a share, read that link right away (once).
  const [initial] = useState(() => {
    const out = sharedUrl ? parseSharedLink(sharedUrl) : null;
    return out && !('error' in out) ? out : null;
  });
  const [link, setLink] = useState(initial?.url ?? sharedUrl ?? '');
  const [linkError, setLinkError] = useState<string>();
  const [source, setSource] = useState<{ type: SourceType; label: string; url: string } | null>(
    initial ? { type: initial.sourceType, label: initial.sourceLabel, url: initial.url } : null,
  );
  const [name, setName] = useState(initial?.suggestedName ?? '');
  const [category, setCategory] = useState<PlaceCategory>(
    initial?.suggestedName ? guessCategory(initial.suggestedName) : 'attraction',
  );
  const [cost, setCost] = useState('0');
  const [duration, setDuration] = useState('60');
  const [tags, setTags] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [reading, setReading] = useState(false);
  const [guesses, setGuesses] = useState<string[] | null>(null);

  const readLink = (text: string) => {
    if (!text.trim()) {
      setSource(null);
      setLinkError(undefined);
      return;
    }
    const out = parseSharedLink(text);
    if ('error' in out) {
      setSource(null);
      setLinkError(out.error);
      return;
    }
    setLinkError(undefined);
    setLink(out.url);
    setSource({ type: out.sourceType, label: out.sourceLabel, url: out.url });
    if (out.suggestedName && !name) {
      setName(out.suggestedName);
      setCategory(guessCategory(out.suggestedName));
    }
  };

  // US-14: pick a screenshot, read its words on the phone, and offer name guesses.
  const fromScreenshot = async () => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (picked.canceled || !picked.assets[0]) return;
    setReading(true);
    try {
      const lines = await textFromImage(picked.assets[0].uri);
      const guess = guessFromScreenshot(lines ?? []);
      setGuesses(guess.names);
      if (guess.url && !source) readLink(guess.url);
      if (guess.address && !notes) setNotes(guess.address);
    } catch {
      setGuesses([]);
    } finally {
      setReading(false);
    }
  };
  const pickGuess = (g: string) => {
    setName(g);
    setCategory(guessCategory(g));
  };

  if (!trip) return <Missing />;

  const nameError = validatePlaceName(name);
  const costValue = parseMoney(cost);
  const costError = costValue === null ? 'Enter a price like 25 (use 0 for free).' : costValue > 5000 ? 'That price is too high.' : null;
  const durationValue = Number(duration);
  const durationError = !Number.isInteger(durationValue) || durationValue < 10 || durationValue > 720 ? 'Use minutes, from 10 to 720.' : null;

  const save = () => {
    setSubmitted(true);
    if (nameError || costError || durationError || linkError) return;
    // US-13: warn before saving the same idea twice.
    const twin = findDuplicate(trip.places, { name, url: source?.url });
    if (twin) {
      Alert.alert('Already saved', `"${twin.name}" is already in this trip. Add anyway?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Add anyway', onPress: commit },
      ]);
      return;
    }
    commit();
  };

  const commit = () => {
    dispatch({
      type: 'addPlace',
      tripId: trip.id,
      id: newId('p'),
      place: {
        name: name.trim(),
        category,
        costPerPerson: costValue ?? 0,
        durationMin: durationValue,
        tags: tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 8),
        sourceType: source?.type ?? 'manual',
        sourceUrl: source?.url,
        notes: notes.trim() || undefined,
      },
    });
    router.back();
  };

  return (
    <SheetScreen title="Add an idea" subtitle={trip.title} footer={<Button label="Save idea" size="lg" fullWidth onPress={save} />}>
      <Card>
        <AppText variant="heading">Got a link?</AppText>
        <TextField
          label="TikTok, Instagram, YouTube, or Maps link"
          placeholder="https://"
          value={link}
          onChangeText={(t) => {
            setLink(t);
            setLinkError(undefined);
          }}
          onBlur={() => readLink(link)}
          onSubmitEditing={() => readLink(link)}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          errorText={linkError}
        />
        <Button
          label="Paste from clipboard"
          variant="secondary"
          icon={<ClipboardPaste size={18} color={colors.text} />}
          onPress={async () => {
            const text = await Clipboard.getStringAsync();
            setLink(text);
            readLink(text);
          }}
        />
        {canReadScreenshots() ? (
          <Button
            label={reading ? 'Reading screenshot…' : 'Add from screenshot'}
            variant="secondary"
            loading={reading}
            icon={<ImageIcon size={18} color={colors.text} />}
            accessibilityHint="Pick a screenshot. We read the words on your phone and suggest a name."
            onPress={fromScreenshot}
          />
        ) : null}
        {guesses ? (
          <View style={{ gap: spacing.sm }} accessibilityLiveRegion="polite">
            {guesses.length > 0 ? (
              <>
                <AppText variant="label">Is it one of these? Tap to use it, then check it.</AppText>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                  {guesses.map((g) => (
                    <Chip key={g} label={g} selected={name === g} onPress={() => pickGuess(g)} />
                  ))}
                </View>
              </>
            ) : (
              <AppText variant="small" tone="muted">
                We couldn&apos;t find a place name in that screenshot. Type it below.
              </AppText>
            )}
          </View>
        ) : null}
        {source ? (
          <View style={{ gap: spacing.xs }}>
            <StatusBadge status="confirmed" label={`Link from ${source.label} saved`} />
            <AppText variant="small" tone="muted">
              We keep the original link so anyone can open the post. Check the name below.
            </AppText>
          </View>
        ) : null}
      </Card>

      <Card>
        <AppText variant="heading">About the place</AppText>
        <TextField
          label="Name"
          placeholder="Lou Malnati's Pizzeria"
          value={name}
          onChangeText={setName}
          errorText={submitted ? (nameError ?? undefined) : undefined}
          maxLength={130}
        />
        <AppText variant="label">Type</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {(Object.keys(PLACE_CATEGORIES) as PlaceCategory[]).map((c) => (
            <Chip key={c} icon={PLACE_CATEGORIES[c]} label={PLACE_CATEGORIES[c].label} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <TextField label="Cost per person ($)" value={cost} onChangeText={setCost} keyboardType="decimal-pad" errorText={submitted ? (costError ?? undefined) : undefined} />
          </View>
          <View style={{ flex: 1 }}>
            <TextField label="Time (minutes)" value={duration} onChangeText={setDuration} keyboardType="number-pad" errorText={submitted ? (durationError ?? undefined) : undefined} />
          </View>
        </View>
        <TextField
          label="Tags (optional)"
          placeholder="outdoors, water"
          helperText="Separate with commas. Tags help match the group's hard no's."
          value={tags}
          onChangeText={setTags}
          autoCapitalize="none"
        />
        <TextField label="Notes (optional)" value={notes} onChangeText={setNotes} multiline maxLength={1000} />
      </Card>
    </SheetScreen>
  );
}
