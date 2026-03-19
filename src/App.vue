<script setup lang="ts">
import { ref } from 'vue'

const display = ref('0')
const equation = ref('')
const currentNumber = ref('')
const previousNumber = ref('')
const operator = ref('')
const lastOperation = ref<{ num: number; op: string } | null>(null)
const isNewNumber = ref(true)
const hasError = ref(false)

const MAX_DISPLAY_LENGTH = 12

const formatNumber = (num: string): string => {
  if (hasError.value) return num
  
  const parsed = parseFloat(num)
  if (isNaN(parsed)) return num
  
  if (num.length > MAX_DISPLAY_LENGTH) {
    if (Math.abs(parsed) >= 1e10 || (Math.abs(parsed) < 1e-10 && parsed !== 0)) {
      return parsed.toExponential(6)
    }
    return num.slice(0, MAX_DISPLAY_LENGTH)
  }
  
  const parts = num.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return parts.join('.')
}

const handleNumber = (num: string) => {
  if (hasError.value) {
    clearAll()
  }
  
  if (isNewNumber.value) {
    currentNumber.value = num === '0' ? '0' : num.replace(/^0+/, '')
    isNewNumber.value = false
  } else {
    if (currentNumber.value === '0' && num !== '.') {
      currentNumber.value = num
    } else {
      currentNumber.value += num
    }
  }
  
  display.value = formatNumber(currentNumber.value)
}

const handleDecimal = () => {
  if (hasError.value) {
    clearAll()
  }
  
  if (isNewNumber.value) {
    currentNumber.value = '0.'
    isNewNumber.value = false
  } else if (!currentNumber.value.includes('.')) {
    currentNumber.value += '.'
  }
  
  display.value = formatNumber(currentNumber.value)
}

const handleOperator = (op: string) => {
  if (hasError.value) return
  
  if (currentNumber.value && previousNumber.value && operator.value) {
    calculate()
  }
  
  previousNumber.value = currentNumber.value || '0'
  operator.value = op
  equation.value = `${previousNumber.value} ${op}`
  isNewNumber.value = true
  lastOperation.value = null
}

const calculate = () => {
  if (hasError.value) return
  
  let num1 = parseFloat(previousNumber.value)
  let num2 = parseFloat(currentNumber.value)
  
  if (isNaN(num1)) num1 = 0
  if (isNaN(num2)) num2 = 0
  
  let result: number
  
  switch (operator.value) {
    case '+':
      result = num1 + num2
      break
    case '-':
      result = num1 - num2
      break
    case '×':
      result = num1 * num2
      break
    case '÷':
      if (num2 === 0) {
        display.value = 'Error'
        hasError.value = true
        return
      }
      result = num1 / num2
      break
    default:
      return
  }
  
  result = Math.round(result * 1e10) / 1e10
  
  lastOperation.value = { num: num2, op: operator.value }
  
  currentNumber.value = result.toString()
  previousNumber.value = ''
  operator.value = ''
  equation.value = ''
  display.value = formatNumber(currentNumber.value)
  isNewNumber.value = true
}

const handleEquals = () => {
  if (hasError.value) return
  
  if (lastOperation.value && !operator.value) {
    const { num, op } = lastOperation.value
    let result = parseFloat(currentNumber.value)
    
    switch (op) {
      case '+':
        result += num
        break
      case '-':
        result -= num
        break
      case '×':
        result *= num
        break
      case '÷':
        if (num === 0) {
          display.value = 'Error'
          hasError.value = true
          return
        }
        result /= num
        break
    }
    
    result = Math.round(result * 1e10) / 1e10
    currentNumber.value = result.toString()
    display.value = formatNumber(currentNumber.value)
  } else {
    calculate()
  }
}

const clearAll = () => {
  display.value = '0'
  equation.value = ''
  currentNumber.value = ''
  previousNumber.value = ''
  operator.value = ''
  lastOperation.value = null
  isNewNumber.value = true
  hasError.value = false
}

const backspace = () => {
  if (hasError.value) {
    clearAll()
    return
  }
  
  if (currentNumber.value.length > 1) {
    currentNumber.value = currentNumber.value.slice(0, -1)
  } else {
    currentNumber.value = '0'
    isNewNumber.value = true
  }
  
  display.value = formatNumber(currentNumber.value)
}

const toggleSign = () => {
  if (hasError.value) return
  
  if (currentNumber.value) {
    if (currentNumber.value.startsWith('-')) {
      currentNumber.value = currentNumber.value.slice(1)
    } else {
      currentNumber.value = '-' + currentNumber.value
    }
    display.value = formatNumber(currentNumber.value)
  }
}

const handlePercentage = () => {
  if (hasError.value) return
  
  if (currentNumber.value) {
    const num = parseFloat(currentNumber.value)
    const result = num / 100
    currentNumber.value = result.toString()
    display.value = formatNumber(currentNumber.value)
  }
}
</script>

<template>
  <div class="calculator w-80 bg-surface rounded-3xl p-6 shadow-2xl">
    <div class="display mb-6 text-right">
      <div class="equation h-6 text-text-secondary text-sm mb-2 overflow-hidden">
        {{ equation }}
      </div>
      <div class="main-display text-5xl font-light text-text overflow-hidden">
        {{ display }}
      </div>
    </div>
    
    <div class="buttons grid grid-cols-4 gap-3">
      <button 
        class="btn btn-function bg-accent text-white rounded-2xl h-16 text-xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="clearAll"
      >
        C
      </button>
      <button 
        class="btn btn-function bg-accent text-white rounded-2xl h-16 text-xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="backspace"
      >
        ←
      </button>
      <button 
        class="btn btn-function bg-accent text-white rounded-2xl h-16 text-xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="toggleSign"
      >
        ±
      </button>
      <button 
        class="btn btn-function bg-accent text-white rounded-2xl h-16 text-xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handlePercentage"
      >
        %
      </button>
      <button 
        class="btn btn-operator bg-primary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleOperator('÷')"
      >
        ÷
      </button>
      
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('7')"
      >
        7
      </button>
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('8')"
      >
        8
      </button>
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('9')"
      >
        9
      </button>
      <button 
        class="btn btn-operator bg-primary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleOperator('×')"
      >
        ×
      </button>
      
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('4')"
      >
        4
      </button>
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('5')"
      >
        5
      </button>
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('6')"
      >
        6
      </button>
      <button 
        class="btn btn-operator bg-primary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleOperator('-')"
      >
        −
      </button>
      
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('1')"
      >
        1
      </button>
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('2')"
      >
        2
      </button>
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleNumber('3')"
      >
        3
      </button>
      <button 
        class="btn btn-operator bg-primary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleOperator('+')"
      >
        +
      </button>
      
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95 col-span-2"
        @click="handleNumber('0')"
      >
        0
      </button>
      <button 
        class="btn btn-number bg-secondary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleDecimal"
      >
        .
      </button>
      <button 
        class="btn btn-equals bg-primary text-white rounded-2xl h-16 text-2xl font-medium transition-all duration-150 hover:brightness-110 active:scale-95"
        @click="handleEquals"
      >
        =
      </button>
    </div>
  </div>
</template>

<style scoped>
.calculator {
  min-width: 320px;
}

.btn {
  border: none;
  cursor: pointer;
  user-select: none;
}

.btn-number {
  background-color: #475569;
}

.btn-function {
  background-color: #64748b;
}

.btn-operator,
.btn-equals {
  background-color: #f97316;
}
</style>
