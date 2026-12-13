// Use GitHub's existing Play credential to upload only the recorded native candidate.
const fs = require('node:fs');
const path = require('node:path');
const { createPrivateKey } = require('node:crypto');
function prepare({ build, record, app, pkg, buildId, credential, credentialPath, config }) {
  if (!buildId || buildId !== record.android.id || build.id !== buildId ||
      build.platform !== 'ANDROID' || build.gitCommitHash !== record.sourceCommit ||
      build.appVersion !== record.version || app.version !== record.version || pkg.version !== record.version ||
      String(build.appBuildVersion) !== record.android.buildNumber ||
      !['NEW','IN_QUEUE','IN_PROGRESS','FINISHED'].includes(build.status)) {
    throw Error('Build ID, platform, source, status or release version does not match the recorded candidate');
  }
  const key = JSON.parse(credential);
  if (key.type !== 'service_account' || !key.client_email || !key.private_key) throw Error('Invalid Play service account');
  createPrivateKey(key.private_key);
  const submission = { android: { serviceAccountKeyPath: credentialPath, track: 'internal', releaseStatus: 'completed', changesNotSentForReview: false } };
  return { ...config, submit: { ...config.submit, candidate: submission } };
}
if (require.main === module) {
  const temp = process.env.RUNNER_TEMP;
  if (!temp) throw Error('RUNNER_TEMP is required');
  const credentialPath = path.join(temp,'play-service-account.json');
  const credential = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;
  const config = prepare({build:JSON.parse(fs.readFileSync(path.join(temp,'candidate-build.json'),'utf8')),
    record:require('../store/release-builds.json'),app:require('../app.json').expo,pkg:require('../package.json'),
    buildId:process.env.BUILD_ID,credential,credentialPath,config:require('../eas.json')});
  fs.writeFileSync(credentialPath,credential,{mode:0o600});
  fs.writeFileSync('eas.json',JSON.stringify(config,null,2)+'\n');
  console.log('Verified exact candidate; configured Play internal testing.');
}
module.exports = { prepare };
