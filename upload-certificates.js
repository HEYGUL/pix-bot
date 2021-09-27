require('dotenv').config();

const axios = require('axios');
const config = require('./config');
const { open } = require('fs/promises');

const CERTIFICATE_ENDPOINT = 'https://console.baleen.cloud/api/certificates';

async function main() {
  const { certificate, privateKey } = await readCertificateFiles();
  const appNames = Object.keys(config.baleen.appNamespaces);

  for (const appName of appNames) {
    try {
      const { data } = await uploadCertificate(appName, certificate, privateKey);
      console.log(`Identifiant retourné par Baleen pour l'application ${appName} : ${data.id}`);
    } catch(error) {
      console.error(`Une erreur est survenue pendant l'envoi du certificat pour ${appName} : ${error.message}`);
      process.exit(1);
    }
  }
}

main();

async function readCertificateFiles() {
  const certificateFile = await open('fullchain.pem', 'r');
  const certificateBuffer = await certificateFile.readFile();
  const certificate = certificateBuffer.toString();
  const privateKeyFile = await open('privkey.pem', 'r');
  const privateKeyBuffer = await privateKeyFile.readFile();
  const privateKey = privateKeyBuffer.toString();

  return { certificate, privateKey };
}

async function uploadCertificate(appName, certificate, privateKey) {
  const data = {
    'name': appName,
    'certificate': certificate,
    'privateKey': privateKey
  };

  return axios.post(CERTIFICATE_ENDPOINT, data, {
    headers: {
      'X-Api-Key': config.baleen.pat,
      'Content-type': 'application/json',
    },
    responseType: 'json'
  });
}

