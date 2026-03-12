const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { generateRequirementDoc } = require('./ppt-generator-direct');

const app = express();
const PORT = process.env.PORT || 3001;
const API_TIMEOUT = 60000; // 60秒

// CORS設定（本番環境では特定のオリジンのみ許可すべき）
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
  methods: ['GET', 'POST'],
  credentials: true
}));

// ボディパーサー設定
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// セキュリティヘッダー
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  // CSPヘッダーはHTMLファイル側で設定されているため、ここでは追加しない
  next();
});

// 静的ファイル提供
app.use(express.static('public'));

// 入力バリデーション関数
function validateRequirementInput(data) {
  const errors = [];
  
  if (!data.projectName || data.projectName.trim().length === 0) {
    errors.push('プロジェクト名は必須です');
  }
  
  if (data.projectName && data.projectName.length > 200) {
    errors.push('プロジェクト名は200文字以内にしてください');
  }
  
  if (!data.customerRequest || data.customerRequest.trim().length === 0) {
    errors.push('顧客要望は必須です');
  }
  
  if (data.customerRequest && data.customerRequest.length < 50) {
    errors.push('顧客要望は50文字以上入力してください（より詳細な情報が必要です）');
  }
  
  if (data.customerRequest && data.customerRequest.length > 5000) {
    errors.push('顧客要望は5000文字以内にしてください');
  }
  
  return errors;
}

// タイムアウト付きfetch
async function fetchWithTimeout(url, options, timeout = API_TIMEOUT) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    if (error.name === 'AbortError') {
      throw new Error('API呼び出しがタイムアウトしました（60秒）');
    }
    throw error;
  }
}

