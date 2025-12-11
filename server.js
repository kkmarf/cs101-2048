const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// 静态文件服务
app.use(express.static(path.join(__dirname)));

// 默认路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '2048.html'));
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
    console.log(`Press Ctrl+C to stop`);
});
//更新发布指南
// cd /home/kk/code/test/2048
// git add .
// git commit -m "更新说明"
// git push origin main