import { useContext } from 'react'
import { PrintContext } from '../context/PrintContext'

// Usage: const { options, pages, paper, toggleSection } = usePrint()
export default function usePrint() {
  const context = useContext(PrintContext)
  if (!context) {
    throw new Error('usePrint must be used inside <PrintProvider>')
  }
  return context
}