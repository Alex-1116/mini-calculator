<template>
  <div class="calculator">
    <div class="display">
      <div class="expression">{{ expression }}</div>
      <div class="result" :class="{ 'error': display === 'Error' }">{{ display }}</div>
    </div>
    
    <div class="keypad">
      <button 
        v-for="btn in buttons" 
        :key="btn.label"
        :class="['btn', btn.type, { 'span-2': btn.span === 2 }]"
        @click="handleClick(btn)"
        @mousedown="addPressed"
        @mouseup="removePressed"
        @mouseleave="removePressed"
        @touchstart="addPressed"
        @touchend="removePressed"
      >
        {{ btn.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useCalculator, type Operator } from '../composables/useCalculator'
import { useKeyboard } from '../composables/useKeyboard'

interface Button {
  label: string
  type: 'number' | 'operator' | 'function' | 'equals'
  value?: string | Operator
  span?: number
}

const { display, expression, inputDigit, inputDecimal, inputOperator, calculateResult, clear, backspace, toggleSign, percentage } = useCalculator()

useKeyboard(inputDigit, inputDecimal, inputOperator, calculateResult, clear, backspace, toggleSign, percentage)

const buttons: Button[] = [
  { label: 'C', type: 'function', value: 'clear' },
  { label: '←', type: 'function', value: 'backspace' },
  { label: '±', type: 'function', value: 'sign' },
  { label: '÷', type: 'operator', value: '÷' },
  
  { label: '7', type: 'number', value: '7' },
  { label: '8', type: 'number', value: '8' },
  { label: '9', type: 'number', value: '9' },
  { label: '×', type: 'operator', value: '×' },
  
  { label: '4', type: 'number', value: '4' },
  { label: '5', type: 'number', value: '5' },
  { label: '6', type: 'number', value: '6' },
  { label: '-', type: 'operator', value: '-' },
  
  { label: '1', type: 'number', value: '1' },
  { label: '2', type: 'number', value: '2' },
  { label: '3', type: 'number', value: '3' },
  { label: '+', type: 'operator', value: '+' },
  
  { label: '0', type: 'number', value: '0', span: 2 },
  { label: '.', type: 'number', value: '.' },
  { label: '=', type: 'equals', value: '=' },
]

function handleClick(btn: Button) {
  switch (btn.value) {
    case 'clear':
      clear()
      break
    case 'backspace':
      backspace()
      break
    case 'sign':
      toggleSign()
      break
    case '%':
      percentage()
      break
    case '.':
      inputDecimal()
      break
    case '=':
      calculateResult()
      break
    case '+':
    case '-':
    case '×':
    case '÷':
      inputOperator(btn.value as Operator)
      break
    default:
      if (btn.value && /[0-9]/.test(btn.value)) {
        inputDigit(btn.value)
      }
  }
}

function addPressed(e: Event) {
  const target = e.currentTarget as HTMLElement
  target.classList.add('pressed')
}

function removePressed(e: Event) {
  const target = e.currentTarget as HTMLElement
  target.classList.remove('pressed')
}
</script>

<style scoped>
.calculator {
  width: 320px;
  background: #1c1c1c;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.display {
  background: #1c1c1c;
  padding: 20px 10px;
  text-align: right;
  margin-bottom: 15px;
}

.expression {
  color: #a5a5a5;
  font-size: 18px;
  min-height: 24px;
  margin-bottom: 8px;
  font-weight: 400;
}

.result {
  color: #ffffff;
  font-size: 64px;
  font-weight: 300;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result.error {
  color: #ff6b6b;
  font-size: 48px;
}

.keypad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.btn {
  width: 100%;
  height: 64px;
  border: none;
  border-radius: 16px;
  font-size: 24px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn.span-2 {
  grid-column: span 2;
  justify-content: flex-start;
  padding-left: 28px;
}

.btn.number {
  background: #e0e0e0;
  color: #1c1c1c;
}

.btn.number:hover {
  background: #ffffff;
}

.btn.operator {
  background: #ff9f0c;
  color: #ffffff;
}

.btn.operator:hover {
  background: #ffb340;
}

.btn.function {
  background: #a5a5a5;
  color: #1c1c1c;
}

.btn.function:hover {
  background: #d4d4d2;
}

.btn.equals {
  background: #ff9f0c;
  color: #ffffff;
}

.btn.equals:hover {
  background: #ffb340;
}

.btn.pressed {
  transform: scale(0.95);
  opacity: 0.8;
}

.btn:active {
  transform: scale(0.95);
}
</style>