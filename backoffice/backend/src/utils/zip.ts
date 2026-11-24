import { crc32 } from "node:zlib";

// Outils communs aux fichiers Office générés sans dépendance (.xlsx, .docx) : ce sont des archives ZIP de fichiers XML.

export function escapeXml(value: string): string {
  return (
    value
      // Caractères de contrôle interdits en XML 1.0.
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`)
  );
}

/** Archive ZIP dont les entrées sont stockées telles quelles (méthode 0, sans compression). */
export function zip(entries: { name: string; data: Buffer }[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBytes = Buffer.from(name, "utf8");
    const checksum = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); // signature d'en-tête local
    local.writeUInt16LE(20, 4); // version nécessaire pour extraire
    local.writeUInt16LE(0x0800, 6); // noms de fichiers en UTF-8
    local.writeUInt16LE(0, 8); // méthode 0 : stocké
    local.writeUInt16LE(0, 10); // heure
    local.writeUInt16LE(0x21, 12); // date : 1er janvier 1980
    local.writeUInt32LE(checksum, 14);
    local.writeUInt32LE(data.length, 18); // taille compressée
    local.writeUInt32LE(data.length, 22); // taille réelle
    local.writeUInt16LE(nameBytes.length, 26);
    local.writeUInt16LE(0, 28); // pas de champ supplémentaire

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); // signature du répertoire central
    central.writeUInt16LE(20, 4); // version qui a créé l'archive
    central.writeUInt16LE(20, 6); // version nécessaire pour extraire
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x21, 14);
    central.writeUInt32LE(checksum, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42); // position de l'en-tête local

    localParts.push(local, nameBytes, data);
    centralParts.push(central, nameBytes);
    offset += local.length + nameBytes.length + data.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); // signature de fin de répertoire central
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(offset, 16);

  return Buffer.concat([...localParts, centralDirectory, end]);
}
