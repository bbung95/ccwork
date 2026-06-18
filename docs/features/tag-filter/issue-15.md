# Issue 15 — feat: 필터 초기화 버튼

> 참조: `docs/features/filter/prd.md` (US-4, US-5, ADR-1 `clearFilter` 반환, ADR-4 세션 유지)
> 범위: `useFilter.clearFilter` 추가 + `TagFilter` 조건부 "필터 초기화" 버튼(`selectedTags.length >= 2`일 때만). 빈 상태 메시지는 #16.
> 전제: #14(태그 선택 및 OR 필터링) 머지 완료.

## 시그니처

### 훅 — `src/hooks/useFilter.ts` (확장)

```ts
function useFilter(notes: Note[]): {
  allTags: string[]; // (#13) 전체 태그 합집합
  selectedTags: string[]; // (#14) 현재 선택된 태그, 초기 []
  toggleTag: (tag: string) => void; // (#14) 미선택이면 추가, 선택돼 있으면 제거
  filteredNotes: Note[]; // (#14) selectedTags 비면 전체, 아니면 OR 매칭
  clearFilter: () => void; // (#15 신규) selectedTags를 []로 초기화 → filteredNotes가 전체 노트로 복귀
};
// clearFilter = () => setSelectedTags([])
// 이미 비어 있어도 호출 가능(멱등) — selectedTags가 [] 그대로 유지
```

### 컴포넌트 Props — `src/components/TagFilter.tsx` (확장)

```ts
interface TagFilterProps {
  tags: string[]; // allTags
  selectedTags: string[]; // 선택된 태그 (칩별 selected 판정 + 버튼 노출 조건)
  onToggleTag: (tag: string) => void; // (#14) 칩 클릭 → 해당 tag 토글
  onClearFilter: () => void; // (#15 신규) "필터 초기화" 버튼 클릭 시 호출
}
// "필터 초기화" 버튼은 selectedTags.length >= 2 일 때만 렌더링 (조건부)
// 버튼 라운드 14px, 색상은 CSS 변수 토큰만 사용 (디자인 시스템 규칙)
```

### 기존 파일 변경 — `src/components/NoteList.tsx`

```ts
// useFilter에서 clearFilter 추가 구조분해.
// <TagFilter tags={allTags} selectedTags={selectedTags} onToggleTag={toggleTag} onClearFilter={clearFilter} />
```

## 테스트 시나리오

### useFilter

- [정상] clearFilter — should reset selectedTags to empty and return all notes in filteredNotes when called with tags selected ✅
- [경계] clearFilter — should keep selectedTags empty (idempotent) when called while no tag is selected ✅

### TagFilter

- [경계] TagFilter — should NOT render the "필터 초기화" button when only one tag is selected ✅
- [정상] TagFilter — should render the "필터 초기화" button when two or more tags are selected ✅
- [경계] TagFilter — should NOT render the "필터 초기화" button when no tag is selected ✅
- [정상] TagFilter — should call onClearFilter when the "필터 초기화" button is clicked ✅
- [정상] TagFilter — should hide the "필터 초기화" button after selection drops below two tags ✅

## AC 커버리지

| AC 항목                                                    | 커버하는 시나리오                                                                                                        |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 선택된 태그가 1개이면 "필터 초기화" 버튼이 표시되지 않는다 | [경계] TagFilter — NOT render button when only one tag selected                                                          |
| 선택된 태그가 2개 이상이면 "필터 초기화" 버튼이 표시된다   | [정상] TagFilter — render button when two or more tags selected                                                          |
| "필터 초기화" 클릭 → 모든 선택 해제 + 전체 노트 표시       | [정상] TagFilter — call onClearFilter on click · [정상] clearFilter — reset selectedTags and return all notes            |
| 초기화 후 버튼이 사라진다                                  | [정상] TagFilter — hide button after selection drops below two · [경계] TagFilter — NOT render button when none selected |
