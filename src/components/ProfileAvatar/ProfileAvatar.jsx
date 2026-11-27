import { useState } from 'react'

// Your photo, or your initials if there is no photo (or the file cannot be found).
//   className sets the size and text size, for example "size-12 text-lg"
export default function ProfileAvatar({ owner, className = 'size-12 text-lg' }) {
  const [hasFailed, setHasFailed] = useState(false)

  if (owner.photo && !hasFailed) {
    return (
      <img
        src={owner.photo}
        alt={`Photo of ${owner.name}`}
        onError={() => setHasFailed(true)}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    )
  }
  return (
    <div
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full border border-line bg-desktop font-display italic ${className}`}
    >
      {owner.initials}
    </div>
  )
}