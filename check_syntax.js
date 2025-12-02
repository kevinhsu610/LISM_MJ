try {
    // 尝试加载文件内容
    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(__dirname, 'js', 'app.js');
    const content = fs.readFileSync(filePath, 'utf8');
    
    // 尝试解析文件内容作为JavaScript
    new Function(content);
    
    console.log('文件语法检查通过，没有发现语法错误');
} catch (error) {
    console.error('发现语法错误:', error.message);
    console.error('错误位置:', error.stack);
}