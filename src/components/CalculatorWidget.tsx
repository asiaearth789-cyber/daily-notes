import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Delete } from 'lucide-react'

type Operator = '+' | '−' | '×' | '÷'

interface CalculatorWidgetProps {
  onClose: () => void
}

const formatNumber = (value: number): string =>
  Number.isFinite(value) ? String(Number(value.toPrecision(10))) : 'Error'

const calculate = (first: number, second: number, operator: Operator): number | null => {
  switch (operator) {
    case '+':
      return first + second
    case '−':
      return first - second
    case '×':
      return first * second
    case '÷':
      return second === 0 ? null : first / second
  }
}

function CalculatorWidget({ onClose }: CalculatorWidgetProps) {
  const [display, setDisplay] = useState('0')
  const [expression, setExpression] = useState('')
  const [storedValue, setStoredValue] = useState<number | null>(null)
  const [operator, setOperator] = useState<Operator | null>(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)
  const enterDigit = (digit: string) => {
    if (display === 'Error' || waitingForOperand) {
      setDisplay(digit === '.' ? '0.' : digit)
      setWaitingForOperand(false)
      return
    }

    if (digit === '.' && display.includes('.')) return
    if (display.replace('.', '').length >= 14) return
    setDisplay((current) =>
      digit === '.' ? `${current}.` : current === '0' ? digit : `${current}${digit}`,
    )
  }

  const chooseOperator = (nextOperator: Operator) => {
    if (display === 'Error') return

    const currentValue = Number(display)
    let nextValue = currentValue
    if (storedValue !== null && operator && !waitingForOperand) {
      const result = calculate(storedValue, currentValue, operator)
      if (result === null) {
        setDisplay('Error')
        setExpression('Cannot divide by zero')
        setStoredValue(null)
        setOperator(null)
        setWaitingForOperand(true)
        return
      }
      nextValue = result
      setDisplay(formatNumber(result))
    }

    setStoredValue(nextValue)
    setOperator(nextOperator)
    setWaitingForOperand(true)
    setExpression(`${formatNumber(nextValue)} ${nextOperator}`)
  }

  const calculateResult = () => {
    if (storedValue === null || !operator || display === 'Error') return

    const secondValue = Number(display)
    const result = calculate(storedValue, secondValue, operator)
    if (result === null) {
      setDisplay('Error')
      setExpression('Cannot divide by zero')
    } else {
      setDisplay(formatNumber(result))
      setExpression(`${formatNumber(storedValue)} ${operator} ${formatNumber(secondValue)} =`)
    }
    setStoredValue(null)
    setOperator(null)
    setWaitingForOperand(true)
  }

  const clear = () => {
    setDisplay('0')
    setExpression('')
    setStoredValue(null)
    setOperator(null)
    setWaitingForOperand(false)
  }

  const backspace = () => {
    if (display === 'Error' || waitingForOperand) {
      setDisplay('0')
      setWaitingForOperand(false)
      return
    }
    setDisplay((current) =>
      current.length <= 1 || (current.length === 2 && current.startsWith('-'))
        ? '0'
        : current.slice(0, -1),
    )
  }

  const applyPercentage = () => {
    if (display === 'Error') return
    const enteredValue = Number(display)
    const activeOperator =
      storedValue !== null &&
      operator !== null &&
      !waitingForOperand &&
      (operator === '+' || operator === '−')
        ? operator
        : null
    const result = activeOperator && storedValue !== null
      ? (storedValue * enteredValue) / 100
      : enteredValue / 100
    setDisplay(formatNumber(result))
    setExpression(
      activeOperator && storedValue !== null
        ? `${formatNumber(storedValue)} ${activeOperator} ${formatNumber(enteredValue)}%`
        : `${formatNumber(enteredValue)}%`,
    )
    setWaitingForOperand(true)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const key = event.key
    if (/^\d$/.test(key) || key === '.') {
      event.preventDefault()
      enterDigit(key)
    } else if (key === '+' || key === '-') {
      event.preventDefault()
      chooseOperator(key === '+' ? '+' : '−')
    } else if (key === '*' || key === '/') {
      event.preventDefault()
      chooseOperator(key === '*' ? '×' : '÷')
    } else if (key === '=' || key === 'Enter') {
      event.preventDefault()
      calculateResult()
    } else if (key === 'Backspace') {
      event.preventDefault()
      backspace()
    } else if (key.toLowerCase() === 'c') {
      event.preventDefault()
      clear()
    } else if (key === 'Escape') {
      event.preventDefault()
      onClose()
    }
  }

  const handleButton = (key: string) => {
    if (/^\d$/.test(key) || key === '.') {
      enterDigit(key)
    } else if (key === 'AC') {
      clear()
    } else if (key === 'backspace') {
      backspace()
    } else if (key === '%') {
      applyPercentage()
    } else if (key === '=') {
      calculateResult()
    } else if (key === '+' || key === '−' || key === '×' || key === '÷') {
      chooseOperator(key)
    }
  }

  const keys = [
    { value: 'AC', label: 'Clear', style: 'utility' },
    { value: 'backspace', label: 'Backspace', style: 'utility' },
    { value: '%', label: 'Percent', style: 'utility' },
    { value: '÷', label: 'Divide', style: 'operator' },
    { value: '7', label: '7', style: '' },
    { value: '8', label: '8', style: '' },
    { value: '9', label: '9', style: '' },
    { value: '×', label: 'Multiply', style: 'operator' },
    { value: '4', label: '4', style: '' },
    { value: '5', label: '5', style: '' },
    { value: '6', label: '6', style: '' },
    { value: '−', label: 'Subtract', style: 'operator' },
    { value: '1', label: '1', style: '' },
    { value: '2', label: '2', style: '' },
    { value: '3', label: '3', style: '' },
    { value: '+', label: 'Add', style: 'operator' },
    { value: '0', label: '0', style: 'zero' },
    { value: '.', label: 'Decimal point', style: '' },
    { value: '=', label: 'Equals', style: 'equals' },
  ]

  return (
    <div
      className="calculator-content"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="calculator-display" aria-live="polite">
        <span className="calculator-expression">{expression || '\u00a0'}</span>
        <output className="calculator-result" aria-label="Calculator result">
          {display}
        </output>
      </div>

      <div className="calculator-keypad">
        {keys.map((key) => (
          <button
            className={`calculator-key ${key.style}`.trim()}
            key={key.value}
            type="button"
            onClick={() => handleButton(key.value)}
            aria-label={key.label}
          >
            {key.value === 'backspace' ? (
              <Delete size={17} aria-hidden="true" />
            ) : (
              key.value
            )}
          </button>
        ))}
      </div>
      <p className="calculator-hint">Keyboard supported · Press Esc to close</p>
    </div>
  )
}

export default CalculatorWidget
