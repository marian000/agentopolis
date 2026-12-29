import { describe, expect, it } from 'vitest';
import dictionary from '../i18n/ro';
import { find, setDictionary } from '../i18n/translate';
import { isKnown } from '../game/district';
import { sightOf } from '../game/street';
import { trucksAt } from '../map/district-street';
import { SHOPS, SOURCES, WEEK } from '../sim/district-city';
import { deskOf, isWrong, newCity, playWith, sourceOf, STOPS, type City } from '../sim/district';
import { special, ordersOf } from '../sim/district-robots';
import { approveTexts, causeText, everyRule, jobText, messageText, deliveryStory, deliveryText, itemOf, newsText, placeName, sceneTexts, shopTexts, sightText, sourceTexts, whenText } from './district';

/** Looks at a city again and again while somebody plays. */
function watch(seed: number, weeks: number, look: (city: City) => void) {
  const { asleep, blindInstall } = special as Record<string, Parameters<typeof ordersOf>[1]>;
  for (const habit of [asleep!, { ...blindInstall!, sam: true, lab: true, reuse: true }]) {
    playWith(newCity(seed), weeks * WEEK, 5, (city) => {
      look(city);
      return ordersOf(city, habit);
    });
  }
}

describe('the texts of the first district', () => {
  it('has every sentence of a played city in Romanian', () => {
    setDictionary('ro', dictionary);
    const texts = new Set<string>([
      ...everyRule, ...Object.values(approveTexts).flatMap(({ name, text }) => [name, text]),
      ...Object.values(placeName), ...Object.values(sceneTexts),
      ...SHOPS.flatMap((shop) => Object.values(shopTexts[shop])), ...SOURCES.flatMap((source) => Object.values(sourceTexts[source])),
      ...(['changed', 'flaw', 'note', 'slip'] as const).flatMap((cause) => SOURCES.flatMap((source) => (['reader', 'desk'] as const).map((family) => causeText(cause, family, source)))),
    ]);
    for (const seed of [0, 3]) {
      watch(seed, 20, (city) => {
        for (const news of city.news.slice(-6)) texts.add(newsText(city, news));
        for (const job of deskOf(city)) texts.add(jobText(city, job)).add(whenText(city.t, job.due ?? city.t));
        const { shops, link } = sightOf(city, 'miller');
        for (const shop of SHOPS) texts.add(sightText(shops[shop]) ?? 'Runs');
        for (const one of link!.users) texts.add(deliveryText(city.t, one) ?? 'Runs').add(deliveryStory(city.t, one) ?? 'Runs');
        for (const { request } of city.waiting) texts.add('boxes' in request ? itemOf(request) : messageText(request));
      });
    }
    const missing = [...texts].filter((text) => !find(text).known);
    setDictionary('en', {});
    expect(missing).toEqual([]);
    expect(texts.size).toBeGreaterThan(200);
  });

  it('says nothing about a mistake that nobody has seen, but shows what a stopped system would have done', () => {
    const states = new Set<string>();
    watch(0, 12, (city) => {
      for (const one of city.record) {
        if (one.state === 'left' && !one.seen && one.end !== 'noticed') expect(isKnown(one)).toBe(false);
        if (isWrong(one)) states.add(`${one.state} ${isKnown(one)}`);
      }
      // A stop always has something to show.
      for (const news of city.news) if (STOPS.includes(news.what) && news.what !== 'quit') expect(news.shop).toBeDefined();
    });
    expect(states).toContain('left false');
    expect(states).toContain('left true');
  });

  it('sends trucks only to clients, and always from their own supplier', () => {
    let seen = 0;
    watch(0, 4, (city) => {
      for (const { shop, source } of trucksAt(city.t, sightOf(city, null).trips)) {
        seen++;
        expect(['runs', 'building']).toContain(city.clients[shop].status);
        expect(source).toBe(sourceOf(city, shop));
      }
    });
    expect(seen).toBeGreaterThan(0);
  });
});
