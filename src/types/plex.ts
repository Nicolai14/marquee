export interface PlexServerInfo {
  friendlyName: string
  version: string
  machineIdentifier: string
}

export interface PlexLibrary {
  key: string
  title: string
  type: string
  agent: string
  scanner: string
  language: string
}

export interface PlexMetadata {
  ratingKey: string
  key: string
  title: string
  type: string
  year?: number
  summary?: string
  thumb?: string
  art?: string
  addedAt: number
  updatedAt: number
  duration?: number
  rating?: number
  studio?: string
  parentTitle?: string
  grandparentTitle?: string
  parentIndex?: number
  index?: number
  leafCount?: number
  childCount?: number
  Genre?: Array<{ tag: string }>
  librarySectionID?: string
  librarySectionTitle?: string
}

export interface PlexRecentlyAddedResponse {
  MediaContainer: {
    totalSize: number
    Metadata: PlexMetadata[]
  }
}

export interface PlexWebhookPayload {
  event: string
  user: boolean
  owner: boolean
  Account: {
    id: number
    thumb: string
    title: string
  }
  Server: {
    title: string
    uuid: string
  }
  Player?: {
    local: boolean
    publicAddress: string
    title: string
    uuid: string
  }
  Metadata: PlexMetadata
}
