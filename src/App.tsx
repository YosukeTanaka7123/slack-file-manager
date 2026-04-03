import { useCallback, useEffect, useState } from "react";
import SetupGuide from "./SetupGuide";
import {
  deleteFile,
  getChannels,
  getFiles,
  type SlackChannel,
  type SlackFile,
} from "./slack";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / 1024 ** i).toFixed(1)} ${units[i]}`;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString("ja-JP");
}

export default function App() {
  const [channels, setChannels] = useState<SlackChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState("");
  const [files, setFiles] = useState<SlackFile[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getChannels()
      .then(setChannels)
      .catch((e: Error) => setError(e.message));
  }, []);

  const handleChannelChange = useCallback(async (channelId: string) => {
    setSelectedChannel(channelId);
    setFiles([]);
    setSelectedFiles(new Set());
    setError(null);
    if (!channelId) return;

    setLoading(true);
    try {
      const result = await getFiles(channelId);
      setFiles(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleToggleFile = useCallback((fileId: string) => {
    setSelectedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(fileId)) {
        next.delete(fileId);
      } else {
        next.add(fileId);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedFiles((prev) => {
      if (prev.size === files.length) {
        return new Set();
      }
      return new Set(files.map((f) => f.id));
    });
  }, [files]);

  const handleDelete = useCallback(async () => {
    if (selectedFiles.size === 0) return;
    const count = selectedFiles.size;
    if (!window.confirm(`${count}件のファイルを削除しますか？`)) return;

    setDeleting(true);
    setError(null);
    try {
      const results = await Promise.allSettled(
        [...selectedFiles].map((id) => deleteFile(id)),
      );
      const failures = results.filter((r) => r.status === "rejected");
      if (failures.length > 0) {
        setError(`${failures.length}件の削除に失敗しました`);
      }
      // Re-fetch file list
      if (selectedChannel) {
        const updated = await getFiles(selectedChannel);
        setFiles(updated);
      }
      setSelectedFiles(new Set());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeleting(false);
    }
  }, [selectedFiles, selectedChannel]);

  const allSelected = files.length > 0 && selectedFiles.size === files.length;

  return (
    <div className="app">
      <h1>Slack File Manager</h1>

      <SetupGuide />

      {error && <div className="error">{error}</div>}

      <div className="controls">
        <select
          value={selectedChannel}
          onChange={(e) => handleChannelChange(e.target.value)}
        >
          <option value="">-- チャンネルを選択 --</option>
          {channels.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {ch.is_private ? "🔒" : "#"} {ch.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={selectedFiles.size === 0 || deleting}
          onClick={handleDelete}
        >
          {deleting ? "削除中..." : `削除 (${selectedFiles.size})`}
        </button>
      </div>

      {loading && <p>読み込み中...</p>}

      {!loading && files.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleSelectAll}
                />
              </th>
              <th>ファイル名</th>
              <th>タイプ</th>
              <th>サイズ</th>
              <th>作成日</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedFiles.has(file.id)}
                    onChange={() => handleToggleFile(file.id)}
                  />
                </td>
                <td>
                  <a href={file.permalink} target="_blank" rel="noreferrer">
                    {file.name}
                  </a>
                </td>
                <td>{file.mimetype}</td>
                <td>{formatBytes(file.size)}</td>
                <td>{formatDate(file.created)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && files.length === 0 && selectedChannel && (
        <p>ファイルが見つかりませんでした。</p>
      )}
    </div>
  );
}
