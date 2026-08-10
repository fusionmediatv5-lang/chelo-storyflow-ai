import React, { createContext, useContext, useEffect, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'

type User = { id: string; name: string; email: string } | null

export type Scene = { id: string; title: string; description: string }
export type Character = { id: string; name: string; description: string }
export type Project = {
  id: string
  title: string
  description?: string
  createdAt: string
  updatedAt: string
  script: string
  characters: Character[]
  scenes: Scene[]
  versions: Array<{ id: string; createdAt: string; snapshot: any }>
}

... (truncated for brevity)
