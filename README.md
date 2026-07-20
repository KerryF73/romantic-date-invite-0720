# 浪漫约会邀请 H5

一个无后端、手机端优先的四屏约会邀请页面。项目使用原生 HTML、CSS 和 JavaScript，可以直接通过静态服务器运行。

## 启动

在本目录运行任意静态服务器，例如：

```bash
python3 -m http.server 8080
```

然后打开 `http://localhost:8080`。

## 修改内容

日常需要调整的内容全部位于 `config.js`：

- `inviterName`：邀请人名字
- `recipientName`：被邀请人名字
- `headline`：第一屏主标题
- `invitationText`：第二屏邀请文案，每个数组项目为一行
- `dateTypes`：约会类型卡片
- `dateOptions`、`timeOptions`、`placeOptions`：约会选项
- `musicUrl`：背景音乐文件地址
- `themeColor`：主题粉色

## 更换音乐

1. 将新的 MP3、M4A 或 WAV 文件放入 `assets` 文件夹。
2. 修改 `config.js` 中的 `musicUrl`，例如 `./assets/my-music.mp3`。
3. 浏览器不会强制自动播放；用户第一次触碰页面后才会尝试播放，也可以使用右上角开关控制。

当前 `romantic-loop.wav` 是项目自带的原创合成占位旋律，可直接替换。
