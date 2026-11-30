import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Animated, PanResponder, StyleSheet } from 'react-native';
import * as Haptics from '../../utils/haptics';

const ACTION_WIDTH = 90;
const HOLD_TO_SWIPE_MS = 1000;
const SCROLL_CANCEL_DISTANCE = 12;

export interface HoldSwipeableHandle {
  close: () => void;
}

interface HoldSwipeableProps {
  vibrateOnHold?: boolean;
  onHoldChange?: (holding: boolean) => void;
  onPress?: () => void;
  renderLeftActions: () => React.ReactNode;
  renderRightActions: () => React.ReactNode;
  children: React.ReactNode;
}

export const HoldSwipeable = React.forwardRef<HoldSwipeableHandle, HoldSwipeableProps>(
  function HoldSwipeableInner(
    { vibrateOnHold = true, onHoldChange, onPress, renderLeftActions, renderRightActions, children },
    ref
  ) {
    const translateX = useRef(new Animated.Value(0)).current;
    const [isHolding, setIsHolding] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const isActivated = useRef(false);
    const isOpenRef = useRef(false);
    const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const movedTooFar = useRef(false);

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

    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => false,
        onMoveShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponderCapture: () => isActivated.current,
        onPanResponderGrant: () => {
          movedTooFar.current = false;
          clearHoldTimer();
          if (isOpenRef.current) return;
          holdTimer.current = setTimeout(() => {
            isActivated.current = true;
            setHolding(true);
            if (vibrateOnHold) {
              Haptics.impact(Haptics.ImpactFeedbackStyle.Light);
            }
          }, HOLD_TO_SWIPE_MS);
        },
        onPanResponderMove: (_evt, gesture) => {
          if (!isActivated.current) {
            const distance = Math.abs(gesture.dx) + Math.abs(gesture.dy);
            if (distance > SCROLL_CANCEL_DISTANCE) {
              movedTooFar.current = true;
              clearHoldTimer();
            }
            return;
          }
          const next = gesture.dx;
          if (next > 0) {
            translateX.setValue(Math.min(next, ACTION_WIDTH));
          } else {
            translateX.setValue(Math.max(next, -ACTION_WIDTH));
          }
        },
        onPanResponderRelease: (_evt, gesture) => {
          clearHoldTimer();
          if (isOpenRef.current) {
            closeRow();
            return;
          }
          if (!isActivated.current) {
            if (!movedTooFar.current) {
              onPress?.();
            }
            setHolding(false);
            return;
          }
          isActivated.current = false;
          setHolding(false);
          const current = gesture.dx;
          if (current > ACTION_WIDTH / 2) {
            isOpenRef.current = true;
            setIsOpen(true);
            Animated.timing(translateX, {
              toValue: ACTION_WIDTH,
              duration: 150,
              useNativeDriver: true,
            }).start();
          } else if (current < -ACTION_WIDTH / 2) {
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
        },
        onPanResponderTerminate: () => {
          clearHoldTimer();
          isActivated.current = false;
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
        <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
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
