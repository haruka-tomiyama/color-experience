const CONFIG = {
  version: "color-illusion-evaluation-1.0",
  backgroundColor: "#F5F5F5", swatchSize: 72, labSwatchSize: 64,
  labLevel2DeltaE: 3, labLevel1DeltaE: 5, labAdditionalThreshold: 4,
  labAcceptableError: 2, hueSwatchCount: 16, huePassCrossings: 0, hueRetestOnCrossings: 1,
  hueFailAtCrossings: 2, hueFixedPositions: [8, 12], hueFixedIds: [12, 0],
  huePracticeIds: [0, 2, 4, 6, 8, 10, 12, 14], huePracticeFixedPositions: [4, 6], huePracticeFixedIds: [12, 0],
  debug: false,
  experiment: {
    comparisonMode: 2,
    observationTime: {2: 15000, 3: 20000},
    autoPresentationTime: 3000,
    restTime: 100,
    randomizeTrials: true,
    randomizeImageLabels: true,
    practiceEnabled: false,
    gasUrl: "https://script.google.com/macros/s/AKfycbwpwHCYyG-mkeER3rOSQkeh2k8DBMwuyzj-ug7PR4_hMCtHoqF2yIRgP_ii-bHBOo1Naw/exec"
  },
  matching: {
    observationTime: 30000, restTime: 0, sliderStep: 0.5, sliderRange: 30,
    randomizeTrials: true, allowOutOfGamutRounding: true, imageSize: 500, ball: {centerX: 250, centerY: 250, radius: 50},
    initialLab: {green_red:[90,-42,67],red_green:[90,-42,67],blue_yellow:[26,50,-83],yellow_blue:[26,50,-83],dark_light:[60,0,0],light_dark:[60,0,0]},
    stimuli: [
      {id:"green-red",condition:"green_red",reference:"input/origin/green_red.png",source:"input/origin/green_green.png"},
      {id:"red-green",condition:"red_green",reference:"input/origin/green_green.png",source:"input/origin/green_red.png"},
      {id:"blue-yellow",condition:"blue_yellow",reference:"input/origin/blue_yellow.png",source:"input/origin/blue_blue.png"},
      {id:"yellow-blue",condition:"yellow_blue",reference:"input/origin/blue_blue.png",source:"input/origin/blue_yellow.png"},
      {id:"dark-light",condition:"dark_light",reference:"input/origin/dark_light.png",source:"input/origin/dark_dark.png"},
      {id:"light-dark",condition:"light_dark",reference:"input/origin/dark_dark.png",source:"input/origin/dark_light.png"}
    ]
  },
  /*
   * File names are deliberately explicit. Reverse-direction origin stimuli
   * use the user-confirmed correspondence below.
   */
  stimuli: [
    {id:"green-red", condition:"green_red", reference:"input/origin/green_red.png", images:{fiji:"input/fiji/green_red.jpg", goto:"input/goto/green_red.jpg", origin:"input/origin/green_green.png"}},
    {id:"red-green", condition:"red_green", reference:"input/origin/green_green.png", images:{fiji:"input/fiji/red_green.jpg", goto:"input/goto/red_green.jpg", origin:"input/origin/green_red.png"}},
    {id:"blue-yellow", condition:"blue_yellow", reference:"input/origin/blue_yellow.png", images:{fiji:"input/fiji/blue_yellow.png", goto:"input/goto/blue_yellow.jpg", origin:"input/origin/blue_blue.png"}},
    {id:"yellow-blue", condition:"yellow_blue", reference:"input/origin/blue_blue.png", images:{fiji:"input/fiji/yellow_blue.png", goto:"input/goto/yellow_blue.jpg", origin:"input/origin/blue_yellow.png"}},
    {id:"dark-light", condition:"dark_light", reference:"input/origin/dark_light.png", images:{fiji:"input/fiji/dark_light.png", goto:"input/goto/dark_light.png", origin:"input/origin/dark_dark.png"}},
    {id:"light-dark", condition:"dark_dark", reference:"input/origin/dark_dark.png", images:{fiji:"input/fiji/light_dark.png", goto:"input/goto/light_dark.png", origin:"input/origin/dark_light.png"}}
  ],
  consentText: "研究参加に関する説明を読み、内容を理解した上で同意します。",
  institutionConsentHtml: `<h2>研究参加に関する説明および同意</h2>
<h3>研究目的</h3>
<p>本研究では、背景色の変化が対象物の色の見え方に与える影響を調査し、背景が変化しても対象物の色印象を一定に保つための画像処理手法について検討します。</p>
<h3>実験内容</h3>
<p>本実験では、色識別能力に関する検査を行った後、画面上に表示される画像を比較する、または画像内の対象物の色を調整する課題に取り組んでいただきます。</p>
<p>実験の所要時間は約15分です。</p>
<h3>取得する情報および利用目的</h3>
<p>本実験では、年齢、性別、色識別能力の検査結果、画像の比較・色調整に関する回答、および実験中の操作情報等を取得します。</p>
<p>取得したデータは、被験者IDを用いて管理し、研究目的で利用します。また、研究成果を学会や学術論文等で発表する場合がありますが、個人が特定される形で公表することはありません。</p>
<h3>実験に伴う負担</h3>
<p>本実験では、ディスプレイ上の画像を継続して観察するため、目の疲れや不快感が生じる可能性があります。体調に異変を感じた場合は、無理をせず実験を中断してください。</p>
<h3>研究参加の任意性</h3>
<p>本実験への参加は任意です。参加を希望しない場合や、実験の途中で参加を取りやめた場合でも、不利益を受けることはありません。</p>
<h3>データの管理</h3>
<p>取得したデータは適切に管理し、研究目的以外には使用しません。</p>
<h3>問い合わせ先</h3>
<p>所属：お茶の水女子大学大学院 人間文化創成科学研究科 理学専攻 情報科学コース</p>
<p>研究責任者：富山遥<br>連絡先：g2220529@is.ocha.ac.jp</p>`
};
