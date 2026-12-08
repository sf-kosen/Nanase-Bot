import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const id = z.string().min(1);

const botConfigSchema = z.object({
  guild: z.object({
    id,
  }),
  role: z.object({
    adminId: id.describe("管理者ロールID"),
    botId: id.describe("BOT/学生ロールID"),
    developerId: id.describe("開発者のユーザーID"),
    memberId: id.describe("メンバー(学生)ロールID"),
    moderatorId: id.describe("モデレーターロールID"),
    notifierId: id.describe("通知勢のロールID"),
    vcJoinId: id.describe("VC募集のロールID"),
    yearId: id.describe("期生ロールID(第3期生)"),
  }),
  channel: z.object({
    memberCountId: id.describe("学生数表示チャンネルID"),
    reactionRoleId: id.describe("リアクションロールのチャンネルID"),
    recruitNoticeId: id.describe("新歓通知チャンネルID"),
    recruitForumParentId: id.describe("募集フォーラムの親ID"),
  }),
  voice: z.object({
    customChannelId: id.describe("カスタムボイスチャンネルID"),
    customCategoryId: id.describe("カスタムボイスチャンネルのカテゴリーID"),
    protectChannelIds: z.array(id).describe("保護対象のチャンネルID"),
  }),
});

export type BotConfig = z.infer<typeof botConfigSchema>;

const appEnvSchema = z.enum(["production", "development"]);

function loadBotConfig(): BotConfig {
  const appEnv = appEnvSchema.safeParse(process.env.APP_ENV);
  if (!appEnv.success) {
    throw new Error(
      `APP_ENV は ${appEnvSchema.options.join(" / ")} のいずれかを指定してください (現在: ${process.env.APP_ENV ?? "未設定"})`,
    );
  }

  // ts-node(src/) と本番(build/) で __dirname が変わるため、作業ディレクトリ基準で解決する
  const filePath = path.resolve(process.cwd(), "config", `${appEnv.data}.json`);
  const raw: unknown = JSON.parse(fs.readFileSync(filePath, "utf-8"));

  const result = botConfigSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`${filePath} の設定が不正です:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

export const botConfig: BotConfig = loadBotConfig();
