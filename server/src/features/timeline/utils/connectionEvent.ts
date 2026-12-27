import {
  CONNECTION_EVENT_TYPES,
  type ConnectionEventType,
  type EventType,
} from "../types/timeline.types.js";

export function isConnectionEvent(type: EventType): type is ConnectionEventType {
  return CONNECTION_EVENT_TYPES.some((connection) => connection === type);
}
