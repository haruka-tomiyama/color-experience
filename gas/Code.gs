const SHEETS = {participants: 'Participants', colorVision: 'ColorVision', trials: 'Trials'};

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
    if (participants.getDataRange().getValues().some(row => row[0] === participantId)) return json({ok:true,duplicate:true});
    // Keep existing Participants columns A-G unchanged; append age and gender as H-I.
    participants.appendRow([participantId,payload.participant.startedAt,payload.participant.mode,payload.participant.configVersion,payload.colorVision.abc,payload.participant.completed,payload.participant.experimentDurationMs,payload.participant.age,payload.participant.gender]);
    const cv = sheet(ss, SHEETS.colorVision);
    const appendColorVisionRow = (item, score, order, attempt) => cv.appendRow([participantId,item,score,order||'','recorded',attempt]);
    appendColorVisionRow('H1',payload.colorVision.hue.h1,payload.colorVision.hue.h1Order,1);
    appendColorVisionRow('H2',payload.colorVision.hue.h2,payload.colorVision.hue.h2Order,2);
    Object.entries(payload.colorVision.lab).filter(([key]) => !key.endsWith('Order')).forEach(([item,score]) => appendColorVisionRow(item,score,payload.colorVision.lab[`${item}Order`],item.endsWith('5')?2:1));
    const trials = sheet(ss, SHEETS.trials);
    payload.trials.forEach(t => trials.appendRow([participantId,t.mode,t.trialId,t.condition,t.order,t.methods.A||'',t.methods.B||'',t.methods.C||'',JSON.stringify(t.answer),t.nearestMethod||'',t.farthestMethod||'',t.switchCount,JSON.stringify(t.durationsMs),t.observedMs||'',JSON.stringify(t.switchHistory),t.tabHidden]));
    return json({ok:true,duplicate:false});
  } catch (error) { return json({ok:false,error:String(error)}); }
  finally { lock.releaseLock(); }
}

function validate(p) {
  if (!p || p.schemaVersion !== 1) throw new Error('unsupported schema');
  if (!p.participant || !/^[a-zA-Z0-9-]{10,80}$/.test(p.participant.subjectId)) throw new Error('invalid participant');
  if (!Number.isInteger(p.participant.age) || p.participant.age < 1 || p.participant.age > 120) throw new Error('invalid age');
  if (!['男性','女性','その他','回答しない'].includes(p.participant.gender)) throw new Error('invalid gender');
  if (![2,3].includes(Number(p.participant.mode)) || !Array.isArray(p.trials)) throw new Error('invalid experiment');
  const expected = Number(p.participant.mode) === 2 ? 18 : 6;
  if (p.trials.length !== expected) throw new Error('unexpected trial count');
}
function sheet(ss,name){const s=ss.getSheetByName(name);if(!s)throw new Error(`missing sheet: ${name}`);return s;}
function json(value){return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);}
