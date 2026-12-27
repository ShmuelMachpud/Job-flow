import { config } from "../../../shared/config/config.js";
import {
  allowCvUpload,
  CV_UPLOAD_LIFETIME_MINUTES,
} from "../../cvs/service/cvUploads.service.js";
import { parseCvUploadInput } from "../../cvs/utils/cvInput.js";

// A file cannot go through the tool itself: the agent would have to write out all of its bytes. So the agent
// gets a command that sends it. Claude has a way of its own to send files, but not to a connector that the user
// added by its address: https://claude.com/docs/connectors/building/files
export async function startCvUpload(userId: number, connectionId: number, body: unknown) {
  const input = parseCvUploadInput(body);
  const token = await allowCvUpload(userId, connectionId, input);
  const pageUrl = `${config.publicUrl}/cvs?${new URLSearchParams({ new: input.name })}`;
  return {
    status: `Not uploaded yet. The command works once, within ${CV_UPLOAD_LIFETIME_MINUTES} minutes`,
    command:
      `curl -sS -X POST '${config.publicUrl}/api/cv-uploads' -H 'Authorization: Bearer ${token}' ` +
      "-H 'Content-Type: application/octet-stream' --data-binary '@PATH_TO_THE_FILE'",
    next:
      "Run it where the file is, with the file's real path. It answers with the CV and its id, for the cvId of " +
      "record_event: cv_ready when it is only prepared, cv_sent when it was sent. Do not say that the CV was added before that.",
    ifItCannotRun:
      `Give the user the file and this link, which opens the upload form with the name filled in: ${pageUrl} . ` +
      "Then get_overview shows the new CV's id. If the network blocked it, also tell them that on a paid Claude plan " +
      "they can allow it once, in Claude's Settings > Capabilities > Allowed websites, by adding " +
      `${new URL(config.publicUrl).hostname}, and that it may take a new chat.`,
  };
}
