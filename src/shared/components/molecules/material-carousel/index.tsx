import React, { memo, useCallback, useMemo } from "react";
import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  type ViewStyle,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  scrollTo,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import { GAP } from "./const";
import { getLargeWidth, getTracks } from "./track";
import type {
  ICarouselItem,
  ICarouselTrack,
  IMaterialCarousel,
} from "./types";

/**
 * A card never changes its layout. Two rounded frames of the full width slide
 * over each other, and only their overlap shows: the outer one draws the left
 * corners, the inner one the right corners. So a swipe only moves transforms.
 */
const CarouselItem = memo<ICarouselItem>(function CarouselItem({
  index,
  width,
  height,
  radius,
  track,
  page,
  isOpen,
  onOpen,
  renderItem,
}: ICarouselItem) {
  const { lefts, widths } = track;
  const pages = useMemo<number[]>(() => widths.map((_, at) => at), [widths]);

  const shown = useDerivedValue<number>(() =>
    interpolate(page.get(), pages, widths, Extrapolation.CLAMP),
  );
  const outerStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [
      { translateX: interpolate(page.get(), pages, lefts, Extrapolation.CLAMP) },
    ],
  }));
  const innerStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateX: shown.get() - width }],
  }));
  const contentStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateX: (width - shown.get()) / 2 }],
  }));

  return (
    <Animated.View
      style={[
        styles.outer,
        styles.frame,
        { width, height, borderRadius: radius },
        outerStyle,
      ]}
    >
      <Animated.View
        style={[styles.frame, { width, height, borderRadius: radius }, innerStyle]}
      >
        <Animated.View style={contentStyle}>
          {renderItem(index, shown)}
        </Animated.View>
        {!isOpen && (
          <Pressable
            style={StyleSheet.absoluteFill}
            accessible={false}
            onPress={() => onOpen(index)}
          />
        )}
      </Animated.View>
    </Animated.View>
  );
});

const MaterialCarousel = <T,>({
  data,
  height,
  radius,
  page,
  openIndex,
  onOpenChange,
  renderItem,
}: IMaterialCarousel<T>) => {
  const screen: number = useWindowDimensions().width;
  const width: number = getLargeWidth(screen);
  const step: number = width + GAP;
  const last: number = data.length - 1;
  const tracks = useMemo<ICarouselTrack[]>(
    () => getTracks(data.length, screen),
    [data.length, screen],
  );

  const listRef = useAnimatedRef<Animated.ScrollView>();
  const onScroll = useAnimatedScrollHandler((event) => {
    page.set(event.contentOffset.x / step);
  });
  useAnimatedReaction<number>(
    () => Math.min(Math.max(Math.round(page.get()), 0), last),
    (now: number, before: number | null) => {
      if (before !== null && now !== before) scheduleOnRN(onOpenChange, now);
    },
  );
  // Holds the cards on screen while the list scrolls. Past the ends they bounce.
  const cardsStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ translateX: Math.min(Math.max(page.get(), 0), last) * step }],
  }));

  const open = useCallback(
    (index: number) => {
      scheduleOnUI(() => {
        "worklet";
        scrollTo(listRef, index * step, 0, true);
      });
    },
    [listRef, step],
  );
  const renderCard = useCallback(
    (index: number, shown: SharedValue<number>) =>
      renderItem(data[index], index, width, shown),
    [data, renderItem, width],
  );

  return (
    <Animated.ScrollView
      ref={listRef}
      horizontal
      onScroll={onScroll}
      scrollEventThrottle={1}
      showsHorizontalScrollIndicator={false}
      decelerationRate="fast"
      disableIntervalMomentum
      snapToInterval={step}
      style={styles.list}
      contentContainerStyle={{ width: screen + last * step, height }}
    >
      <Animated.View style={[{ width: screen, height }, cardsStyle]}>
        {tracks.map((track: ICarouselTrack, index: number) => (
          <CarouselItem
            key={index}
            index={index}
            width={width}
            height={height}
            radius={radius}
            track={track}
            page={page}
            isOpen={index === openIndex}
            onOpen={open}
            renderItem={renderCard}
          />
        ))}
      </Animated.View>
    </Animated.ScrollView>
  );
};

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
  outer: { position: "absolute", left: 0, top: 0 },
  frame: { overflow: "hidden", borderCurve: "continuous" },
});

export default MaterialCarousel;
