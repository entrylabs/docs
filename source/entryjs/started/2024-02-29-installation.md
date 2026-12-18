---
layout: page
title: 설치방법
type: entryjs
category: '시작하기'
order: 2
keywords: 
genre: 
description: 
thumbnail: 
author: Entrylabs
date: 2024-02-29
updated: 2026-12-18
---

## 수동설치

EntryJS를 사용하여 프로젝트에 풍부한 프로그래밍 교육 기능을 추가하는 방법은 매우 간단합니다. 현재는 IIFE 방식으로 제공되며, 특정 날짜의 릴리즈를 `v3.날짜.빌드번호` 태그에서 찾을 수 있습니다. 아래는 EntryJS를 웹 프로젝트에 포함시키는 기본적인 단계입니다:

1. **EntryJS 라이브러리 찾기**:
   - EntryJS의 최신 버전이나 특정 날짜의 버전을 GitHub의 `v3.날짜.빌드번호` 태그에서 찾습니다. 예를 들어, `v3.20240227.1050`와 같은 형식일 수 있습니다.
   - 최신 Tag를 확인하시면 됩니다. https://github.com/entrylabs/entryjs/tags

2. **라이브러리 다운로드**:
   - 원하는 버전의 EntryJS 를 다운로드합니다. `dist` 폴더에 들어 있는 파일을 사용하게 됩니다.

3. **웹 프로젝트에 포함시키기**:
   - 다운로드한 `dist` 폴더를 웹 프로젝트의 적절한 위치에 저장합니다. 그리고 HTML 파일 내에서 `dist/entry.min.js` 를 참조하도록 `<script>` 태그를 추가합니다.
   - `dist` 폴더에 `hardware.*.js` 같은 파일이 함께 들어 있는 버전은 `entry.min.js` 만 옮기면 안 됩니다. 아래 "dist 폴더는 통째로 둡니다" 절을 확인해 주세요.

