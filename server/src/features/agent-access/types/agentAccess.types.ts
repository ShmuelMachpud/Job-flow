// A program that asks for access, such as Claude. It describes itself, so its name proves nothing.
export interface AgentClient {
  clientId: string;
  name: string;
  redirectUris: string[];
}

// What an agent asks for when it sends the user to the approval page.
export interface AuthorizationRequest {
  client: AgentClient;
  redirectUri: string;
  codeChallenge: string;
  // Goes back to the agent as it came.
  state: string | null;
}

export interface AuthorizationCode {
  userId: number;
  clientId: string;
  clientName: string;
  redirectUri: string;
  codeChallenge: string;
}

export interface NewToken {
  tokenHash: string;
  kind: "access" | "refresh";
  expiresAt: Date;
}

// The answer of the token endpoint, with the names that OAuth sets.
export interface TokenResponse {
  access_token: string;
  token_type: "Bearer";
  expires_in: number;
  refresh_token: string;
}

export interface RefreshToken {
  connectionId: number;
  // Whether it was already replaced, long enough ago that this is not the agent trying again.
  reused: boolean;
}

export interface AgentConnection {
  id: number;
  clientName: string;
  // YYYY-MM-DD
  connectedDate: string;
  lastUsedDate: string;
}

// Who is behind an agent's request.
export interface AgentIdentity {
  userId: number;
  connectionId: number;
}
