import { config } from "../../../shared/config/config.js";
import { MCP_URL } from "./authorizationRequest.js";

// How an agent finds out by itself where to ask for access, starting from the address the user gave it.

export const RESOURCE_METADATA_URL = `${config.publicUrl}/.well-known/oauth-protected-resource/mcp`;

// RFC 9728
export const resourceMetadata = {
  resource: MCP_URL,
  authorization_servers: [config.publicUrl],
  bearer_methods_supported: ["header"],
  resource_name: "Job-flow",
};

// RFC 8414
export const authorizationServerMetadata = {
  issuer: config.publicUrl,
  // A page of the client
  authorization_endpoint: `${config.publicUrl}/connect-agent`,
  token_endpoint: `${config.publicUrl}/api/oauth/token`,
  registration_endpoint: `${config.publicUrl}/api/oauth/register`,
  response_types_supported: ["code"],
  grant_types_supported: ["authorization_code", "refresh_token"],
  token_endpoint_auth_methods_supported: ["none"],
  code_challenge_methods_supported: ["S256"],
  authorization_response_iss_parameter_supported: true,
};
