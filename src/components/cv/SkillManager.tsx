'use client'

import { useState } from 'react'
import { X, Plus } from 'lucide-react'

interface SkillManagerProps {
  skills: string[]
  onSkillsChange: (skills: string[]) => void
}

export function SkillManager({ skills, onSkillsChange }: SkillManagerProps) {
  const [newSkill, setNewSkill] = useState('')

  const handleAdd = () => {
    const trimmed = newSkill.trim()
    if (trimmed && !skills.includes(trimmed)) {
      onSkillsChange([...skills, trimmed])
      setNewSkill('')
    }
  }

  const handleRemove = (skill: string) => {
    onSkillsChange(skills.filter((s) => s !== skill))
  }

  return (
    <div className="space-y-3">
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
            >
              {skill}
              <button
                type="button"
                onClick={() => handleRemove(skill)}
                className="hover:text-red-500"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          placeholder="Add a skill..."
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center h-9 w-9 rounded-md border border-input hover:bg-secondary"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {skills.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No skills yet. Add GitHub repositories or type skills manually.
        </p>
      )}
    </div>
  )
}

export function SkillsDisplay({ skills }: { skills: string[] }) {
  if (skills.length === 0) {
    return <p className="text-sm text-muted-foreground">No skills added</p>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span
          key={skill}
          className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
        >
          {skill}
        </span>
      ))}
    </div>
  )
}