import { describe, expect, it } from 'vitest';
import { SHOPS, SOURCES } from '../sim/district-city';
import { comingTo, isWrong, newCity, order, playWith, sourceOf, type City } from '../sim/district';
import { ordersOf, special } from '../sim/district-robots';
import { onTable } from './district';
import { SCENES, sceneOf } from './district-scenes';
import { deliveryNow, sightOf } from './street';

function watch(seed: number, weeks: number, look: (city: City) => void) {
  playWith(newCity(seed), weeks * 300, 5, (city) => {
    look(city);
    return ordersOf(city, special.asleep);
  });
}

describe('what a map of the street may show', () => {
  it('is the same with and without a mistake that nobody has seen', () => {
    let hidden = 0;
    for (const seed of [0, 1, 2]) watch(seed, 8, (city) => {
      const secret = (one: City['record'][number]) => one.state === 'left' && !one.seen && one.end !== 'noticed' && isWrong(one);
      if (!city.record.some(secret)) return;
      hidden++;
      const clean = { ...city, record: city.record.map((one) => (secret(one) ? { ...one, got: one.right } : one)) };
      for (const source of [null, ...SOURCES]) expect(sightOf(clean, source)).toEqual(sightOf(city, source));
    });
    expect(hidden).toBeGreaterThan(20);
  });

  it('links a supplier only to its own clients, and tells the truth about its trucks', () => {
    let came = 0;
    watch(0, 6, (city) => {
      for (const source of SOURCES) {
        const { link } = sightOf(city, source);
        for (const delivery of link!.users) {
          expect(sourceOf(city, delivery.shop)).toBe(source);
          if (delivery.next !== undefined) expect(comingTo(city, delivery.shop).map(({ t }) => t)).toContain(delivery.next);
          if (delivery.last !== undefined) {
            came++;
            expect(delivery.last).toBeLessThan(city.t);
            expect(Math.floor(delivery.last / 60)).toBe(Math.floor(city.t / 60));
          }
        }
      }
    });
    expect(came).toBeGreaterThan(20);
  });

  it('counts what waits exactly, and says when the first is due', () => {
    watch(1, 6, (city) => {
      const { shops } = sightOf(city, null);
      expect(SHOPS.reduce((sum, shop) => sum + shops[shop].waiting, 0)).toBe(city.waiting.length);
      for (const shop of SHOPS) expect(shops[shop].due !== undefined).toBe(shops[shop].waiting > 0);
    });
  });

  it('knows shops with one program apart from shops with one supplier', () => {
    const city = sceneOf('slip');
    expect(sightOf(city, null).twins).toEqual([['nora', 'rosa']]);
    expect(sightOf(city, null).link).toBeNull();
  });
});

describe('the ready moments', () => {
  it('are what their names say', () => {
    const [quiet, slip, pile] = SCENES.map(sceneOf) as [City, City, City];
    expect(quiet.waiting).toHaveLength(0);
    expect(onTable(quiet, [])).toHaveLength(0);
    expect(onTable(slip, []).map(({ what, shop }) => `${what} ${shop}`)).toContain('noticed nora');
    const users = sightOf(slip, 'miller').link!.users;
    expect(users.map(({ shop, last }) => [shop, last! % 60])).toEqual([['nora', 0], ['rosa', 20]]);
    expect(deliveryNow(slip.t, users[1]!)).toEqual({ what: 'came', t: 200 });
    expect(sightOf(pile, null).shops.nora.waiting).toBe(34);
    // They can be played on like any other city.
    expect(order(pile, { do: 'stop', shop: 'nora', stopped: true }).clients.nora.stopped).toBe(true);
  });
});
