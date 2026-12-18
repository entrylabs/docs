---
layout: page
title: 실행 속도 옵션
type: entryjs
category: 'API문서'
order: 6
keywords: 
genre: 
description: 
thumbnail: 
author: Entrylabs
date: 2026-12-18
updated: 2026-12-18
---

EntryJS 에는 블록 실행을 빠르게 하는 컴파일러가 두 개 들어 있고, 둘 다 기본으로 켜져 있습니다. 블록 실행 순서와 결과는 기존 인터프리터와 같습니다. 이 페이지는 컴파일러가 하는 일과 끄는 방법을 설명합니다.

> 이 기능은 entryjs 의 [#3153](https://github.com/entrylabs/entryjs/pull/3153), [#3160](https://github.com/entrylabs/entryjs/pull/3160) 으로 `develop` 브랜치에 들어갔고, 이 변경이 포함된 릴리스부터 적용됩니다.

## 옵션

|옵션|타입|기본값|설명|
|---|---|---|---|
|Entry.useBlockCompiler|boolean|켜짐|값 블록(계산, 비교, 변수 값 등)의 계산을 JS 함수로 컴파일합니다.|
|Entry.useTurboCompiler|boolean|켜짐|스크립트(이벤트 블록부터 끝까지)를 함수 하나로 컴파일합니다.|

두 옵션 모두 `false` 로 두면 꺼지고 기존 인터프리터로만 실행합니다. 값은 작품을 실행하기 전에 정해 주세요.

```js
Entry.useTurboCompiler = false; // 스크립트 컴파일러 끄기
Entry.useBlockCompiler = false; // 값 블록 컴파일러 끄기
```

특정 작품이 이전과 다르게 동작한다면 먼저 `Entry.useTurboCompiler` 를 끄고 같은 증상이 나는지 확인해 주세요. 끈 뒤에 증상이 사라진다면 [EntryJS 저장소](https://github.com/entrylabs/entryjs/issues)에 작품과 함께 알려 주시기 바랍니다.

## 컴파일하지 않는 경우

컴파일러는 기존과 똑같이 실행할 수 있는 스크립트만 컴파일합니다. 그렇지 않은 스크립트는 자동으로 기존 인터프리터가 실행하므로 따로 처리할 것은 없습니다. 다음 경우가 여기에 해당합니다.

- [blockExecute](/entryjs/api/2024-02-29-event.html#blockExecute), [blockExecuteEnd](/entryjs/api/2024-02-29-event.html#blockExecuteEnd) 이벤트를 듣는 리스너가 있는 경우. 실행 중인 블록을 강조해 보여 주는 화면이 여기에 해당합니다.
- 블록 실행을 채점하는 블록이 들어 있는 작품을 실행하는 경우
- 컴파일러가 같은 결과를 보장하지 못하는 블록 조합이 들어 있는 스크립트

스크립트를 컴파일하지 못한 이유는 `Entry.turboDebug` 에 함수를 넣어 받아 볼 수 있습니다.

```js
Entry.turboDebug = function (error) {
    console.log(error.message);
};
```

## 보안 정책(CSP)을 쓰는 경우

스크립트 컴파일러는 `new Function` 을 사용합니다. 페이지의 CSP 가 이를 막고 있으면 컴파일러는 스스로 꺼지고 기존 인터프리터로 실행합니다. 작품은 그대로 실행되지만 속도 개선은 적용되지 않습니다.
