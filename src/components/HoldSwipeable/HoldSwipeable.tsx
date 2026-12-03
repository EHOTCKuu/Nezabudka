import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Animated, PanResponder, StyleSheet } from 'react-native';
import * as Haptics from '../../utils/haptics';

const ACTION_WIDTH = 90;
const HOLD_TO_SWIPE_MS = 1000;
const SCROLL_CANCEL_DISTANCE = 12;
const TAP_MAX_DURATION_MS = 350;

export interface HoldSwipeableHandle {
  close: () => void;
}

interface HoldSwipeableProps {
  vibrateOnHold?: boolean;
  onHoldChange?: (holding: boolean) => void;
  onPress?: () => void;
  renderLeftActions: () => React.ReactNode;
  renderRightActions: () => React.ReactNode;
  disableLeftActions?: boolean;
  disableRightActions?: boolean;
  children: React.ReactNode;
}

export const HoldSwipeable = React.forwardRef<HoldSwipeableHandle, HoldSwipeableProps>(
  function HoldSwipeableInner(
    { vibrateOnHold = true, onHoldChange, onPress, renderLeftActions, renderRightActions, disableLeftActions = false, disableRightActions = false, children },
    ref
  ) {
    const translateX = useRef(new Animated.Value(0)).current;
    const [isHolding, setIsHolding] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const isActivated = useRef(false);
    const isOpenRef = useRef(false);
    const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const movedTooFar = useRef(false);
    const startPoint = useRef<{ x: number; y: number } | null>(null);
    const startTime = useRef(0);
    const gestureDx = useRef<number | null>(null);
    const disableLeftRef = useRef(disableLeftActions);
    const disableRightRef = useRef(disableRightActions);

    useEffect(() => {
      disableLeftRef.current = disableLeftActions;
      disableRightRef.current = disableRightActions;
    }, [disableLeftActions, disableRightActions]);

    const clearHoldTimer = useCallback(() => {
      if (holdTimer.current) {
        clearTimeout(holdTimer.current);
        holdTimer.current = null;
      }
    }, []);

    const setHolding = useCallback(
      (value: boolean) => {
        setIsHolding(value);
        onHoldChange?.(value);
      },
      [onHoldChange]
    );

    const springBack = useCallback(() => {
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
        damping: 18,
        stiffness: 220,
        mass: 1,
      }).start();
    }, [translateX]);

    React.useImperativeHandle(ref, () => ({
      close: () => {
        isOpenRef.current = false;
        setIsOpen(false);
        springBack();
      },
    }), [springBack]);

    const closeRow = useCallback(() => {
      isOpenRef.current = false;
      setIsOpen(false);
      springBack();
    }, [springBack]);

    const activateHold = useCallback(() => {
      isActivated.current = true;
      setHolding(true);
      if (vibrateOnHold) {
        Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
      }
    }, [vibrateOnHold, setHolding]);

    const startHold = useCallback(() => {
      movedTooFar.current = false;
      clearHoldTimer();
      if (isOpenRef.current) return;
      holdTimer.current = setTimeout(activateHold, HOLD_TO_SWIPE_MS);
    }, [activateHold, clearHoldTimer]);

    const handleTouchMove = useCallback((evt: any) => {
      const { pageX, pageY } = evt.nativeEvent;
      if (startPoint.current) {
        const distance = Math.abs(pageX - startPoint.current.x) + Math.abs(pageY - startPoint.current.y);
        if (distance > SCROLL_CANCEL_DISTANCE) {
          movedTooFar.current = true;
          clearHoldTimer();
        }
      }
    }, [clearHoldTimer]);

    const handleTouchStart = useCallback((evt: any) => {
      const { pageX, pageY } = evt.nativeEvent;
      startPoint.current = { x: pageX, y: pageY };
      startTime.current = Date.now();
      gestureDx.current = null;
      startHold();
    }, [startHold]);
    const handleTouchCancel = useCallback(() => {
      clearHoldTimer();
      movedTooFar.current = true;
      gestureDx.current = null;
      isActivated.current = false;
      setHolding(false);
      if (isOpenRef.current) {
        closeRow();
      }
    }, [clearHoldTimer, closeRow, setHolding]);

    const handleTouchEnd = useCallback(() => {
      clearHoldTimer();
      const wasActivated = isActivated.current || gestureDx.current !== null;
      const dx = gestureDx.current ?? 0;
      const heldLongEnough = Date.now() - startTime.current > TAP_MAX_DURATION_MS;
      gestureDx.current = null;
      isActivated.current = false;
      setHolding(false);
      if (wasActivated) {
        if (isOpenRef.current) {
          closeRow();
        } else if (dx > ACTION_WIDTH / 2 && !disableLeftRef.current) {
          isOpenRef.current = true;
          setIsOpen(true);
          Animated.timing(translateX, {
            toValue: ACTION_WIDTH,
            duration: 150,
            useNativeDriver: true,
          }).start();
        } else if (dx < -ACTION_WIDTH / 2 && !disableRightRef.current) {
          isOpenRef.current = true;
          setIsOpen(true);
          Animated.timing(translateX, {
            toValue: -ACTION_WIDTH,
            duration: 150,
            useNativeDriver: true,
          }).start();
        } else {
          closeRow();
        }
        return;
      }
      if (isOpenRef.current) {
        closeRow();
        return;
      }
      if (!movedTooFar.current && !heldLongEnough) {
        onPress?.();
      }
    }, [clearHoldTimer, closeRow, onPress, setHolding, translateX]);

    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onStartShouldSetPanResponderCapture: () => false,
        onMoveShouldSetPanResponder: () => isActivated.current,
        onMoveShouldSetPanResponderCapture: () => isActivated.current,
        onPanResponderGrant: () => {},
        onPanResponderMove: (_evt, gesture) => {
          if (!isActivated.current) {
            return;
          }
          gestureDx.current = gesture.dx;
          const next = gesture.dx;
          if (next > 0) {
            if (disableLeftRef.current) {
              translateX.setValue(0);
              return;
            }
            translateX.setValue(Math.min(next, ACTION_WIDTH));
          } else {
            if (disableRightRef.current) {
              translateX.setValue(0);
              return;
            }
            translateX.setValue(Math.max(next, -ACTION_WIDTH));
          }
        },
        onPanResponderRelease: (_evt, gesture) => {
          if (!isActivated.current) {
            return;
          }
          gestureDx.current = gesture.dx;
        },
        onPanResponderTerminate: () => {
          clearHoldTimer();
          isActivated.current = false;
          gestureDx.current = null;
          setHolding(false);
          closeRow();
        },
        onPanResponderTerminationRequest: () => false,
      })
    ).current;

    useEffect(() => clearHoldTimer, [clearHoldTimer]);

    const leftOpacity = translateX.interpolate({
      inputRange: [0, ACTION_WIDTH],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    });

    const rightOpacity = translateX.interpolate({
      inputRange: [-ACTION_WIDTH, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <View style={localStyles.container}>
        <Animated.View
          style={[localStyles.actionLayer, localStyles.leftLayer, { opacity: leftOpacity }]}
          pointerEvents={isHolding || isOpen ? 'box-none' : 'none'}
        >
          <View style={localStyles.actionSlot} pointerEvents="box-none">{renderLeftActions()}</View>
        </Animated.View>
        <Animated.View
          style={[localStyles.actionLayer, localStyles.rightLayer, { opacity: rightOpacity }]}
          pointerEvents={isHolding || isOpen ? 'box-none' : 'none'}
        >
          <View style={localStyles.actionSlot} pointerEvents="box-none">{renderRightActions()}</View>
        </Animated.View>
        <Animated.View
          style={{ transform: [{ translateX }] }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchMoveCapture={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          {...panResponder.panHandlers}
        >
          {children}
        </Animated.View>
      </View>
    );
  }
);

HoldSwipeable.displayName = 'HoldSwipeable';

const localStyles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  actionLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  leftLayer: {
    alignItems: 'flex-start',
  },
  rightLayer: {
    alignItems: 'flex-end',
  },
  actionSlot: {
    width: ACTION_WIDTH,
    height: '100%',
  },
});
