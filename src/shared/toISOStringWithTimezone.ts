// JavaScript でタイムゾーン付きISO 8601形式に日付をフォーマットする
// https://zenn.dev/shuh/articles/javascript-iso8601

// 改変部分
// - export defaultを追加
// - 末尾returnの文字列結合を削除
// - 時間の計算部分で一部のタイムゾーンで小数点を指す場合がある問題を解消

export default function toISOStringWithTimezone(date: Date): string {
  const year = date.getFullYear().toString();
  const month = zeroPadding((date.getMonth() + 1).toString());
  const day = zeroPadding(date.getDate().toString());

  const hour = zeroPadding(date.getHours().toString());
  const minute = zeroPadding(date.getMinutes().toString());
  const second = zeroPadding(date.getSeconds().toString());

  const localDate = `${year}-${month}-${day}`;
  const localTime = `${hour}:${minute}:${second}`;

  const diffFromUtc = date.getTimezoneOffset();

  // UTCだった場合
  if (diffFromUtc === 0) {
    const tzSign = "Z";
    return `${localDate}T${localTime}${tzSign}`;
  }

  // UTCではない場合
  const tzSign = diffFromUtc < 0 ? "+" : "-";
  const tzHour = zeroPadding(Math.floor(Math.abs(diffFromUtc) / 60).toString());
  const tzMinute = zeroPadding((Math.abs(diffFromUtc) % 60).toString());

  return `${localDate}T${localTime}${tzSign}${tzHour}:${tzMinute}`;
}

function zeroPadding(s: string): string {
  return `0${s}`.slice(-2);
}
