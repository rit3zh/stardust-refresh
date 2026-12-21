# stardust-refresh

An experimental pull to refresh where a satellite drops out of the Dynamic Island and the photos on the page turn to stardust.

---

https://github.com/user-attachments/assets/3730da7f-1d5b-431f-b5e2-6b68b6d3b489

## ⚙️ Installation

```bash
git clone https://github.com/rit3zh/stardust-refresh
cd stardust-refresh
bun install
bunx expo run:ios
```

The app uses [`react-native-webgpu`](https://github.com/wcandillon/react-native-webgpu), so it needs a development build and won't run in Expo Go. It is made for iOS and looks best on a device with a Dynamic Island. Without one, the satellite comes in from above the screen. On web the effect is off and the page is a plain scroll view.

---

## 🚀 Usage

Wrap the page in `SatelliteRefresh` and give it the values from `useRefreshMotion`. This is enough for the satellite on its own:

```tsx
import { SatelliteRefresh, useRefreshMotion } from "@/components/satellite-refresh";

export default function Screen() {
  const motion = useRefreshMotion();

  return (
    <SatelliteRefresh motion={motion} onRefresh={loadNews} backgroundColor="#000000">
      <Page />
    </SatelliteRefresh>
  );
}
```

To turn the photos to dust, add `Stardust` as the `overlay` and call `scatter` inside `onRefresh`:

```tsx
import { SatelliteRefresh, useRefreshMotion } from "@/components/satellite-refresh";
import { type IStardustHandle, Stardust, useStage } from "@/components/stardust";
import { SATELLITE_DISH } from "@/constants/components/satellite-refresh.const";

const motion = useRefreshMotion();
const stage = useStage();
const stardustRef = useRef<IStardustHandle>(null);

const refresh = async () => {
  await Promise.all([loadNews(), stardustRef.current?.scatter(travellers)]);
  showNextPhotos();
};

<SatelliteRefresh
  motion={motion}
  onRefresh={refresh}
  backgroundColor="#000000"
  overlay={
    <Stardust
      ref={stardustRef}
      motion={motion}
      stage={stage}
      photos={photos}
      galaxy={{ x: width / 2, y: height / 2, radius: width * 0.52 }}
      dish={{ x: width / 2 + SATELLITE_DISH.x, y: SATELLITE_DISH.y }}
    />
  }
>
  <Page stage={stage} />
</SatelliteRefresh>;
```

Each traveller is one photo on the page: where it is, which photo it is now and which photo it becomes. Up to 6 can fly at once.

```tsx
{
  place: { x: 16, y: 120, width: 361, height: 290, radius: 26 },
  before: require("@/assets/images/news/blue-marble.jpg"),
  after: require("@/assets/images/news/pillars-of-creation.jpg"),
}
```

The real photos have to hide while the dust is flying. Use `photoOpacity` with `landing(order)`, where `order` is the photo's place in the list of travellers:

```tsx
const photoStyle = useAnimatedStyle(() => ({
  opacity: photoOpacity(stage, landing(order)),
}));
```

See [`use-home-refresh.ts`](src/components/home/hooks/use-home-refresh.ts) and [`edition.util.ts`](src/components/home/utils/edition.util.ts) for the full version, which measures the photos on screen.

`SatelliteRefresh` takes:

| Prop              | Type                           | What it does                                           |
| ----------------- | ------------------------------ | ------------------------------------------------------ |
| `motion`          | `TRefreshMotion`               | Shared values from `useRefreshMotion`                  |
| `onRefresh`       | `() => Promise<unknown>`       | The satellite stays out until this finishes            |
| `backgroundColor` | `string`                       | Colour behind the page                                 |
| `overlay`         | `ReactNode`                    | Drawn above the page and the satellite                 |
| `labelStyle`      | `StyleProp<TextStyle>`         | Style of the status label                              |
| `ref`             | `Ref<ISatelliteRefreshHandle>` | `launch()` starts a refresh without pulling            |

`Stardust` takes:

| Prop     | Type                   | What it does                                                       |
| -------- | ---------------------- | ------------------------------------------------------------------ |
| `motion` | `TRefreshMotion`       | The same values you gave `SatelliteRefresh`                        |
| `stage`  | `TStage`               | Shared values from `useStage`, also used to hide the real photos   |
| `photos` | `number[]`             | The photos to keep loaded for the next refresh                     |
| `galaxy` | `IGalaxy`              | Centre and radius of the galaxy the dust forms                     |
| `dish`   | `IPoint`               | Where the satellite's dish is on screen                            |
| `ref`    | `Ref<IStardustHandle>` | `scatter(travellers)` gets the photos ready to fly                 |

With Reduce Motion on, the photos change without the dust.

---

## 🧩 Customizing

| What                                       | Where                                                                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Stories and editions                       | [`src/data/nasa-news.json`](src/data/nasa-news.json)                                                                     |
| Photos                                     | [`src/constants/news-photos.const.ts`](src/constants/news-photos.const.ts)                                               |
| Pull distance, spring, timing and labels   | [`src/constants/components/satellite-refresh.const.ts`](src/constants/components/satellite-refresh.const.ts)             |
| Satellite, island and Saturn sizes         | [`src/constants/components/satellite-refresh.const.ts`](src/constants/components/satellite-refresh.const.ts)             |
| Dust size and timing                       | [`src/constants/components/stardust.const.ts`](src/constants/components/stardust.const.ts)                               |
| Galaxy position, card sizes and load time  | [`src/constants/components/home.const.ts`](src/constants/components/home.const.ts)                                       |
| Colours                                    | [`src/constants/palette.const.ts`](src/constants/palette.const.ts)                                                       |
| Satellite shaders                          | [`src/constants/components/satellite-refresh-shaders.const.ts`](src/constants/components/satellite-refresh-shaders.const.ts) |
| Dust shaders                               | [`src/constants/components/stardust-shaders.const.ts`](src/constants/components/stardust-shaders.const.ts)               |

The news is bundled with the app, so a refresh moves to the next edition and the loading time is simulated.

The main components:

| Component                                                | What it does                                                          |
| -------------------------------------------------------- | --------------------------------------------------------------------- |
| [`satellite-refresh`](src/components/satellite-refresh)  | The pull gesture, the island drop and the 3D satellite                |
| [`stardust`](src/components/stardust)                    | Breaks the photos into dust, forms the galaxy and builds the new ones |
| [`home`](src/components/home)                            | The news page, and the refresh that connects the two                  |
| [`story`](src/components/story)                          | Photos and text that fade in time with the dust                       |

---

## 🧱 Stack

[Expo SDK 58](https://expo.dev/changelog) · [React Native 0.88](https://reactnative.dev/) · [Expo Router](https://docs.expo.dev/router/introduction/) · [React Native WebGPU](https://github.com/wcandillon/react-native-webgpu) · [WGSL](https://www.w3.org/TR/WGSL/) · [Reanimated](https://docs.swmansion.com/react-native-reanimated/) · [Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) · [Expo UI](https://docs.expo.dev/versions/latest/sdk/ui/)

Stories are from [NASA](https://www.nasa.gov). Photos are from NASA, ESA, CSA and others, with the credit for each one in [`nasa-news.json`](src/data/nasa-news.json).
