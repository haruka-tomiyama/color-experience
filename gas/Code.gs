const SHEETS = {participants: 'Participants', colorVision: 'ColorVision', trials: 'Trials', colorMatching: 'ColorMatching'};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (!e || !e.postData || !e.postData.contents) return json({ok:false,error:'empty request'});
    const payload = JSON.parse(e.postData.contents);
    validate(payload);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const participantId = payload.participant.subjectId;
    const participants = sheet(ss, SHEETS.participants);
    const duplicate = participants.getDataRange().getValues().some(row => row[0] === participantId);
    if (duplicate && payload.participant.experimentType !== 'matching') return json({ok:true,duplicate:true});
    // Keep Participants columns A-I unchanged. J records whether the color-vision
    // check was performed; the experiment type remains in the JSON for routing.
    if (!duplicate) participants.appendRow([participantId,payload.participant.startedAt,payload.participant.mode,payload.participant.configVersion,payload.colorVision.abc,payload.participant.completed,payload.participant.experimentDurationMs||'',payload.participant.age,payload.participant.gender,visionCheckPerformed(payload) ? 1 : 0]);
    const cv = sheet(ss, SHEETS.colorVision);
    if (!duplicate) {
      const hueOrder = value => Array.isArray(value) ? value.map(id => String(id).padStart(2, '0')).join('') : 'NA';
      const labOrder = value => Array.isArray(value) ? value.join('') : 'NA';
      const colorVision = payload.colorVision;
      const pass = colorVision.abc === 'A' || colorVision.abc === 'B' ? 1 : 0;
      cv.appendRow([
        participantId,
        hueOrder(colorVision.hue.h1Order),
        hueOrder(colorVision.hue.h2Order),
        labOrder(colorVision.lab.L3Order),
        labOrder(colorVision.lab.A3Order),
        labOrder(colorVision.lab.B3Order),
        labOrder(colorVision.lab.L5Order),
        labOrder(colorVision.lab.A5Order),
        labOrder(colorVision.lab.B5Order),
        pass
      ]);
    }
    if (payload.participant.experimentType === 'matching') {
      const cm = sheet(ss, SHEETS.colorMatching), existing = cm.getDataRange().getValues().filter(row => row[0] === participantId);
      payload.trials.forEach(t => { if (!existing.some(row => row[1] === t.trialId)) cm.appendRow([participantId,t.trialId,t.condition,t.order,t.lab[0],t.lab[1],t.lab[2]]); });
    } else {
      const trials = sheet(ss, SHEETS.trials);
      payload.trials.forEach(t => trials.appendRow([participantId,t.mode,t.trialId,t.condition,t.order,t.methods.A||'',t.methods.B||'',t.methods.C||'',JSON.stringify(t.answer),t.nearestMethod||'',t.farthestMethod||'',t.switchCount,JSON.stringify(t.durationsMs),t.observedMs||'',JSON.stringify(t.switchHistory),t.tabHidden]));
    }
    return json({ok:true,duplicate:false});
  } catch (error) { return json({ok:false,error:String(error)}); }
  finally { lock.releaseLock(); }
}

function visionCheckPerformed(payload) {
  // colorVision.skipped is retained as a fallback for locally stored payloads
  // created before participant.visionCheckSkipped was introduced.
  return payload.participant.visionCheckSkipped !== true && payload.colorVision.skipped !== true;
}

function validate(p) {
  if (!p || p.schemaVersion !== 1) throw new Error('unsupported schema');
  if (!p.participant || !/^[a-zA-Z0-9-]{10,80}$/.test(p.participant.subjectId)) throw new Error('invalid participant');
  if (!Number.isInteger(p.participant.age) || p.participant.age < 1 || p.participant.age > 120) throw new Error('invalid age');
  if (!['男性','女性','その他','回答しない'].includes(p.participant.gender)) throw new Error('invalid gender');
  if (!Array.isArray(p.trials)) throw new Error('invalid experiment');
  if (p.participant.experimentType === 'matching') {
    if (p.participant.mode !== 'matching' || p.trials.length !== 6) throw new Error('unexpected matching trial count');
    const conditions = p.trials.map(t => t.condition);
    if (new Set(conditions).size !== 6 || !['green_red','red_green','blue_yellow','yellow_blue','dark_light','light_dark'].every(c => conditions.includes(c))) throw new Error('invalid matching conditions');
    p.trials.forEach(t => { if (!Array.isArray(t.lab) || t.lab.length !== 3 || t.lab.some(v => typeof v !== 'number' || !Number.isFinite(v))) throw new Error('invalid Lab value'); });
    return;
  }
  if (![2,3].includes(Number(p.participant.mode))) throw new Error('invalid experiment');
  const expected = Number(p.participant.mode) === 2 ? 18 : 6;
  if (p.trials.length !== expected) throw new Error('unexpected trial count');
}
function sheet(ss,name){const s=ss.getSheetByName(name);if(!s)throw new Error(`missing sheet: ${name}`);return s;}
function json(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);}
