import { useDemo } from '../demo/context'

export const useOfficer = () => {
  const { state, dispatch } = useDemo()
  return { state: state.officer, dispatch }
}
