import { ref, computed } from 'vue'

export type Operator = '+' | '-' | '×' | '÷' | null

interface CalculatorState {
  current: string
  previous: string
  operator: Operator
  shouldResetScreen: boolean
  lastOperator: Operator
  lastOperand: string
}

export function useCalculator() {
  const state = ref<CalculatorState>({
    current: '0',
    previous: '',
    operator: null,
    shouldResetScreen: false,
    lastOperator: null,
    lastOperand: ''
  })

  const display = computed(() => {
    if (state.value.current === 'Error') return 'Error'
    return formatNumber(state.value.current)
  })

  const expression = computed(() => {
    if (!state.value.previous || state.value.current === 'Error') return ''
    return `${formatNumber(state.value.previous)} ${state.value.operator || ''}`
  })

  function formatNumber(num: string): string {
    if (num === 'Error') return 'Error'
    if (num === '') return ''
    
    const isNegative = num.startsWith('-')
    const absNum = isNegative ? num.slice(1) : num
    
    const parts = absNum.split('.')
    const integerPart = parts[0]
    const decimalPart = parts[1] || ''
    
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    
    let result = formattedInteger
    if (decimalPart) {
      result += '.' + decimalPart
    }
    
    return isNegative ? '-' + result : result
  }

  function fixPrecision(num: number): string {
    const str = num.toString()
    if (str.length > 15) {
      return num.toExponential(9)
    }
    
    const fixed = parseFloat(num.toPrecision(12))
    return fixed.toString()
  }

  function calculate(a: number, b: number, op: Operator): string {
    switch (op) {
      case '+':
        return fixPrecision(a + b)
      case '-':
        return fixPrecision(a - b)
      case '×':
        return fixPrecision(a * b)
      case '÷':
        if (b === 0) return 'Error'
        return fixPrecision(a / b)
      default:
        return b.toString()
    }
  }

  function inputDigit(digit: string) {
    if (state.value.current === 'Error') {
      clear()
    }

    if (state.value.shouldResetScreen) {
      state.value.current = digit
      state.value.shouldResetScreen = false
    } else {
      if (state.value.current === '0') {
        state.value.current = digit
      } else if (state.value.current.length < 15) {
        state.value.current += digit
      }
    }
  }

  function inputDecimal() {
    if (state.value.current === 'Error') {
      clear()
    }

    if (state.value.shouldResetScreen) {
      state.value.current = '0.'
      state.value.shouldResetScreen = false
      return
    }

    if (!state.value.current.includes('.')) {
      state.value.current += '.'
    }
  }

  function inputOperator(op: Operator) {
    if (state.value.current === 'Error') {
      clear()
      return
    }

    if (state.value.operator && !state.value.shouldResetScreen) {
      const result = calculate(
        parseFloat(state.value.previous),
        parseFloat(state.value.current),
        state.value.operator
      )
      state.value.current = result
      state.value.previous = result
    } else {
      state.value.previous = state.value.current
    }

    state.value.operator = op
    state.value.shouldResetScreen = true
  }

  function calculateResult() {
    if (state.value.current === 'Error') {
      clear()
      return
    }

    if (!state.value.operator) {
      if (state.value.lastOperator && state.value.lastOperand) {
        const result = calculate(
          parseFloat(state.value.current),
          parseFloat(state.value.lastOperand),
          state.value.lastOperator
        )
        state.value.current = result
      }
      return
    }

    const currentOperand = state.value.current
    const result = calculate(
      parseFloat(state.value.previous),
      parseFloat(currentOperand),
      state.value.operator
    )

    state.value.lastOperator = state.value.operator
    state.value.lastOperand = currentOperand
    state.value.current = result
    state.value.previous = ''
    state.value.operator = null
    state.value.shouldResetScreen = true
  }

  function clear() {
    state.value = {
      current: '0',
      previous: '',
      operator: null,
      shouldResetScreen: false,
      lastOperator: null,
      lastOperand: ''
    }
  }

  function backspace() {
    if (state.value.current === 'Error') {
      clear()
      return
    }

    if (state.value.shouldResetScreen) {
      return
    }

    if (state.value.current.length === 1 || 
        (state.value.current.length === 2 && state.value.current.startsWith('-'))) {
      state.value.current = '0'
    } else {
      state.value.current = state.value.current.slice(0, -1)
    }
  }

  function toggleSign() {
    if (state.value.current === 'Error') return
    
    if (state.value.current.startsWith('-')) {
      state.value.current = state.value.current.slice(1)
    } else if (state.value.current !== '0') {
      state.value.current = '-' + state.value.current
    }
  }

  function percentage() {
    if (state.value.current === 'Error') return
    
    const num = parseFloat(state.value.current)
    state.value.current = fixPrecision(num / 100)
  }

  return {
    display,
    expression,
    state,
    inputDigit,
    inputDecimal,
    inputOperator,
    calculateResult,
    clear,
    backspace,
    toggleSign,
    percentage
  }
}