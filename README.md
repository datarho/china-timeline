# 中国历史重大事件地图

一个交互式中国历史地图应用，通过时间轴展示从夏朝到清朝灭亡的重大历史事件。支持地图交互、自动播放、战争动画和Bilibili视频嵌入。

## 功能特性

### 🗺️ 交互式地图
- 使用 ECharts 渲染中国地图，支持缩放、平移和拖拽
- 手绘风格 SVG 滤镜，模拟纸质地图效果
- 地图背景采用复古纸质纹理设计

### ⏳ 时间轴导航
- 底部滑块和左右箭头按钮，按时间顺序浏览事件
- 支持自动播放，可选 1s/2s/3s 播放间隔
- 实时显示当前事件索引和日期

### 📋 事件详情展示
- 右侧卡片显示事件的完整信息：年代、地点、事件名、详细描述
- 展示事件相关的关键历史人物
- 战争类型事件显示特殊标记和动画

### 🎬 多媒体集成
- 部分事件关联 Bilibili 视频内容
- 点击封面图嵌入视频播放器，支持全屏播放
- 视频播放器位置随地图缩放自动调整

### 🎨 视觉设计
- 复古纸质风格 UI，采用暖色调配色方案
- 手绘效果 SVG 滤镜（feTurbulence + displacement map）
- 响应式设计，适配不同屏幕尺寸

## 技术栈

- **前端框架**: React 19.2.6
- **构建工具**: Vite 8.0.12
- **地图可视化**: ECharts 6.1.0
- **图标库**: Lucide React 1.17.0
- **代码规范**: ESLint 10.3.0 + React Hooks/Refresh 插件
- **样式**: 纯 CSS，支持响应式布局

## 安装与运行

### 环境要求
- Node.js 18.0.0 或更高版本
- npm 8.0.0 或更高版本

### 安装依赖
```bash
npm install
```

### 开发服务器
```bash
npm run dev
```

应用将在 `http://localhost:5173` 启动开发服务器。

### 生产构建
```bash
npm run build
```

构建输出将生成在 `dist` 目录。

### 预览生产版本
```bash
npm run preview
```

## 项目结构

```
china-timeline/
├── public/                    # 静态资源
│   ├── china.json            # 中国地图 GeoJSON 数据
│   ├── major_events_china.json  # 历史事件数据
│   └── ...
├── src/                       # 源代码
│   ├── App.jsx               # 主应用组件（地图 + 时间轴 + 详情卡片）
│   ├── main.jsx              # React 入口文件
│   ├── index.css             # 全局样式（复古纸质风格）
│   └── assets/               # 静态资源
├── index.html                 # HTML 入口
├── package.json              # 项目配置
├── vite.config.js            # Vite 配置
└── README.md                 # 项目说明
```

## 数据格式

### 事件数据结构 (`major_events_china.json`)
```json
{
  "title": "中国夏商周至清朝灭亡重大历史事件列表",
  "events": [
    {
      "date": "约前2070年",
      "event": "夏朝建立",
      "location": "阳城（今河南登封）",
      "coordinates": [113.03, 34.46],
      "description": "禹建立夏朝，标志着中国从原始部落联盟进入世袭制王朝国家阶段...",
      "key_figures": ["禹", "启", "伯益"],
      "is_war": false,
      "bilibili_url": "https://player.bilibili.com/player.html?bvid=BV1Gt411d7Ga&autoplay=1",
      "bilibili_cover": "https://i1.hdslb.com/bfs/archive/..."
    }
  ]
}
```

### 字段说明
- `date`: 事件发生时间
- `event`: 事件名称
- `location`: 事件发生地点（古今地名对照）
- `coordinates`: 地理坐标 [经度, 纬度]
- `description`: 事件详细描述
- `key_figures`: 相关关键历史人物列表
- `is_war`: 是否为战争事件（影响动画效果）
- `bilibili_url`: Bilibili 视频嵌入链接
- `bilibili_cover`: Bilibili 视频封面图 URL

## 浏览器支持

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 开发说明

### 样式定制
主要样式定义在 `src/index.css` 中，使用 CSS 变量便于主题定制：
```css
:root {
  --paper: #f5f0e6;          /* 纸质背景色 */
  --ink: #4a3f35;            /* 墨水颜色 */
  --accent: #8b4513;         /* 强调色 */
  --war: #b22222;            /* 战争事件颜色 */
}
```

### 手绘效果实现
使用 SVG 滤镜模拟手绘效果：
```xml
<filter id="handdraw">
  <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" result="noise" />
  <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.2" />
</filter>
```

### 地图交互
- 地图支持 `roam: true` 启用缩放和拖拽
- 使用 `convertToPixel` 方法将地理坐标转换为像素坐标
- 监听 `geoRoam` 事件更新标记位置

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目。