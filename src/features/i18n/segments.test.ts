import { expect, it } from 'vitest';
import { dictionary, type Target } from './lexicon';
import { fieldWarnings } from './segments';

const away = {
  es: 'Camiseta visitante', pt: 'Camisa visitante', fr: 'Maillot supporter extérieur',
  it: 'Maglia da trasferta', de: 'Kinder-Auswärts-Fantrikot', nl: 'Uitshirt', pl: 'Koszulka wyjazdowa',
};

for (const locale of Object.keys(away) as (keyof typeof away)[]) {
  it('localizes national team navigation and checks kit identity in ' + locale, () => {
    const copy = dictionary(locale as Target);
    for (const name of ['Spain', 'Portugal', 'Italy', 'Japan']) {
      expect(copy[name + ' National Team']).toBeTruthy();
      expect(copy[name + ' National Team']).not.toContain('National Team');
    }
    expect(fieldWarnings(locale, 'Third Fan Jersey', away[locale])).toContain('third-as-away');
    expect(fieldWarnings(locale, 'Away and third kits', away[locale])).not.toContain('third-as-away');
    expect(fieldWarnings(locale, 'Away shirt https://example.org/third-jersey', away[locale])).toEqual([]);
  });
}

it('allows outer seams on a third kit', () => {
  expect(fieldWarnings('fr', 'Third shorts with outer seams', 'Short de la troisième tenue avec coutures extérieures')).toEqual([]);
});
