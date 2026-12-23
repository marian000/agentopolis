import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import type { CityDesign, Grid, PlacedBuilding, Tile } from '../game/city-design';
import { buildingInfo } from '../levels/buildings';
import { CityView, type Scene } from '../map/city-view';
import { buildingHeight } from '../map/shapes';
import { fitView, toScreen, toTile, type Point, type View } from '../map/view';

interface CityMapProps {
  design: CityDesign;
  grid: Grid;
  scene: Omit<Scene, 'design'>;
  disabled: boolean;
  onReady: (view: CityView | null) => void;
  onBuilding: (id: string) => void;
  onTile: (tile: Tile) => void;
  onHover: (tile: Tile | null) => void;
}

/** The PixiJS map, with real HTML buttons as building names so a keyboard can use them too. */
export function CityMap({ design, grid, scene, disabled, onReady, onBuilding, onTile, onHover }: CityMapProps) {
  const host = useRef<HTMLDivElement>(null);
  const [pixi, setPixi] = useState<CityView | null>(null);
  const [failed, setFailed] = useState(false);
  const [size, setSize] = useState({ width: 1, height: 1 });
  const view = useMemo(() => fitView(size.width, size.height, grid), [size, grid]);

  useEffect(() => {
    const element = host.current!;
    let closed = false;
    let created: CityView | null = null;
    CityView.create(element, grid).then(
      (next) => {
        if (closed) return next.destroy();
        created = next;
        setPixi(next);
        onReady(next);
      },
      (error: unknown) => {
        console.error('The map could not start', error);
        if (!closed) setFailed(true);
      },
    );
    const observer = new ResizeObserver(() =>
      setSize({ width: element.clientWidth, height: element.clientHeight }),
    );
    observer.observe(element);
    return () => {
      closed = true;
      observer.disconnect();
      onReady(null);
      setPixi(null);
      created?.destroy();
    };
  }, [grid, onReady]);

  useEffect(() => pixi?.resize(size.width, size.height), [pixi, size]);
  const { paths, selectedId, ghost, showTiles } = scene;
  useEffect(
    () => pixi?.show({ design, paths, selectedId, ghost, showTiles }),
    [pixi, design, paths, selectedId, ghost, showTiles],
  );

  const pointIn = (event: PointerEvent): Point => {
    const box = host.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  function press(event: PointerEvent) {
    if (disabled || event.button !== 0) return;
    const point = pointIn(event);
    // While placing, buildings behind the pointer must not catch the click.
    const building = showTiles ? undefined : buildingAt(design, view, point);
    if (building) onBuilding(building.id);
    else onTile(toTile(view, point));
  }

  return (
    <div
      className={disabled ? 'city-map' : 'city-map active'}
      onPointerUp={press}
      onPointerMove={(event) => showTiles && onHover(toTile(view, pointIn(event)))}
      onPointerLeave={() => onHover(null)}
    >
      <div ref={host} className="canvas" />
      {failed && <p className="map-error">This browser cannot draw the map. Try another one, with WebGL turned on.</p>}
      {design.buildings.map(({ id, kind, tile }) => {
        const at = toScreen(view, tile, buildingHeight[kind]);
        const fixed = kind === 'requests' || kind === 'client';
        return (
          <button
            key={id}
            type="button"
            className={`map-label${fixed ? ' fixed' : ''}${id === selectedId ? ' selected' : ''}`}
            style={{ left: at.x, top: at.y }}
            disabled={disabled || showTiles}
            onPointerUp={(event) => event.stopPropagation()}
            onClick={() => onBuilding(id)}
          >
            {buildingInfo[kind].name}
          </button>
        );
      })}
    </div>
  );
}

/** The building drawn at this point, front ones first. */
function buildingAt(design: CityDesign, view: View, point: Point): PlacedBuilding | undefined {
  return [...design.buildings]
    .sort((a, b) => b.tile.x + b.tile.y - (a.tile.x + a.tile.y))
    .find(({ kind, tile }) => {
      const centre = toScreen(view, tile);
      const dx = (point.x - centre.x) / view.scale;
      const dy = (point.y - centre.y) / view.scale;
      return Math.abs(dx) < 50 && dy < 26 && dy > -buildingHeight[kind];
    });
}
