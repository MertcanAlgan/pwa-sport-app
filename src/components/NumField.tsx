import { useEffect, useState } from 'react'

interface Props {
  value: number | null | undefined
  onCommit: (v: number | null) => void
  placeholder?: string
  className?: string
  decimal?: boolean
  onBlurValue?: (v: number | null) => void
  ariaLabel?: string
}

/** Number input that keeps its own text while typing and commits a parsed number. */
export default function NumField({ value, onCommit, placeholder, className, decimal, onBlurValue, ariaLabel }: Props) {
  const [text, setText] = useState(value == null ? '' : String(value))

  useEffect(() => {
    setText(value == null ? '' : String(value))
  }, [value])

  const parse = (t: string): number | null => {
    const n = Number(t.replace(',', '.'))
    return t.trim() === '' || Number.isNaN(n) ? null : n
  }

  return (
    <input
      className={className}
      aria-label={ariaLabel}
      inputMode={decimal ? 'decimal' : 'numeric'}
      placeholder={placeholder}
      value={text}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        setText(e.target.value)
        onCommit(parse(e.target.value))
      }}
      onBlur={() => onBlurValue?.(parse(text))}
    />
  )
}
