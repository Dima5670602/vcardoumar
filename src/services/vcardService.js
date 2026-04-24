function generateVCard(data) {
  const {
    firstName,
    lastName,
    nickname,
    phone,
    email,
    profession,
    company,
    address,
    website,
    whatsapp,
    linkedin,
    facebook
  } = data;

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${lastName || ''};${firstName || ''};;;`,
    `FN:${[firstName, lastName].filter(Boolean).join(' ')}`
  ];

  if (nickname) lines.push(`NICKNAME:${nickname}`);
  if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
  if (email) lines.push(`EMAIL;TYPE=WORK:${email}`);
  if (profession) lines.push(`TITLE:${profession}`);
  if (company) lines.push(`ORG:${company}`);
  if (address) lines.push(`ADR;TYPE=WORK:;;${address};;;;`);
  if (website) lines.push(`URL;TYPE=WORK:${website}`);

  if (whatsapp) lines.push(`X-SOCIALPROFILE;TYPE=whatsapp:${whatsapp}`);
  if (linkedin) lines.push(`X-SOCIALPROFILE;TYPE=linkedin:${linkedin}`);
  if (facebook) lines.push(`X-SOCIALPROFILE;TYPE=facebook:${facebook}`);

  lines.push('END:VCARD');

  return lines.join('\r\n');
}

function getQRCodeDataUrl(vcardData) {
  return generateVCard(vcardData);
}

module.exports = {
  generateVCard,
  getQRCodeDataUrl
};