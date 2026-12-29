import { dollars } from '../../levels/district';
import { weekOf } from '../../sim/district-city';
import { running, type City } from '../../sim/district';

/** A whole city in one line. */
export const CityLine = ({ city }: { city: City }) => {
  const clients = running(city).length;
  return <span>Week {weekOf(city.t) + 1}, {clients === 1 ? '1 client' : `${clients} clients`}, {dollars(city.bank)}</span>;
};
