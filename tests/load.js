const path = require('path');
const files = ['core/elements','core/formula','core/molecule','core/layout','core/smiles','core/namer','core/parser','core/reactions','core/isomers','core/gases','core/solutions','data/theory-bank','core/generators'];
for (const f of files) require(path.join(__dirname,'../js/'+f+'.js'));
module.exports = globalThis.SQ;
