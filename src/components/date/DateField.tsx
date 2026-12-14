import { TextField } from '@/components/ui';

/** Android and web: a labeled text box that takes YYYY-MM-DD. */
export function DateField({ label, value, onChange, errorText }: { label: string; value: string; onChange: (value: string) => void; min?: string; errorText?: string }) {
  return <TextField label={label} placeholder="YYYY-MM-DD" value={value} onChangeText={onChange} errorText={errorText} keyboardType="numbers-and-punctuation" maxLength={10} />;
}
