const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            results.push(file);
        }
    });
    return results;
}

const files = walk('src/features');
files.forEach(file => {
    if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        let content = fs.readFileSync(file, 'utf8');
        if (content.includes("'../../../types'") || content.includes('"../../../types"')) {
            content = content.replace(/'\.\.\/\.\.\/\.\.\/types'/g, "'@shared/types'").replace(/\"\.\.\/\.\.\/\.\.\/types\"/g, "'@shared/types'");
            fs.writeFileSync(file, content, 'utf8');
            console.log('Updated', file);
        }
    }
});
