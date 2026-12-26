import { useEffect, useRef, useState } from 'react'
import { validateDraft } from './validation'

export default function usePreviewForm(initialValues, outcome) {
  const [values, setValues] = useState(initialValues)
  const [attempted, setAttempted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const errors = attempted ? validateDraft(values) : {}
  function update(name, value) {
    setValues(current => ({ ...current, [name]: value }))
    setFeedback('')
  }
  function submit(event) {
    event.preventDefault()
    if (busy) return
    setAttempted(true)
    const first = Object.keys(validateDraft(values))[0]
    if (first) {
      event.currentTarget.elements.namedItem(first)?.focus()
      setFeedback('Review the highlighted fields.')
      return
    }
    setFeedback('')
    setBusy(true)
    timer.current = setTimeout(() => {
      setFeedback(outcome)
      setBusy(false)
    }, 300)
  }
  return { values, errors, update, submit, busy, feedback }
}
