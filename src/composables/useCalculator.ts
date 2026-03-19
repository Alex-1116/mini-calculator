type Operator = '+' | '-' | '×' | '÷'

interface CalculationState {
  currentValue: string
  previousValue: string
  operator: Operator | null
  waitingForOperand: boolean
  lastOperator: Operator | null
  lastOperand: string
  hasError: boolean
}

const MAX_DISPLAY_LENGTH = 12
const DECIMAL_PRECISION = 10

export class Calculator {
  private state: CalculationState = this.getInitialState()

  private getInitialState(): CalculationState {
    return {
      currentValue: '0',
      previousValue: '',
      operator: null,
      waitingForOperand: false,
      lastOperator: null,
      lastOperand: '',
      hasError: false
    }
  }

  reset(): void {
    this.state = this.getInitialState()
  }

  private formatNumber(num: number): string {
    if (Math.abs(num) >= Math.pow(10, MAX_DISPLAY_LENGTH)) {
      return num.toExponential(5)
    }
    
    const rounded = parseFloat(num.toFixed(DECIMAL_PRECISION))
    const str = rounded.toString()
    
    if (str.length > MAX_DISPLAY_LENGTH) {
      if (Math.abs(num) >= 1) {
        return num.toExponential(5)
      }
      return str.substring(0, MAX_DISPLAY_LENGTH)
    }
    
    return str
  }

  private formatDisplay(value: string): string {
    if (value === 'Error' || value.includes('e')) {
      return value
    }
    
    const num = parseFloat(value)
    if (isNaN(num)) return value
    
    const parts = value.split('.')
    let intPart = parts[0]
    const decPart = parts[1]
    
    const isNegative = intPart.startsWith('-')
    if (isNegative) {
      intPart = intPart.substring(1)
    }
    
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    
    let result = isNegative ? '-' + formattedInt : formattedInt
    if (decPart !== undefined) {
      result += '.' + decPart
    }
    
    return result
  }

  getDisplay(): string {
    if (this.state.hasError) {
      return 'Error'
    }
    return this.formatDisplay(this.state.currentValue)
  }

  inputDigit(digit: string): void {
    if (this.state.hasError) return
    
    if (this.state.waitingForOperand) {
      this.state.currentValue = digit
      this.state.waitingForOperand = false
    } else {
      if (this.state.currentValue === '0' && digit === '0') {
        return
      }
      
      if (this.state.currentValue.replace(/[^0-9]/g, '').length >= MAX_DISPLAY_LENGTH) {
        return
      }
      
      if (this.state.currentValue === '0') {
        this.state.currentValue = digit
      } else {
        this.state.currentValue += digit
      }
    }
  }

  inputDecimal(): void {
    if (this.state.hasError) return
    
    if (this.state.waitingForOperand) {
      this.state.currentValue = '0.'
      this.state.waitingForOperand = false
      return
    }
    
    if (!this.state.currentValue.includes('.')) {
      this.state.currentValue += '.'
    }
  }

  toggleSign(): void {
    if (this.state.hasError) return
    if (this.state.currentValue === '0' || this.state.currentValue === '0.') return
    
    if (this.state.currentValue.startsWith('-')) {
      this.state.currentValue = this.state.currentValue.substring(1)
    } else {
      this.state.currentValue = '-' + this.state.currentValue
    }
  }

  inputPercent(): void {
    if (this.state.hasError) return
    
    const value = parseFloat(this.state.currentValue)
    if (isNaN(value)) return
    
    const result = value / 100
    this.state.currentValue = this.formatNumber(result)
  }

  backspace(): void {
    if (this.state.hasError) {
      this.reset()
      return
    }
    
    if (this.state.waitingForOperand) return
    
    if (this.state.currentValue.length === 1 || 
        (this.state.currentValue.length === 2 && this.state.currentValue.startsWith('-'))) {
      this.state.currentValue = '0'
    } else {
      this.state.currentValue = this.state.currentValue.slice(0, -1)
    }
  }

  private performCalculation(left: string, right: string, op: Operator): string {
    const a = parseFloat(left)
    const b = parseFloat(right)
    
    if (isNaN(a) || isNaN(b)) {
      return 'Error'
    }
    
    let result: number
    
    switch (op) {
      case '+':
        result = a + b
        break
      case '-':
        result = a - b
        break
      case '×':
        result = a * b
        break
      case '÷':
        if (b === 0) {
          return 'Error'
        }
        result = a / b
        break
      default:
        return 'Error'
    }
    
    if (!isFinite(result)) {
      return 'Error'
    }
    
    return this.formatNumber(result)
  }

  private evaluateExpression(): string {
    const { previousValue, currentValue, operator } = this.state
    
    if (!operator || !previousValue) {
      return currentValue
    }
    
    return this.performCalculation(previousValue, currentValue, operator)
  }

  inputOperator(nextOperator: Operator): void {
    if (this.state.hasError) return
    
    const inputValue = parseFloat(this.state.currentValue)
    
    if (this.state.operator && !this.state.waitingForOperand) {
      const result = this.evaluateExpression()
      if (result === 'Error') {
        this.state.hasError = true
        return
      }
      this.state.currentValue = result
      this.state.previousValue = result
    } else {
      this.state.previousValue = this.state.currentValue
    }
    
    this.state.operator = nextOperator
    this.state.waitingForOperand = true
  }

  calculate(): void {
    if (this.state.hasError) return
    
    if (!this.state.operator && !this.state.lastOperator) {
      return
    }
    
    if (this.state.operator) {
      this.state.lastOperator = this.state.operator
      this.state.lastOperand = this.state.currentValue
      
      const result = this.evaluateExpression()
      if (result === 'Error') {
        this.state.hasError = true
        return
      }
      
      this.state.currentValue = result
      this.state.previousValue = ''
      this.state.operator = null
      this.state.waitingForOperand = true
    } else if (this.state.lastOperator && this.state.lastOperand) {
      const result = this.performCalculation(
        this.state.currentValue,
        this.state.lastOperand,
        this.state.lastOperator
      )
      
      if (result === 'Error') {
        this.state.hasError = true
        return
      }
      
      this.state.currentValue = result
      this.state.waitingForOperand = true
    }
  }

  clear(): void {
    this.reset()
  }

  hasError(): boolean {
    return this.state.hasError
  }
}

export const calculator = new Calculator()
