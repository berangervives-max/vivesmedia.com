// Chiffre le guide vendu avant de le ranger dans le dépôt (public).
// node scripts/chiffrer-guide.mjs guide.html "<clé publique de /portfolio/dossier/cle>"
// Même format que src/lib/dossier.ts : clé éphémère (44) | iv (12) | tag (16) | données. Contenu compressé.
import { createCipheriv, createPublicKey, diffieHellman, generateKeyPairSync, hkdfSync, randomBytes } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'

const [, , fichier, cle, sortie = 'src/data/guide-fiche-chatgpt-chiffre.ts'] = process.argv
const publicKey = createPublicKey({ key: Buffer.from(cle, 'base64'), format: 'der', type: 'spki' })
const e = generateKeyPairSync('x25519')
const eph = e.publicKey.export({ format: 'der', type: 'spki' })
const k = Buffer.from(hkdfSync('sha256', diffieHellman({ privateKey: e.privateKey, publicKey }), eph, 'portfolio-dossier', 32))
const iv = randomBytes(12)
const c = createCipheriv('aes-256-gcm', k, iv)
const d = Buffer.concat([c.update(gzipSync(readFileSync(fichier), { level: 9 })), c.final()])
writeFileSync(sortie, `// Guide « fiche d’entreprise ChatGPT », chiffré. Fabriqué par scripts/chiffrer-guide.mjs.\nexport const GUIDE_CHIFFRE = '${Buffer.concat([eph, iv, c.getAuthTag(), d]).toString('base64')}'\n`)
