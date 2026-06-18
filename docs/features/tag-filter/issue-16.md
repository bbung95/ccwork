# Issue 16 — feat: 필터 빈 상태 메시지

> 참조: 이슈 #16 (PRD US-7 / 디자인 스펙 빈 상태 컴포넌트)
> 범위: `NoteList`에 "선택한 태그와 일치하는 노트가 없습니다." 필터 빈 상태 렌더링 추가.
> 전제: #14(태그 선택 및 OR 필터링), #15(필터 초기화 버튼) 머지 완료.
> 비고: 새 훅·타입·Props 추가 없음. `useFilter`가 이미 `selectedTags`/`filteredNotes`를 제공하므로 `NoteList`의 렌더 분기만 확장한다. 기존 "노트 없음"(`notes.length === 0`) 빈 상태와 구별한다.

## 시그니처

### 기존 파일 변경 — `src/components/NoteList.tsx`

기존 빈 상태(`notes.length === 0` → "노트가 없습니다")는 그대로 두고, `TagFilter` 렌더 이후 노트 목록 영역에 **필터 빈 상태** 분기를 추가한다. 새 식별자/Props는 만들지 않고 `useFilter` 반환값(`selectedTags`, `filteredNotes`)만 사용한다.

```ts
// 컴포넌트 내부, useFilter 구조분해는 기존 그대로:
//   const { allTags, selectedTags, toggleTag, filteredNotes, clearFilter } = useFilter(notes);

// (1) 필터 빈 상태 조건 (이슈 명세 그대로)
const isFilterEmpty = selectedTags.length > 0 && filteredNotes.length === 0;

// (2) 필터 빈 상태 메시지 (고정 문구)
const FILTER_EMPTY_MESSAGE = '선택한 태그와 일치하는 노트가 없습니다.';

// (3) 렌더 분기 우선순위
//   loading → error → notes.length === 0 ("노트가 없습니다", 기존)
//   → TagFilter 항상 렌더
//   → isFilterEmpty ? FILTER_EMPTY_MESSAGE 빈 상태 : (노트 개수 + filteredNotes 목록)
// 기존 .empty 컴포넌트(빈 상태) 스타일 패턴 재사용, 색상은 CSS 변수 토큰만 사용.
```

> 핵심 구분: `notes.length === 0`(태그 미선택 + 노트 0개)은 기존 "노트가 없습니다" 메시지를 유지하고, `isFilterEmpty`(태그 선택 O + 매칭 0개)는 신규 "선택한 태그와 일치하는 노트가 없습니다." 메시지를 표시한다. 두 상태는 상호 배타적이다(`isFilterEmpty`는 `notes.length > 0`일 때만 성립).

## 테스트 시나리오

### NoteList

- [정상] NoteList — should render "선택한 태그와 일치하는 노트가 없습니다." when a tag is selected and no note matches the OR condition ✅
- [정상] NoteList — should hide the filter empty message and render all notes again when the selected chip is clicked off ✅
- [경계] NoteList — should render the existing "노트가 없습니다" empty state (not the filter empty message) when there are no notes and no tag is selected ✅
- [경계] NoteList — should NOT render the filter empty message when no tag is selected even though some notes exist ✅
- [경계] NoteList — should NOT render the filter empty message when a selected tag matches at least one note ✅
- [정상] NoteList — should keep showing the TagFilter chips while the filter empty message is displayed ✅
- [예외] NoteList — should render the filter empty message exactly once (not alongside the "노트가 없습니다" message) when a tag is selected but unmatched ✅

## AC 커버리지

| AC 항목                                                                              | 커버하는 시나리오                                                                                                                                        |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 태그가 선택되어 있고 조건에 맞는 노트가 없으면 빈 상태 메시지가 표시된다             | [정상] render filter empty message when a tag is selected and no note matches                                                                            |
| 메시지 텍스트는 "선택한 태그와 일치하는 노트가 없습니다."다                          | [정상] render "선택한 태그와 일치하는 노트가 없습니다." · [예외] render the filter empty message exactly once                                            |
| 선택을 해제하면 빈 상태 메시지가 사라지고 전체 노트가 표시된다                       | [정상] hide the filter empty message and render all notes again when the chip is clicked off                                                             |
| 태그 선택이 없는 상태에서 노트가 없을 때는 기존 "노트가 없습니다" 빈 상태가 표시된다 | [경계] render the existing "노트가 없습니다" empty state when no notes and no tag selected · [경계] NOT render filter empty message when no tag selected |