> entry-tool도 [공개 배포](https://github.com/entrylabs/entry-tool/tree/dist/develop/dist)되고 있습니다.

```html
<!DOCTYPE html>
<html>
<head>
    <title>My EntryJS Project</title>
</head>
<body>
    <!-- Entry JS -->
    <script src="path/to/lib/entry-js/dist/entry.min.js"></script>
    <script>
        // 여기에서 EntryJS 라이브러리를 사용한 코드를 작성합니다.
    </script>
</body>
</html>
```

4. **EntryJS 사용 시작하기**:
   - `<script>` 태그 내부 또는 별도의 JavaScript 파일에서 EntryJS의 기능을 사용하여 프로젝트를 구현합니다.

## dist 폴더는 통째로 둡니다

`dist` 폴더에 `hardware.*.js`, `ai-learning-*.js` 같은 파일이 함께 들어 있는 버전부터는 `entry.min.js` 가 모든 코드를 담고 있지 않습니다. 하드웨어 블록과 인공지능 모델 학습 모듈처럼 일부 작품에서만 쓰는 코드는 따로 나뉘어 있고, 필요해질 때 `entry.min.js` 가 직접 받아 옵니다. 그래서 작품을 열 때 처음 받는 파일이 작아졌습니다.

| 파일 | 내용 | 받는 시점 |
|---|---|---|
| `entry.min.js` | EntryJS 본체 | 페이지를 열 때 |
| `hardware.*.js` | 하드웨어 블록 | 만들기 환경을 열 때. 구경하기 환경에서는 필요할 때 |
| `ai-learning-*.js`, `libkhaiii.wasm` | 인공지능 모델 학습 모듈 | 해당 모델을 불러올 때 |
| `newmotion-worker.*.js` 와 숫자로 시작하는 `*.js` | 워커와 공통 코드 | 필요할 때 |

파일 이름의 `*` 자리는 빌드마다 바뀌는 값입니다. 파일을 골라서 옮기지 말고 `dist` 폴더를 통째로 `entry.min.js` 와 같은 위치에 두세요. 나뉜 파일이 없으면 하드웨어 블록이나 인공지능 모델 학습이 필요한 순간에 404 오류가 나고 그 기능이 동작하지 않습니다.

### 나뉜 파일을 찾는 위치

`entry.min.js` 는 나뉜 파일을 자기 자신이 있는 폴더에서 찾습니다. `/lib/entry-js/dist/entry.min.js` 로 불러왔다면 `/lib/entry-js/dist/` 에서 받으므로, `dist` 폴더를 통째로 두었다면 따로 설정할 것이 없습니다.

다음 경우에는 EntryJS 를 불러오기 전에 위치를 직접 정해 주세요.

- 나뉜 파일을 `entry.min.js` 와 다른 주소에 둔 경우
- `entry.min.js` 를 `<script>` 태그로 불러오지 않는 경우(다른 번들에 합친 경우 등). 이때는 스크립트 위치를 알 수 없어 페이지 주소 기준의 `dist/` 에서 찾게 됩니다.

```html
<script>
    window.PUBLIC_PATH_FOR_ENTRYJS = '/lib/entry-js/dist/';
</script>
<script src="path/to/lib/entry-js/dist/entry.min.js"></script>
```

> 워커 파일은 브라우저 규칙상 페이지와 같은 출처(origin)에서만 열립니다. `dist` 폴더는 페이지와 같은 출처에 두는 것을 권장합니다.

## 의존성 라이브러리 포함하기

EntryJS를 웹 프로젝트에 성공적으로 통합하려면, EntryJS 라이브러리 뿐만 아니라, 그것의 작동에 필요한 여러 외부 라이브러리들을 포함시켜야 합니다. 아래의 단계와 예제 코드는 EntryJS와 필요한 의존성 라이브러리들을 어떻게 포함시키는지 보여줍니다. EntryJS와 그 의존성 라이브러리들은 `https://entry-cdn.pstatic.net/` 주소를 통해 CDN으로도 배포되고 있어, 원하는 라이브러리를 받을수 있습니다.

1. HTML 문서에 라이브러리 포함하기

웹 프로젝트의 HTML 파일 내 `<head>` 태그 또는 `<body>` 태그의 끝에 다음과 같이 `<script>` 태그와 `<link>` 추가하여 EntryJS와 의존성 라이브러리들을 포함시킬 수 있습니다. 아래 코드는 필요한 모든 라이브러리를 로드하는 예제입니다:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>EntryJS Integration Example</title>

    <!-- style sheet -->
    <link href="path/to/lib/entry-tool/dist/entry-tool.css" rel="stylesheet" />
    <link href="path/to/lib/entry-js/dist/entry.css" rel="stylesheet" />

    <!--language-->
    <script src="path/to/lib/entry-js/extern/lang/ko.js"></script>

    <!-- 의존성 라이브러리들 -->
    <script src="path/to/lib/lodash/lodash.min.js"></script>
    <script src="path/to/js/ws/locales.js"></script>
    <script src="path/to/js/react18/react.production.min.js"></script>
    <script src="path/to/js/react18/react-dom.production.min.js"></script>
    <script src="path/to/lib/PreloadJS/lib/preloadjs-0.6.0.min.js"></script>
    <script src="path/to/lib/EaselJS/lib/easeljs-0.8.0.min.js"></script>
    <script src="path/to/lib/SoundJS/lib/soundjs-0.6.0.min.js"></script>
    <script src="path/to/lib/SoundJS/lib/flashaudioplugin-0.6.0.min.js"></script>
    <script src="path/to/lib/jquery/jquery.min.js"></script>
    <script src="path/to/lib/jquery-ui/jquery-ui.min.js"></script>
    <script src="path/to/lib/velocity/velocity.min.js"></script>
    <script src="path/to/lib/codemirror/lib/codemirror.js"></script>
    <script src="path/to/lib/codemirror/addon/hint/show-hint.js"></script>
    <script src="path/to/lib/codemirror/addon/lint/lint.js"></script>
    <script src="path/to/lib/codemirror/addon/selection/active-line.js"></script>
    <script src="path/to/lib/codemirror/mode/javascript/javascript.js"></script>
    <script src="path/to/lib/codemirror/addon/hint/javascript-hint.js"></script>
    <script src="path/to/js/ws/jshint.js"></script>
    <script src="path/to/lib/fuzzy/lib/fuzzy.js"></script>
    <script src="path/to/js/ws/python.js"></script>
    <script src="path/to/lib/socket.io-client/socket.io.js"></script>
    <script src="path/to/lib/entry-js/extern/util/filbert.js"></script>
    <script src="path/to/lib/entry-js/extern/util/CanvasInput.js"></script>
    <script src="path/to/lib/entry-js/extern/util/ndgmr.Collision.js"></script>
    <script src="path/to/lib/entry-js/extern/util/handle.js"></script>
    <script src="path/to/lib/entry-js/extern/util/bignumber.min.js"></script>
    <script src="path/to/lib/components-webfontloader/webfontloader.js"></script>
    <script src="path/to/lib/entry-lms/dist/assets/app.js"></script>

    <!-- Static JS -->
    <script src="path/to/lib/entry-js/extern/util/static.js"></script>

    <script src="path/to/lib/entry-tool/dist/entry-tool.js"></script>
    <script src="path/to/lib/entry-paint/dist/static/js/entry-paint.js"></script>
    <script src="path/to/external/sound/sound-editor.js"></script>

    <!-- EntryJS 라이브러리 -->
    <script src="path/to/lib/entry-js/dist/entry.min.js"></script>
</head>
<body>
    <div id="entryContainer"></div>
    <script>
        // 여기에서 EntryJS 초기화 및 사용 코드를 작성
    </script>
</body>
</html>
```

## 결론

이 가이드를 통해 EntryJS를 포함한 외부 라이브러리들을 웹 프로젝트에 쉽게 통합할 수 있습니다. EntryJS와 함께 제공되는 다양한 라이브러리들은 프로젝트에 풍부한 기능을 추가하고, 개발 과정을 용이하게 만들어 줍니다. 프로젝트를 시작할 때 위의 예제 코드를 참조하여 EntryJS와 필요한 의존성 라이브러리들을 적절히 포함시키고, 공식 문서를 통해 추가 정보와 가이드를 확인하세요.


## 추후 변경사항에 대비하기

- EntryJS의 배포 방식은 향후 더 정형화된 방식으로 제공될 예정입니다. 이는 npm 패키지로의 배포나, CDN을 통한 직접 참조 등이 될 수 있습니다.
- 배포 방식이 업데이트되면, 이 문서도 새로운 설치 방법에 맞추어 업데이트될 것입니다. 최신 정보를 확인하기 위해 정기적으로 EntryJS의 공식 문서나 GitHub 페이지를 방문하시는 것을 권장합니다.