load('config.js');
function execute() {
    var response = fetch(BASE_URL + "/list/");
    if (!response.ok) return Response.error("HTTP " + response.status);
    var entries = categoryEntries(response.html("gbk"));
    if (!entries.length) return Response.error("Category index unavailable");
    return Response.success(entries);
}
