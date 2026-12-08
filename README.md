# Nanase-Bot

Nanase-Bot は、Discord サーバーの運営を支援する TypeScript 製の Bot です。スラッシュコマンド、チケット、リアクションロール、ボイスチャンネル管理、メンバー数の更新、募集通知を扱います。

## 開発環境

Node.js 24 と pnpm 11.9.0 を使用します。Corepack が利用できる環境では、`corepack enable` で `package.json` 指定の pnpm を使えます。

```sh
pnpm install --frozen-lockfile
cp -n .env.example .env
```

| 環境変数 | 用途 |
| --- | --- |
| `APP_ENV` | `production`か`development`のいずれを使用することで使用するBOTコンフィグを変更できます。 |
| `DISCORD_TOKEN` | Discord Bot のログインに必要なトークン |
| `WEBHOOK_URL` | ボイスチャンネル退出処理で使う任意の通知先。使わない場合は空欄にします |

Discord Developer Portal で開発用 Bot の **Server Members Intent** を有効にし、検証用サーバーへ招待してください。機能が参照するサーバー、ロール、チャンネルの ID は [`src/config/botConfig.ts`](src/config/botConfig.ts) にあります。対象サーバーに合わせて ID と Bot の権限を設定してください。トークンや Webhook URL を含む `.env` は Git に追加しないでください。

```sh
pnpm dev
```

ログで `Logged in as ...` と `Commands registered successfully!` を確認し、Discord で `/ping` を実行すると応答を確認できます。

## ディレクトリ構成

| ディレクトリ | 役割 |
| --- | --- |
| `src/presentation/` | Discord イベントの登録、スラッシュコマンド、ボタン・モーダル操作の振り分け |
| `src/application/` | メンバー、リアクションロール、ボイスチャンネル、募集に関する処理 |
| `src/domain/` | 各機能の判定条件やルール |
| `src/infrastructure/` | Discord クライアントの生成、モジュールの読み込み、ログ出力 |
| `src/config/` | 環境変数とサーバー固有の設定 |
| `src/types/`、`src/shared/` | コマンド・操作の型定義と共通ユーティリティ |
| `tests/` | モジュール読み込みとインタラクション処理のテスト、型の検証 |

`src/index.ts` はコマンドと操作ハンドラを読み込み、Discord クライアントを初期化してイベントを登録します。

## コマンドと操作ハンドラの追加

- スラッシュコマンドは `src/presentation/commands/` に配置します。[`Command`](src/types/command.ts) に従うオブジェクトを `export default` し、`data.name` で登録します。既存例は [`ping.ts`](src/presentation/commands/ping.ts) です。
- ボタンとモーダルのハンドラは、それぞれ `src/presentation/interactions/button/` と `src/presentation/interactions/modal/` に配置します。[`Action`](src/types/action.ts) に従うオブジェクトを `export default` し、`data.action` を操作の `customId` に含まれる JSON の `action` と一致させます。既存例は [チケットのボタンハンドラ](src/presentation/interactions/button/ticket.ts) です。

ローダーは実行中のエントリーポイントに合わせて、開発時は `.ts`、ビルド後は `.js` を読み込みます。

## 検証とビルド

```sh
pnpm typecheck
pnpm test
pnpm format:check
pnpm build
```

上記は CI で実行される pnpm コマンドです。テストは Discord にログインせずに実行できます。ビルド後はリポジトリのルートで `pnpm start` を実行すると、`build/index.js` が起動します。


## リリース

`main` に変更が入ると、GitHub Actions の **Release PR** が `package.json` のバージョンと `CHANGELOG.md` を更新するリリース PR を作成または更新します。初回はリポジトリの **Settings → Actions → General → Workflow permissions** で **Allow GitHub Actions to create and approve pull requests** を有効にしてください。

通常はパッチバージョンが上がります。マイナーまたはメジャーバージョンを上げる場合は、リリース PR にそれぞれ `tagpr:minor` または `tagpr:major` ラベルを付けます。既存のバージョンタグがない場合、初回のリリース PR には最初のコミットからの変更が含まれるため、マージ前に提案されたバージョンと変更履歴を確認してください。GitHub Actions がリリース PR の CI を承認待ちにした場合は、書き込み権限を持つメンバーが実行を承認します。

リリース PR をマージすると、タグと下書きの GitHub Release が作成されます。GitHub Releases から下書きを公開すると、既存のデプロイワークフローが実行されます。
