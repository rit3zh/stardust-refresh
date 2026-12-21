import { useImperativeHandle, useState } from 'react';
import {
  type FrameInfo,
  type SharedValue,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import {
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
  REFRESH_STIFFNESS,
  SATELLITE_HOLD,
  SATELLITE_LEAVE_SECONDS,
} from '@/constants/components/satellite-refresh.const';
import { clamp01 } from '@/utils/easing.util';

import type {
  IRefreshLoopOptions,
  ISatelliteFrame,
  ISatelliteRefreshHandle,
  TRefreshLoop,
  TRefreshStatus,
} from '../interface';
import { draw } from '../utils/engine.util';
import { buildScene, leaveScene, pullScene } from '../utils/scene.util';

const useRefreshLoop = ({
  ref,
  motion,
  frame,
  islandY,
  top,
  onRefresh,
}: IRefreshLoopOptions): TRefreshLoop => {
  const { pull, working, arrived } = motion;
  const [status, setStatus] = useState<TRefreshStatus>('pull');

  const phase: SharedValue<number> = useSharedValue<number>(REFRESH_PHASE_IDLE);
  const startY: SharedValue<number> = useSharedValue<number>(0);
  const fingerY: SharedValue<number> = useSharedValue<number>(0);
  const speed: SharedValue<number> = useSharedValue<number>(0);
  const spin: SharedValue<number> = useSharedValue<number>(0);
  const time: SharedValue<number> = useSharedValue<number>(0);
  const armed: SharedValue<boolean> = useSharedValue<boolean>(false);
  const done: SharedValue<boolean> = useSharedValue<boolean>(false);
  const leaving: SharedValue<number> = useSharedValue<number>(0);

  const refresh = async () => {
    setStatus('working');
    try {
      await onRefresh();
    } finally {
      done.set(true);
    }
  };

  const launch = (after: number) => {
    'worklet';
    working.set(-after);
    arrived.set(-1);
    done.set(false);
    phase.set(REFRESH_PHASE_WORKING);
    scheduleOnRN(refresh);
  };

  const letGo = (velocity: number) => {
    'worklet';
    if (phase.get() !== REFRESH_PHASE_HELD) return;
    speed.set(0);
    if (
      pull.get() > REFRESH_LAUNCH_PULL ||
      (pull.get() > REFRESH_FLICK_PULL && velocity > REFRESH_FLICK_SPEED)
    ) {
      launch(0);
    } else {
      phase.set(REFRESH_PHASE_RETURNING);
    }
  };

  useImperativeHandle<ISatelliteRefreshHandle, ISatelliteRefreshHandle>(ref, () => ({
    launch: () =>
      scheduleOnUI(() => {
        'worklet';
        if (phase.get() === REFRESH_PHASE_IDLE) launch(REFRESH_COME_OUT_SECONDS);
      }),
  }));

  useFrameCallback(({ timeSincePreviousFrame }: FrameInfo) => {
    const current: number = phase.get();
    if (current === REFRESH_PHASE_IDLE) return;
    const seconds: number = Math.min(timeSincePreviousFrame ?? 16, 34) / 1000;
    time.set(time.get() + seconds);
    if (current !== REFRESH_PHASE_LEAVING) {
      spin.set(spin.get() + seconds * (0.5 + 1.7 * clamp01(pull.get() / SATELLITE_HOLD)));
    }

    if (current === REFRESH_PHASE_HELD) {
      const travel: number = Math.max(fingerY.get() - startY.get(), 0) * REFRESH_GIVE;
      const goal: number = REFRESH_MAX_PULL * (1 - 1 / (travel / REFRESH_MAX_PULL + 1));
      pull.set(pull.get() + (goal - pull.get()) * (1 - Math.exp(-seconds * 36)));
      const isArmed: boolean = pull.get() > REFRESH_LAUNCH_PULL;
      if (isArmed !== armed.get()) {
        armed.set(isArmed);
        scheduleOnRN(setStatus, isArmed ? 'ready' : 'pull');
      }
    } else {
      const open: boolean =
        current === REFRESH_PHASE_WORKING ||
        (current === REFRESH_PHASE_LEAVING && leaving.get() < REFRESH_CLOSE_AFTER_SECONDS);
      const damping: number =
        current === REFRESH_PHASE_LEAVING ? REFRESH_CLOSING_DAMPING : REFRESH_DAMPING;
      for (let i: number = 0; i < REFRESH_SPRING_STEPS; i++) {
        const force: number =
          REFRESH_STIFFNESS * (pull.get() - (open ? SATELLITE_HOLD : 0)) + damping * speed.get();
        speed.set(speed.get() - (force * seconds) / REFRESH_SPRING_STEPS);
        pull.set(pull.get() + (speed.get() * seconds) / REFRESH_SPRING_STEPS);
      }
    }

    const target: ISatelliteFrame | null = frame.get();
    if (current === REFRESH_PHASE_WORKING) {
      working.set(working.get() + seconds);
      if (target) {
        draw(target, buildScene(working.get(), pull.get(), spin.get(), time.get(), islandY, top));
      }
      if (arrived.get() >= 0) arrived.set(arrived.get() + seconds);
      else if (done.get() && working.get() > REFRESH_MIN_SECONDS) arrived.set(0);
      if (arrived.get() > REFRESH_SEND_SECONDS) {
        leaving.set(0);
        phase.set(REFRESH_PHASE_LEAVING);
      }
      return;
    }
    if (current === REFRESH_PHASE_LEAVING) {
      leaving.set(leaving.get() + seconds);
      if (target) {
        draw(
          target,
          leaveScene(leaving.get(), working.get(), spin.get(), time.get(), islandY, pull.get(), top)
        );
      }
    } else if (target) {
      draw(target, pullScene(pull.get(), spin.get(), time.get(), islandY, top));
    }

    const still: boolean = Math.abs(pull.get()) < 0.2 && Math.abs(speed.get()) < 4;
    const finished: boolean =
      (current === REFRESH_PHASE_RETURNING && still) ||
      (current === REFRESH_PHASE_LEAVING && still && leaving.get() > SATELLITE_LEAVE_SECONDS);
    if (finished) {
      phase.set(REFRESH_PHASE_IDLE);
      pull.set(0);
      working.set(-1);
      arrived.set(-1);
      armed.set(false);
      scheduleOnRN(setStatus, 'pull');
      if (target) draw(target, null);
    }
  });

  return { status, phase, armed, startY, fingerY, letGo };
};

export { useRefreshLoop };
