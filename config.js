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
    restTime: 5000,
    randomizeTrials: true,
    randomizeImageLabels: true,
    practiceEnabled: false,
    gasUrl: "https://script.google.com/macros/s/AKfycbwpwHCYyG-mkeER3rOSQkeh2k8DBMwuyzj-ug7PR4_hMCtHoqF2yIRgP_ii-bHBOo1Naw/exec"
  },
  /*
   * File names are deliberately explicit. Reverse-direction origin stimuli
   * use the user-confirmed correspondence below.
   */
  stimuli: [
    {id:"green-red", condition:"green_red", reference:"input/origin/green_green.png", images:{fiji:"input/fiji/green_red.jpg", goto:"input/goto/green_red.jpg", origin:"input/origin/green_red.png"}},
    {id:"red-green", condition:"red_green", reference:"input/origin/green_green.png", images:{fiji:"input/fiji/red_green.jpg", goto:"input/goto/red_green.jpg", origin:"input/origin/green_green.png"}},
    {id:"blue-yellow", condition:"blue_yellow", reference:"input/origin/blue_blue.png", images:{fiji:"input/fiji/blue_yellow.jpg", goto:"input/goto/blue_yellow.jpg", origin:"input/origin/blue_yellow.png"}},
    {id:"yellow-blue", condition:"yellow_blue", reference:"input/origin/blue_blue.png", images:{fiji:"input/fiji/yellow_blue.jpg", goto:"input/goto/yellow_blue.jpg", origin:"input/origin/blue_blue.png"}},
    {id:"dark-light", condition:"dark_light", reference:"input/origin/dark_dark.png", images:{fiji:"input/fiji/dark_light.jpg", goto:"input/goto/dark_light.jpg", origin:"input/origin/dark_light.png"}},
    {id:"light-dark", condition:"light_dark", reference:"input/origin/dark_dark.png", images:{fiji:"input/fiji/light_dark.jpg", goto:"input/goto/light_dark.jpg", origin:"input/origin/dark_dark.png"}}
  ],
  consentText: "研究参加に関する説明を読み、内容を理解した上で同意します。",
  institutionConsentText: "研究機関の正式な同意説明文は、承認後にこの欄へ設定してください。"
};
