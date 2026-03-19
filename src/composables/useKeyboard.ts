import { onMounted, onUnmounted } from 'vue'
import type { Operator } from './useCalculator'

export function useKeyboard(
  inputDigit: (digit: string) => void,
  inputDecimal: () => void,
  inputOperator: (op: Operator) => void,
  calculateResult: () => void,
  clear: () => void,
  backspace: () => void,
  toggleSign: () => void,
  percentage: () => void
) {
  function handleKeydown(e: KeyboardEvent) {
    const key = e.key

    if (/^[0-9]$/.test(key)) {
      e.preventDefault()
      inputDigit(key)
      return
    }

    switch (key) {
      case '.':
      case ',':
        e.preventDefault()
        inputDecimal()
        break
      case '+':
        e.preventDefault()
        inputOperator('+')
        break
      case '-':
        e.preventDefault()
        inputOperator('-')
        break
      case '*':
      case 'x':
      case 'X':
        e.preventDefault()
        inputOperator('×')
        break
      case '/':
        e.preventDefault()
        inputOperator('÷')
        break
      case '=':
      case 'Enter':
        e.preventDefault()
        calculateResult()
        break
      case 'Escape':
      case 'c':
      case 'C':
        e.preventDefault()
        clear()
        break
      case 'Backspace':
        e.preventDefault()
        backspace()
        break
      case '%':
        e.preventDefault()
        percentage()
        break
      case 's':
      case 'S':
        e.preventDefault()
        toggleSign()
        break
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown)
  })
}