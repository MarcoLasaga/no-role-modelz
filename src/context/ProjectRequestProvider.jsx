import { useCallback, useMemo, useState } from 'react'
import { ProjectRequestContext } from './ProjectRequestContext'
import useWindowManager from '../hooks/useWindowManager'

// Lets any part of the OS say "show me this project".
//   requestProject('stylesense')  -> opens the Projects app and goes straight to that project.
// The request waits here until the Projects app picks it up, even if the app
// still has to load first.
export default function ProjectRequestProvider({ children }) {
  const { openWindow } = useWindowManager()
  const [requestedProjectId, setRequestedProjectId] = useState(null)

  const requestProject = useCallback(
    (projectId) => {
      setRequestedProjectId(projectId)
      openWindow('projects')
    },
    [openWindow],
  )
  const clearRequest = useCallback(() => setRequestedProjectId(null), [])

  const value = useMemo(
    () => ({ requestedProjectId, requestProject, clearRequest }),
    [requestedProjectId, requestProject, clearRequest],
  )

  return <ProjectRequestContext.Provider value={value}>{children}</ProjectRequestContext.Provider>
}