// Private to sam@fablefury.com. No web app deployment or inbox access.
function install() {
  if (!queue_('check').ready) throw new Error('Check the BRHT connection');
  const active = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'deliver');
  if (!active) ScriptApp.newTrigger('deliver').timeBased().everyMinutes(1).create();
  console.log('One-minute sender active');
  deliver();
}

function deliver() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const props = PropertiesService.getScriptProperties();
    const previous = props.getProperty('accepted');
    if (previous) finish_(props, previous);
    const limit = Math.min(10, MailApp.getRemainingDailyQuota());
    for (let n = 0; n < limit; n++) {
      const job = queue_('claim');
      if (!job.pending) {
        console.log('Queue clear. Sent ' + n);
        return;
      }
      if (!/^[^\s@,;<>"]+@[a-z0-9.-]+$/.test(job.to) || !job.id ||
          job.subject !== 'You’re on the Rest of the Owl playtest list!') {
        throw new Error('Invalid playtest confirmation');
      }
      try {
        MailApp.sendEmail({
          to: job.to, name: 'Rest of the Owl', replyTo: 'sam@fablefury.com',
          subject: job.subject, body: job.text, htmlBody: job.html
        });
      } catch (err) {
        throw new Error('Google did not confirm sending. BRHT will retry.');
      }
      // A lost receipt must be acknowledged before claiming another address.
      props.setProperty('accepted', job.id);
      finish_(props, job.id);
    }
    console.log('Batch complete. Sent ' + limit);
  } finally {
    lock.releaseLock();
  }
}

function finish_(props, id) {
  if (!queue_('finish', id).finished) throw new Error('Missing BRHT receipt');
  props.deleteProperty('accepted');
}

function queue_(action, id) {
  const key = PropertiesService.getScriptProperties().getProperty('mailKey');
  if (!key) throw new Error('Run pair first');
  const headers = {Authorization: 'Bearer ' + key, 'X-Owl-Action': action};
  if (id) headers['X-Owl-Receipt'] = id;
  const response = UrlFetchApp.fetch('https://www.brht.ai/restoftheowl/playtest/confirmations', {
    method: 'post', headers: headers, followRedirects: false, muteHttpExceptions: true
  });
  const code = response.getResponseCode();
  if (code !== 200) throw new Error('BRHT queue HTTP ' + code);
  return JSON.parse(response.getContentText());
}

// Run once in the private studio project. Only the SHA-256 verifier leaves this log.
function pair() {
  const p = PropertiesService.getScriptProperties();
  let key = p.getProperty('mailKey');
  if (!key) {
    key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    p.setProperty('mailKey', key);
  }
  const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key);
  console.log('Verifier ' + hash.map(b => ('0' + (b & 255).toString(16)).slice(-2)).join(''));
}
