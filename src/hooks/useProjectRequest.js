import { useContext } from 'react'
import { ProjectRequestContext } from '../context/ProjectRequestContext'

// Usage: const { requestProject } = useProjectRequest()
//        requestProject(project.id)
export default function useProjectRequest() {
  const context = useContext(ProjectRequestContext)
  if (!context) {
    throw new Error('useProjectRequest must be used inside <ProjectRequestProvider>')
  }
  return context
}