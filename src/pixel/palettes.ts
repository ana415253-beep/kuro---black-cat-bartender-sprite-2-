/**
 * Curated color palettes for Kuro, the black cat bartender.
 * Obsidian-slate fur stays cleanly separated from deep ink outlines while
 * keeping an unmistakable glossy black-cat silhouette.
 */

export interface CatPalette {
  id: string;
  label: string;
  outline: string;
  furBase: string;
  furDark: string;
  furMid: string;
  furRim: string;
  earInner: string;
  nose: string;
  eyeIris: string;
  eyeBright: string;
  eyePupil: string;
  shirtBase: string;
  shirtShade: string;
  shirtLight: string;
  vestBase: string;
  vestDark: string;
  vestLight: string;
  bowTie: string;
  bowTieShade: string;
  apronBase: string;
  apronShade: string;
  apronLight: string;
  pantsBase: string;
  pantsDark: string;
  pantsLight: string;
  brass: string;
  brassLight: string;
  shoeBase: string;
  shoeLight: string;
  shoeSole: string;
  shakerBase: string;
  shakerShade: string;
  shakerLight: string;
  drinkBase: string;
  drinkLight: string;
  olive: string;
  glassEdge: string;
  glassShine: string;
  trayBase: string;
  trayShade: string;
  shadowBlue: string;
  shadowRim: string;
}

export type VestThemeId = 'burgundy' | 'emerald' | 'midnight' | 'cognac';

export interface VestTheme {
  id: VestThemeId;
  name: string;
  vestBase: string;
  vestDark: string;
  vestLight: string;
  bowTie: string;
  bowTieShade: string;
  apronBase: string;
  apronShade: string;
  apronLight: string;
  drinkBase: string;
  drinkLight: string;
}

export const VEST_THEMES: VestTheme[] = [
  {
    id: 'burgundy',
    name: 'Oxblood',
    vestBase: '#692132',
    vestDark: '#441320',
    vestLight: '#94354b',
    bowTie: '#a82c42',
    bowTieShade: '#691827',
    apronBase: '#2d3140',
    apronShade: '#1c1f2b',
    apronLight: '#454b61',
    drinkBase: '#e39632',
    drinkLight: '#f9d578',
  },
  {
    id: 'emerald',
    name: 'Absinthe',
    vestBase: '#1d4d42',
    vestDark: '#12312a',
    vestLight: '#2e7363',
    bowTie: '#a3333d',
    bowTieShade: '#6e1e26',
    apronBase: '#e2d7c5',
    apronShade: '#b8aa95',
    apronLight: '#f5efe4',
    drinkBase: '#7bc96f',
    drinkLight: '#c8f0b8',
  },
  {
    id: 'midnight',
    name: 'Noir Navy',
    vestBase: '#263859',
    vestDark: '#172238',
    vestLight: '#3c5480',
    bowTie: '#d49a3a',
    bowTieShade: '#96661c',
    apronBase: '#2a2d3a',
    apronShade: '#191b24',
    apronLight: '#414659',
    drinkBase: '#d94d5b',
    drinkLight: '#f598a2',
  },
  {
    id: 'cognac',
    name: 'Old Fashioned',
    vestBase: '#6b4228',
    vestDark: '#452816',
    vestLight: '#96603b',
    bowTie: '#1f2330',
    bowTieShade: '#12141c',
    apronBase: '#e4dfd5',
    apronShade: '#b9b2a4',
    apronLight: '#f7f4ee',
    drinkBase: '#d97a26',
    drinkLight: '#f7c479',
  },
];

export type EyeColorId = 'amber' | 'ice' | 'jade';

export const EYE_PRESETS: Record<EyeColorId, { label: string; iris: string; bright: string }> = {
  amber: { label: 'Amber', iris: '#e8b546', bright: '#fae7a2' },
  ice: { label: 'Cobalt', iris: '#5d93f5', bright: '#bad4ff' },
  jade: { label: 'Emerald', iris: '#52c48c', bright: '#b4f0cf' },
};

