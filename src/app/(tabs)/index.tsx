import type { FC } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { type EdgeInsets, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  getFlyingPhotos,
  HomeContent,
  HomeHeader,
  type TPhotoView,
  useHomeRefresh,
} from '@/components/home';
import { SatelliteRefresh } from '@/components/satellite-refresh';
import { type IGalaxy, Stardust } from '@/components/stardust';
import { StatusBarShade } from '@/components/ui/status-bar-shade';
import { HOME_GALAXY_CENTER, HOME_GALAXY_RADIUS } from '@/constants/components/home.const';
import { SATELLITE_DISH, SATELLITE_HOLD } from '@/constants/components/satellite-refresh.const';
import { PALETTE } from '@/constants/palette.const';

const HomeScreen: FC = () => {
  const { width, height } = useWindowDimensions();
  const insets: EdgeInsets = useSafeAreaInsets();
  const { edition, flying, motion, stage, satelliteRef, stardustRef, pageRef, photosRef, refresh } =
    useHomeRefresh();

  const freeTop: number = insets.top + SATELLITE_HOLD;
  const galaxy: IGalaxy = {
    x: width / 2,
    y: freeTop + (height - freeTop) * HOME_GALAXY_CENTER,
    radius: width * HOME_GALAXY_RADIUS,
  };

  return (
    <SatelliteRefresh
      ref={satelliteRef}
      motion={motion}
      onRefresh={refresh}
      backgroundColor={PALETTE.background}
      labelStyle={styles.label}
      overlay={
        <>
          <StatusBarShade scrollY={motion.scrollY} />
          <Stardust
            ref={stardustRef}
            motion={motion}
            stage={stage}
            photos={getFlyingPhotos(edition, flying)}
            galaxy={galaxy}
            dish={{ x: width / 2 + SATELLITE_DISH.x, y: SATELLITE_DISH.y }}
          />
        </>
      }>
      <View ref={pageRef} collapsable={false} style={{ paddingTop: insets.top }}>
        <HomeHeader onLaunch={() => satelliteRef.current?.launch()} />
        <HomeContent
          edition={edition}
          stage={stage}
          flying={flying}
          onPhoto={(slot: number, view: TPhotoView) => {
            photosRef.current[slot] = view;
          }}
        />
      </View>
    </SatelliteRefresh>
  );
};

const styles = StyleSheet.create({
  label: {
    color: PALETTE.text,
    fontSize: 13,
    fontWeight: '500',
  },
});

export default HomeScreen;
