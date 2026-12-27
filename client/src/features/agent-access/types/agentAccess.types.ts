export interface AgentConnection {
  id: number
  clientName: string
  // YYYY-MM-DD
  connectedDate: string
  lastUsedDate: string
}

// A request of an agent to connect, as the server read it from the page's address
export interface AgentAuthorization {
  // The agent chose this name for itself
  clientName: string
  // Where the approval goes
  redirectHost: string
  // Whether the agent is a program on the user's own computer
  onThisComputer: boolean
}
