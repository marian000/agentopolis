import type { Sight } from '../../game/street';
import { deliveryStory, shopTexts, sightText, sourceTexts, whenText } from '../../levels/district';
import { linkColor, TWIN_COLOR } from '../../map/district/plan';
import type { ShopId } from '../../sim/district-city';
import type { Pick } from './Street';

interface Props {
  readonly now: number;
  readonly sight: Sight;
  readonly twins: readonly ShopId[] | undefined;
  readonly picked: Pick | null;
  readonly is3D: boolean;
  readonly onVisit: (shop: ShopId) => void;
  readonly onPanel: () => void;
  readonly onHide: () => void;
  readonly onSwitch: () => void;
}
/** What the map can only hint at, in whole words, right under it. */
export function StreetFoot({ now, sight: { shops, link }, twins, picked, is3D, onVisit, onPanel, onHide, onSwitch }: Props) {
  const shop = picked?.what === 'shop' ? picked.shop : null;
  const source = picked?.what === 'source' ? picked.source : null;
  return (
    <div className="st-foot">
      <div className="st-foot-head">
        {shop && (
          <p>
            <b>{shopTexts[shop].name}</b> <span>{sightText(shops[shop])}</span>
            {shops[shop].due !== undefined && <span>The first is due {whenText(now, shops[shop].due)}</span>}
          </p>
        )}
        {source && source !== link?.source && <p><b>{sourceTexts[source].name}</b></p>}
        {!picked && <p>Choose a shop. Or choose a supplier, and see who gets its slips.</p>}
        {shop && is3D && <button type="button" className="text-button" onClick={() => onVisit(shop)}>Go nearer</button>}
        {picked && <button type="button" className="text-button st-more" onClick={onPanel}>Show more below</button>}
        <button type="button" className="text-button st-switch" onClick={onSwitch}>{is3D ? 'Simple map' : 'Map in 3D'}</button>
      </div>
      {link && (
        <div className="st-link">
          <i style={{ background: linkColor(link.source) }} />
          <div>
            <p><b>{sourceTexts[link.source].name}</b> {link.users.length === 0 ? 'None of your clients uses it yet.' : link.users.length === 1 ? 'One of your clients uses it:' : `${link.users.length} of your clients use it:`}</p>
            {link.users.length > 0 && <ul>{link.users.map((one) => <li key={one.shop}><b>{shopTexts[one.shop].name}</b> <span>{deliveryStory(now, one)}</span></li>)}</ul>}
          </div>
          <button type="button" className="text-button" onClick={onHide}>Hide</button>
        </div>
      )}
      {twins && (
        <div className="st-link">
          <i style={{ background: TWIN_COLOR }} />
          <div>
            <p>These clients share one program. A repair of it is for all of them:</p>
            <ul>{twins.map((one) => <li key={one}><b>{shopTexts[one].name}</b></li>)}</ul>
          </div>
        </div>
      )}
    </div>
  );
}
