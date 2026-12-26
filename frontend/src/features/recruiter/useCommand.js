import { useState } from 'react'
import { useDemo } from '../demo/context'
import { demoCommand } from './commands'

export function useCommand() {
  const { state, dispatch } = useDemo()
  const [feedback, setFeedback] = useState('')
  function submit(action) {
    const outcome = demoCommand(state, action)
    setFeedback(outcome.result.message)
    if (outcome.result.ok) dispatch(action)
    return outcome.result
  }
  return { submit, feedback }
}
