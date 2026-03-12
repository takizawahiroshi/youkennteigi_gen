const pptxgen = require("pptxgenjs");

/**
 * 要件定義書PPTを生成する関数（pptxgenjs直接使用版）
 * @param {Object} formData - フォームから送信されたデータ
 * @param {string} outputPath - 出力ファイルパス
 */
async function generateRequirementDoc(formData, outputPath) {
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_16x9";
  pptx.author = formData.companyName || "要件定義書作成ツール";
  pptx.company = formData.companyName || "";
  pptx.title = formData.projectName || "要件定義書";
  
  // 共通のスタイル定義
  const styles = {
    titleSlide: {
      fontSize: 42,
      bold: true,
      color: "2d3748",
      align: "center"
    },
    subtitle: {
      fontSize: 28,
      color: "4a5568",
      align: "center"
    },
    slideTitle: {
      fontSize: 28,
      bold: true,
      color: "2b6cb0"
    },
    sectionTitle: {
      fontSize: 18,
      bold: true,
      color: "2d3748"
    },
    bodyText: {
      fontSize: 14,
      color: "4a5568"
    },
    tableHeader: {
      fontSize: 12,
      bold: true,
      color: "ffffff",
      fill: { color: "2b6cb0" }
    },
    tableCell: {
      fontSize: 11,
      color: "2d3748"
    }
  };

  // スライド1: 表紙
  const slide1 = pptx.addSlide();
  slide1.background = { color: "ffffff" };
  slide1.addText(formData.projectName || 'プロジェクト名', {
    x: 0.5, y: 2.0, w: 9.0, h: 1.0,
    ...styles.titleSlide
  });
  slide1.addText('要件定義書', {
    x: 0.5, y: 3.0, w: 9.0, h: 0.8,
    ...styles.subtitle
  });
  slide1.addText(formData.projectDate || '', {
    x: 0.5, y: 4.2, w: 9.0, h: 0.4,
    fontSize: 16,
    color: "718096",
    align: "center"
  });
  slide1.addText(formData.companyName || '', {
    x: 0.5, y: 4.7, w: 9.0, h: 0.4,
    fontSize: 16,
    color: "718096",
    align: "center"
  });

  // スライド2: プロジェクト概要（背景・目的）
  const slide2 = pptx.addSlide();
  slide2.addText('プロジェクト概要', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  if (formData.background) {
    slide2.addText('背景・目的', {
      x: 0.5, y: 1.1, w: 9.0, h: 0.3,
      ...styles.sectionTitle
    });
    slide2.addText(formData.background || '（未入力）', {
      x: 0.5, y: 1.5, w: 9.0, h: 3.5,
      ...styles.bodyText,
      valign: 'top'
    });
  }

  // スライド3: 解決したい課題
  const slide3 = pptx.addSlide();
  slide3.addText('解決したい課題', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide3.addText(formData.purpose || '（未入力）', {
    x: 0.5, y: 1.1, w: 9.0, h: 3.5,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド4: 目標（KGI/KPI）
  const slide4 = pptx.addSlide();
  slide4.addText('プロジェクトの目標', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide4.addText('KGI（重要目標達成指標）', {
    x: 0.5, y: 1.2, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide4.addText(formData.targetKGI || '（未入力）', {
    x: 0.5, y: 1.6, w: 9.0, h: 1.0,
    ...styles.bodyText,
    fontSize: 16,
    valign: 'top'
  });
  
  slide4.addText('KPI（重要業績評価指標）', {
    x: 0.5, y: 2.8, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide4.addText(formData.targetKPI || '（未入力）', {
    x: 0.5, y: 3.2, w: 9.0, h: 1.0,
    ...styles.bodyText,
    fontSize: 16,
    valign: 'top'
  });

  // スライド5: 対象ユーザー・スコープ
  const slide5 = pptx.addSlide();
  slide5.addText('対象ユーザー・プロジェクト範囲', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide5.addText('対象ユーザー・利用者', {
    x: 0.5, y: 1.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide5.addText(formData.targetUsers || '（未入力）', {
    x: 0.5, y: 1.5, w: 9.0, h: 1.2,
    ...styles.bodyText,
    valign: 'top'
  });
  
  slide5.addText('プロジェクトの範囲（スコープ）', {
    x: 0.5, y: 2.9, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide5.addText(formData.scope || '（未入力）', {
    x: 0.5, y: 3.3, w: 9.0, h: 1.5,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド6: 現状の業務プロセス（As-Is）
  const slide6 = pptx.addSlide();
  slide6.addText('現状の業務プロセス（As-Is）', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide6.addText(formData.currentProcess || '（未入力）', {
    x: 0.5, y: 1.1, w: 9.0, h: 3.5,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド7: 現状の課題・問題点
  const slide7 = pptx.addSlide();
  slide7.addText('現状の課題・問題点', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide7.addText(formData.currentIssues || '（未入力）', {
    x: 0.5, y: 1.1, w: 9.0, h: 3.5,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド8: 新しい業務プロセス（To-Be）
  const slide8 = pptx.addSlide();
  slide8.addText('新しい業務プロセス（To-Be）', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide8.addText(formData.futureProcess || '（未入力）', {
    x: 0.5, y: 1.1, w: 9.0, h: 3.5,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド9: 期待される効果
  const slide9 = pptx.addSlide();
  slide9.addText('期待される効果', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide9.addText(formData.expectedEffects || '（未入力）', {
    x: 0.5, y: 1.1, w: 9.0, h: 3.5,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド10: 業務要件一覧
  const slide10 = pptx.addSlide();
  slide10.addText('業務要件一覧', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  const businessReqRows = [
    [
      { text: 'ID', options: styles.tableHeader },
      { text: '要件名', options: styles.tableHeader },
      { text: '説明', options: styles.tableHeader },
      { text: '優先度', options: styles.tableHeader }
    ]
  ];
  
  if (formData.businessRequirements && formData.businessRequirements.length > 0) {
    formData.businessRequirements.forEach(req => {
      businessReqRows.push([
        { text: req.id, options: styles.tableCell },
        { text: req.name || '-', options: styles.tableCell },
        { text: req.description || '-', options: styles.tableCell },
        { text: req.priority, options: styles.tableCell }
      ]);
    });
  } else {
    businessReqRows.push([
      { text: '（要件なし）', options: { ...styles.tableCell, colspan: 4, align: 'center' } }
    ]);
  }
  
  slide10.addTable(businessReqRows, {
    x: 0.5, y: 1.0, w: 9.0,
    colW: [1.2, 2.0, 4.6, 1.2],
    border: { type: 'solid', pt: 1, color: 'cbd5e0' }
  });

  // スライド11: 機能要件一覧
  const slide11 = pptx.addSlide();
  slide11.addText('機能要件一覧', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  const functionalReqRows = [
    [
      { text: 'ID', options: styles.tableHeader },
      { text: '機能名', options: styles.tableHeader },
      { text: '説明', options: styles.tableHeader },
      { text: 'カテゴリ', options: styles.tableHeader }
    ]
  ];
  
  if (formData.functionalRequirements && formData.functionalRequirements.length > 0) {
    formData.functionalRequirements.forEach(req => {
      functionalReqRows.push([
        { text: req.id, options: styles.tableCell },
        { text: req.name || '-', options: styles.tableCell },
        { text: req.description || '-', options: styles.tableCell },
        { text: req.category, options: styles.tableCell }
      ]);
    });
  } else {
    functionalReqRows.push([
      { text: '（要件なし）', options: { ...styles.tableCell, colspan: 4, align: 'center' } }
    ]);
  }
  
  slide11.addTable(functionalReqRows, {
    x: 0.5, y: 1.0, w: 9.0,
    colW: [1.2, 2.0, 4.6, 1.2],
    border: { type: 'solid', pt: 1, color: 'cbd5e0' }
  });

  // スライド12: 非機能要件 - 可用性・性能
  const slide12 = pptx.addSlide();
  slide12.addText('非機能要件（可用性・性能）', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide12.addText('可用性', {
    x: 0.5, y: 1.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide12.addText(formData.availability || '（未入力）', {
    x: 0.5, y: 1.5, w: 9.0, h: 1.4,
    ...styles.bodyText,
    valign: 'top'
  });
  
  slide12.addText('性能・パフォーマンス', {
    x: 0.5, y: 3.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide12.addText(formData.performance || '（未入力）', {
    x: 0.5, y: 3.5, w: 9.0, h: 1.4,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド13: 非機能要件 - セキュリティ・保守運用
  const slide13 = pptx.addSlide();
  slide13.addText('非機能要件（セキュリティ・保守運用）', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide13.addText('セキュリティ', {
    x: 0.5, y: 1.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide13.addText(formData.security || '（未入力）', {
    x: 0.5, y: 1.5, w: 9.0, h: 1.4,
    ...styles.bodyText,
    valign: 'top'
  });
  
  slide13.addText('保守・運用', {
    x: 0.5, y: 3.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide13.addText(formData.maintenance || '（未入力）', {
    x: 0.5, y: 3.5, w: 9.0, h: 1.4,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド14: プロジェクト制約 - スケジュール・予算
  const slide14 = pptx.addSlide();
  slide14.addText('プロジェクト制約（スケジュール・予算）', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide14.addText('スケジュール', {
    x: 0.5, y: 1.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide14.addText(formData.schedule || '（未入力）', {
    x: 0.5, y: 1.5, w: 9.0, h: 1.4,
    ...styles.bodyText,
    valign: 'top'
  });
  
  slide14.addText('予算・コスト', {
    x: 0.5, y: 3.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide14.addText(formData.budget || '（未入力）', {
    x: 0.5, y: 3.5, w: 9.0, h: 1.4,
    ...styles.bodyText,
    valign: 'top'
  });

  // スライド15: 開発体制・リスク
  const slide15 = pptx.addSlide();
  slide15.addText('開発体制・リスク', {
    x: 0.5, y: 0.3, w: 9.0, h: 0.6,
    ...styles.slideTitle
  });
  
  slide15.addText('開発体制', {
    x: 0.5, y: 1.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide15.addText(formData.team || '（未入力）', {
    x: 0.5, y: 1.5, w: 9.0, h: 1.4,
    ...styles.bodyText,
    valign: 'top'
  });
  
  slide15.addText('想定されるリスク', {
    x: 0.5, y: 3.1, w: 9.0, h: 0.3,
    ...styles.sectionTitle
  });
  slide15.addText(formData.risks || '（未入力）', {
    x: 0.5, y: 3.5, w: 9.0, h: 1.4,
    ...styles.bodyText,
    valign: 'top'
  });

  // PPTを保存
  await pptx.writeFile(outputPath);
}

module.exports = { generateRequirementDoc };