export function buildPalette(
  themeId: VestThemeId = 'burgundy',
  eyeId: EyeColorId = 'amber',
): CatPalette {
  const theme = VEST_THEMES.find((t) => t.id === themeId) ?? VEST_THEMES[0];
  const eye = EYE_PRESETS[eyeId];

  return {
    id: `${theme.id}-${eyeId}`,
    label: theme.name,
    outline: '#0d0e16',
    furBase: '#222634',
    furDark: '#161822',
    furMid: '#343a50',
    furRim: '#525b78',
    earInner: '#784856',
    nose: '#8c5a67',
    eyeIris: eye.iris,
    eyeBright: eye.bright,
    eyePupil: '#0d0e16',
    shirtBase: '#e1e5ed',
    shirtShade: '#adb5c7',
    shirtLight: '#f7f9fc',
    vestBase: theme.vestBase,
    vestDark: theme.vestDark,
    vestLight: theme.vestLight,
    bowTie: theme.bowTie,
    bowTieShade: theme.bowTieShade,
    apronBase: theme.apronBase,
    apronShade: theme.apronShade,
    apronLight: theme.apronLight,
    pantsBase: '#272a38',
    pantsDark: '#181a24',
    pantsLight: '#3f455b',
    brass: '#d4a145',
    brassLight: '#f5d98a',
    shoeBase: '#1b1d28',
    shoeLight: '#3e4459',
    shoeSole: '#99582a',
    shakerBase: '#b8c3d4',
    shakerShade: '#6f7c91',
    shakerLight: '#eef3fa',
    drinkBase: theme.drinkBase,
    drinkLight: theme.drinkLight,
    olive: '#769e43',
    glassEdge: '#cad8eb',
    glassShine: '#f4f8ff',
    trayBase: '#383d4f',
    trayShade: '#1f222e',
    shadowBlue: '#3b6df5',
    shadowRim: '#80a7ff',
  };
}

export type BackdropId = 'bar' | 'sage' | 'obsidian' | 'transparent';

export const BACKDROP_OPTIONS: { id: BackdropId; label: string; swatch: string }[] = [
  { id: 'bar', label: 'Midnight Bar', swatch: '#2a1d19' },
  { id: 'sage', label: 'Sage Sheet', swatch: '#bdd0a6' },
  { id: 'obsidian', label: 'Obsidian', swatch: '#1b1e28' },
  { id: 'transparent', label: 'Checker', swatch: '#2b2e3a' },
];

export const SWATCH_GROUPS: { title: string; keys: { key: keyof CatPalette; label: string }[] }[] = [
  {
    title: 'Black Cat Fur & Eyes',
    keys: [
      { key: 'outline', label: 'Ink Outline' },
      { key: 'furBase', label: 'Obsidian Fur' },
      { key: 'furMid', label: 'Satin Sheen' },
      { key: 'furRim', label: 'Rim Light' },
      { key: 'earInner', label: 'Inner Ear' },
      { key: 'eyeIris', label: 'Eye Iris' },
    ],
  },
  {
    title: 'Bartender Uniform',
    keys: [
      { key: 'shirtBase', label: 'Dress Shirt' },
      { key: 'vestBase', label: 'Waistcoat' },
      { key: 'bowTie', label: 'Bow Tie' },
      { key: 'apronBase', label: 'Bar Apron' },
      { key: 'brass', label: 'Brass Buttons' },
      { key: 'shoeSole', label: 'Leather Sole' },
    ],
  },
  {
    title: 'Barware & Shadow',
    keys: [
      { key: 'shakerBase', label: 'Steel Shaker' },
      { key: 'drinkBase', label: 'Cocktail' },
      { key: 'olive', label: 'Olive Garnish' },
      { key: 'shadowBlue', label: 'Cast Shadow' },
    ],
  },
];
