import { AVATAR_COLORS, avatarColor, colorFor } from '../rows';

describe('avatarColor', () => {
  it('uses the color the person picked', () => {
    expect(avatarColor({ id: 'u1', avatar_color: '#0B7C7C' })).toBe('#0B7C7C');
  });

  it('falls back to the color from their id when none is picked', () => {
    expect(avatarColor({ id: 'u1', avatar_color: null })).toBe(colorFor('u1'));
    expect(avatarColor({ id: 'u1' })).toBe(colorFor('u1'));
  });

  it('ignores anything that is not a #RRGGBB color', () => {
    expect(avatarColor({ id: 'u1', avatar_color: 'red' })).toBe(colorFor('u1'));
  });

  it('only ever picks from the palette', () => {
    expect(AVATAR_COLORS).toContain(colorFor('someone-else'));
  });
});
