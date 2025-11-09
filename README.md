# cto.new 邀請碼產生器

這個專案提供一個簡單的命令列工具與函式庫，用來產生可分享給朋友的 cto.new 風格邀請碼。

邀請碼預設格式：`CTO-XXXX-YYYY-ZZZZ-C`，其中 `C` 為校驗碼（checksum），能協助檢查碼是否被抄寫錯誤。

## 快速開始

需求：Node.js 16 以上

- 產生 1 組邀請碼：

  ```bash
  node bin/cto-new-invite.js
  ```

- 一次產生多組邀請碼（例如 5 組）：

  ```bash
  node bin/cto-new-invite.js -n 5
  ```

- 自訂前綴（prefix）、群組數與每組長度：

  ```bash
  node bin/cto-new-invite.js -p CTO -g 3 -s 4
  ```

- 不要校驗碼（不建議）：

  ```bash
  node bin/cto-new-invite.js --no-checksum
  ```

也可以透過 npm 腳本執行：

```bash
npm run invite -- -n 3
```

## CLI 參數說明

- `-n, --count <number>`：要產生的邀請碼數量（預設：1）
- `-p, --prefix <text>`：邀請碼前綴（預設：`CTO`，可改成空字串以移除）
- `-g, --groups <number>`：字元群組數（預設：3）
- `-s, --group-size <number>`：每個群組字元數（預設：4）
- `--no-checksum`：不附加校驗碼（預設會附加）
- `-h, --help`：顯示說明

## 程式庫使用

若你想在程式中使用產碼邏輯，可引用 `src/invite.js`：

```js
const { generateInviteCode, verifyInviteCode } = require('./src/invite');

const code = generateInviteCode();
console.log(code); // 例如：CTO-ABCD-EFGH-JKLM-N

console.log(verifyInviteCode(code)); // true
```

## 字元集

為避免抄寫混淆，使用 Crockford Base32 字元集（去除 0/O、1/I 等易混淆字元）：

`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`

## 授權

MIT
