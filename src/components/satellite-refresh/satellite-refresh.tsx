import {
  REFRESH_PHASE_IDLE,
  REFRESH_STATUS_LABELS,
  REFRESH_STATUS_ORDER,
  SATELLITE_CANVAS_HEIGHT,
} from "@/constants/components/satellite-refresh.const";
import { clamp01 } from "@/utils/easing.util";
import { registerComponent } from "@/utils/register-component.util";
import type { FC } from "react";
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
} from "react-native-reanimated";
import {
  type EdgeInsets,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Canvas } from "react-native-webgpu";
import { usePageGestures } from "./hooks/use-page-gestures";
import { useRefreshLoop } from "./hooks/use-refresh-loop";
import { useSatelliteEngine } from "./hooks/use-satellite-engine";
import type { IIsland, ISatelliteRefresh } from "./interface";
import { StatusLabel } from "./status-label";
import { getIsland } from "./utils/island.util";

const SatelliteRefreshBase: FC<ISatelliteRefresh> = ({
  ref,
  motion,
  overlay,
  onRefresh,
  children,
  backgroundColor,
  labelStyle,
}: ISatelliteRefresh & React.ComponentProps<typeof SatelliteRefreshBase>) => {
  const { width } = useWindowDimensions();
  const insets: EdgeInsets = useSafeAreaInsets();
  const island: IIsland = getIsland(insets.top);
  const { pull, scrollY } = motion;

  const { canvasRef, frame } = useSatelliteEngine(width, island);
  const { status, phase, armed, startY, fingerY, letGo } = useRefreshLoop({
    ref,
    motion,
    frame,
    islandY: island.y,
    top: insets.top,
    onRefresh,
  });
  const { pan, scroll, onScroll } = usePageGestures({
    motion,
    phase,
    armed,
    startY,
    fingerY,
    letGo,
  });

  const listProps = useAnimatedProps(() => ({
    bounces: scrollY.get() > 60,
    scrollEnabled: phase.get() === REFRESH_PHASE_IDLE,
  }));
  const pageStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateY: pull.get() }],
  }));
  const labelPosition = useAnimatedStyle<ViewStyle>(() => ({
    opacity: clamp01((pull.get() - 92) / 42),
    transform: [{ translateY: insets.top + pull.get() - 40 }],
  }));

  return (
    <GestureHandlerRootView style={[styles.fill, { backgroundColor }]}>
      <GestureDetector gesture={pan}>
        <View style={styles.fill} collapsable={false}>
          <Animated.View style={[styles.fill, pageStyle]}>
            <GestureDetector gesture={scroll}>
              <Animated.ScrollView
                style={styles.fill}
                animatedProps={listProps}
                onScroll={onScroll}
                scrollEventThrottle={1}
                overScrollMode="never"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
              >
                {children}
              </Animated.ScrollView>
            </GestureDetector>
          </Animated.View>
          <Canvas ref={canvasRef} style={styles.canvas} pointerEvents="none" />
          <Animated.View
            style={[styles.label, labelPosition]}
            pointerEvents="none"
          >
            <StatusLabel
              step={REFRESH_STATUS_ORDER.indexOf(status)}
              style={labelStyle}
            >
              {REFRESH_STATUS_LABELS[status]}
            </StatusLabel>
          </Animated.View>
          {overlay}
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  label: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  canvas: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: SATELLITE_CANVAS_HEIGHT,
  },
});

const SatelliteRefresh = registerComponent(
  "SatelliteRefresh",
  SatelliteRefreshBase,
);

export { SatelliteRefresh };
