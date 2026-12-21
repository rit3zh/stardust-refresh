import type {
  ISatelliteMaterials,
  TRefreshStatus,
  TStatusLabelWeight,
  TVector3,
} from '@/components/satellite-refresh/interface';

const REFRESH_CLOSE_AFTER_SECONDS: number = 0.66;
const REFRESH_CLOSING_DAMPING: number = 21;
const REFRESH_COME_OUT_SECONDS: number = 0.6;
const REFRESH_DAMPING: number = 15;
const REFRESH_FLICK_PULL: number = 60;
const REFRESH_FLICK_SPEED: number = 1500;
const REFRESH_GIVE: number = 1.1;
const REFRESH_LAUNCH_PULL: number = 146;
const REFRESH_MAX_PULL: number = 560;
const REFRESH_MIN_SECONDS: number = 3.9;
const REFRESH_PHASE_HELD: number = 1;
const REFRESH_PHASE_IDLE: number = 0;
const REFRESH_PHASE_LEAVING: number = 4;
const REFRESH_PHASE_RETURNING: number = 2;
const REFRESH_PHASE_WORKING: number = 3;
const REFRESH_SEND_SECONDS: number = 0.7;
const REFRESH_SPRING_STEPS: number = 4;
const REFRESH_STATUS_LABELS: Record<TRefreshStatus, string> = {
  pull: 'Pull to launch',
  ready: 'Release to launch',
  working: 'Receiving the latest news',
};
const REFRESH_STATUS_ORDER: readonly TRefreshStatus[] = ['pull', 'ready', 'working'];
const REFRESH_STIFFNESS: number = 190;

const SATELLITE_BALL_RADIUS: number = 33;
const SATELLITE_BODY: Readonly<TVector3> = [18, 23, 18];
const SATELLITE_CAMERA: number = 900;
const SATELLITE_CANVAS_HEIGHT: number = 440;
const SATELLITE_COLUMNS: number = 9;
const SATELLITE_HOLD: number = 196;
const SATELLITE_HOLD_Y: number = 138;
const SATELLITE_DISH: { x: number; y: number } = { x: 9, y: SATELLITE_HOLD_Y + 50 };
const SATELLITE_ISLAND_HALF_HEIGHT: number = 18;
const SATELLITE_ISLAND_HALF_WIDTH: number = 46.5;
const SATELLITE_ISLAND_MIN_INSET: number = 59;
const SATELLITE_ISLAND_OFFSCREEN_Y: number = -34;
const SATELLITE_LEAVE_SECONDS: number = 0.95;
const SATELLITE_MATERIALS: ISatelliteMaterials = {
  white: 0,
  silver: 1,
  dark: 2,
  glass: 3,
  beacon: 4,
  gold: 5,
};
const SATELLITE_PART_ANCHORS: readonly Readonly<TVector3>[] = [
  [18, 0, 0],
  [-18, 0, 0],
  [0, -22, 8],
  [0, 23, 0],
  [0, 0, 18],
];
const SATELLITE_PLANET_RADIUS: number = 40;
const SATELLITE_RINGS: readonly (readonly [number, number])[] = [
  [1.25, 1.94],
  [2.03, 2.29],
];
const SATELLITE_SECTORS: number = 36;
const SATELLITE_TILES: number = SATELLITE_SECTORS * 2;
const SATELLITE_TILE_FLOATS: number = 12;
const SATELLITE_VERTEX_FLOATS: number = 8;

const STATUS_LABEL_ROLL_SECONDS: number = 0.4;
const STATUS_LABEL_WEIGHTS: Record<string, TStatusLabelWeight> = {
  400: 'regular',
  500: 'medium',
  600: 'semibold',
  700: 'bold',
};

export {
  REFRESH_CLOSE_AFTER_SECONDS,
  REFRESH_CLOSING_DAMPING,
  REFRESH_COME_OUT_SECONDS,
  REFRESH_DAMPING,
  REFRESH_FLICK_PULL,
  REFRESH_FLICK_SPEED,
  REFRESH_GIVE,
  REFRESH_LAUNCH_PULL,
  REFRESH_MAX_PULL,
  REFRESH_MIN_SECONDS,
  REFRESH_PHASE_HELD,
  REFRESH_PHASE_IDLE,
  REFRESH_PHASE_LEAVING,
  REFRESH_PHASE_RETURNING,
  REFRESH_PHASE_WORKING,
  REFRESH_SEND_SECONDS,
  REFRESH_SPRING_STEPS,
  REFRESH_STATUS_LABELS,
  REFRESH_STATUS_ORDER,
  REFRESH_STIFFNESS,
  SATELLITE_BALL_RADIUS,
  SATELLITE_BODY,
  SATELLITE_CAMERA,
  SATELLITE_CANVAS_HEIGHT,
  SATELLITE_COLUMNS,
  SATELLITE_DISH,
  SATELLITE_HOLD,
  SATELLITE_HOLD_Y,
  SATELLITE_ISLAND_HALF_HEIGHT,
  SATELLITE_ISLAND_HALF_WIDTH,
  SATELLITE_ISLAND_MIN_INSET,
  SATELLITE_ISLAND_OFFSCREEN_Y,
  SATELLITE_LEAVE_SECONDS,
  SATELLITE_MATERIALS,
  SATELLITE_PART_ANCHORS,
  SATELLITE_PLANET_RADIUS,
  SATELLITE_RINGS,
  SATELLITE_SECTORS,
  SATELLITE_TILES,
  SATELLITE_TILE_FLOATS,
  SATELLITE_VERTEX_FLOATS,
  STATUS_LABEL_ROLL_SECONDS,
  STATUS_LABEL_WEIGHTS,
};