// Claude API呼び出しで要件を分析・生成
app.post('/api/analyze-requirements', async (req, res) => {
  try {
    const { projectName, companyName, customerRequest, purpose, background } = req.body;
    
    // 入力バリデーション
    const validationErrors = validateRequirementInput(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: '入力エラー', 
        details: validationErrors.join(', ')
      });
    }
    
    console.log('要件分析開始:', { 
      projectName, 
      companyName,
      requestLength: customerRequest.length 
    });

    // Claude APIを呼び出して要件定義書の内容を生成
    const analysisPrompt = `
あなたは経験豊富なプロジェクトマネージャーです。以下の情報から、包括的な要件定義書を作成してください。

# 入力情報
プロジェクト名: ${projectName}
会社名: ${companyName || '未指定'}
顧客からの要望: ${customerRequest}
${purpose ? `目的: ${purpose}` : ''}
${background ? `背景: ${background}` : ''}

# 出力形式
以下のJSON形式で、要件定義書の全項目を生成してください。各項目は具体的で実用的な内容にしてください。

\`\`\`json
{
  "projectName": "プロジェクト名",
  "projectDate": "${new Date().toISOString().split('T')[0]}",
  "companyName": "会社名",
  "background": "背景・目的（2-3文で簡潔に）",
  "purpose": "解決したい課題（3-5個の具体的な課題を箇条書き）",
  "targetKGI": "KGI（重要目標達成指標）例: 売上20%向上、顧客満足度85%以上",
  "targetKPI": "KPI（重要業績評価指標）例: 処理時間50%削減、問い合わせ対応時間30%短縮",
  "targetUsers": "対象ユーザー（人数と役割）",
  "scope": "プロジェクトのスコープ（含まれるもの・含まれないもの）",
  "currentProcess": "現状の業務プロセス（As-Is）具体的なフロー",
  "currentIssues": "現状の課題・問題点（3-5個の具体的な問題）",
  "futureProcess": "新しい業務プロセス（To-Be）理想的なフロー",
  "expectedEffects": "期待される効果（業務改善効果を3-5個）",
  "businessRequirements": [
    {
      "id": "BR-01",
      "name": "業務要件名",
      "description": "業務要件の説明",
      "priority": "高"
    }
  ],
  "functionalRequirements": [
    {
      "id": "FR-01",
      "name": "機能名",
      "description": "機能の説明",
      "category": "UI"
    }
  ],
  "availability": "可用性要件（稼働時間、稼働率）",
  "performance": "性能要件（レスポンス時間、同時接続数）",
  "security": "セキュリティ要件（認証、暗号化、アクセス制御）",
  "maintenance": "保守・運用要件（バックアップ、監視）",
  "schedule": "スケジュール（要件定義、設計、開発、テスト、リリース時期）",
  "budget": "予算・コスト（開発費、運用費の概算）",
  "team": "開発体制（PM、エンジニア、デザイナーの人数）",
  "risks": "想定されるリスク（3-5個の具体的なリスクと対策）"
}
\`\`\`

重要な指示:
- 業務要件は3-5個生成してください
- 機能要件は4-6個生成してください
- すべての項目を具体的かつ実用的な内容で埋めてください
- JSON形式以外の余計なテキストは出力しないでください
`;

    // Claude API呼び出し（タイムアウト付き）
    const apiResponse = await fetchWithTimeout('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // 注意: claude.ai環境では自動的にAPIキーが設定されます
        // ローカル環境では環境変数ANTHROPIC_API_KEYを設定してください
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [
          { role: 'user', content: analysisPrompt }
        ]
      })
    });

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      console.error('Claude API error:', apiResponse.status, errorText);
      throw new Error(`Claude API error: ${apiResponse.status} - ${errorText.substring(0, 200)}`);
    }

    const apiData = await apiResponse.json();
    console.log('Claude API response received');

    // レスポンスからJSONを抽出
    if (!apiData.content || !apiData.content[0] || !apiData.content[0].text) {
      throw new Error('APIレスポンスの形式が不正です');
    }
    
    let generatedContent = apiData.content[0].text;
    
    // JSONコードブロックから抽出
    const jsonMatch = generatedContent.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      generatedContent = jsonMatch[1];
    }
    
    // JSON パース（エラーハンドリング付き）
    let analyzedData;
    try {
      analyzedData = JSON.parse(generatedContent);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Generated content:', generatedContent.substring(0, 500));
      throw new Error('AIが生成した内容のパースに失敗しました。もう一度お試しください。');
    }
    
    // 入力データで上書き（安全に）
    analyzedData.projectName = projectName;
    if (companyName) {
      analyzedData.companyName = companyName;
    }

    console.log('分析完了');
    res.json(analyzedData);

  } catch (error) {
    console.error('要件分析エラー:', error);
    
    // エラーの種類に応じた適切なステータスコードとメッセージ
    let statusCode = 500;
    let errorMessage = '要件分析に失敗しました';
    
    if (error.message.includes('タイムアウト')) {
      statusCode = 504;
      errorMessage = 'API呼び出しがタイムアウトしました。入力を短くするか、もう一度お試しください。';
    } else if (error.message.includes('API error: 401')) {
      statusCode = 401;
      errorMessage = 'API認証エラー。管理者に連絡してください。';
    } else if (error.message.includes('API error: 429')) {
      statusCode = 429;
      errorMessage = 'APIの利用制限に達しました。しばらく待ってからお試しください。';
    }
    
    res.status(statusCode).json({ 
      error: errorMessage, 
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// PPT生成APIエンドポイント
app.post('/api/generate-ppt', async (req, res) => {
  try {
    const formData = req.body;
    
    // バリデーション
    if (!formData.projectName || formData.projectName.trim().length === 0) {
      return res.status(400).json({ error: 'プロジェクト名は必須です' });
    }
    
    if (formData.projectName.length > 200) {
      return res.status(400).json({ error: 'プロジェクト名は200文字以内にしてください' });
    }
    
    // ファイル名のサニタイズ（安全なファイル名を生成）
    const safeProjectName = formData.projectName
      .replace(/[^a-zA-Z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3400-\u4DBF_-]/g, '_')
      .substring(0, 50);
    
    const timestamp = new Date().getTime();
    const outputFilename = `${safeProjectName}_${timestamp}.pptx`;
    const outputPath = path.join(__dirname, 'output', outputFilename);
    
    // outputディレクトリが存在しない場合は作成
    const outputDir = path.join(__dirname, 'output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    console.log('PPT生成開始:', formData.projectName);
    
    // PPT生成
    await generateRequirementDoc(formData, outputPath);
    
    console.log('PPT生成完了:', outputPath);
    
    // ファイルを送信
    res.download(outputPath, `${formData.projectName}.pptx`, (err) => {
      if (err) {
        console.error('ファイル送信エラー:', err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'ファイルのダウンロードに失敗しました' });
        }
      }
      
      // 送信後にファイルを削除（5秒後）
      setTimeout(() => {
        try {
          if (fs.existsSync(outputPath)) {
            fs.unlinkSync(outputPath);
            console.log('一時ファイル削除:', outputPath);
          }
        } catch (deleteError) {
          console.error('ファイル削除エラー:', deleteError);
        }
      }, 5000);
    });
    
  } catch (error) {
    console.error('PPT生成エラー:', error);
    res.status(500).json({ 
      error: 'PPT生成中にエラーが発生しました',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: '要件定義書生成サーバーが稼働中です',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

// 404ハンドラー
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// エラーハンドラー
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'サーバーエラーが発生しました',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// サーバー起動
const server = app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`要件定義書生成サーバーが起動しました`);
  console.log(`========================================`);
  console.log(`URL: http://localhost:${PORT}`);
  console.log(`API: http://localhost:${PORT}/api/health`);
  console.log(`環境: ${process.env.NODE_ENV || 'development'}`);
  console.log(`========================================\n`);
});

// グレースフルシャットダウン
process.on('SIGTERM', () => {
  console.log('SIGTERMシグナルを受信。サーバーを終了します...');
  server.close(() => {
    console.log('サーバーを正常に終了しました');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINTシグナルを受信。サーバーを終了します...');
  server.close(() => {
    console.log('サーバーを正常に終了しました');
    process.exit(0);
  });
});
