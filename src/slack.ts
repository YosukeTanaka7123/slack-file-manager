const BASE_URL = "/api/slack";

export interface SlackChannel {
  id: string;
  name: string;
  is_private: boolean;
}

export interface SlackFile {
  id: string;
  name: string;
  title: string;
  mimetype: string;
  size: number;
  created: number;
  user: string;
  permalink: string;
}

interface ConversationsListResponse {
  ok: boolean;
  error?: string;
  channels: SlackChannel[];
  response_metadata?: { next_cursor: string };
}

interface FilesListResponse {
  ok: boolean;
  error?: string;
  files: SlackFile[];
  paging: { count: number; total: number; page: number; pages: number };
}

interface SlackResponse {
  ok: boolean;
  error?: string;
}

async function slackGet<T>(
  method: string,
  params: Record<string, string>,
): Promise<T> {
  const url = new URL(`${BASE_URL}/${method}`, window.location.origin);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  const res = await fetch(url.toString());
  const data = (await res.json()) as T;
  return data;
}

async function slackPost<T>(
  method: string,
  body: Record<string, string>,
): Promise<T> {
  const res = await fetch(`${BASE_URL}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
  const data = (await res.json()) as T;
  return data;
}

export async function getChannels(): Promise<SlackChannel[]> {
  const all: SlackChannel[] = [];
  let cursor = "";
  while (true) {
    const params: Record<string, string> = {
      exclude_archived: "true",
      types: "public_channel,private_channel",
      limit: "200",
    };
    if (cursor) params.cursor = cursor;
    const data = await slackGet<ConversationsListResponse>(
      "conversations.list",
      params,
    );
    if (!data.ok) {
      throw new Error(`Slack API error: ${data.error}`);
    }
    all.push(...data.channels);
    cursor = data.response_metadata?.next_cursor ?? "";
    if (!cursor) break;
  }
  return all;
}

export async function getFiles(channelId: string): Promise<SlackFile[]> {
  const data = await slackGet<FilesListResponse>("files.list", {
    channel: channelId,
    count: "100",
  });
  if (!data.ok) {
    throw new Error(`Slack API error: ${data.error}`);
  }
  return data.files;
}

export async function deleteFile(fileId: string): Promise<void> {
  const data = await slackPost<SlackResponse>("files.delete", {
    file: fileId,
  });
  if (!data.ok) {
    throw new Error(`Slack API error: ${data.error}`);
  }
}
