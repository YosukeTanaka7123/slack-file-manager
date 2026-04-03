export default function SetupGuide() {
  return (
    <details className="setup-guide">
      <summary>セットアップガイド（Slack トークン設定）</summary>
      <div className="setup-guide-body">
        <p>
          このツールは{" "}
          <strong>
            User Token（<code>xoxp-</code> 始まり）
          </strong>{" "}
          が必要です。Bot Token（<code>xoxb-</code>
          ）ではプライベートチャンネルを参照できません。
        </p>

        <h3>トークン取得手順</h3>
        <ol>
          <li>
            <a
              href="https://api.slack.com/apps"
              target="_blank"
              rel="noreferrer"
            >
              https://api.slack.com/apps
            </a>{" "}
            で <strong>"Create New App" → "From scratch"</strong> をクリック
          </li>
          <li>App Name（任意）とワークスペースを選択して作成</li>
          <li>
            左サイドバーの <strong>"OAuth &amp; Permissions"</strong> を開く
          </li>
          <li>
            <strong>"User Token Scopes"</strong> セクションに以下の 4
            スコープを追加:
            <table>
              <thead>
                <tr>
                  <th>スコープ</th>
                  <th>用途</th>
                  <th>使用 API</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>channels:read</code>
                  </td>
                  <td>パブリックチャンネル一覧</td>
                  <td>
                    <code>conversations.list</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>groups:read</code>
                  </td>
                  <td>プライベートチャンネル一覧</td>
                  <td>
                    <code>conversations.list</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>files:read</code>
                  </td>
                  <td>ファイル一覧の取得</td>
                  <td>
                    <code>files.list</code>
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>files:write</code>
                  </td>
                  <td>ファイルの削除</td>
                  <td>
                    <code>files.delete</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </li>
          <li>
            <strong>"Install to Workspace"</strong> をクリックして OAuth 承認
          </li>
          <li>
            <strong>User OAuth Token</strong>（<code>xoxp-...</code>）をコピー{" "}
            <em>（Bot User OAuth Token の xoxb- と混同しないよう注意）</em>
          </li>
        </ol>

        <h3>環境変数の設定</h3>
        <pre>
          <code>
            {
              "cp .env.example .env\n# .env を開いて以下を設定:\nSLACK_TOKEN=xoxp-your-token-here"
            }
          </code>
        </pre>
        <p>
          設定後は <code>bun run dev</code>（または <code>npm run dev</code>
          ）を再起動してください。
        </p>
      </div>
    </details>
  );
}
