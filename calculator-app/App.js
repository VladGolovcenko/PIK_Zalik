import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';

export default function App() {
  const [display, setDisplay] = useState('0');
  const [previous, setPrevious] = useState(null);
  const [operator, setOperator] = useState(null);
  const [history, setHistory] = useState([]);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);

  // Обробка натискання на цифри
  const handleNumber = (num) => {
    if (display === 'Помилка') {
      setDisplay(num);
    } else if (waitingForNewValue) {
      setDisplay(num);
      setWaitingForNewValue(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  // Обробка натискання на крапку (десяткові числа)
  const handleDecimal = () => {
    if (waitingForNewValue) {
      setDisplay('0.');
      setWaitingForNewValue(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  // Обробка математичних операторів
  const handleOperator = (op) => {
    if (operator && !waitingForNewValue && display !== 'Помилка') {
      calculate();
    } else {
      setPrevious(display);
    }
    setOperator(op);
    setWaitingForNewValue(true);
  };

  // Логіка обчислень та обробка ділення на нуль
  const calculate = () => {
    if (!operator || !previous || display === 'Помилка') return;

    const prev = parseFloat(previous);
    const current = parseFloat(display);
    let result = 0;

    switch (operator) {
      case '+': result = prev + current; break;
      case '-': result = prev - current; break;
      case '×': result = prev * current; break;
      case '÷':
        if (current === 0) {
          setDisplay('Помилка');
          setOperator(null);
          setPrevious(null);
          setWaitingForNewValue(true);
          return;
        }
        result = prev / current;
        break;
      default: return;
    }

    // Округлення для уникнення проблем з точністю JavaScript (напр. 0.1 + 0.2)
    result = Math.round(result * 100000000) / 100000000;
    const resultStr = String(result);

    // Додавання до історії
    const historyEntry = `${prev} ${operator} ${current} = ${resultStr}`;
    setHistory([historyEntry, ...history]);

    setDisplay(resultStr);
    setPrevious(resultStr);
    setOperator(null);
    setWaitingForNewValue(true);
  };

  // Очищення екрану та поточних значень
  const clearAll = () => {
    setDisplay('0');
    setPrevious(null);
    setOperator(null);
    setWaitingForNewValue(false);
  };

  // Очищення історії
  const clearHistory = () => setHistory([]);

  // Компонент кнопки для зручності
  const CalcButton = ({ text, onPress, isOperator, isZero }) => (
    <TouchableOpacity 
      style={[
        styles.button, 
        isOperator && styles.operatorButton,
        isZero && styles.zeroButton
      ]} 
      onPress={onPress}
    >
      <Text style={[styles.buttonText, isOperator && styles.operatorText]}>
        {text}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Секція історії */}
      <View style={styles.historyContainer}>
        <View style={styles.historyHeader}>
          <Text style={styles.historyTitle}>Історія обчислень</Text>
          <TouchableOpacity onPress={clearHistory}>
            <Text style={styles.clearHistoryText}>Очистити</Text>
          </TouchableOpacity>
        </View>
        <ScrollView style={styles.historyList}>
          {history.map((item, index) => (
            <Text key={index} style={styles.historyItem}>{item}</Text>
          ))}
        </ScrollView>
      </View>

      {/* Екран калькулятора */}
      <View style={styles.displayContainer}>
        {operator && !waitingForNewValue && (
           <Text style={styles.previousText}>{previous} {operator}</Text>
        )}
        <Text style={styles.displayText} numberOfLines={1} adjustsFontSizeToFit>
          {display}
        </Text>
      </View>

      {/* Клавіатура */}
      <View style={styles.keypad}>
        <View style={styles.row}>
          <CalcButton text="C" onPress={clearAll} isOperator />
          <CalcButton text="" onPress={() => {}} />
          <CalcButton text="" onPress={() => {}} />
          <CalcButton text="÷" onPress={() => handleOperator('÷')} isOperator />
        </View>
        <View style={styles.row}>
          <CalcButton text="7" onPress={() => handleNumber('7')} />
          <CalcButton text="8" onPress={() => handleNumber('8')} />
          <CalcButton text="9" onPress={() => handleNumber('9')} />
          <CalcButton text="×" onPress={() => handleOperator('×')} isOperator />
        </View>
        <View style={styles.row}>
          <CalcButton text="4" onPress={() => handleNumber('4')} />
          <CalcButton text="5" onPress={() => handleNumber('5')} />
          <CalcButton text="6" onPress={() => handleNumber('6')} />
          <CalcButton text="-" onPress={() => handleOperator('-')} isOperator />
        </View>
        <View style={styles.row}>
          <CalcButton text="1" onPress={() => handleNumber('1')} />
          <CalcButton text="2" onPress={() => handleNumber('2')} />
          <CalcButton text="3" onPress={() => handleNumber('3')} />
          <CalcButton text="+" onPress={() => handleOperator('+')} isOperator />
        </View>
        <View style={styles.row}>
          <CalcButton text="0" onPress={() => handleNumber('0')} isZero />
          <CalcButton text="." onPress={handleDecimal} />
          <CalcButton text="=" onPress={calculate} isOperator />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    justifyContent: 'flex-end',
  },
  historyContainer: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
    backgroundColor: '#2a2a2a',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  historyTitle: {
    color: '#888',
    fontSize: 16,
  },
  clearHistoryText: {
    color: '#ff9500',
    fontSize: 16,
  },
  historyList: {
    flex: 1,
  },
  historyItem: {
    color: '#ccc',
    fontSize: 18,
    textAlign: 'right',
    marginBottom: 5,
  },
  displayContainer: {
    padding: 20,
    alignItems: 'flex-end',
    backgroundColor: '#1e1e1e',
    borderTopWidth: 1,
    borderColor: '#333',
  },
  previousText: {
    color: '#888',
    fontSize: 20,
    marginBottom: 5,
  },
  displayText: {
    color: '#fff',
    fontSize: 60,
    fontWeight: '300',
  },
  keypad: {
    paddingBottom: 30,
    paddingHorizontal: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  button: {
    flex: 1,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 40,
    height: 80,
    marginHorizontal: 5,
  },
  zeroButton: {
    flex: 2.1, 
    alignItems: 'flex-start',
    paddingLeft: 30,
  },
  operatorButton: {
    backgroundColor: '#ff9500',
  },
  buttonText: {
    color: '#fff',
    fontSize: 32,
  },
  operatorText: {
    color: '#fff',
    fontWeight: '500',
  },
});