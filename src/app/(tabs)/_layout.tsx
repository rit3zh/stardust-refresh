import { NativeTabs } from 'expo-router/native-tabs';
import type { FC } from 'react';

import { PALETTE } from '@/constants/palette.const';

const TabsLayout: FC = () => (
  <NativeTabs tintColor={PALETTE.red} minimizeBehavior="onScrollDown">
    <NativeTabs.Trigger
      name="index"
      disableAutomaticContentInsets
      contentStyle={{ backgroundColor: PALETTE.background }}>
      <NativeTabs.Trigger.Icon
        src={{
          default: require('@/assets/images/tabs/orbit.png'),
          selected: require('@/assets/images/tabs/orbit-selected.png'),
        }}
        renderingMode="template"
      />
      <NativeTabs.Trigger.Label hidden>News</NativeTabs.Trigger.Label>
    </NativeTabs.Trigger>
    <NativeTabs.Trigger name="gallery" contentStyle={{ backgroundColor: PALETTE.background }}>
      <NativeTabs.Trigger.Icon
        src={{
          default: require('@/assets/images/tabs/photos.png'),
          selected: require('@/assets/images/tabs/photos-selected.png'),
        }}
        renderingMode="template"
      />
      <NativeTabs.Trigger.Label hidden>Images</NativeTabs.Trigger.Label>
    </NativeTabs.Trigger>
  </NativeTabs>
);

export default TabsLayout;
