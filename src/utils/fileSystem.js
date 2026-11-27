// Follows a path like ['documents', 'readme'] through the simulated file system.
// Returns the list of nodes from the root down to the last one found
// (the last item is the folder or file you are "in").
export function resolvePath(root, path) {
  const trail = [root]
  for (const id of path) {
    const child = trail[trail.length - 1].children?.find((node) => node.id === id)
    if (!child) break
    trail.push(child)
  }
  return trail
}