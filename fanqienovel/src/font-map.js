// Glyph outlines matched exactly against Adobe Source Han Sans SC Normal 2.002R.
// CJK compatibility/radical aliases use unified ideographs; identical Latin/Greek/
// Cyrillic glyphs use ASCII display equivalents. See docs/FONT-MAPPING.md.
// Tables are keyed by the site's font asset ID, NOT shared across font families.
var FANQIE_FONT_START = 58344;
var FANQIE_FONT_TABLES = {
    "dc027189e0ba4cd": "D在主特家军然表场4要只v和\u00006别还g现儿岁\u0000\u0000此象月3出战工相o男直失世F都平文什VO将真T那当\u0000会立些u是十张学气大爱两命全后东性通被1它乐接而感车山公了常以何可话先pi叫轻M士w着变尔快l个说少色里安花远7难师放t报认面道S\u0000克地度I好机U民写把万同水新没书电吃像斯5为y白几日教看但第加候作上拉住有法r事应位利你声身国问马女他Y比父xAHNsX边美对所金活回意到z从j知又内因点Q三定8Rb正或夫向德听更\u0000得告并本q过记L让打f人就者去原满体做经K走如孩cG给使物\u0000最笑部\u0000员等受k行一条果动光门头见往自解成处天能于名其发总母的死手入路进心来h时力多开已许d至由很界n小与Z想代么分生口再妈望次西风种带J\u0000实情才这\u0000E我神格长觉间年眼无不亲关结0友信下却重己老2音字m呢明之前高PB目太e9起稜她也W用方子英每理便四数期中C外样a海们任",
    "e26e946d8b2ccb7": "体y十现快便话却月物水的放知爱万\u0000表风理O老也p常克平几最主她s将法情o光a我呢J员太每望受教w利军已U人如变得要少斯门电m男没AK国时中走么何口小向问轻Td神下间车fG度D又大面远就写j给通起实E\u0000它去S到道数吃们加P是无把事西多界\u0000发新外活解孩只作前Y尔经\u0000u心告父等Q民全这9果安\u0000i母8r说任先和地C张战场g像cq你使\u0000样总目x性处音头\u0000应乐关能花l当名手4重字声力友然生代内里本回真入师象\u00000点R亲V种动英命ZhX做特边高有B为期自年马认出接至H正方感所明者稜F住学还分意更其n但比觉以由死家让失士L2I金叫身报听W再原山海白很见5直位第工个开岁好用都于可同3次四\u0000日信与女笑满并部什不从或机此\u0000了记三e些bN夫会才儿眼两美被一公来立z长对己看k许因相色后往打结格过世气7子条在书之定v拉成进带着东上想天他妈1文而路那别德6Mt行候难"
};

function decodeFontText(value, fontId) {
    var text = value === undefined || value === null ? "" : String(value);
    if (!/[-]/.test(text)) return text;
    var table = FANQIE_FONT_TABLES[String(fontId || "")];
    if (!table) throw new Error("Font Fanqie chưa được hỗ trợ (" + String(fontId || "không xác định") + "). Cần cập nhật extension; không trả chữ sai.");
    return text.replace(/[-]/g, function (character) {
        var index = character.charCodeAt(0) - FANQIE_FONT_START;
        var decoded = index >= 0 && index < table.length ? table.charAt(index) : "";
        if (!decoded || decoded === "\u0000") {
            throw new Error("Font Fanqie có ký tự mới U+" + character.charCodeAt(0).toString(16).toUpperCase() + ". Cần cập nhật bảng chữ.");
        }
        return decoded;
    });
}
