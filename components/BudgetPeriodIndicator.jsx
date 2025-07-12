import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

const BudgetPeriodIndicator = ({ settings, summary }) => {
  if (!settings || !summary) {
    return null;
  }

  const { period_days, start_date, spending_limit, total_amount } = settings;
  
  if (!period_days || period_days <= 0) {
    return null;
  }
  
  // Obtener el día actual del período
  const getCurrentDay = () => {
    if (!start_date || !period_days) return 1;
    
    // Parsear la fecha de inicio directamente como string para evitar problemas de zona horaria
    const startDateStr = start_date.split('T')[0]; // Solo tomar la parte de fecha: "2025-07-01"
    const [startYear, startMonth, startDay] = startDateStr.split('-').map(Number);
    
    // Fecha actual local
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1; // getMonth() devuelve 0-11, necesitamos 1-12
    const currentDay = today.getDate();
    
    // Crear fechas como objetos Date en la misma zona horaria
    const startDateLocal = new Date(startYear, startMonth - 1, startDay);
    const todayLocal = new Date(currentYear, currentMonth - 1, currentDay);
    
    const timeDiff = todayLocal - startDateLocal;
    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    // Si es el mismo día que empezó, es día 1
    // Si es 1 día después, es día 2, etc.
    return Math.max(1, Math.min(daysDiff + 1, period_days));
  };

  // Calcular días restantes
  const getDaysLeft = () => {
    if (!period_days) return 0;
    
    const currentDay = getCurrentDay();
    return Math.max(0, period_days - currentDay);
  };

  // Calcular el progreso del período
  const getProgress = () => {
    if (!period_days) return 0;
    
    const currentDay = getCurrentDay();
    return (currentDay / period_days) * 100;
  };

  // Calcular el balance basado en EXACTAMENTE la misma lógica que BalanceCard
  const getTotalBalance = () => {
    // Función helper igual que BalanceCard
    function getLocalDateWithoutTime(date) {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    }

    // Valores con validaciones robustas igual que BalanceCard
    const totalAllowed = Math.max(0, parseFloat(total_amount) || 0);
    const days = Math.max(1, parseInt(period_days) || 1);
    const dailyLimit = totalAllowed / days;

    const today = getLocalDateWithoutTime(new Date());
    const startDateStr = start_date;

    let availableToday = dailyLimit;

    if (startDateStr) {
      const startDateParsed = new Date(startDateStr);
      if (!isNaN(startDateParsed.getTime())) {
        const startDate = getLocalDateWithoutTime(startDateParsed);
        const msInDay = 24 * 60 * 60 * 1000;
        const diffDaysRaw = Math.floor((today - startDate) / msInDay);
        const diffDays = Math.max(0, Math.min(diffDaysRaw, days - 1));

        // Calcular cuánto se permite gastar hasta el final del día actual (incluyendo hoy)
        const allowedSoFar = dailyLimit * (diffDays + 1);

        // Usar summary.expenses directamente como hace BalanceCard
        const totalExpensesSoFar = Math.abs(parseFloat(summary?.expenses) || 0);

        availableToday = allowedSoFar - totalExpensesSoFar;
      }
    }

    // Validaciones finales para asegurar valores válidos igual que BalanceCard
    const finalAvailableToday = isNaN(availableToday) ? 0 : availableToday;
    
    return finalAvailableToday;
  };

  const currentDay = getCurrentDay();
  const daysLeft = getDaysLeft();
  const progress = getProgress();
  const totalBalance = getTotalBalance();
  const isPositive = totalBalance >= 0;

  // Mensajes motivacionales basados en el balance total
  const getMotivationalMessage = () => {
    
    if (isPositive) {
      const messages = [
        "Great job! You're in the green! 🎯",
        "Doing fantastic! Keep it up! 💪",
        "Excellent control! Well done! ✨",
        "You're crushing it! 🔥",
        "Budget master! Stay strong! 💎",
        "Amazing discipline! You rock! 🌟",
        "Perfect balance! Keep shining! ✨",
        "Financial wizard in action! 🧙‍♀️",
        "Your future self thanks you! 🙏",
        "Savings superhero! 🦸‍♂️",
        "Money goals achieved! 🏆",
        "You're on fire with control! 🔥",
        "Brilliant budgeting skills! 💡",
        "Champion mindset! Keep going! 🏅",
        "Wealth builder in progress! 🏗️",
        "Smart spender alert! 🧠",
        "Victory lap time! 🏃‍♀️",
        "Gold standard budgeting! 🥇",
        "Financial freedom fighter! ⚔️",
        "Legendary self-control! 🦅",
        "Spectacular savings streak! 🎊",
        "Money management master! 👑",
        "Incredible financial discipline! 💪",
        "Outstanding budget control! 🎯",
        "Phenomenal spending wisdom! 🧠",
        "Exceptional money mindset! 🌟",
        "Brilliant financial planning! 📊",
        "Superb expense management! 🎖️",
        "Remarkable budget balance! ⚖️",
        "Extraordinary financial focus! 🔍"
      ];
      const selectedMessage = messages[Math.floor(Math.random() * messages.length)];
      return selectedMessage;
    } else {
      const messages = [
        "Hey, we all have tough days! 💙",
        "You're learning! Every step counts! 🌱",
        "Tomorrow is a fresh start! 🌅",
        "You've got this! Small wins matter! ⭐",
        "Progress, not perfection! 🤗",
        "Every setback is a comeback setup! 💪",
        "Resilience is your superpower! 🦾",
        "One step back, two steps forward! 👣",
        "Growth happens outside comfort zones! 🌳",
        "Your journey is unique and valuable! 🛤️",
        "Mistakes are proof you're trying! 📈",
        "Bounce back stronger than before! 🏀",
        "This too shall pass! Stay strong! 🌈",
        "You're building character! 💪",
        "Learning moments are golden! ⭐",
        "Reset and restart! You got this! 🔄",
        "Challenges make champions! 🏆",
        "Keep your head up! Better days ahead! ☀️",
        "Persistence pays off! Keep going! 🚀",
        "You're tougher than you think! 💎",
        "Every day is a new opportunity! 🌟",
        "Believe in your comeback story! 📖",
        "Strength grows in difficult moments! 🌱",
        "You're writing your success story! ✍️",
        "Small steps lead to big changes! 👣",
        "Your potential is limitless! 🚀",
        "Courage is your middle name! 🦁",
        "This is just a temporary detour! 🛣️",
        "You're stronger than any challenge! 💪",
        "Tomorrow brings new possibilities! 🌅"
      ];
      const selectedMessage = messages[Math.floor(Math.random() * messages.length)];
      return selectedMessage;
    }
  };

  const motivationalMessage = getMotivationalMessage();

  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* Header con días */}
        <View style={styles.headerRow}>
          <Text style={styles.periodText}>
            Day {currentDay} of {period_days}
          </Text>
          <Text style={styles.remainingText}>
            {daysLeft === 0 ? 'Last day!' : `${daysLeft} days left`}
          </Text>
        </View>

        {/* Barra de progreso */}
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarBackground}>
            <View 
              style={[
                styles.progressBarFill,
                { 
                  width: `${progress}%`,
                  backgroundColor: isPositive ? '#43A047' : '#D32F2F' // Verde o rojo fijo
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round(progress)}%
          </Text>
        </View>

        {/* Mensaje motivacional */}
        <View style={styles.messageContainer}>
          <Text style={[
            styles.motivationalMessage,
            { color: isPositive ? '#43A047' : '#D32F2F' } // Verde o rojo fijo
          ]}>
            {motivationalMessage}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
    borderColor: COLORS.border || '#E5E7EB',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
    minWidth: 4,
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
});

export default BudgetPeriodIndicator;
