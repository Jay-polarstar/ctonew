#!/usr/bin/env node
'use strict';

const { generateInviteCode } = require('../src/invite');

function printHelp() {
  console.log(`cto.new 邀請碼產生器\n\n用法：\n  cto-new-invite [選項] \n  node bin/cto-new-invite.js [選項]\n\n選項：\n  -n, --count <number>      產生幾組邀請碼（預設 1）\n  -p, --prefix <text>       前綴（預設 CTO；設為空字串可移除）\n  -g, --groups <number>     字元群組數（預設 3）\n  -s, --group-size <number> 每組字元數（預設 4）\n      --no-checksum         不附加校驗碼\n  -h, --help                顯示說明\n`);
}

function parseArgs(argv) {
  const args = { count: 1, prefix: 'CTO', groups: 3, groupSize: 4, useChecksum: true };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '-h' || a === '--help') {
      args.help = true;
      continue;
    }
    if (a === '-n' || a === '--count') {
      args.count = parseInt(argv[++i], 10);
      continue;
    }
    if (a === '-p' || a === '--prefix') {
      args.prefix = String(argv[++i] || '').toUpperCase();
      continue;
    }
    if (a === '-g' || a === '--groups') {
      args.groups = parseInt(argv[++i], 10);
      continue;
    }
    if (a === '-s' || a === '--group-size') {
      args.groupSize = parseInt(argv[++i], 10);
      continue;
    }
    if (a === '--no-checksum') {
      args.useChecksum = false;
      continue;
    }
  }
  return args;
}

(function main() {
  const argv = process.argv.slice(2);
  const opts = parseArgs(argv);
  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  const count = Number.isFinite(opts.count) && opts.count > 0 ? Math.floor(opts.count) : 1;
  for (let i = 0; i < count; i += 1) {
    const code = generateInviteCode({
      prefix: opts.prefix,
      groups: opts.groups,
      groupSize: opts.groupSize,
      useChecksum: opts.useChecksum,
    });
    console.log(code);
  }
})();
