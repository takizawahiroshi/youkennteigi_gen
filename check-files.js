const fs = require('fs');
const path = require('path');

console.log('\n📁 ファイル構成チェック\n');

const requiredFiles = [
  'package.json',
  'server.js',
  'ppt-generator-direct.js',
  'public/index.html'
];

let allOk = true;

requiredFiles.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  const status = exists ? '✅' : '❌';
  console.log(`${status} ${file}`);
  if (!exists) allOk = false;
});

console.log('\n');

if (allOk) {
  console.log('✅ すべてのファイルが揃っています！');
  console.log('   次は npm start を実行してください\n');
} else {
  console.log('❌ 必要なファイルが不足しています');
  console.log('\n解決方法:');
  console.log('1. /mnt/user-data/outputs/ から全ファイルをコピー');
  console.log('2. 特に public/ ディレクトリを確認');
  console.log('3. もう一度このスクリプトを実行\n');
  process.exit(1);
}
