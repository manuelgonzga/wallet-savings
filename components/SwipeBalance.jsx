import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Dimensions,
  StyleSheet,
  Animated,
  PanResponder,
  Easing,
} from "react-native";
import { COLORS } from "../constants/colors";
import CategoryPieCard from "./CategoryPieCard";
import { BalanceCard } from "./BalanceCard";
import GraphCard from "./GraphCard";
import { RealtimeDecimalCard } from "./RealtimeDecimalCard";

const screenWidth = Dimensions.get("window").width;
const CARD_SCALE = 0.95;

export default function SwipeBalance({ summary, settings, transactions }) {
  const cards = [
    <BalanceCard
      key="balance"
      summary={summary}
      settings={settings}
      transactions={transactions}
    />,
    <GraphCard key="graph" settings={settings} transactions={transactions} />,
    <CategoryPieCard key="categories" transactions={transactions} />,
    <RealtimeDecimalCard
      key="realtime"
      settings={settings}
      transactions={transactions}
    />,
  ];

  const [cardOrder, setCardOrder] = useState(cards.map((_, i) => i));
  const [isTransitioning, setIsTransitioning] = useState(false);

  const position = useRef(new Animated.Value(0)).current;
  const topOffsets = useRef(cards.map(() => new Animated.Value(0))).current;

  const backCardScale = useRef(new Animated.Value(CARD_SCALE)).current;
  const backCardOpacity = useRef(new Animated.Value(0.8)).current;

  const intervalRef = useRef(null);

  const animateBackCardTo = (scaleValue, opacityValue, duration = 400) => {
    Animated.parallel([
      Animated.timing(backCardScale, {
        toValue: scaleValue,
        duration,
        useNativeDriver: false,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(backCardOpacity, {
        toValue: opacityValue,
        duration,
        useNativeDriver: false,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        return !isTransitioning;
      },
      onPanResponderMove: (_, gesture) => {
        let dx = gesture.dx * 0.7;
        if (dx > screenWidth) dx = screenWidth;
        if (dx < -screenWidth) dx = -screenWidth;
        position.setValue(dx);

        const moveRatio = Math.min(Math.abs(dx) / 120, 1);
        const newScale = CARD_SCALE + (1 - CARD_SCALE) * moveRatio * 0.03;
        const newOpacity = 0.8 + 0.2 * moveRatio;

        backCardScale.setValue(newScale);
        backCardOpacity.setValue(newOpacity);
      },
      onPanResponderRelease: (_, gesture) => {
        if (Math.abs(gesture.dx) > 120) {
          setIsTransitioning(true);
          animateBackCardTo(1, 1, 300);

          const toValue =
            gesture.dx > 0 ? screenWidth + 100 : -screenWidth - 100;

          Animated.timing(position, {
            toValue,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false,
          }).start(() => {
            setCardOrder((prev) => {
              const newOrder = [...prev];
              const first = newOrder.shift();
              newOrder.push(first);
              return newOrder;
            });
            position.setValue(0);
            animateBackCardTo(CARD_SCALE, 0.8, 300);
            setIsTransitioning(false);
          });
        } else {
          Animated.spring(position, {
            toValue: 0,
            friction: 6,
            tension: 80,
            useNativeDriver: false,
          }).start();
          animateBackCardTo(CARD_SCALE, 0.8, 300);
        }
      },
    })
  ).current;

  const opacityFront = position.interpolate({
    inputRange: [-screenWidth, 0, screenWidth],
    outputRange: [0, 1, 0],
    extrapolate: "clamp",
  });

  return (
    <View>
      <View style={styles.container}>
        {cardOrder
          .slice()
          .reverse()
          .map((cardIndex, i) => {
            const isTop = i === cardOrder.length - 1;
            const animatedTop = topOffsets[cardIndex];

            if (isTop) {
              const translateX = position.interpolate({
                inputRange: [-screenWidth, 0, screenWidth],
                outputRange: [-screenWidth * 0.8, 0, screenWidth * 0.8],
                extrapolate: "clamp",
              });

              const scaleMove = position.interpolate({
                inputRange: [-120, 0, 120],
                outputRange: [1.03, 1, 1.03],
                extrapolate: "clamp",
              });

              return (
                <Animated.View
                  {...(!isTransitioning ? panResponder.panHandlers : {})}
                  key={cardIndex}
                  style={[
                    styles.card,
                    {
                      zIndex: 100,
                      opacity: isTransitioning ? 0 : opacityFront,
                      top: animatedTop,
                      position: "absolute",
                      left: 0,
                      right: 0,
                      transform: [{ translateX }, { scale: scaleMove }],
                    },
                  ]}
                >
                  {cards[cardIndex]}
                </Animated.View>
              );
            } else {
              return (
                <Animated.View
                  key={cardIndex}
                  style={[
                    styles.card,
                    {
                      top: animatedTop,
                      position: "absolute",
                      left: 0,
                      right: 0,
                      transform: [{ scale: backCardScale }],
                      opacity: backCardOpacity,
                      zIndex: i,
                    },
                  ]}
                >
                  {cards[cardIndex]}
                </Animated.View>
              );
            }
          })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: screenWidth - 32,
    height: 250,
    alignSelf: "center",
  },
  card: {
    position: "absolute",
    width: "100%",
    borderRadius: 10,
  },
});


