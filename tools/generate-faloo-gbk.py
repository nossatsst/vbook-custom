"""Regenerate FALOO's standalone GBK encoder using Python's standard codec.

Run from the workspace root:
    python -I tools/generate-faloo-gbk.py
No network request or other extension's source is required.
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
// Standalone copy of the generated CP936 grid; see README.md for regeneration.
var FALOO_GBK_TABLE = TABLE;
var FALOO_GBK_INDEX = null;

function encodeGbk(value) {
    if (!FALOO_GBK_INDEX) {
        FALOO_GBK_INDEX = {};
        for (var i = 0; i < FALOO_GBK_TABLE.length; i++) {
            var character = FALOO_GBK_TABLE.charAt(i);
            if (character !== "\\u0000" && FALOO_GBK_INDEX[character] === undefined) {
                var lead = 0x81 + Math.floor(i / 190);
                var trail = 0x40 + i % 190;
                if (trail >= 0x7F) trail++;
                FALOO_GBK_INDEX[character] = "%" + lead.toString(16).toUpperCase() + "%" + trail.toString(16).toUpperCase();
            }
        }
    }
    var text = String(value);
    var result = [];
    for (var j = 0; j < text.length; j++) {
        var c = text.charAt(j);
        if (c.charCodeAt(0) < 0x80) result.push(encodeURIComponent(c));
        else if (FALOO_GBK_INDEX[c] !== undefined) result.push(FALOO_GBK_INDEX[c]);
        else throw new Error("Tên tìm kiếm có ký tự không hỗ trợ GBK. Hãy bỏ emoji hoặc ký tự hiếm, rồi thử lại.");
    }
    return result.join("");
}
'''.replace('TABLE;', table + ';', 1)
output = ROOT / 'faloo' / 'src' / 'gbk.js'
output.write_text(source, encoding='utf-8', newline='\n')
print('Generated', output, 'grid length:', len(characters), 'bytes:', output.stat().st_size)
