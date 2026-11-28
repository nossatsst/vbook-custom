"""Generate a local GBK encoder table from Python's standard-library codec.

Run from the workspace root:
    python -I tools/generate-trxs-gbk.py
No network dependency and no Java/native interop is needed in the extension.
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
characters = []
for lead in range(0x81, 0xFF):
    for trail in range(0x40, 0xFF):
        if trail == 0x7F:
            continue
        try:
            char = bytes([lead, trail]).decode('gbk')
        except UnicodeDecodeError:
            char = '\0'
        characters.append(char)

table = json.dumps(''.join(characters), ensure_ascii=False)
table = table.replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
source = '''// CP936/GBK double-byte grid from Python's standard-library codec.
// Regenerate with tools/generate-trxs-gbk.py; no website code is included.
var TRXS_GBK_TABLE = TABLE;
var TRXS_GBK_INDEX = null;

function encodeGbk(value) {
    if (!TRXS_GBK_INDEX) {
        TRXS_GBK_INDEX = {};
        for (var i = 0; i < TRXS_GBK_TABLE.length; i++) {
            var character = TRXS_GBK_TABLE.charAt(i);
            if (character !== "\\u0000" && TRXS_GBK_INDEX[character] === undefined) {
                var lead = 0x81 + Math.floor(i / 190);
                var trail = 0x40 + i % 190;
                if (trail >= 0x7F) trail++;
                TRXS_GBK_INDEX[character] = "%" + lead.toString(16).toUpperCase() + "%" + trail.toString(16).toUpperCase();
            }
        }
    }
    var text = String(value);
    var result = [];
    for (var j = 0; j < text.length; j++) {
        var c = text.charAt(j);
        if (c.charCodeAt(0) < 0x80) result.push(encodeURIComponent(c));
        else if (TRXS_GBK_INDEX[c] !== undefined) result.push(TRXS_GBK_INDEX[c]);
        else throw new Error("Tên tìm kiếm có ký tự không hỗ trợ GBK. Hãy bỏ emoji hoặc ký tự hiếm, rồi thử lại.");
    }
    return result.join("");
}
'''.replace('TABLE;', table + ';', 1)
output = ROOT / 'trxs' / 'src' / 'gbk.js'
output.write_text(source, encoding='utf-8', newline='\n')
print('Generated', output, 'grid length:', len(characters), 'bytes:', output.stat().st_size)
