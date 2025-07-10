import React from 'react';
import { View, Text } from 'react-native';
import { COLORS } from '../constants/colors';

const BudgetPeriodIndicator = ({ settings, summary }) => {
  // Debug: verificar qué se está recibiendo
  console.log("BudgetPeriodIndicator - Settings received:", settings);
  console.log("BudgetPeriodIndicator - Summary received:", summary);
  
  // Buscar el campo correcto para el límite de gasto
  const spending_limit = settings?.spending_limit || settings?.total_amount;
  console.log("BudgetPeriodIndicator - spending_limit:", spending_limit);
  console.log("BudgetPeriodIndicator - period_days:", settings?.period_days);
  console.log("BudgetPeriodIndicator - start_date:", settings?.start_date);

  // Si no hay settings o no hay spending_limit/total_amount, no mostrar nada
  if (!settings || !spending_limit) {
    console.log("BudgetPeriodIndicator - No settings or spending_limit, returning null");
    return null;
  }

  const { period_days, start_date } = settings;

  // Si no hay period_days válido, no mostrar nada
  if (!period_days || period_days <= 0) {
    console.log("BudgetPeriodIndicator - No valid period_days, returning null");
    return null;
  }

  const now = new Date();
  const startDate = new Date(start_date);
  
  // Calcular el día actual del período
  const timeDiff = now - startDate;
  const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const currentDay = Math.max(1, Math.min(daysDiff + 1, period_days));
  
  // Días restantes
  const daysLeft = Math.max(0, period_days - currentDay);

  // Calcular progreso de la barra (porcentaje del período transcurrido)
  const progressPercentage = (currentDay / period_days) * 100;

  // Calcular estado del presupuesto
  const totalSpent = Math.abs(parseFloat(summary?.expenses || 0));
  const budgetLimit = parseFloat(spending_limit);
  const budgetRemaining = budgetLimit - totalSpent;
  const isPositive = budgetRemaining > 0;

  // Mensajes motivacionales
  const getMotivationalMessage = () => {
    if (isPositive) {
      const messages = [
        "Great job! You're on track! 🎯",
        "Doing fantastic! Keep it up! 💪",
        "Excellent control! Well done! ✨",
        "You're crushing it! 🔥",
        "Budget master! Stay strong! 💎"
      ];
      return messages[Math.floor(Math.random() * messages.length)];
    } else {
      const messages = [
        "Almost there! You can do it! 💪",
        "Stay strong! Every step counts! 🌟",
        "Keep going! You've got this! 🚀",
        "Don't give up! Progress matters! ⭐",
        "You're stronger than you think! 💎"
      ];
      return messages[Math.floor(Math.random() * messages.length)];
    }
  };

  console.log("BudgetPeriodIndicator - Calculated values:", {
    currentDay,
    period_days,
    daysLeft,
    progressPercentage,
    totalSpent,
    budgetLimit,
    budgetRemaining,
    isPositive
  });

  console.log("BudgetPeriodIndicator - SHOWING INDICATOR!");
  
  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* Header con días */}
        <View style={styles.headerRow}>
          <Text style={styles.periodText}>
            Day {currentDay} of {period_days}
          </Text>
          <Text style={styles.remainingText}>
            {daysLeft} days left
          </Text>
        </View>

        {/* Barra de progreso */}
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarBackground}>
            <View 
              style={[
                styles.progressBarFill,
                { 
                  width: `${progressPercentage}%`,
                  backgroundColor: isPositive ? COLORS.income || '#43A047' : COLORS.expense || '#D32F2F'
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round(progressPercentage)}%
          </Text>
        </View>

        {/* Mensaje motivacional */}
        <View style={styles.messageContainer}>
          <Text style={[
            styles.motivationalMessage,
            { color: isPositive ? COLORS.income || '#43A047' : COLORS.expense || '#D32F2F' }
          ]}>
            {getMotivationalMessage()}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = {
  container: {
    paddingHorizontal: 40, // Mismo padding que las cards
    paddingVertical: 8,
    marginBottom: 8,
    marginTop: -30,
  },
  cardContainer: {
    backgroundColor: COLORS.card || '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 0,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  periodText: {
    fontSize: 14,
    color: COLORS.text || '#000000',
    fontWeight: '600',
  },
  remainingText: {
    fontSize: 14,
    color: COLORS.textLight || '#6B7280',
    fontWeight: '500',
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.background || '#F1F8E9',
    borderRadius: 4,
    marginRight: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border || '#AED581',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
    minWidth: 4, // Mínimo ancho para que siempre se vea algo
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textLight || '#6B7280',
    fontWeight: '600',
    minWidth: 35,
    textAlign: 'right',
  },
  messageContainer: {
    alignItems: 'center',
  },
  motivationalMessage: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    fontStyle: 'italic',
  },
};

export default BudgetPeriodIndicator;
