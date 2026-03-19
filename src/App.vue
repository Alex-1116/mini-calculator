<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Calculator } from './composables/useCalculator'

const calculator = new Calculator()
const display = ref('0')

const buttons = [
  ['C', '←', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '.', '=']
]

const updateDisplay = () => {
  display.value = calculator.getDisplay()
}

const handleButton = (label: string) => {
  if (calculator.hasError() && label !== 'C') {
    return
  }

  if (label >= '0' && label <= '9') {
    calculator.inputDigit(label)
  } else if (label === '.') {
    calculator.inputDecimal()
  } else if (label === '±') {
    calculator.toggleSign()
  } else if (label === '%') {
    calculator.inputPercent()
  } else if (label === 'C') {
    calculator.clear()
  } else if (label === '←' || label === 'backspace') {
    calculator.backspace()
  } else if (['+', '-', '×', '÷'].includes(label)) {
    calculator.inputOperator(label as '+' | '-' | '×' | '÷')
  } else if (label === '=') {
    calculator.calculate()
  }

  updateDisplay()
}

const handleKeydown = (event: KeyboardEvent) => {
  const key = event.key

  if (key >= '0' && key <= '9') {
    handleButton(key)
  } else if (key === '.') {
    handleButton('.')
  } else if (key === '+') {
    handleButton('+')
  } else if (key === '-') {
    handleButton('-')
  } else if (key === '*') {
    handleButton('×')
  } else if (key === '/') {
    event.preventDefault()
    handleButton('÷')
  } else if (key === 'Enter' || key === '=') {
    handleButton('=')
  } else if (key === 'Escape' || key === 'c' || key === 'C') {
    handleButton('C')
  } else if (key === 'Backspace') {
    calculator.backspace()
    updateDisplay()
  } else if (key === '%') {
    handleButton('%')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

const getButtonClass = (label: string): string[] => {
  const classes: string[] = ['btn']

  if (label >= '0' && label <= '9') {
    classes.push('btn-number')
  } else if (['+', '-', '×', '÷'].includes(label)) {
    classes.push('btn-operator')
  } else if (label === '=') {
    classes.push('btn-equals')
  } else if (['C', '←', '±', '%'].includes(label)) {
    classes.push('btn-function')
  } else if (label === '.') {
    classes.push('btn-number')
  }

  if (label === '0') {
    classes.push('btn-zero')
  }

  return classes
}
</script>

<template>
  <div class="calculator">
    <div class="display">
      <span class="display-text">{{ display }}</span>
    </div>
    <div class="buttons">
      <div v-for="(row, rowIndex) in buttons" :key="rowIndex" class="button-row">
        <button
          v-for="label in row"
          :key="label"
          :class="getButtonClass(label)"
          @click="handleButton(label)"
        >
          {{ label }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.calculator {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px 15px 15px;
  background: #1c1c1c;
}

.display {
  flex: 0 0 auto;
  min-height: 100px;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 15px 10px;
  margin-bottom: 10px;
}

.display-text {
  font-size: 48px;
  font-weight: 300;
  color: #ffffff;
  font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif;
  letter-spacing: -1px;
}

.buttons {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.button-row {
  display: flex;
  gap: 10px;
}

.btn {
  flex: 1;
  height: 55px;
  border: none;
  border-radius: 10px;
  font-size: 24px;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.1s ease;
  outline: none;
}

.btn:active {
  transform: scale(0.95);
}

.btn-number {
  background: #505050;
  color: #ffffff;
}

.btn-number:hover {
  background: #6a6a6a;
}

.btn-number:active {
  background: #7a7a7a;
}

.btn-operator {
  background: #ff9f0a;
  color: #ffffff;
}

.btn-operator:hover {
  background: #ffb340;
}

.btn-operator:active {
  background: #ffc56d;
}

.btn-equals {
  background: #ff9f0a;
  color: #ffffff;
}

.btn-equals:hover {
  background: #ffb340;
}

.btn-equals:active {
  background: #ffc56d;
}

.btn-function {
  background: #d4d4d2;
  color: #1c1c1c;
}

.btn-function:hover {
  background: #e5e5e3;
}

.btn-function:active {
  background: #f0f0ee;
}

.btn-zero {
  flex: 2;
}
</style>
