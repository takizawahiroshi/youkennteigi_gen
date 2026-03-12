const { generateRequirementDoc } = require('./ppt-generator-direct');
const path = require('path');

// テストデータ
const testData = {
  projectName: 'サンプルプロジェクト',
  projectDate: '2026-01-23',
  companyName: '株式会社サンプル',
  background: '現在の業務プロセスが手作業中心で、非効率な部分が多く、ミスも発生しやすい状況です。デジタル化により業務効率を大幅に改善する必要があります。',
  purpose: '手作業による入力ミスの削減、業務処理時間の50%短縮、リアルタイムな情報共有の実現',
  targetKGI: '売上20%向上、顧客満足度85%以上',
  targetKPI: '問い合わせ対応時間50%削減、処理件数30%増加',
  targetUsers: '営業部門の担当者30名、カスタマーサポート部門10名、管理部門5名',
  scope: '顧客管理システムの刷新、営業支援機能の追加、レポート機能の自動化を対象とします。基幹システムとの連携は今回の範囲外とします。',
  currentProcess: '顧客情報はExcelで管理され、営業担当者が個別にファイルを保持。問い合わせ対応は電話・メールで受け付け、対応履歴は各担当者が個別に管理。',
  currentIssues: '情報の分散により全体像の把握が困難、データの二重入力が発生、最新情報の共有が遅れる、属人化により担当者不在時の対応が困難',
  futureProcess: 'クラウドベースの統合顧客管理システムで全情報を一元管理。問い合わせは自動で記録され、担当者間で共有。リアルタイムでレポート生成が可能。',
  expectedEffects: '情報入力時間60%削減、問い合わせ対応品質の向上、営業活動の可視化、データに基づく意思決定の実現',
  businessRequirements: [
    {
      id: 'BR-01',
      name: '顧客情報の一元管理',
      description: '全ての顧客情報を単一システムで管理し、部門を超えた情報共有を実現する',
      priority: '高'
    },
    {
      id: 'BR-02',
      name: '問い合わせ対応の履歴管理',
      description: '顧客からの問い合わせと対応履歴を自動記録し、誰でも閲覧できる状態にする',
      priority: '高'
    },
    {
      id: 'BR-03',
      name: '営業活動の可視化',
      description: '営業担当者の活動状況をリアルタイムで把握できるようにする',
      priority: '中'
    }
  ],
  functionalRequirements: [
    {
      id: 'FR-01',
      name: '顧客検索機能',
      description: '顧客名、企業名、担当者名などから顧客情報を検索できる',
      category: 'UI'
    },
    {
      id: 'FR-02',
      name: '問い合わせ登録機能',
      description: '問い合わせ内容、対応状況、担当者を登録・更新できる',
      category: 'バック機能'
    },
    {
      id: 'FR-03',
      name: 'レポート自動生成',
      description: '営業実績、問い合わせ状況などのレポートを自動生成する',
      category: 'データ'
    },
    {
      id: 'FR-04',
      name: 'メール通知機能',
      description: '重要な問い合わせや期限が近いタスクを自動でメール通知する',
      category: '外部連携'
    }
  ],
  availability: '24時間365日稼働を目標とし、稼働率99%以上を目指します。月次メンテナンスによる停止は最大4時間まで許容します。',
  performance: 'レスポンスタイム2秒以内、同時接続100ユーザー対応、大量データ検索時も5秒以内の応答を実現します。',
  security: 'SSL暗号化通信、多要素認証、ロールベースのアクセス権限管理、操作ログの記録と定期監査を実施します。',
  maintenance: '月次メンテナンス（深夜帯2時間）、障害時は2時間以内の一次対応、日次バックアップと週次リストアテストを実施します。',
  schedule: '要件定義: 1ヶ月（2026年2月）、設計: 1ヶ月（2026年3月）、開発: 3ヶ月（2026年4-6月）、テスト: 1ヶ月（2026年7月）、リリース予定日: 2026年8月1日',
  budget: '総予算1,500万円（開発費1,200万円、インフラ費300万円）、月額ランニングコスト15万円',
  team: 'プロジェクトマネージャー1名、システムアーキテクト1名、開発リーダー1名、バックエンドエンジニア2名、フロントエンドエンジニア2名、デザイナー1名、テスター2名',
  risks: '要件変更による遅延リスク（対策: 変更管理プロセスの徹底）、技術的な課題（対策: PoC実施と技術検証）、リソース不足（対策: 外部委託先の確保）、既存システムとのデータ移行リスク（対策: 段階的移行計画の策定）'
};

async function test() {
  try {
    console.log('PPT生成テスト開始...');
    const outputPath = path.join(__dirname, 'output', 'test-requirement-doc.pptx');
    
    // outputディレクトリを作成
    const fs = require('fs');
    const outputDir = path.join(__dirname, 'output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    await generateRequirementDoc(testData, outputPath);
    console.log('PPT生成成功:', outputPath);
    console.log('ファイルを確認してください。');
  } catch (error) {
    console.error('テスト失敗:', error);
  }
}

test();
