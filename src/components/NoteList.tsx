import type { ReactNode } from 'react';
import { useNotes } from '../context/NotesContext';
import { useFilter } from '../hooks/useFilter';
import { NoteItem } from './NoteItem';
import { TagFilter } from './TagFilter';

interface NoteListProps {
  selectedNoteId: string | null;
  onSelect: (id: string) => void;
}

function EmptyMessage({ children, tone = 'muted' }: EmptyMessageProps) {
  const color = tone === 'error' ? 'text-destructive' : 'text-muted-foreground';
  return <p className={`text-sm ${color} text-center py-8`}>{children}</p>;
}

interface EmptyMessageProps {
  children: ReactNode;
  tone?: 'muted' | 'error';
}

export function NoteList({ selectedNoteId, onSelect }: NoteListProps) {
  const { notes, loading, error, deleteNote } = useNotes();
  const { allTags, selectedTags, toggleTag, filteredNotes, clearFilter } = useFilter(notes);

  const isFilterEmpty = selectedTags.length > 0 && filteredNotes.length === 0;

  if (loading) {
    return <EmptyMessage>로딩 중...</EmptyMessage>;
  }

  if (error) {
    return <EmptyMessage tone="error">오류: {error}</EmptyMessage>;
  }

  if (notes.length === 0) {
    return <EmptyMessage>노트가 없습니다</EmptyMessage>;
  }

  return (
    <>
      <TagFilter
        tags={allTags}
        selectedTags={selectedTags}
        onToggleTag={toggleTag}
        onClearFilter={clearFilter}
      />
      {isFilterEmpty ? (
        <EmptyMessage>선택한 태그와 일치하는 노트가 없습니다.</EmptyMessage>
      ) : (
        <>
          <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground px-1 pb-1">
            노트 {filteredNotes.length}개
          </p>
          {filteredNotes.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              isSelected={note.id === selectedNoteId}
              onSelect={onSelect}
              onDelete={deleteNote}
            />
          ))}
        </>
      )}
    </>
  );
}
