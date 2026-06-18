import { FilterTagChip } from './FilterTagChip';

interface TagFilterProps {
  tags: string[];
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  onClearFilter: () => void;
}

export function TagFilter({ tags, selectedTags, onToggleTag, onClearFilter }: TagFilterProps) {
  if (tags.length === 0) return null;

  const hasMultipleSelected = selectedTags.length >= 2;

  return (
    <div data-testid="tag-filter" className="flex flex-wrap gap-2 pb-2">
      {tags.map((tag) => (
        <FilterTagChip
          key={tag}
          label={tag}
          selected={selectedTags.includes(tag)}
          onToggle={() => onToggleTag(tag)}
        />
      ))}
      {hasMultipleSelected && (
        <button
          type="button"
          onClick={onClearFilter}
          className="cursor-pointer rounded-[14px] bg-muted px-3 py-1 text-sm text-muted-foreground transition-colors hover:bg-border"
        >
          필터 초기화
        </button>
      )}
    </div>
  );
}
